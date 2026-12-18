import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { ok, one, ORG_ID, pool, resolveTicketId, rows, ToolError, type Row } from "../db.js";

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const STATUS = ["new", "triaged", "awaiting_tenant", "awaiting_approval", "dispatched", "scheduled", "done", "closed", "cancelled", "duplicate"] as const;
const URGENCY = ["emergency", "urgent", "normal", "low"] as const;
const CHANNEL = ["widget", "qr", "voicebot", "email_parser", "whatsapp", "phone_manual", "staff"] as const;

export const ticketRef = z.string().min(1).describe("Ticket-ID (UUID) oder Ticketnummer, z. B. 'M-2026-0417'");

export function registerReadTools(server: McpServer): void {
  server.registerTool(
    "schaden_list_tickets",
    {
      title: "Tickets auflisten",
      description: `Listet Schadensmeldungen dieser Verwaltung als Kurzliste, Notfälle und dringende zuerst.

Ohne Filter kommen alle offenen Tickets (nicht closed, cancelled, duplicate). Gibt eine Seite zurück; bei has_more mit next_offset weiterblättern.
Beispiele: "Was ist neu?" -> status=["new"]; "Was wartet auf den Mieter?" -> status=["awaiting_tenant"].
Für alle Details eines Tickets schaden_get_ticket verwenden.`,
      inputSchema: z.strictObject({
        status: z.array(z.enum(STATUS)).optional().describe("Nur diese Status. Standard: alle offenen"),
        urgency: z.array(z.enum(URGENCY)).optional().describe("Nur diese Dringlichkeiten"),
        property_id: z.uuid().optional().describe("Nur Tickets dieser Liegenschaft"),
        assigned_staff_id: z.uuid().optional().describe("Nur Tickets dieser zuständigen Person"),
        channel: z.enum(CHANNEL).optional().describe("Nur Tickets aus diesem Eingangskanal"),
        since: z.iso.datetime({ offset: true }).optional().describe("Nur Tickets ab diesem Zeitpunkt, ISO 8601, z. B. '2026-12-01T00:00:00Z'"),
        limit: z.number().int().min(1).max(100).default(20).describe("Maximale Anzahl Tickets"),
        offset: z.number().int().min(0).default(0).describe("Anzahl zu überspringender Tickets, zum Blättern")
      }),
      annotations: READ_ONLY
    },
    async args => {
      const where = ["t.org_id = $1"];
      const params: unknown[] = [ORG_ID];
      const add = (sql: string, value: unknown) => {
        params.push(value);
        where.push(sql.replace("?", `$${params.length}`));
      };
      if (args.status) add("t.status = any(?::ticket_status[])", args.status);
      else where.push("t.status not in ('closed', 'cancelled', 'duplicate')");
      if (args.urgency) add("t.urgency = any(?::ticket_urgency[])", args.urgency);
      if (args.property_id) add("t.property_id = ?", args.property_id);
      if (args.assigned_staff_id) add("t.assigned_staff_id = ?", args.assigned_staff_id);
      if (args.channel) add("t.channel = ?::intake_channel", args.channel);
      if (args.since) add("t.created_at >= ?", args.since);

      const total = Number((await one(pool, `select count(*) as n from tickets t where ${where.join(" and ")}`, params))!.n);
      const tickets = await rows(
        pool,
        `select t.id, t.number, t.title, t.status, t.urgency, t.is_emergency, t.channel, t.category,
                p.street || ', ' || p.zip || ' ' || p.city as address, u.label as unit, t.created_at,
                round(extract(epoch from now() - t.created_at) / 3600) as age_hours
           from tickets t join properties p on p.id = t.property_id left join units u on u.id = t.unit_id
          where ${where.join(" and ")}
          order by t.is_emergency desc, t.urgency, t.created_at desc
          limit $${params.length + 1} offset $${params.length + 2}`,
        [...params, args.limit, args.offset]
      );
      const nextOffset = args.offset + tickets.length;
      const hasMore = total > nextOffset;
      return ok({ total, count: tickets.length, offset: args.offset, tickets, has_more: hasMore, ...(hasMore ? { next_offset: nextOffset } : {}) });
    }
  );

  server.registerTool(
    "schaden_get_ticket",
    {
      title: "Ticket lesen",
      description: `Liefert ein Ticket vollständig: Originaltext und deutsche Übersetzung, bestätigte Einstufung, Liegenschaft, Anhänge, Nachrichten, Aufträge, offene Freigaben, den letzten Einstufungsvorschlag und das Protokoll (je die letzten 30 Einträge).

Telefonnummern, E-Mail-Adressen und Zugriffstoken sind nicht enthalten; Versand läuft über IDs.`,
      inputSchema: z.strictObject({ ticket: ticketRef }),
      annotations: READ_ONLY
    },
    async ({ ticket }) => {
      const id = await resolveTicketId(pool, ticket);
      const [base, attachments, messages, workOrders, approvals, triage, events] = await Promise.all([
        one(
          pool,
          `select t.id, t.number, t.title, t.status, t.urgency, t.is_emergency, t.emergency_type, t.channel, t.room,
                  t.source_language, t.original_text, t.german_text, t.category, t.responsibility,
                  t.cost_estimate_min, t.cost_estimate_max, t.triage_confirmed_at, t.duplicate_of,
                  t.reporter_name, t.created_at, t.updated_at, t.closed_at,
                  t.property_id, p.street || ', ' || p.zip || ' ' || p.city as address,
                  t.unit_id, u.label as unit, t.tenant_id, tn.name as tenant_name, tn.preferred_language as tenant_language,
                  s.name as assigned_staff
             from tickets t join properties p on p.id = t.property_id
             left join units u on u.id = t.unit_id left join tenants tn on tn.id = t.tenant_id
             left join staff_users s on s.id = t.assigned_staff_id
            where t.id = $1`,
          [id]
        ),
        rows(pool, "select id, kind, caption, uploaded_by, created_at from ticket_attachments where ticket_id = $1 order by created_at", [id]),
        rows(
          pool,
          `select id, direction, party, contractor_id, channel, language, body_original, body_german, status, template_key, author_type, author_label, created_at, sent_at
             from (select * from ticket_messages where ticket_id = $1 order by created_at desc limit 30) m order by created_at`,
          [id]
        ),
        rows(
          pool,
          `select w.id, w.status, w.contractor_id, c.company as contractor, w.instructions, w.cost_cap_chf, w.sent_via, w.sent_at, w.responded_at,
                  w.scheduled_start, w.scheduled_end, w.completion_note, w.invoiced_amount_chf, w.completed_at
             from work_orders w join contractors c on c.id = w.contractor_id where w.ticket_id = $1 order by w.created_at`,
          [id]
        ),
        rows(pool, "select id, kind, reason, amount_chf, work_order_id, message_id, requested_label, created_at from approvals where ticket_id = $1 and status = 'pending' order by created_at", [id]),
        one(
          pool,
          `select id, agent_label, category, urgency, is_emergency, responsibility, cost_estimate_min, cost_estimate_max, duplicate_of, self_help_tip, reasoning, confidence, status, created_at
             from ticket_triage where ticket_id = $1 order by created_at desc limit 1`,
          [id]
        ),
        rows(
          pool,
          `select created_at, actor_type, actor_label, event_type, from_status, to_status, reason
             from (select * from ticket_events where ticket_id = $1 order by id desc limit 30) e order by created_at`,
          [id]
        )
      ]);
      const slots = await rows(pool, "select id, starts_at, ends_at, proposed_by, work_order_id from appointment_slots where ticket_id = $1 order by starts_at", [id]);
      return ok({ ...(base as Row), attachments, messages, work_orders: workOrders, appointment_slots: slots, pending_approvals: approvals, latest_triage_proposal: triage ?? null, events });
    }
  );

  server.registerTool(
    "schaden_get_attachment",
    {
      title: "Anhang lesen",
      description: "Liefert die Angaben zu einem Anhang (Art, Beschriftung, Speicherpfad). Der Dateiinhalt selbst wird in dieser Version nicht ausgeliefert. Anhang-IDs stehen in schaden_get_ticket.",
      inputSchema: z.strictObject({ attachment_id: z.uuid().describe("ID des Anhangs aus schaden_get_ticket") }),
      annotations: READ_ONLY
    },
    async ({ attachment_id }) => {
      const attachment = await one(
        pool,
        `select a.id, a.ticket_id, a.kind, a.caption, a.storage_path, a.uploaded_by, a.created_at
           from ticket_attachments a join tickets t on t.id = a.ticket_id where a.id = $1 and t.org_id = $2`,
        [attachment_id, ORG_ID]
      );
      if (!attachment) throw new ToolError("Kein solcher Anhang. schaden_get_ticket listet die Anhänge eines Tickets.");
      return ok({ ...attachment, content_available: false });
    }
  );

  server.registerTool(
    "schaden_find_similar_tickets",
    {
      title: "Ähnliche Tickets finden",
      description: "Sucht offene Tickets derselben Liegenschaft aus den letzten Tagen, um Duplikate und hausweite Störungen (z. B. Heizungsausfall) zu erkennen. same_category zeigt, ob die bestätigte Kategorie übereinstimmt.",
      inputSchema: z.strictObject({
        ticket: ticketRef,
        days: z.number().int().min(1).max(90).default(14).describe("Zeitraum in Tagen rückwärts")
      }),
      annotations: READ_ONLY
    },
    async ({ ticket, days }) => {
      const id = await resolveTicketId(pool, ticket);
      const similar = await rows(
        pool,
        `select o.id, o.number, o.title, o.status, o.urgency, o.category, u.label as unit, o.german_text, o.created_at,
                (o.category is not null and o.category = t.category) as same_category
           from tickets t join tickets o on o.property_id = t.property_id and o.id <> t.id
           left join units u on u.id = o.unit_id
          where t.id = $1 and o.status not in ('closed', 'cancelled', 'duplicate')
            and o.created_at >= now() - make_interval(days => $2)
          order by same_category desc, o.created_at desc limit 20`,
        [id, days]
      );
      return ok({ count: similar.length, tickets: similar });
    }
  );

  server.registerTool(
    "schaden_get_property_context",
    {
      title: "Kontext der Liegenschaft",
      description: "Liefert, was für Entscheide zu einer Liegenschaft zählt: geltende Kompetenzsumme, Limit für automatische Beauftragung, Kleinunterhalt-Hinweis, Hauswart, Anzahl offener Tickets und die gesetzten Partner pro Gewerk.",
      inputSchema: z.strictObject({ property_id: z.uuid().describe("ID der Liegenschaft, steht in schaden_get_ticket") }),
      annotations: READ_ONLY
    },
    async ({ property_id }) => {
      const property = await one(
        pool,
        `select p.id, p.name, p.street || ', ' || p.zip || ' ' || p.city as address, p.owner_name,
                coalesce(p.competence_limit_chf, o.competence_limit_chf) as competence_limit_chf,
                o.auto_dispatch_limit_chf, o.small_maintenance_hint_chf, o.agent_message_templates,
                s.name as caretaker,
                (select count(*)::int from tickets t where t.property_id = p.id and t.status not in ('closed', 'cancelled', 'duplicate')) as open_tickets
           from properties p join organizations o on o.id = p.org_id left join staff_users s on s.id = p.caretaker_id
          where p.id = $1 and p.org_id = $2`,
        [property_id, ORG_ID]
      );
      if (!property) throw new ToolError("Keine solche Liegenschaft in dieser Organisation. Die property_id steht in schaden_get_ticket.");
      return ok({ ...property, contractors: await contractorsFor(property_id, undefined, false) });
    }
  );

  server.registerTool(
    "schaden_list_contractors",
    {
      title: "Handwerker der Liegenschaft",
      description: "Listet die für eine Liegenschaft gesetzten Handwerker in Reihenfolge der Priorität, mit Rahmenvertrag, bevorzugtem Kanal und WhatsApp-Einwilligung. Nur diese Partner können per schaden_send_work_order ohne Freigabe beauftragt werden.",
      inputSchema: z.strictObject({
        property_id: z.uuid().describe("ID der Liegenschaft"),
        trade: z.string().min(1).optional().describe("Gewerk, z. B. 'sanitaer' oder 'heizung'"),
        emergency_only: z.boolean().default(false).describe("Nur Partner mit Pikettdienst")
      }),
      annotations: READ_ONLY
    },
    async ({ property_id, trade, emergency_only }) => {
      const contractors = await contractorsFor(property_id, trade, emergency_only);
      return ok({ count: contractors.length, contractors });
    }
  );

  server.registerTool(
    "schaden_get_lifespan",
    {
      title: "Lebensdauer nachschlagen",
      description: "Schlägt die Lebensdauer eines Bauteils in der Referenztabelle der Verwaltung nach, für die Kostenteilung nach Alter. Beispiel: component='Geschirrspüler'.",
      inputSchema: z.strictObject({ component: z.string().min(2).describe("Bauteil oder Gerät, z. B. 'Geschirrspüler'") }),
      annotations: READ_ONLY
    },
    async ({ component }) => {
      const matches = await rows(pool, "select component, years, source from lifespan_reference where org_id = $1 and component ilike '%' || $2 || '%' order by component limit 10", [ORG_ID, component]);
      return ok({ count: matches.length, matches });
    }
  );

  server.registerTool(
    "schaden_get_allowed_actions",
    {
      title: "Erlaubte Aktionen",
      description: "Zeigt für ein Ticket, welche Statuswechsel ein Agent jetzt auslösen darf, welche einer Person vorbehalten sind und welche Freigaben offen sind. Vor schaden_set_status aufrufen, wenn unklar ist, was erlaubt ist.",
      inputSchema: z.strictObject({ ticket: ticketRef }),
      annotations: READ_ONLY
    },
    async ({ ticket }) => {
      const id = await resolveTicketId(pool, ticket);
      const current = await one(pool, "select status, is_emergency, triage_confirmed_at from tickets where id = $1", [id]);
      const transitions = await rows(pool, "select to_status, agent_allowed from ticket_status_transitions where from_status = $1 order by to_status", [current!.status]);
      const pending = await rows(pool, "select id, kind, reason from approvals where ticket_id = $1 and status = 'pending'", [id]);
      return ok({
        status: current!.status,
        is_emergency: current!.is_emergency,
        triage_confirmed: current!.triage_confirmed_at !== null,
        agent_may_set: transitions.filter(t => t.agent_allowed && t.to_status !== "dispatched").map(t => t.to_status),
        via_send_work_order: transitions.some(t => t.agent_allowed && t.to_status === "dispatched"),
        needs_a_person: transitions.filter(t => !t.agent_allowed).map(t => t.to_status),
        pending_approvals: pending
      });
    }
  );
}

async function contractorsFor(propertyId: string, trade: string | undefined, emergencyOnly: boolean): Promise<Row[]> {
  return rows(
    pool,
    `select c.id, c.company, pc.trade, pc.priority, pc.has_contract, c.preferred_channel,
            (c.whatsapp_opt_in_at is not null) as whatsapp_opt_in, c.has_emergency_service
       from property_contractors pc join contractors c on c.id = pc.contractor_id
       join properties p on p.id = pc.property_id
      where pc.property_id = $1 and p.org_id = $2 and c.active
        and ($3::text is null or pc.trade = $3) and (not $4 or c.has_emergency_service)
      order by pc.trade, pc.priority`,
    [propertyId, ORG_ID, trade ?? null, emergencyOnly]
  );
}
