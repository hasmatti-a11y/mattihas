-- Demo-Aufbau für die öffentliche Demo der Schadensmeldung.
-- Setzt docs/schadensmeldung/schema.sql voraus. Alle Funktionen sind nur für die
-- Service-Rolle ausführbar; die Edge Function "demo" ruft sie auf.

alter table ticket_triage add column if not exists trade text;

-- Löschen von Protokolleinträgen nur im Rahmen der Demo-Bereinigung zulassen
create or replace function ticket_events_immutable() returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op = 'DELETE' and coalesce(current_setting('app.purge', true), '') = 'on' then
    return old;
  end if;
  raise exception 'ticket_events ist nur zum Anhängen';
end $$;

-- Stammdaten der Demo-Verwaltung
insert into organizations (id, name, slug, auto_dispatch_limit_chf, emergency_phone)
values ('d0000000-0000-4000-8000-000000000001', 'Muster Immobilien AG (Demo)', 'demo', 0, null)
on conflict (id) do nothing;

insert into staff_users (id, org_id, name, email, role)
values ('d0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000001', 'Demo Bewirtschaftung', 'demo@example.com', 'manager')
on conflict (id) do nothing;

insert into properties (id, org_id, name, street, zip, city, caretaker_id)
values ('d0000000-0000-4000-8000-000000000010', 'd0000000-0000-4000-8000-000000000001', 'Demo-Liegenschaft', 'Musterweg 12', '8400', 'Winterthur', 'd0000000-0000-4000-8000-000000000002')
on conflict (id) do nothing;

insert into units (org_id, property_id, label)
select 'd0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000010', l
from unnest(array['EG', '1. OG links', '1. OG rechts', '2. OG links', '2. OG rechts', '3. OG links', '3. OG rechts']) l
on conflict (property_id, label) do nothing;

insert into contractors (id, org_id, company, email, trades, preferred_channel) values
  ('d0000000-0000-4000-8000-000000000021', 'd0000000-0000-4000-8000-000000000001', 'Sanitär Muster GmbH', 'sanitaer@example.com', '{sanitaer}', 'email'),
  ('d0000000-0000-4000-8000-000000000022', 'd0000000-0000-4000-8000-000000000001', 'Heizung Muster AG', 'heizung@example.com', '{heizung}', 'email'),
  ('d0000000-0000-4000-8000-000000000023', 'd0000000-0000-4000-8000-000000000001', 'Elektro Muster AG', 'elektro@example.com', '{elektro}', 'email'),
  ('d0000000-0000-4000-8000-000000000024', 'd0000000-0000-4000-8000-000000000001', 'Hausgeräte Muster AG', 'geraete@example.com', '{geraete}', 'email'),
  ('d0000000-0000-4000-8000-000000000025', 'd0000000-0000-4000-8000-000000000001', 'Schreinerei Muster GmbH', 'schreiner@example.com', '{schreiner,schluessel}', 'email'),
  ('d0000000-0000-4000-8000-000000000026', 'd0000000-0000-4000-8000-000000000001', 'Hauswartung Muster', 'hauswart@example.com', '{allgemein,schaedling,lift}', 'email')
on conflict (id) do nothing;

insert into property_contractors (property_id, contractor_id, trade, priority, has_contract)
select 'd0000000-0000-4000-8000-000000000010', c.id, t, 1, true
from contractors c, unnest(c.trades) t
where c.org_id = 'd0000000-0000-4000-8000-000000000001'
on conflict do nothing;

create or replace function demo_org() returns uuid language sql immutable set search_path = public, pg_temp as
$$ select 'd0000000-0000-4000-8000-000000000001'::uuid $$;

-- Höchstens 30 Meldungen pro Stunde über die ganze Demo
create or replace function demo_rate_ok() returns boolean language sql stable set search_path = public, pg_temp as
$$ select count(*) < 30 from tickets where org_id = demo_org() and created_at > now() - interval '1 hour' $$;

-- Löscht Demo-Tickets (alle oder älter als 7 Tage) und gibt die Speicherpfade der Fotos zurück
create or replace function demo_purge(p_all boolean default false) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ids uuid[]; paths jsonb; n int;
begin
  select coalesce(array_agg(id), '{}') into ids from tickets
   where org_id = demo_org() and (p_all or created_at < now() - interval '7 days');
  select coalesce(jsonb_agg(storage_path), '[]') into paths from ticket_attachments where ticket_id = any(ids);
  update ticket_triage set duplicate_of = null where duplicate_of = any(ids);
  perform set_config('app.purge', 'on', true);
  delete from tickets where id = any(ids);
  get diagnostics n = row_count;
  perform set_config('app.purge', 'off', true);
  return jsonb_build_object('deleted', n, 'paths', paths);
end $$;

-- Legt eine Meldung an. p: id, text, room, unit_label, reporter_name, channel, emergency_hint, ai (oder null), photos [{path, caption}]
create or replace function demo_create_ticket(p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ai jsonb := nullif(p->'ai', 'null'::jsonb);
        tid uuid := (p->>'id')::uuid;
        uid uuid; emergency boolean; t tickets; ph jsonb;
begin
  if not demo_rate_ok() then
    return jsonb_build_object('error', 'rate_limited');
  end if;
  if coalesce(length(p->>'text'), 0) < 3 then
    return jsonb_build_object('error', 'text_missing');
  end if;
  select id into uid from units where property_id = 'd0000000-0000-4000-8000-000000000010' and label = p->>'unit_label';
  emergency := coalesce((ai->>'is_emergency')::boolean, false) or coalesce((p->>'emergency_hint')::boolean, false);

  insert into tickets (id, org_id, number, property_id, unit_id, reporter_name, room, channel, source_language,
                       original_text, german_text, title, is_emergency, emergency_type, urgency)
  values (tid, demo_org(), '', 'd0000000-0000-4000-8000-000000000010', uid, nullif(left(p->>'reporter_name', 80), ''),
          nullif(left(p->>'room', 40), ''), coalesce(p->>'channel', 'widget')::intake_channel, ai->>'source_language',
          left(p->>'text', 4000), ai->>'german_text', coalesce(ai->>'title', left(p->>'text', 60)),
          emergency, case when emergency then coalesce(nullif(ai->>'emergency_type', 'none'), 'gemeldet') end,
          case when emergency then 'emergency' else 'normal' end::ticket_urgency)
  returning * into t;

  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, to_status, reason)
  values (t.id, t.org_id, 'tenant', 'Demo-Widget', 'ticket_created', 'new', 'Meldung über das Demo-Widget');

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

  return jsonb_build_object('number', t.number, 'token', t.public_token, 'is_emergency', t.is_emergency);
