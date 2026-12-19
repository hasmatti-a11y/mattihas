-- Ticket-Datenmodell Schadensmeldung (Entwurf)
-- Ziel: Postgres 15+ / Supabase. Mandantenfähig über org_id.
-- Mieter und Handwerker greifen nie direkt auf Tabellen zu, sondern über
-- Server-Funktionen mit Token (public_token, access_token).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Aufzählungen
-- ---------------------------------------------------------------------------
create type staff_role        as enum ('admin', 'manager', 'caretaker');
create type intake_channel    as enum ('widget', 'qr', 'voicebot', 'email_parser', 'whatsapp', 'phone_manual', 'staff');
create type ticket_status     as enum ('new', 'triaged', 'awaiting_tenant', 'awaiting_approval', 'dispatched', 'scheduled', 'done', 'closed', 'cancelled', 'duplicate');
create type ticket_urgency    as enum ('emergency', 'urgent', 'normal', 'low');
create type responsibility    as enum ('landlord', 'tenant_small_maintenance', 'unclear');
create type actor_type        as enum ('tenant', 'staff', 'agent', 'contractor', 'owner', 'system');
create type message_channel   as enum ('sms', 'whatsapp', 'email', 'widget', 'voice', 'internal');
create type message_status    as enum ('draft', 'queued', 'sent', 'delivered', 'failed', 'received');
create type work_order_status as enum ('draft', 'sent', 'accepted', 'declined', 'scheduled', 'done', 'cancelled');
create type approval_kind     as enum ('triage', 'cost_over_cap', 'owner_approval', 'message', 'work_order', 'close_ticket');
create type approval_status   as enum ('pending', 'approved', 'rejected', 'expired');
create type triage_status     as enum ('proposed', 'accepted', 'overridden');
create type attachment_kind   as enum ('photo', 'audio', 'document', 'invoice');

-- ---------------------------------------------------------------------------
-- Stammdaten
-- ---------------------------------------------------------------------------
create table organizations (
  id                         uuid primary key default gen_random_uuid(),
  name                       text not null,
  slug                       text not null unique,
  brand                      jsonb not null default '{}',          -- Logo, Akzentfarbe, Absendername
  competence_limit_chf       numeric(10,2) not null default 3000,  -- Kompetenzsumme pro Auftrag
  auto_dispatch_limit_chf    numeric(10,2) not null default 0,     -- bis hier darf ein Agent ohne Freigabe beauftragen; 0 = nie
  small_maintenance_hint_chf numeric(10,2) not null default 150,   -- Faustregel Kleinunterhalt, nur Hinweis
  emergency_phone            text,
  agent_message_templates    text[] not null default '{intake_confirmation,status_update,clarifying_question}', -- Vorlagen, die ein Agent ohne Freigabe senden darf
  ticket_seq                 integer not null default 0,
  created_at                 timestamptz not null default now()
);

create table staff_users (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  auth_user_id uuid unique,                                        -- Supabase auth.users.id
  name         text not null,
  email        text not null,
  role         staff_role not null default 'manager',
  active       boolean not null default true,
  unique (org_id, email)
);

create table properties (
  id                   uuid primary key default gen_random_uuid(),
  org_id               uuid not null references organizations(id) on delete cascade,
  name                 text,
  street               text not null,
  zip                  text not null,
  city                 text not null,
  owner_name           text,
  competence_limit_chf numeric(10,2),                              -- überschreibt den Wert der Organisation
  caretaker_id         uuid references staff_users(id) on delete set null,
  qr_token             text not null unique default encode(gen_random_bytes(9), 'hex'),
  erp_ref              text,
  created_at           timestamptz not null default now()
);

create table units (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  label       text not null,                                       -- z. B. "3. OG links"
  qr_token    text unique,                                         -- optional: QR pro Wohnung
  erp_ref     text,
  unique (property_id, label)
);

create table tenants (
  id                 uuid primary key default gen_random_uuid(),
  org_id             uuid not null references organizations(id) on delete cascade,
  unit_id            uuid references units(id) on delete set null,
  name               text not null,
  phone              text,
  email              text,
  preferred_language text,                                         -- BCP 47, z. B. "pt"
  active             boolean not null default true,
  erp_ref            text
);

create table contractors (
  id                    uuid primary key default gen_random_uuid(),
  org_id                uuid not null references organizations(id) on delete cascade,
  company               text not null,
  contact_name          text,
  phone                 text,
  email                 text,
  trades                text[] not null default '{}',              -- z. B. {sanitaer, heizung}
  preferred_channel     message_channel not null default 'email',
  whatsapp_opt_in_at    timestamptz,                               -- ohne Opt-in kein WhatsApp
  has_emergency_service boolean not null default false,
  active                boolean not null default true
);

