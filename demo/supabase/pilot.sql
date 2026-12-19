-- Pilot-Schicht: Stammdaten, Benachrichtigungen, Pikett-Eskalation, Auswertung.
-- Setzt schema.sql und demo_setup.sql voraus. Alle Funktionen sind nur für die
-- Service-Rolle ausführbar; die Edge Functions "demo" und "pilot" rufen sie auf.
-- Ersetzt demo_purge und demo_create_ticket aus demo_setup.sql.

-- ---------------------------------------------------------------------------
-- Einstellungen der Verwaltung (in organizations.brand)
-- ---------------------------------------------------------------------------
create or replace function demo_setting(p_key text, p_fallback text) returns text language sql stable set search_path = public, pg_temp as
$$ select coalesce(nullif((select brand->>p_key from organizations where id = demo_org()), ''), p_fallback) $$;

create or replace function demo_site_url() returns text language sql stable set search_path = public, pg_temp as
$$ select regexp_replace(demo_setting('site_url', 'https://www.velox-kai.ch/demo/'), '/*$', '/') $$;

-- Liegenschaft zu einem Code vom QR-Aushang; ohne gültigen Code die zuerst angelegte
create or replace function demo_property(p_code text) returns uuid language sql stable set search_path = public, pg_temp as $$
  select coalesce(
    (select id from properties where org_id = demo_org() and qr_token = p_code),
    (select id from properties where org_id = demo_org() order by created_at, id limit 1))
$$;

-- Was die Mieter-Seite über eine Liegenschaft wissen darf
create or replace function demo_property_info(p_code text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'org', demo_setting('display_name', 'Muster Immobilien AG'),
    'address', p.street || ', ' || p.zip || ' ' || p.city,
    'code', p.qr_token,
    'known', coalesce(p.qr_token = p_code, false),
    'whatsapp', nullif(demo_setting('whatsapp_number', ''), ''),
    'units', (select coalesce(jsonb_agg(u.label order by u.label), '[]') from units u where u.property_id = p.id))
  from properties p where p.id = demo_property(p_code)
$$;

-- Löscht Demo-Tickets (alle oder älter als die Aufbewahrungsfrist; 0 Tage = nie) und gibt die Speicherpfade der Fotos zurück
create or replace function demo_purge(p_all boolean default false) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ids uuid[]; paths jsonb; n int; days int := greatest(coalesce(nullif(demo_setting('retention_days', '7'), '')::int, 7), 0);
begin
  select coalesce(array_agg(id), '{}') into ids from tickets
   where org_id = demo_org() and (p_all or (days > 0 and created_at < now() - make_interval(days => days)));
  select coalesce(jsonb_agg(storage_path), '[]') into paths from ticket_attachments where ticket_id = any(ids);
  update ticket_triage set duplicate_of = null where duplicate_of = any(ids);
  perform set_config('app.purge', 'on', true);
  delete from tickets where id = any(ids);
  get diagnostics n = row_count;
  perform set_config('app.purge', 'off', true);
  return jsonb_build_object('deleted', n, 'paths', paths);
end $$;