end $$;

create or replace function demo_status(p_token text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('number', t.number, 'title', t.title, 'status', t.status, 'is_emergency', t.is_emergency,
                            'created_at', t.created_at, 'updated_at', t.updated_at,
                            'contractor', (select c.company from work_orders w join contractors c on c.id = w.contractor_id
                                            where w.ticket_id = t.id order by w.created_at desc limit 1))
    from tickets t where t.public_token = p_token and t.org_id = demo_org()
$$;

create or replace function demo_backoffice_list() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) n from tickets where org_id = demo_org() group by channel) c),
    'tickets', coalesce((select jsonb_agg(x order by (x->>'is_emergency')::boolean desc, x->>'created_at' desc) from (
      select jsonb_build_object(
        'id', t.id, 'number', t.number, 'title', t.title, 'status', t.status, 'urgency', t.urgency, 'is_emergency', t.is_emergency,
        'emergency_type', t.emergency_type, 'channel', t.channel, 'room', t.room, 'reporter_name', t.reporter_name,
        'unit', u.label, 'address', p.street || ', ' || p.zip || ' ' || p.city, 'source_language', t.source_language,
        'original_text', t.original_text, 'german_text', t.german_text, 'category', t.category,
        'triage_confirmed', t.triage_confirmed_at is not null, 'created_at', t.created_at,
        'triage', (select to_jsonb(g) - 'ticket_id' - 'decided_by' from ticket_triage g where g.ticket_id = t.id order by g.created_at desc limit 1),
        'photos', (select coalesce(jsonb_agg(jsonb_build_object('path', a.storage_path, 'caption', a.caption) order by a.created_at), '[]') from ticket_attachments a where a.ticket_id = t.id),
        'work_order', (select jsonb_build_object('contractor', c.company, 'status', w.status, 'cost_cap_chf', w.cost_cap_chf) from work_orders w join contractors c on c.id = w.contractor_id where w.ticket_id = t.id order by w.created_at desc limit 1),
        'suggested_contractor', (select c.company from ticket_triage g join property_contractors pc on pc.property_id = t.property_id and pc.trade = g.trade join contractors c on c.id = pc.contractor_id
                                  where g.ticket_id = t.id order by g.created_at desc, pc.priority limit 1)
      ) x
      from tickets t join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
      where t.org_id = demo_org() order by t.created_at desc limit 50) s), '[]'))
$$;

-- Eine Person bestätigt den Einstufungsvorschlag
create or replace function demo_backoffice_confirm(p_ticket uuid) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare g ticket_triage; t tickets;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'new' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  select * into g from ticket_triage where ticket_id = t.id order by created_at desc limit 1;
  if not found then return jsonb_build_object('error', 'no_triage'); end if;
  update tickets set status = 'triaged', category = g.category,
         urgency = case when is_emergency then 'emergency' else coalesce(g.urgency, urgency) end,
         responsibility = coalesce(g.responsibility, responsibility),
         cost_estimate_min = g.cost_estimate_min, cost_estimate_max = g.cost_estimate_max,
         triage_confirmed_by = 'd0000000-0000-4000-8000-000000000002', triage_confirmed_at = now()
   where id = t.id;
  update ticket_triage set status = 'accepted', decided_by = 'd0000000-0000-4000-8000-000000000002', decided_at = now() where id = g.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'triage_confirmed', 'new', 'triaged', 'Einstufung im Demo-Backoffice bestätigt');
  return jsonb_build_object('status', 'triaged');
end $$;

-- Eine Person beauftragt den vorgeschlagenen Handwerker (Demo: kein Versand)
create or replace function demo_backoffice_dispatch(p_ticket uuid) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; g ticket_triage; cid uuid; cname text; cap numeric;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'triaged' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  select * into g from ticket_triage where ticket_id = t.id order by created_at desc limit 1;
  select c.id, c.company into cid, cname from property_contractors pc join contractors c on c.id = pc.contractor_id
   where pc.property_id = t.property_id and pc.trade in (g.trade, 'allgemein')
   order by (pc.trade = g.trade) desc, pc.priority limit 1;
  if cid is null then return jsonb_build_object('error', 'no_contractor'); end if;
  cap := coalesce(t.cost_estimate_max, 500);
  insert into work_orders (ticket_id, contractor_id, status, instructions, cost_cap_chf, sent_via, sent_at, created_by_type, created_by_label)
  values (t.id, cid, 'sent', coalesce(t.german_text, t.original_text), cap, 'email', now(), 'staff', 'Demo Bewirtschaftung');
  insert into ticket_messages (ticket_id, direction, party, contractor_id, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
  values (t.id, 'out', 'contractor', cid, 'email', 'de', coalesce(t.german_text, t.original_text), coalesce(t.german_text, t.original_text), 'queued', 'work_order', 'staff', 'Demo Bewirtschaftung', now());
  update tickets set status = 'dispatched' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'work_order_sent', 'triaged', 'dispatched', 'Auftrag an ' || cname || ' (Demo, kein Versand)');
  return jsonb_build_object('status', 'dispatched', 'contractor', cname, 'cost_cap_chf', cap);