-- Welcher Partner ist für welche Liegenschaft und welches Gewerk gesetzt
create table property_contractors (
  property_id   uuid not null references properties(id) on delete cascade,
  contractor_id uuid not null references contractors(id) on delete cascade,
  trade         text not null,
  priority      smallint not null default 1,                       -- 1 = erste Wahl
  has_contract  boolean not null default false,                    -- Rahmen- oder Servicevertrag
  primary key (property_id, contractor_id, trade)
);

-- Referenz für Kostenteilung nach Alter; Inhalt pflegt die Verwaltung
create table lifespan_reference (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references organizations(id) on delete cascade,
  component text not null,                                         -- z. B. "Geschirrspüler"
  years     smallint not null check (years > 0),
  source    text,
  unique (org_id, component)
);

-- ---------------------------------------------------------------------------
-- Tickets
-- ---------------------------------------------------------------------------
create table tickets (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references organizations(id) on delete cascade,
  number              text not null,                               -- M-2026-0417, vergeben per Trigger
  property_id         uuid not null references properties(id),
  unit_id             uuid references units(id),
  tenant_id           uuid references tenants(id),                 -- leer, wenn Melder nicht zugeordnet
  reporter_name       text,
  reporter_phone      text,
  reporter_email      text,
  room                text,
  channel             intake_channel not null,
  source_language     text,                                        -- erkannte Sprache des Originals
  original_text       text not null,                               -- unverändert, als Beweis der Meldung
  german_text         text,                                        -- Übersetzung für die Verwaltung
  title               text,
  -- bestätigte Einstufung; Vorschläge von Agenten stehen in ticket_triage
  category            text,
  urgency             ticket_urgency not null default 'normal',
  is_emergency        boolean not null default false,
  emergency_type      text,
  responsibility      responsibility not null default 'unclear',
  cost_estimate_min   numeric(10,2),
  cost_estimate_max   numeric(10,2),
  triage_confirmed_by uuid references staff_users(id),
  triage_confirmed_at timestamptz,
  status              ticket_status not null default 'new',
  duplicate_of        uuid references tickets(id),
  assigned_staff_id   uuid references staff_users(id) on delete set null,
  public_token        text not null unique default encode(gen_random_bytes(16), 'hex'), -- Statusseite Mieter
  erp_ref             text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  closed_at           timestamptz,
  unique (org_id, number),
  check (duplicate_of is null or duplicate_of <> id),
  check ((status = 'duplicate') = (duplicate_of is not null))
);
create index tickets_org_status_idx on tickets (org_id, status, urgency, created_at desc);
create index tickets_property_idx   on tickets (property_id, created_at desc);

create table ticket_attachments (
  id           uuid primary key default gen_random_uuid(),
  ticket_id    uuid not null references tickets(id) on delete cascade,
  kind         attachment_kind not null,
  storage_path text not null,                                      -- Pfad im Storage-Bucket
  caption      text,
  uploaded_by  actor_type not null,
  created_at   timestamptz not null default now()
);

-- Vorschläge von Agenten; erst die Bestätigung schreibt in tickets
create table ticket_triage (
  id                uuid primary key default gen_random_uuid(),
  ticket_id         uuid not null references tickets(id) on delete cascade,
  agent_label       text not null,                                 -- welcher Skill oder Agent
  category          text,
  urgency           ticket_urgency,
  is_emergency      boolean,
  responsibility    responsibility,
  cost_estimate_min numeric(10,2),
  cost_estimate_max numeric(10,2),
  duplicate_of      uuid references tickets(id),
  self_help_tip     text,
  reasoning         text not null,
  confidence        numeric(3,2) check (confidence between 0 and 1),
  status            triage_status not null default 'proposed',
  decided_by        uuid references staff_users(id),
  decided_at        timestamptz,
  created_at        timestamptz not null default now()
);
create index ticket_triage_ticket_idx on ticket_triage (ticket_id, created_at desc);

create table ticket_messages (
  id            uuid primary key default gen_random_uuid(),
  ticket_id     uuid not null references tickets(id) on delete cascade,
  direction     text not null check (direction in ('in', 'out', 'note')),
  party         actor_type not null,                               -- mit wem gesprochen wird
  contractor_id uuid references contractors(id),                    -- gesetzt, wenn party = contractor
  channel       message_channel not null,
  language      text,
  body_original text not null,
  body_german   text,
  status        message_status not null default 'draft',
  template_key  text,                                              -- gesetzte Vorlage, z. B. "status_update"
  author_type   actor_type not null,
  author_label  text,
  external_id   text,                                              -- ID beim Versanddienst
  created_at    timestamptz not null default now(),
  sent_at       timestamptz
);
create index ticket_messages_ticket_idx on ticket_messages (ticket_id, created_at);