-- Legt eine Meldung an. p: id, text, room, unit_label, reporter_name, reporter_phone, channel, emergency_hint,
-- property_code (vom QR-Aushang), ai (oder null), photos [{path, caption}]
create or replace function demo_create_ticket(p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ai jsonb := nullif(p->'ai', 'null'::jsonb);
        tid uuid := (p->>'id')::uuid;
        ch intake_channel := coalesce(p->>'channel', 'widget')::intake_channel;
        pid uuid := demo_property(p->>'property_code');
        uid uuid; emergency boolean; t tickets; ph jsonb;
begin
  if not demo_rate_ok() then
    return jsonb_build_object('error', 'rate_limited');
  end if;
  if coalesce(length(p->>'text'), 0) < 3 then
    return jsonb_build_object('error', 'text_missing');
  end if;
  if pid is null then
    return jsonb_build_object('error', 'no_property');
  end if;
  select id into uid from units where property_id = pid and label = p->>'unit_label';
  emergency := coalesce((ai->>'is_emergency')::boolean, false) or coalesce((p->>'emergency_hint')::boolean, false);

  insert into tickets (id, org_id, number, property_id, unit_id, reporter_name, reporter_phone, room, channel, source_language,
                       original_text, german_text, title, is_emergency, emergency_type, urgency)
  values (tid, demo_org(), '', pid, uid, nullif(left(p->>'reporter_name', 80), ''),
          nullif(left(p->>'reporter_phone', 20), ''),
          nullif(left(p->>'room', 40), ''), ch, ai->>'source_language',
          left(p->>'text', 4000), ai->>'german_text', coalesce(ai->>'title', left(p->>'text', 60)),
          emergency, case when emergency then coalesce(nullif(ai->>'emergency_type', 'none'), 'gemeldet') end,
          case when emergency then 'emergency' else 'normal' end::ticket_urgency)
  returning * into t;

  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, to_status, reason)
  values (t.id, t.org_id, case when ch = 'phone_manual' then 'staff' else 'tenant' end::actor_type,
          case ch when 'whatsapp' then 'WhatsApp' when 'phone_manual' then 'Demo Bewirtschaftung' when 'qr' then 'QR-Code' else 'Demo-Widget' end,
          'ticket_created', 'new',
          case ch when 'whatsapp' then 'Meldung über WhatsApp' when 'phone_manual' then 'Anruf, von der Verwaltung erfasst' when 'qr' then 'Meldung über den QR-Code' else 'Meldung über das Demo-Widget' end);

  for ph in select * from jsonb_array_elements(coalesce(p->'photos', '[]')) loop
    insert into ticket_attachments (ticket_id, kind, storage_path, caption, uploaded_by)
    values (t.id, 'photo', ph->>'path', ph->>'caption', 'tenant');
  end loop;

  if ai is not null then
    insert into ticket_triage (ticket_id, agent_label, category, trade, urgency, is_emergency, responsibility,
                               cost_estimate_min, cost_estimate_max, self_help_tip, reasoning, confidence)
    values (t.id, 'intake-triage', ai->>'category', ai->>'trade', (ai->>'urgency')::ticket_urgency,
            (ai->>'is_emergency')::boolean, (ai->>'responsibility')::responsibility,
            (ai->>'cost_estimate_min')::numeric, (ai->>'cost_estimate_max')::numeric,
            ai->>'self_help_tip_german', coalesce(ai->>'reasoning', 'ohne Begründung'),
            least(greatest(coalesce((ai->>'confidence')::numeric, 0.5), 0), 1));
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
    values (t.id, t.org_id, 'agent', 'intake-triage', 'triage_proposed', left(coalesce(ai->>'reasoning', ''), 500));
  end if;

  if emergency then
    insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
    values (t.id, 'out', 'staff', 'internal', 'de', 'NOTFALL bei Ticket ' || t.number, 'NOTFALL bei Ticket ' || t.number, 'queued', 'emergency_alert', 'system', 'Demo', now());
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
    values (t.id, t.org_id, 'system', 'Demo', 'emergency_escalated', 'Notfall erkannt oder vom Mieter gemeldet');
  end if;

  return jsonb_build_object('number', t.number, 'token', t.public_token, 'is_emergency', t.is_emergency,
                            'alerted', exists (select 1 from escalations e where e.ticket_id = t.id));
end $$;

-- Der Mieter hinterlegt nach der Meldung freiwillig eine E-Mail-Adresse für Statusmeldungen
create or replace function demo_subscribe(p_token text, p_email text) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare n int; mail text := lower(btrim(coalesce(p_email, '')));
begin
  if mail !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$' or length(mail) > 200 then
    return jsonb_build_object('error', 'email_invalid');
  end if;
  update tickets set reporter_email = mail where public_token = p_token and org_id = demo_org() and status not in ('closed', 'cancelled');
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('error', 'not_found'); end if;
  return jsonb_build_object('subscribed', true);
end $$;