end $$;

-- Nur die Service-Rolle darf die Demo-Funktionen ausführen
do $$
declare f text;
begin
  foreach f in array array['demo_org()', 'demo_rate_ok()', 'demo_purge(boolean)', 'demo_create_ticket(jsonb)', 'demo_status(text)',
                           'demo_backoffice_list()', 'demo_backoffice_confirm(uuid)', 'demo_backoffice_dispatch(uuid)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Handwerker-Auftragsseite und Abschluss (ersetzt die früheren Fassungen von
-- demo_status, demo_backoffice_list und demo_backoffice_dispatch weiter oben)
-- ---------------------------------------------------------------------------
create or replace function demo_status(p_token text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('number', t.number, 'title', t.title, 'status', t.status, 'is_emergency', t.is_emergency,
                            'created_at', t.created_at, 'updated_at', t.updated_at,
                            'contractor', w.company, 'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end)
    from tickets t
    left join lateral (select c.company, o.scheduled_start, o.scheduled_end from work_orders o join contractors c on c.id = o.contractor_id
                        where o.ticket_id = t.id and o.status not in ('declined', 'cancelled') order by o.created_at desc limit 1) w on true
   where t.public_token = p_token and t.org_id = demo_org()
$$;

create or replace function demo_backoffice_list() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) n from tickets where org_id = demo_org() group by channel) c),
    'tickets', coalesce((select jsonb_agg(x order by (x->>'is_emergency')::boolean desc, x->>'created_at' desc) from (
      select jsonb_build_object(
        'id', t.id, 'number', t.number, 'title', t.title, 'status', t.status, 'urgency', t.urgency, 'is_emergency', t.is_emergency,
        'emergency_type', t.emergency_type, 'channel', t.channel, 'room', t.room, 'reporter_name', t.reporter_name,
        'unit', u.label, 'address', p.street || ', ' || p.zip || ' ' || p.city, 'source_language', t.source_language,
        'original_text', t.original_text, 'german_text', t.german_text, 'category', t.category,
        'triage_confirmed', t.triage_confirmed_at is not null, 'created_at', t.created_at,
        'triage', (select to_jsonb(g) - 'ticket_id' - 'decided_by' from ticket_triage g where g.ticket_id = t.id order by g.created_at desc limit 1),
        'photos', (select coalesce(jsonb_agg(jsonb_build_object('path', a.storage_path, 'caption', a.caption) order by a.created_at), '[]') from ticket_attachments a where a.ticket_id = t.id),
        'work_order', (select jsonb_build_object('contractor', c.company, 'status', w.status, 'cost_cap_chf', w.cost_cap_chf, 'token', w.access_token,
                                                 'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end,
                                                 'completion_note', w.completion_note, 'invoiced_amount_chf', w.invoiced_amount_chf)
                         from work_orders w join contractors c on c.id = w.contractor_id where w.ticket_id = t.id order by w.created_at desc limit 1),
        'pending_approval', (select a.reason from approvals a where a.ticket_id = t.id and a.status = 'pending' order by a.created_at desc limit 1),
        'suggested_contractor', (select c.company from ticket_triage g join property_contractors pc on pc.property_id = t.property_id and pc.trade in (g.trade, 'allgemein') join contractors c on c.id = pc.contractor_id
                                  where g.ticket_id = t.id and not exists (select 1 from work_orders d where d.ticket_id = t.id and d.contractor_id = c.id and d.status = 'declined')
                                  order by g.created_at desc, (pc.trade = g.trade) desc, pc.priority limit 1)
      ) x
      from tickets t join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
      where t.org_id = demo_org() order by t.created_at desc limit 50) s), '[]'))
$$;

-- Eine Person beauftragt den vorgeschlagenen Handwerker (Demo: kein Versand; der Auftrag ist über seinen Link erreichbar)
create or replace function demo_backoffice_dispatch(p_ticket uuid) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; g ticket_triage; cid uuid; cname text; cap numeric; tok text;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'triaged' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  select * into g from ticket_triage where ticket_id = t.id order by created_at desc limit 1;
  -- Wer diesen Auftrag schon abgelehnt hat, wird nicht nochmals angefragt
  select c.id, c.company into cid, cname from property_contractors pc join contractors c on c.id = pc.contractor_id
   where pc.property_id = t.property_id and pc.trade in (g.trade, 'allgemein')
     and not exists (select 1 from work_orders d where d.ticket_id = t.id and d.contractor_id = c.id and d.status = 'declined')
   order by (pc.trade = g.trade) desc, pc.priority limit 1;
  if cid is null then return jsonb_build_object('error', 'no_contractor'); end if;
  cap := coalesce(t.cost_estimate_max, 500);
  insert into work_orders (ticket_id, contractor_id, status, instructions, cost_cap_chf, sent_via, sent_at, created_by_type, created_by_label)
  values (t.id, cid, 'sent', coalesce(t.german_text, t.original_text), cap, 'email', now(), 'staff', 'Demo Bewirtschaftung')
  returning access_token into tok;
  insert into ticket_messages (ticket_id, direction, party, contractor_id, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
  values (t.id, 'out', 'contractor', cid, 'email', 'de', coalesce(t.german_text, t.original_text), coalesce(t.german_text, t.original_text), 'queued', 'work_order', 'staff', 'Demo Bewirtschaftung', now());
  update tickets set status = 'dispatched' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'work_order_sent', 'triaged', 'dispatched', 'Auftrag an ' || cname || ' (Demo, kein Versand)');
  return jsonb_build_object('status', 'dispatched', 'contractor', cname, 'cost_cap_chf', cap, 'token', tok);