create table work_orders (
  id                  uuid primary key default gen_random_uuid(),
  ticket_id           uuid not null references tickets(id) on delete cascade,
  contractor_id       uuid not null references contractors(id),
  status              work_order_status not null default 'draft',
  instructions        text not null,
  cost_cap_chf        numeric(10,2) not null check (cost_cap_chf >= 0), -- Kostendach für diesen Auftrag
  sent_via            message_channel,
  access_token        text not null unique default encode(gen_random_bytes(16), 'hex'), -- Auftragsseite Handwerker
  sent_at             timestamptz,
  responded_at        timestamptz,
  scheduled_start     timestamptz,
  scheduled_end       timestamptz,
  completion_note     text,
  invoiced_amount_chf numeric(10,2),
  completed_at        timestamptz,
  created_by_type     actor_type not null,
  created_by_label    text,
  created_at          timestamptz not null default now(),
  check (scheduled_end is null or scheduled_end > scheduled_start)
);
create index work_orders_ticket_idx on work_orders (ticket_id);

-- Zeitfenster, die Mieter anbieten und Handwerker wählen
create table appointment_slots (
  id            uuid primary key default gen_random_uuid(),
  ticket_id     uuid not null references tickets(id) on delete cascade,
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  proposed_by   actor_type not null,
  work_order_id uuid references work_orders(id) on delete set null, -- gesetzt, sobald gewählt
  check (ends_at > starts_at)
);

create table approvals (
  id             uuid primary key default gen_random_uuid(),
  ticket_id      uuid not null references tickets(id) on delete cascade,
  work_order_id  uuid references work_orders(id) on delete cascade,
  message_id     uuid references ticket_messages(id) on delete cascade,
  kind           approval_kind not null,
  reason         text not null,
  amount_chf     numeric(10,2),
  status         approval_status not null default 'pending',
  requested_by   actor_type not null,
  requested_label text,
  decided_by     uuid references staff_users(id),
  decided_at     timestamptz,
  created_at     timestamptz not null default now(),
  check ((status = 'pending') = (decided_at is null) or status = 'expired')
);
create index approvals_pending_idx on approvals (ticket_id) where status = 'pending';

-- Lückenloses Protokoll; nur anhängen, nie ändern
create table ticket_events (
  id              bigint generated always as identity primary key,
  ticket_id       uuid not null references tickets(id) on delete cascade,
  org_id          uuid not null references organizations(id) on delete cascade,
  actor_type      actor_type not null,
  actor_id        uuid,
  actor_label     text,                                            -- Name der Person oder des Skills
  event_type      text not null,                                   -- z. B. status_changed, triage_proposed
  from_status     ticket_status,
  to_status       ticket_status,
  reason          text,
  payload         jsonb not null default '{}',
  idempotency_key text,
  created_at      timestamptz not null default now(),
  unique (ticket_id, idempotency_key)
);
create index ticket_events_ticket_idx on ticket_events (ticket_id, created_at);

-- ---------------------------------------------------------------------------
-- Regeln
-- ---------------------------------------------------------------------------

-- Erlaubte Statuswechsel; agent_allowed = false heisst: nur Mensch oder System
create table ticket_status_transitions (
  from_status   ticket_status not null,
  to_status     ticket_status not null,
  agent_allowed boolean not null default false,
  primary key (from_status, to_status)
);

insert into ticket_status_transitions (from_status, to_status, agent_allowed) values
  ('new',               'triaged',           false),  -- Bestätigung der Einstufung durch Mensch
  ('new',               'awaiting_tenant',   true),
  ('new',               'duplicate',         false),
  ('new',               'cancelled',         false),
  ('triaged',           'awaiting_tenant',   true),
  ('triaged',           'awaiting_approval', true),
  ('triaged',           'dispatched',        true),   -- nur wenn send_work_order die Limiten erfüllt
  ('triaged',           'duplicate',         false),
  ('triaged',           'cancelled',         false),
  ('awaiting_tenant',   'new',               true),   -- Antwort eingegangen, noch nicht eingestuft
  ('awaiting_tenant',   'triaged',           true),   -- Antwort eingegangen, Einstufung war schon bestätigt
  ('awaiting_tenant',   'cancelled',         false),
  ('awaiting_approval', 'triaged',           false),  -- Freigabe abgelehnt
  ('awaiting_approval', 'dispatched',        false),  -- Freigabe erteilt
  ('awaiting_approval', 'cancelled',         false),
  ('dispatched',        'scheduled',         true),
  ('dispatched',        'triaged',           true),   -- Handwerker lehnt ab
  ('dispatched',        'cancelled',         false),
  ('scheduled',         'done',              true),   -- Abschlussmeldung des Handwerkers
  ('scheduled',         'dispatched',        true),   -- Termin geplatzt
  ('scheduled',         'cancelled',         false),
  ('done',              'closed',            false),  -- Abschluss durch Mensch oder Mieterbestätigung
  ('done',              'triaged',           false),  -- Mangel nicht behoben
  ('closed',            'triaged',           false);  -- Wiedereröffnung