-- ---------------------------------------------------------------------------
-- Benachrichtigungen: Postausgang. Auslöser legen Nachrichten ab, die Edge Function "pilot" versendet sie.
-- ---------------------------------------------------------------------------
create table if not exists notifications (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations(id) on delete cascade,
  ticket_id      uuid references tickets(id) on delete cascade,
  kind           text not null,                                    -- z. B. work_order, status_update, question, emergency_alert
  audience       text not null check (audience in ('tenant', 'contractor', 'oncall')),
  recipient      text not null,                                    -- E-Mail-Adresse
  recipient_name text,
  language       text,                                             -- Sprache des Empfängers; Text steht auf Deutsch und wird beim Versand übersetzt
  subject        text not null,
  body           text not null,
  status         text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped')),
  attempts       int not null default 0,
  error          text,
  created_at     timestamptz not null default now(),
  sent_at        timestamptz
);
create index if not exists notifications_queue_idx on notifications (status, created_at);
alter table notifications enable row level security;

create table if not exists oncall_contacts (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,    -- leer = für alle Liegenschaften
  position    int not null default 1,                              -- Reihenfolge der Alarmierung
  name        text not null,
  email       text not null,
  phone       text,
  active      boolean not null default true
);
alter table oncall_contacts enable row level security;

create table if not exists escalations (
  id              uuid primary key default gen_random_uuid(),
  ticket_id       uuid not null references tickets(id) on delete cascade,
  contact_id      uuid references oncall_contacts(id) on delete set null,
  contact_name    text not null,
  step            int not null,
  token           text not null unique default replace(gen_random_uuid()::text, '-', ''),
  notified_at     timestamptz not null default now(),
  acknowledged_at timestamptz
);
create index if not exists escalations_ticket_idx on escalations (ticket_id, step);
alter table escalations enable row level security;

create or replace function demo_enqueue(p_ticket uuid, p_kind text, p_audience text, p_to text, p_name text, p_language text, p_subject text, p_body text)
returns void language sql set search_path = public, pg_temp as $$
  insert into notifications (org_id, ticket_id, kind, audience, recipient, recipient_name, language, subject, body)
  select demo_org(), p_ticket, p_kind, p_audience, lower(btrim(p_to)), p_name, p_language, left(p_subject, 200), p_body
   where coalesce(btrim(p_to), '') <> ''
$$;

-- Alarmiert die nächste Person der Pikett-Liste. Gibt false zurück, wenn niemand (mehr) da ist.
create or replace function demo_escalation_next(p_ticket uuid) returns boolean language plpgsql set search_path = public, pg_temp as $$
declare t tickets; c oncall_contacts; done int; tok text; addr text; unit text;
begin
  select * into t from tickets where id = p_ticket and org_id = demo_org();
  if not found then return false; end if;
  select count(*) into done from escalations where ticket_id = t.id;
  select * into c from oncall_contacts
   where org_id = t.org_id and active and (property_id is null or property_id = t.property_id)
   order by (property_id is null), position, name, id offset done limit 1;
  if not found then
    if done > 0 and not exists (select 1 from ticket_events where ticket_id = t.id and event_type = 'escalation_exhausted') then
      insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
      values (t.id, t.org_id, 'system', 'Pikett', 'escalation_exhausted', 'Niemand auf der Pikett-Liste hat den Notfall übernommen');
    end if;
    return false;
  end if;
  insert into escalations (ticket_id, contact_id, contact_name, step) values (t.id, c.id, c.name, done + 1) returning token into tok;
  select p.street || ', ' || p.zip || ' ' || p.city into addr from properties p where p.id = t.property_id;
  select label into unit from units where id = t.unit_id;
  perform demo_enqueue(t.id, 'emergency_alert', 'oncall', c.email, c.name, 'de',
    'NOTFALL ' || t.number || ': ' || coalesce(t.title, 'Schadensmeldung'),
    'Notfall bei ' || demo_setting('display_name', 'Muster Immobilien AG') || E'.\n\n'
    || coalesce(t.title, '') || E'\n' || concat_ws(', ', addr, unit, t.room) || E'\n\n'
    || coalesce(t.german_text, t.original_text) || E'\n\n'
    || 'Bitte bestätigen Sie, dass Sie den Notfall übernehmen: ' || demo_site_url() || 'ack.html?e=' || tok || E'\n\n'
    || 'Ohne Bestätigung wird nach ' || demo_setting('escalation_minutes', '10') || ' Minuten die nächste Person alarmiert.');
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
  values (t.id, t.org_id, 'system', 'Pikett', 'emergency_alerted', 'Alarm an ' || c.name || ' (Stufe ' || (done + 1) || ')');
  return true;