end $$;

-- Eine Person schliesst eine erledigte Meldung ab
create or replace function demo_backoffice_close(p_ticket uuid) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'done' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  update approvals set status = 'approved', decided_by = 'd0000000-0000-4000-8000-000000000002', decided_at = now() where ticket_id = t.id and status = 'pending';
  update tickets set status = 'closed' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'ticket_closed', 'done', 'closed', 'Im Demo-Backoffice abgeschlossen');
  return jsonb_build_object('status', 'closed');
end $$;

-- Auftragsseite des Handwerkers: lesen über den Zugriffstoken des Auftrags
create or replace function demo_order_get(p_token text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'ticket_id', t.id, 'number', t.number, 'title', t.title, 'text', coalesce(t.german_text, t.original_text), 'is_emergency', t.is_emergency,
    'address', p.street || ', ' || p.zip || ' ' || p.city, 'unit', u.label, 'room', t.room, 'category', t.category,
    'contractor', c.company, 'status', w.status, 'cost_cap_chf', w.cost_cap_chf,
    'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end,
    'completion_note', w.completion_note, 'invoiced_amount_chf', w.invoiced_amount_chf,
    'photos', (select coalesce(jsonb_agg(jsonb_build_object('path', a.storage_path, 'caption', a.caption) order by a.created_at), '[]') from ticket_attachments a where a.ticket_id = t.id))
    from work_orders w join tickets t on t.id = w.ticket_id join properties p on p.id = t.property_id
    join contractors c on c.id = w.contractor_id left join units u on u.id = t.unit_id
   where w.access_token = p_token and t.org_id = demo_org()
$$;

-- Antwort des Handwerkers. p: action (accept | decline | done), starts_at, ends_at, note, amount_chf, photo_path
create or replace function demo_order_respond(p_token text, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare w work_orders; t tickets; cname text; act text := p->>'action'; s timestamptz; e timestamptz; amount numeric;
begin
  perform set_config('app.actor_type', 'contractor', true);
  select o.* into w from work_orders o join tickets k on k.id = o.ticket_id where o.access_token = p_token and k.org_id = demo_org() for update of o;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  select * into t from tickets where id = w.ticket_id for update;
  select company into cname from contractors where id = w.contractor_id;

  if act = 'accept' then
    if w.status <> 'sent' or t.status <> 'dispatched' then return jsonb_build_object('error', 'wrong_status', 'status', w.status); end if;
    s := (p->>'starts_at')::timestamptz; e := (p->>'ends_at')::timestamptz;
    if s is null or e is null or e <= s or s < now() - interval '1 hour' or s > now() + interval '30 days' or e - s > interval '12 hours' then
      return jsonb_build_object('error', 'slot_invalid');
    end if;
    update work_orders set status = 'scheduled', responded_at = now(), scheduled_start = s, scheduled_end = e where id = w.id;
    insert into appointment_slots (ticket_id, starts_at, ends_at, proposed_by, work_order_id) values (t.id, s, e, 'contractor', w.id);
    update tickets set status = 'scheduled' where id = t.id;
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
    values (t.id, t.org_id, 'contractor', cname, 'work_order_scheduled', 'dispatched', 'scheduled', 'Auftrag angenommen, Termin gewählt');
    return jsonb_build_object('status', 'scheduled');

  elsif act = 'decline' then
    if w.status <> 'sent' or t.status <> 'dispatched' then return jsonb_build_object('error', 'wrong_status', 'status', w.status); end if;
    update work_orders set status = 'declined', responded_at = now() where id = w.id;
    update tickets set status = 'triaged' where id = t.id;
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
    values (t.id, t.org_id, 'contractor', cname, 'work_order_declined', 'dispatched', 'triaged', 'Auftrag abgelehnt');
    return jsonb_build_object('status', 'declined');

  elsif act = 'done' then
    if w.status <> 'scheduled' or t.status <> 'scheduled' then return jsonb_build_object('error', 'wrong_status', 'status', w.status); end if;
    amount := nullif(p->>'amount_chf', '')::numeric;
    if amount is not null and (amount < 0 or amount > 100000) then return jsonb_build_object('error', 'amount_invalid'); end if;
    update work_orders set status = 'done', completed_at = now(), completion_note = nullif(left(p->>'note', 1000), ''), invoiced_amount_chf = amount where id = w.id;
    if p->>'photo_path' is not null then
      insert into ticket_attachments (ticket_id, kind, storage_path, caption, uploaded_by) values (t.id, 'photo', p->>'photo_path', 'Nachher', 'contractor');
    end if;
    update tickets set status = 'done' where id = t.id;
    insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
    values (t.id, t.org_id, 'contractor', cname, 'work_order_done', 'scheduled', 'done', 'Arbeit als erledigt gemeldet');
    if amount is not null and amount > w.cost_cap_chf then
      insert into approvals (ticket_id, work_order_id, kind, reason, amount_chf, requested_by, requested_label)
      values (t.id, w.id, 'cost_over_cap', 'Betrag CHF ' || round(amount) || ' liegt über dem Kostendach CHF ' || round(w.cost_cap_chf), amount, 'contractor', cname);
      return jsonb_build_object('status', 'done', 'over_cap', true);
    end if;
    return jsonb_build_object('status', 'done', 'over_cap', false);
  end if;
  return jsonb_build_object('error', 'unknown_action');
exception when invalid_datetime_format or datetime_field_overflow or invalid_text_representation then
  return jsonb_build_object('error', 'input_invalid');
end $$;

do $$
declare f text;
begin
  foreach f in array array['demo_backoffice_close(uuid)', 'demo_order_get(text)', 'demo_order_respond(text, jsonb)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Backoffice: Einstufung anpassen, Notizen, Verlauf (ersetzt demo_backoffice_list weiter oben)
-- ---------------------------------------------------------------------------
create or replace function demo_backoffice_list() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) n from tickets where org_id = demo_org() group by channel) c),
    'tickets', coalesce((select jsonb_agg(x order by (x->>'is_emergency')::boolean desc, x->>'created_at' desc) from (
      select jsonb_build_object(
        'id', t.id, 'number', t.number, 'title', t.title, 'status', t.status, 'urgency', t.urgency, 'is_emergency', t.is_emergency,
        'emergency_type', t.emergency_type, 'channel', t.channel, 'room', t.room, 'reporter_name', t.reporter_name,
        'unit', u.label, 'address', p.street || ', ' || p.zip || ' ' || p.city, 'source_language', t.source_language,
        'original_text', t.original_text, 'german_text', t.german_text, 'category', t.category, 'responsibility', t.responsibility,
        'triage_confirmed', t.triage_confirmed_at is not null, 'created_at', t.created_at, 'updated_at', t.updated_at,
        'triage', (select to_jsonb(g) - 'ticket_id' - 'decided_by' from ticket_triage g where g.ticket_id = t.id order by g.created_at desc, g.id desc limit 1),
        'photos', (select coalesce(jsonb_agg(jsonb_build_object('path', a.storage_path, 'caption', a.caption) order by a.created_at), '[]') from ticket_attachments a where a.ticket_id = t.id),
        'work_order', (select jsonb_build_object('contractor', c.company, 'status', w.status, 'cost_cap_chf', w.cost_cap_chf, 'token', w.access_token,
                                                 'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end,
                                                 'completion_note', w.completion_note, 'invoiced_amount_chf', w.invoiced_amount_chf)
                         from work_orders w join contractors c on c.id = w.contractor_id where w.ticket_id = t.id order by w.created_at desc limit 1),
        'pending_approval', (select a.reason from approvals a where a.ticket_id = t.id and a.status = 'pending' order by a.created_at desc limit 1),
        'suggested_contractor', (select c.company from ticket_triage g join property_contractors pc on pc.property_id = t.property_id and pc.trade in (g.trade, 'allgemein') join contractors c on c.id = pc.contractor_id
                                  where g.id = (select id from ticket_triage where ticket_id = t.id order by created_at desc, id desc limit 1)
                                    and not exists (select 1 from work_orders d where d.ticket_id = t.id and d.contractor_id = c.id and d.status = 'declined')
                                  order by (pc.trade = g.trade) desc, pc.priority limit 1),
        'notes', (select coalesce(jsonb_agg(jsonb_build_object('body', m.body_original, 'author', m.author_label, 'created_at', m.created_at) order by m.created_at), '[]')
                    from ticket_messages m where m.ticket_id = t.id and m.direction = 'note'),
        'events', (select coalesce(jsonb_agg(jsonb_build_object('type', e.event_type, 'actor', e.actor_label, 'actor_type', e.actor_type, 'reason', e.reason, 'created_at', e.created_at) order by e.id), '[]')
                     from (select * from ticket_events where ticket_id = t.id order by id desc limit 30) e)
      ) x
      from tickets t join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
      where t.org_id = demo_org() order by t.created_at desc limit 80) s), '[]'))