create function ticket_before_insert() returns trigger language plpgsql set search_path = public, pg_temp as $$
declare seq integer;
begin
  update organizations set ticket_seq = ticket_seq + 1 where id = new.org_id returning ticket_seq into seq;
  new.number := 'M-' || to_char(now(), 'YYYY') || '-' || lpad(seq::text, 4, '0');
  return new;
end $$;

create trigger tickets_number before insert on tickets
  for each row execute function ticket_before_insert();

-- Prüft Statuswechsel. Die Anwendung setzt vor jedem Schreiben:
--   set local app.actor_type = 'agent' | 'staff' | 'system' | ...
create function ticket_before_update() returns trigger language plpgsql set search_path = public, pg_temp as $$
declare allowed boolean;
        actor   text := coalesce(current_setting('app.actor_type', true), 'system');
begin
  new.updated_at := now();
  if new.original_text is distinct from old.original_text then
    raise exception 'original_text darf nicht geändert werden';
  end if;
  if new.status is distinct from old.status then
    select agent_allowed into allowed from ticket_status_transitions
      where from_status = old.status and to_status = new.status;
    if not found then
      raise exception 'Statuswechsel % -> % ist nicht erlaubt', old.status, new.status;
    end if;
    if actor = 'agent' and not allowed then
      raise exception 'Statuswechsel % -> % braucht einen Menschen', old.status, new.status;
    end if;
    if new.status in ('closed', 'cancelled', 'duplicate') then
      new.closed_at := now();
    elsif old.status in ('closed', 'cancelled', 'duplicate') then
      new.closed_at := null;
    end if;
  end if;
  if actor = 'agent' and old.is_emergency and not new.is_emergency then
    raise exception 'Ein Agent darf einen Notfall nicht zurückstufen';
  end if;
  return new;
end $$;

create trigger tickets_guard before update on tickets
  for each row execute function ticket_before_update();

create function ticket_events_immutable() returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  raise exception 'ticket_events ist nur zum Anhängen';
end $$;

create trigger ticket_events_no_change before update or delete on ticket_events
  for each row execute function ticket_events_immutable();

-- ---------------------------------------------------------------------------
-- Zugriff (Supabase): Mitarbeitende sehen nur die eigene Organisation.
-- Der MCP-Server und die Mieter-/Handwerker-Endpunkte laufen serverseitig
-- mit Service-Rolle und prüfen org_id bzw. Token selbst.
-- ---------------------------------------------------------------------------
-- Die Hilfsfunktion liegt in einem eigenen Schema, damit sie nicht über die API aufrufbar ist.
create schema if not exists app;
create function app.current_org_ids() returns setof uuid language sql stable security definer
  set search_path = public, pg_temp as $$
  select org_id from staff_users where auth_user_id = auth.uid() and active
$$;
revoke all on function app.current_org_ids() from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    grant usage on schema app to authenticated;
    grant execute on function app.current_org_ids() to authenticated;
  end if;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function app.current_org_ids() from anon;
  end if;
end $$;

do $$
declare t text;
begin
  foreach t in array array['staff_users','properties','units','tenants','contractors','lifespan_reference','tickets','ticket_events'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy org_members on %I for all using (org_id in (select app.current_org_ids())) with check (org_id in (select app.current_org_ids()))', t);
  end loop;
  foreach t in array array['ticket_attachments','ticket_triage','ticket_messages','work_orders','appointment_slots','approvals'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy org_members on %I for all using (ticket_id in (select id from tickets)) with check (ticket_id in (select id from tickets))', t);
  end loop;
end $$;

alter table organizations enable row level security;
create policy org_members on organizations for select using (id in (select app.current_org_ids()));

alter table property_contractors enable row level security;
create policy org_members on property_contractors for all
  using (property_id in (select id from properties)) with check (property_id in (select id from properties));

alter table ticket_status_transitions enable row level security;
create policy read_all on ticket_status_transitions for select using (true);