end $$;

-- Nachfassen: offene Notfälle ohne Übernahme gehen nach Ablauf der Frist an die nächste Person
create or replace function demo_escalation_tick() returns int language plpgsql set search_path = public, pg_temp as $$
declare r record; n int := 0; mins int := greatest(coalesce(nullif(demo_setting('escalation_minutes', '10'), '')::int, 10), 1);
begin
  for r in
    select t.id from tickets t
     where t.org_id = demo_org() and t.is_emergency and t.status = 'new'
       and exists (select 1 from escalations e where e.ticket_id = t.id)
       and not exists (select 1 from escalations e where e.ticket_id = t.id and e.acknowledged_at is not null)
       and not exists (select 1 from ticket_events v where v.ticket_id = t.id and v.event_type = 'escalation_exhausted')
       and (select max(e.notified_at) from escalations e where e.ticket_id = t.id) < now() - make_interval(mins => mins)
  loop
    if demo_escalation_next(r.id) then n := n + 1; end if;
  end loop;
  return n;
end $$;

-- Seite für die Pikett-Person: Notfall ansehen
create or replace function demo_escalation_get(p_token text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('number', t.number, 'title', t.title, 'text', coalesce(t.german_text, t.original_text),
                            'address', p.street || ', ' || p.zip || ' ' || p.city, 'unit', u.label, 'room', t.room,
                            'reporter_name', t.reporter_name, 'created_at', t.created_at, 'status', t.status,
                            'contact', e.contact_name, 'acknowledged_at', e.acknowledged_at,
                            'taken_by', (select x.contact_name from escalations x where x.ticket_id = t.id and x.acknowledged_at is not null order by x.acknowledged_at limit 1))
    from escalations e join tickets t on t.id = e.ticket_id join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
   where e.token = p_token and t.org_id = demo_org()
$$;

-- Die Pikett-Person übernimmt den Notfall
create or replace function demo_escalation_ack(p_token text) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare e escalations; t tickets;
begin
  select * into e from escalations where token = p_token for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  select * into t from tickets where id = e.ticket_id and org_id = demo_org();
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if e.acknowledged_at is null then
    update escalations set acknowledged_at = now() where id = e.id;
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
    values (t.id, t.org_id, 'staff', e.contact_name, 'emergency_acknowledged', 'Notfall übernommen von ' || e.contact_name);
  end if;
  return demo_escalation_get(p_token);
end $$;

-- Auslöser: Aus Einträgen im Verlauf werden Benachrichtigungen. Ein Fehler hier darf den Ablauf der Meldung nie stoppen.
create or replace function demo_notify_on_event() returns trigger language plpgsql set search_path = public, pg_temp as $$
declare t tickets; w record; org text; base text; addr text; unit text; status_link text; msg text; subj text;
begin
  if new.org_id <> demo_org() then return new; end if;
  begin
    select * into t from tickets where id = new.ticket_id;
    org := demo_setting('display_name', 'Muster Immobilien AG');
    base := demo_site_url();
    status_link := base || '?t=' || t.public_token || coalesce('&lang=' || nullif(left(t.source_language, 2), ''), '');

    if new.event_type = 'emergency_escalated' then
      perform demo_escalation_next(t.id);
    end if;

    if new.event_type = 'work_order_sent' then
      select o.access_token, o.cost_cap_chf, c.company, c.email, c.contact_name into w
        from work_orders o join contractors c on c.id = o.contractor_id where o.ticket_id = t.id order by o.created_at desc limit 1;
      select p.street || ', ' || p.zip || ' ' || p.city into addr from properties p where p.id = t.property_id;
      select label into unit from units where id = t.unit_id;
      perform demo_enqueue(t.id, 'work_order', 'contractor', w.email, coalesce(w.contact_name, w.company), 'de',
        case when t.is_emergency then 'NOTFALL: ' else '' end || 'Neuer Auftrag ' || t.number || ' von ' || org,
        'Guten Tag' || E'\n\n' || org || ' hat einen neuen Auftrag für Sie:' || E'\n\n'
        || coalesce(t.title, 'Schadensmeldung') || E'\n' || concat_ws(', ', addr, unit, t.room) || E'\n'
        || 'Kostendach: CHF ' || trim(to_char(w.cost_cap_chf, 'FM999G999G990')) || E'\n\n'
        || 'Details ansehen, annehmen und Termin wählen (ohne Login):' || E'\n' || base || 'order.html?o=' || w.access_token || E'\n\n'
        || 'Freundliche Grüsse' || E'\n' || org);
    end if;

    -- Statusmeldungen an den Mieter, sofern er eine Adresse hinterlegt hat
    if t.reporter_email is not null then
      msg := null;
      if new.event_type = 'question_asked' then
        subj := 'Rückfrage zu Ihrer Meldung ' || t.number;
        msg := 'Wir haben eine Rückfrage zu Ihrer Meldung:' || E'\n\n' || coalesce(new.reason, '') || E'\n\n' || 'Bitte antworten Sie hier:';
      elsif new.event_type = 'work_order_sent' then
        subj := 'Ihre Meldung ' || t.number || ': Handwerker beauftragt';
        msg := 'Wir haben ' || coalesce(w.company, 'einen Handwerker') || ' beauftragt. Sobald ein Termin feststeht, sehen Sie ihn hier:';
      elsif new.event_type = 'work_order_scheduled' then
        select o.scheduled_start, o.scheduled_end, c.company into w
          from work_orders o join contractors c on c.id = o.contractor_id where o.ticket_id = t.id and o.scheduled_start is not null order by o.created_at desc limit 1;
        subj := 'Ihre Meldung ' || t.number || ': Termin steht';
        msg := 'Der Termin steht: ' || to_char(w.scheduled_start at time zone 'Europe/Zurich', 'DD.MM.YYYY, HH24:MI')
               || ' bis ' || to_char(w.scheduled_end at time zone 'Europe/Zurich', 'HH24:MI') || ' Uhr, ' || w.company || '. Den aktuellen Stand sehen Sie hier:';
      elsif new.event_type = 'work_order_done' then
        subj := 'Ihre Meldung ' || t.number || ': Arbeit erledigt';
        msg := 'Der Handwerker hat die Arbeit als erledigt gemeldet. Den Stand sehen Sie hier:';
      elsif new.event_type = 'ticket_cancelled' then
        subj := 'Ihre Meldung ' || t.number || ' wurde storniert';
        msg := 'Ihre Meldung wurde storniert.' || coalesce(' Grund: ' || nullif(new.reason, ''), '') || ' Details sehen Sie hier:';
      end if;
      if msg is not null then
        perform demo_enqueue(t.id, case when new.event_type = 'question_asked' then 'question' else 'status_update' end, 'tenant',
          t.reporter_email, t.reporter_name, coalesce(t.source_language, 'de'), subj,
          'Guten Tag' || E'\n\n' || msg || E'\n' || status_link || E'\n\n' || 'Freundliche Grüsse' || E'\n' || org);
      end if;
    end if;
  exception when others then
    raise warning 'demo_notify_on_event: %', sqlerrm;
  end;
  return new;
end $$;

drop trigger if exists demo_notify on ticket_events;
create trigger demo_notify after insert on ticket_events for each row execute function demo_notify_on_event();

-- Holt bis zu p_limit wartende Nachrichten zum Versand und zählt den Versuch. Ältere als eine Stunde verfallen.
create or replace function demo_outbox_take(p_limit int default 10) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare out jsonb;
begin
  update notifications set status = 'skipped', error = 'Nicht innert einer Stunde versendet'
   where org_id = demo_org() and status = 'queued' and created_at < now() - interval '1 hour';
  with picked as (
    select id from notifications where org_id = demo_org() and status = 'queued' and attempts < 3
     order by (kind = 'emergency_alert') desc, created_at limit greatest(least(p_limit, 20), 1) for update skip locked
  ), upd as (
    update notifications n set attempts = n.attempts + 1 from picked where n.id = picked.id
    returning n.id, n.kind, n.audience, n.recipient, n.recipient_name, n.language, n.subject, n.body
  )
  select coalesce(jsonb_agg(to_jsonb(upd)), '[]') into out from upd;
  return out;
end $$;

create or replace function demo_outbox_result(p_id uuid, p_status text, p_error text) returns void language sql set search_path = public, pg_temp as $$
  update notifications set status = case when p_status = 'failed' and attempts < 3 then 'queued' else p_status end,
                           error = left(p_error, 300), sent_at = case when p_status = 'sent' then now() end
   where id = p_id and org_id = demo_org()
$$;

-- ---------------------------------------------------------------------------
-- Stammdaten: Zuordnung Handwerker zu Liegenschaften
-- ---------------------------------------------------------------------------
-- Jeder aktive Handwerker gilt mit seinen Gewerken für alle Liegenschaften der Verwaltung
create or replace function demo_sync_assignments() returns void language plpgsql set search_path = public, pg_temp as $$
begin
  delete from property_contractors pc using properties p
   where pc.property_id = p.id and p.org_id = demo_org()
     and not exists (select 1 from contractors c where c.id = pc.contractor_id and c.active and pc.trade = any(c.trades));
  insert into property_contractors (property_id, contractor_id, trade, priority, has_contract)
  select p.id, c.id, tr, 1, false
    from properties p join contractors c on c.org_id = p.org_id and c.active, unnest(c.trades) tr
   where p.org_id = demo_org()
  on conflict do nothing;
end $$;

-- Alles, was die Verwaltungsseite braucht
create or replace function demo_admin_get() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'settings', (select jsonb_build_object('display_name', demo_setting('display_name', 'Muster Immobilien AG'), 'site_url', demo_site_url(),
                                           'whatsapp_number', demo_setting('whatsapp_number', ''), 'escalation_minutes', demo_setting('escalation_minutes', '10'),
                                           'retention_days', demo_setting('retention_days', '7'))),
    'properties', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'street', p.street, 'zip', p.zip, 'city', p.city, 'owner_name', p.owner_name,
                                    'code', p.qr_token, 'tickets', (select count(*) from tickets t where t.property_id = p.id),
                                    'units', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'label', u.label) order by u.label), '[]') from units u where u.property_id = p.id))
                                   order by p.street, p.zip), '[]') from properties p where p.org_id = demo_org()),
    'contractors', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'company', c.company, 'contact_name', c.contact_name, 'email', c.email, 'phone', c.phone,
                                     'trades', c.trades, 'active', c.active, 'orders', (select count(*) from work_orders w where w.contractor_id = c.id)) order by c.company), '[]')
                      from contractors c where c.org_id = demo_org()),
    'oncall', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'property_id', o.property_id, 'position', o.position, 'name', o.name, 'email', o.email, 'phone', o.phone, 'active', o.active)
                                order by (o.property_id is null), o.position, o.name), '[]') from oncall_contacts o where o.org_id = demo_org()),
    'team', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'email', s.email, 'role', s.role, 'active', s.active, 'has_login', s.auth_user_id is not null) order by s.name), '[]')
               from staff_users s where s.org_id = demo_org()),
    'outbox', (select coalesce(jsonb_agg(x order by x->>'created_at' desc), '[]') from (
                 select jsonb_build_object('id', n.id, 'kind', n.kind, 'audience', n.audience, 'recipient', n.recipient, 'subject', n.subject, 'body', n.body,
                                           'status', n.status, 'error', n.error, 'created_at', n.created_at, 'sent_at', n.sent_at, 'number', t.number) x
                   from notifications n left join tickets t on t.id = n.ticket_id where n.org_id = demo_org() order by n.created_at desc limit 40) q))