$$;

-- Eine Person bestätigt die Einstufung mit eigenen Werten oder passt sie nachträglich an.
-- p: category, trade, urgency, responsibility, cost_estimate_min, cost_estimate_max, is_emergency
create or replace function demo_backoffice_triage(p_ticket uuid, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; g ticket_triage; emergency boolean; was text;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status not in ('new', 'triaged') then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if coalesce(p->>'trade', '') not in ('sanitaer', 'heizung', 'elektro', 'geraete', 'schreiner', 'schluessel', 'schaedling', 'lift', 'allgemein')
     or coalesce(length(p->>'category'), 0) not between 2 and 60 then
    return jsonb_build_object('error', 'input_invalid');
  end if;
  was := t.status;
  emergency := coalesce((p->>'is_emergency')::boolean, t.is_emergency);
  select * into g from ticket_triage where ticket_id = t.id order by created_at desc, id desc limit 1;
  if found then
    update ticket_triage set status = 'overridden', decided_by = 'd0000000-0000-4000-8000-000000000002', decided_at = now() where id = g.id and status = 'proposed';
  end if;
  insert into ticket_triage (ticket_id, agent_label, category, trade, urgency, is_emergency, responsibility, cost_estimate_min, cost_estimate_max,
                             self_help_tip, reasoning, confidence, status, decided_by, decided_at)
  values (t.id, 'Demo Bewirtschaftung', p->>'category', p->>'trade', (p->>'urgency')::ticket_urgency, emergency, (p->>'responsibility')::responsibility,
          nullif(p->>'cost_estimate_min', '')::numeric, nullif(p->>'cost_estimate_max', '')::numeric,
          g.self_help_tip, 'Von der Bewirtschaftung festgelegt', 1, 'accepted', 'd0000000-0000-4000-8000-000000000002', now());
  update tickets set status = 'triaged', category = p->>'category', is_emergency = emergency,
         emergency_type = case when emergency then coalesce(emergency_type, 'gemeldet') end,
         urgency = case when emergency then 'emergency' else (p->>'urgency')::ticket_urgency end,
         responsibility = (p->>'responsibility')::responsibility,
         cost_estimate_min = nullif(p->>'cost_estimate_min', '')::numeric, cost_estimate_max = nullif(p->>'cost_estimate_max', '')::numeric,
         triage_confirmed_by = 'd0000000-0000-4000-8000-000000000002', triage_confirmed_at = now()
   where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'triage_set', case when was = 'new' then 'new'::ticket_status end, case when was = 'new' then 'triaged'::ticket_status end,
          'Einstufung festgelegt: ' || (p->>'category') || ', ' || case when emergency then 'Notfall' else p->>'urgency' end);
  return jsonb_build_object('status', 'triaged');
exception when invalid_text_representation or numeric_value_out_of_range then
  return jsonb_build_object('error', 'input_invalid');
end $$;

-- Interne Notiz
create or replace function demo_backoffice_note(p_ticket uuid, p_body text) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; body text := btrim(coalesce(p_body, ''));
begin
  select * into t from tickets where id = p_ticket and org_id = demo_org();
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if length(body) < 2 or length(body) > 2000 then return jsonb_build_object('error', 'input_invalid'); end if;
  insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, author_type, author_label)
  values (t.id, 'note', 'staff', 'internal', 'de', body, body, 'sent', 'staff', 'Demo Bewirtschaftung');
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'note_added', 'Interne Notiz');
  return jsonb_build_object('status', 'ok');
end $$;

do $$
declare f text;
begin
  foreach f in array array['demo_backoffice_triage(uuid, jsonb)', 'demo_backoffice_note(uuid, text)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Stornieren und Rückfrage an den Mieter (ersetzt demo_status und demo_backoffice_list weiter oben)
-- ---------------------------------------------------------------------------
-- Gespräch mit dem Mieter: Fragen der Verwaltung und Antworten, älteste zuerst
create or replace function demo_thread(p_ticket uuid) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('direction', m.direction, 'german', m.body_german, 'original', m.body_original, 'language', m.language, 'created_at', m.created_at) order by m.created_at), '[]')
    from ticket_messages m where m.ticket_id = p_ticket and m.party = 'tenant' and m.direction in ('in', 'out')
$$;

create or replace function demo_status(p_token text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object('number', t.number, 'title', t.title, 'status', t.status, 'is_emergency', t.is_emergency,
                            'created_at', t.created_at, 'updated_at', t.updated_at,
                            'contractor', w.company, 'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end,
                            -- Der Mieter sieht jede Nachricht in seiner Sprache: Fragen übersetzt, eigene Antworten im Original
                            'messages', (select coalesce(jsonb_agg(jsonb_build_object('direction', x->>'direction', 'text', x->>'original', 'created_at', x->>'created_at')), '[]')
                                           from jsonb_array_elements(demo_thread(t.id)) x))
    from tickets t
    left join lateral (select c.company, o.scheduled_start, o.scheduled_end from work_orders o join contractors c on c.id = o.contractor_id
                        where o.ticket_id = t.id and o.status not in ('declined', 'cancelled') order by o.created_at desc limit 1) w on true
   where t.public_token = p_token and t.org_id = demo_org()
$$;

create or replace function demo_backoffice_list() returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'channels', (select coalesce(jsonb_object_agg(channel, n), '{}') from (select channel, count(*) n from tickets where org_id = demo_org() group by channel) c),
    'tickets', coalesce((select jsonb_agg(x order by (x->>'is_emergency')::boolean desc, x->>'created_at' desc) from (
      select jsonb_build_object(
        'id', t.id, 'number', t.number, 'title', t.title, 'status', t.status, 'urgency', t.urgency, 'is_emergency', t.is_emergency,
        'emergency_type', t.emergency_type, 'channel', t.channel, 'room', t.room, 'reporter_name', t.reporter_name,
        'unit', u.label, 'address', p.street || ', ' || p.zip || ' ' || p.city, 'source_language', t.source_language,
        'original_text', t.original_text, 'german_text', t.german_text, 'category', t.category, 'responsibility', t.responsibility,
        'triage_confirmed', t.triage_confirmed_at is not null, 'created_at', t.created_at, 'updated_at', t.updated_at,
        'triage', (select to_jsonb(g) - 'ticket_id' - 'decided_by' from ticket_triage g where g.ticket_id = t.id order by g.created_at desc, g.id desc limit 1),
        'photos', (select coalesce(jsonb_agg(jsonb_build_object('path', a.storage_path, 'caption', a.caption) order by a.created_at), '[]') from ticket_attachments a where a.ticket_id = t.id),
        'work_order', (select jsonb_build_object('contractor', c.company, 'status', w.status, 'cost_cap_chf', w.cost_cap_chf, 'token', w.access_token,
                                                 'scheduled_start', w.scheduled_start, 'scheduled_end', w.scheduled_end,
                                                 'completion_note', w.completion_note, 'invoiced_amount_chf', w.invoiced_amount_chf)
                         from work_orders w join contractors c on c.id = w.contractor_id where w.ticket_id = t.id order by w.created_at desc limit 1),
        'pending_approval', (select a.reason from approvals a where a.ticket_id = t.id and a.status = 'pending' order by a.created_at desc limit 1),
        'suggested_contractor', (select c.company from ticket_triage g join property_contractors pc on pc.property_id = t.property_id and pc.trade in (g.trade, 'allgemein') join contractors c on c.id = pc.contractor_id
                                  where g.id = (select id from ticket_triage where ticket_id = t.id order by created_at desc, id desc limit 1)
                                    and not exists (select 1 from work_orders d where d.ticket_id = t.id and d.contractor_id = c.id and d.status = 'declined')
                                  order by (pc.trade = g.trade) desc, pc.priority limit 1),
        'notes', (select coalesce(jsonb_agg(jsonb_build_object('body', m.body_original, 'author', m.author_label, 'created_at', m.created_at) order by m.created_at), '[]')
                    from ticket_messages m where m.ticket_id = t.id and m.direction = 'note'),
        'thread', demo_thread(t.id),
        'public_token', t.public_token,
        'events', (select coalesce(jsonb_agg(jsonb_build_object('type', e.event_type, 'actor', e.actor_label, 'actor_type', e.actor_type, 'reason', e.reason, 'created_at', e.created_at) order by e.id), '[]')
                     from (select * from ticket_events where ticket_id = t.id order by id desc limit 30) e)
      ) x
      from tickets t join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
      where t.org_id = demo_org() order by t.created_at desc limit 80) s), '[]'))