$$;

-- ---------------------------------------------------------------------------
-- Auswertung
-- ---------------------------------------------------------------------------
create or replace function demo_stats(p_days int default 90) returns jsonb language sql stable set search_path = public, pg_temp as $$
  with tk as (
    select t.*, t.channel in ('widget', 'qr', 'voicebot', 'email_parser', 'whatsapp') as digital,
           (select min(w.sent_at) from work_orders w where w.ticket_id = t.id) as dispatched_at,
           (select min(w.completed_at) from work_orders w where w.ticket_id = t.id) as done_at
      from tickets t
     where t.org_id = demo_org() and t.status <> 'duplicate' and t.created_at > now() - make_interval(days => greatest(least(p_days, 730), 1))
  ), med as (
    select percentile_cont(0.5) within group (order by extract(epoch from triage_confirmed_at - created_at) / 3600) filter (where triage_confirmed_at is not null) as to_triage,
           percentile_cont(0.5) within group (order by extract(epoch from dispatched_at - created_at) / 3600) filter (where dispatched_at is not null) as to_dispatch,
           percentile_cont(0.5) within group (order by extract(epoch from done_at - created_at) / 3600) filter (where done_at is not null) as to_done,
           percentile_cont(0.5) within group (order by extract(epoch from closed_at - created_at) / 3600) filter (where closed_at is not null and status = 'closed') as to_close
      from tk
  )
  select jsonb_build_object(
    'days', p_days,
    'total', (select count(*) from tk),
    'digital', (select count(*) from tk where digital),
    'emergencies', (select count(*) from tk where is_emergency),
    'open', (select count(*) from tk where status not in ('closed', 'cancelled')),
    'foreign_language', (select count(*) from tk where source_language is not null and source_language !~* '^de'),
    'weeks', (select coalesce(jsonb_agg(jsonb_build_object('week', w, 'total', n, 'digital', d) order by w), '[]')
                from (select date_trunc('week', created_at at time zone 'Europe/Zurich')::date w, count(*) n, count(*) filter (where digital) d from tk group by 1) x),
    'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) n from tk group by channel) x),
    'languages', (select coalesce(jsonb_agg(jsonb_build_object('language', l, 'n', n) order by n desc, l), '[]')
                    from (select lower(left(coalesce(source_language, '?'), 2)) l, count(*) n from tk group by 1) x),
    'hours', (select jsonb_build_object('to_triage', round(to_triage::numeric, 1), 'to_dispatch', round(to_dispatch::numeric, 1),
                                        'to_done', round(to_done::numeric, 1), 'to_close', round(to_close::numeric, 1)) from med),
    'categories', (select coalesce(jsonb_agg(jsonb_build_object('category', c, 'n', n, 'orders', o, 'cost_sum', s, 'cost_avg', a) order by n desc, c), '[]')
                     from (select coalesce(tk.category, (select g.category from ticket_triage g where g.ticket_id = tk.id order by g.created_at desc limit 1), 'nicht eingestuft') c,
                                  count(distinct tk.id) n, count(w.id) filter (where w.invoiced_amount_chf is not null) o,
                                  coalesce(sum(w.invoiced_amount_chf), 0) s, round(avg(w.invoiced_amount_chf), 2) a
                             from tk left join work_orders w on w.ticket_id = tk.id and w.status = 'done' group by 1) x))
$$;

-- ---------------------------------------------------------------------------
-- Rechte
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array['demo_setting(text, text)', 'demo_site_url()', 'demo_property(text)', 'demo_property_info(text)', 'demo_subscribe(text, text)',
    'demo_enqueue(uuid, text, text, text, text, text, text, text)', 'demo_escalation_next(uuid)', 'demo_escalation_tick()', 'demo_escalation_get(text)',
    'demo_escalation_ack(text)', 'demo_notify_on_event()', 'demo_outbox_take(int)', 'demo_outbox_result(uuid, text, text)', 'demo_sync_assignments()',
    'demo_admin_get()', 'demo_stats(int)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table notifications, oncall_contacts, escalations from anon, authenticated;
  end if;
end $$;