$$;

-- Stornieren: aus jedem offenen Stand; offene Aufträge werden mit storniert
create or replace function demo_backoffice_cancel(p_ticket uuid, p_reason text) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; reason text := btrim(coalesce(p_reason, ''));
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status not in ('new', 'triaged', 'awaiting_tenant', 'dispatched', 'scheduled') then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if length(reason) < 3 or length(reason) > 500 then return jsonb_build_object('error', 'input_invalid'); end if;
  update work_orders set status = 'cancelled' where ticket_id = t.id and status in ('draft', 'sent', 'accepted', 'scheduled');
  update approvals set status = 'expired' where ticket_id = t.id and status = 'pending';
  update tickets set status = 'cancelled' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'ticket_cancelled', t.status, 'cancelled', reason);
  return jsonb_build_object('status', 'cancelled');
end $$;

-- Rückfrage an den Mieter. p: german (Text der Verwaltung), translated (in der Sprache des Mieters, sonst leer), language
create or replace function demo_backoffice_ask(p_ticket uuid, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; german text := btrim(coalesce(p->>'german', '')); translated text := nullif(btrim(coalesce(p->>'translated', '')), '');
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status not in ('new', 'triaged') then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if length(german) < 3 or length(german) > 1000 then return jsonb_build_object('error', 'input_invalid'); end if;
  insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
  values (t.id, 'out', 'tenant', 'widget', case when translated is null then 'de' else left(coalesce(p->>'language', t.source_language, 'de'), 20) end,
          coalesce(left(translated, 2000), german), german, 'sent', 'clarifying_question', 'staff', 'Demo Bewirtschaftung', now());
  update tickets set status = 'awaiting_tenant' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'question_asked', t.status, 'awaiting_tenant', left(german, 500));
  return jsonb_build_object('status', 'awaiting_tenant');
end $$;

-- Antwort des Mieters über seine Statusseite. p: original, german (übersetzt, sonst leer), language
create or replace function demo_tenant_reply(p_token text, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; original text := btrim(coalesce(p->>'original', '')); back ticket_status;
begin
  perform set_config('app.actor_type', 'tenant', true);
  select * into t from tickets where public_token = p_token and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'awaiting_tenant' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if length(original) < 2 or length(original) > 2000 then return jsonb_build_object('error', 'input_invalid'); end if;
  insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, author_type, author_label)
  values (t.id, 'in', 'tenant', 'widget', left(coalesce(p->>'language', t.source_language), 20), original,
          nullif(left(btrim(coalesce(p->>'german', '')), 4000), ''), 'received', 'tenant', 'Mieter');
  -- zurück in den Stand vor der Rückfrage
  back := case when t.triage_confirmed_at is not null then 'triaged' else 'new' end;
  update tickets set status = back where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'tenant', 'Mieter', 'tenant_replied', 'awaiting_tenant', back, 'Antwort auf die Rückfrage');
  return jsonb_build_object('status', back);
end $$;

do $$
declare f text;
begin
  foreach f in array array['demo_thread(uuid)', 'demo_backoffice_cancel(uuid, text)', 'demo_backoffice_ask(uuid, jsonb)', 'demo_tenant_reply(text, jsonb)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
end $$;

-- Privater Speicher für die Fotos der Demo
do $$ begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('ticket-attachments', 'ticket-attachments', false, 2097152, '{image/jpeg}')
    on conflict (id) do nothing;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- WhatsApp: Meldungen und Antworten über die WhatsApp Business Platform
-- (ersetzt demo_create_ticket, demo_backoffice_ask und demo_tenant_reply weiter oben)
-- ---------------------------------------------------------------------------
-- Schon verarbeitete WhatsApp-Nachrichten: Meta stellt Nachrichten bei Bedarf mehrfach zu
create table if not exists demo_wa_seen (
  message_id text primary key,
  created_at timestamptz not null default now()
);
alter table demo_wa_seen enable row level security;

-- true, wenn die Nachricht neu ist und jetzt verarbeitet werden soll
create or replace function demo_wa_claim(p_id text) returns boolean language plpgsql set search_path = public, pg_temp as $$
declare n int;
begin
  delete from demo_wa_seen where created_at < now() - interval '7 days';
  insert into demo_wa_seen (message_id) values (left(p_id, 200)) on conflict do nothing;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- Was ist zu dieser Nummer offen? awaiting: Meldung mit offener Rückfrage; recent: Meldung der letzten 30 Minuten (für nachgereichte Fotos)
create or replace function demo_wa_context(p_phone text) returns jsonb language sql stable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'awaiting', (select jsonb_build_object('id', t.id, 'token', t.public_token, 'number', t.number, 'language', t.source_language)
                   from tickets t where t.org_id = demo_org() and t.reporter_phone = p_phone and t.status = 'awaiting_tenant'
                  order by t.updated_at desc limit 1),
    'recent', (select jsonb_build_object('id', t.id, 'number', t.number, 'language', t.source_language)
                 from tickets t where t.org_id = demo_org() and t.reporter_phone = p_phone
                  and t.status in ('new', 'triaged', 'awaiting_tenant') and t.created_at > now() - interval '30 minutes'
                order by t.created_at desc limit 1))
$$;

-- Foto zu einer bestehenden Meldung nachreichen (höchstens drei Fotos des Mieters)
create or replace function demo_wa_attach(p_ticket uuid, p_path text) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; n int;
begin
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  select count(*) into n from ticket_attachments where ticket_id = t.id and kind = 'photo' and uploaded_by = 'tenant';
  if n >= 3 then return jsonb_build_object('error', 'too_many'); end if;
  insert into ticket_attachments (ticket_id, kind, storage_path, caption, uploaded_by)
  values (t.id, 'photo', p_path, 'Foto ' || (n + 1), 'tenant');
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, reason)
  values (t.id, t.org_id, 'tenant', 'Mieter', 'photo_added', 'Foto per WhatsApp nachgereicht');
  return jsonb_build_object('number', t.number, 'photos', n + 1);
end $$;

-- Legt eine Meldung an. p: id, text, room, unit_label, reporter_name, reporter_phone, channel, emergency_hint, ai (oder null), photos [{path, caption}]
create or replace function demo_create_ticket(p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ai jsonb := nullif(p->'ai', 'null'::jsonb);
        tid uuid := (p->>'id')::uuid;
        ch intake_channel := coalesce(p->>'channel', 'widget')::intake_channel;
        uid uuid; emergency boolean; t tickets; ph jsonb;
begin
  if not demo_rate_ok() then
    return jsonb_build_object('error', 'rate_limited');
  end if;
  if coalesce(length(p->>'text'), 0) < 3 then
    return jsonb_build_object('error', 'text_missing');
  end if;
  select id into uid from units where property_id = 'd0000000-0000-4000-8000-000000000010' and label = p->>'unit_label';
  emergency := coalesce((ai->>'is_emergency')::boolean, false) or coalesce((p->>'emergency_hint')::boolean, false);

  insert into tickets (id, org_id, number, property_id, unit_id, reporter_name, reporter_phone, room, channel, source_language,
                       original_text, german_text, title, is_emergency, emergency_type, urgency)
  values (tid, demo_org(), '', 'd0000000-0000-4000-8000-000000000010', uid, nullif(left(p->>'reporter_name', 80), ''),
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

  return jsonb_build_object('number', t.number, 'token', t.public_token, 'is_emergency', t.is_emergency);
end $$;

-- Rückfrage an den Mieter. p: german (Text der Verwaltung), translated (in der Sprache des Mieters, sonst leer), language.
-- Kam die Meldung per WhatsApp, gibt wa_to die Nummer zurück, an die die Edge Function die Frage sendet.
create or replace function demo_backoffice_ask(p_ticket uuid, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; german text := btrim(coalesce(p->>'german', '')); translated text := nullif(btrim(coalesce(p->>'translated', '')), '');
        via message_channel;
begin
  perform set_config('app.actor_type', 'staff', true);
  select * into t from tickets where id = p_ticket and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status not in ('new', 'triaged') then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if length(german) < 3 or length(german) > 1000 then return jsonb_build_object('error', 'input_invalid'); end if;
  via := case when t.channel = 'whatsapp' and t.reporter_phone is not null then 'whatsapp' else 'widget' end;
  insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
  values (t.id, 'out', 'tenant', via, case when translated is null then 'de' else left(coalesce(p->>'language', t.source_language, 'de'), 20) end,
          coalesce(left(translated, 2000), german), german, 'sent', 'clarifying_question', 'staff', 'Demo Bewirtschaftung', now());
  update tickets set status = 'awaiting_tenant' where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'staff', 'Demo Bewirtschaftung', 'question_asked', t.status, 'awaiting_tenant', left(german, 500));
  return jsonb_build_object('status', 'awaiting_tenant', 'wa_to', case when via = 'whatsapp' then t.reporter_phone end);
end $$;

-- Antwort des Mieters über seine Statusseite oder per WhatsApp. p: original, german (übersetzt, sonst leer), language, channel
create or replace function demo_tenant_reply(p_token text, p jsonb) returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare t tickets; original text := btrim(coalesce(p->>'original', '')); back ticket_status;
        via message_channel := case when p->>'channel' = 'whatsapp' then 'whatsapp' else 'widget' end;
begin
  perform set_config('app.actor_type', 'tenant', true);
  select * into t from tickets where public_token = p_token and org_id = demo_org() for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if t.status <> 'awaiting_tenant' then return jsonb_build_object('error', 'wrong_status', 'status', t.status); end if;
  if length(original) < 2 or length(original) > 2000 then return jsonb_build_object('error', 'input_invalid'); end if;
  insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, author_type, author_label)
  values (t.id, 'in', 'tenant', via, left(coalesce(p->>'language', t.source_language), 20), original,
          nullif(left(btrim(coalesce(p->>'german', '')), 4000), ''), 'received', 'tenant', 'Mieter');
  -- zurück in den Stand vor der Rückfrage
  back := case when t.triage_confirmed_at is not null then 'triaged' else 'new' end;
  update tickets set status = back where id = t.id;
  insert into ticket_events (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason)
  values (t.id, t.org_id, 'tenant', 'Mieter', 'tenant_replied', 'awaiting_tenant', back,
          case when via = 'whatsapp' then 'Antwort auf die Rückfrage, per WhatsApp' else 'Antwort auf die Rückfrage' end);
  return jsonb_build_object('status', back);
end $$;

do $$
declare f text;
begin
  foreach f in array array['demo_wa_claim(text)', 'demo_wa_context(text)', 'demo_wa_attach(uuid, text)'] loop
    execute format('revoke all on function %s from public', f);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', f);
      execute format('grant execute on function %s to service_role', f);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table demo_wa_seen from anon, authenticated;
  end if;
end $$;
