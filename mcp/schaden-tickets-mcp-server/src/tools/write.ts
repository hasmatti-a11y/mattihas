import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { agentWrite, AGENT_LABEL, createApproval, ok, one, ORG_ID, pool as pool_, setTicketStatus, ToolError, type Db, type Row } from "../db.js";
import { ticketRef } from "./read.js";

/** Pflichtangaben jedes Schreibzugriffs. */
const audit = {
  reason: z.string().min(5).max(500).describe("Ein Satz, warum du das tust. Steht im Protokoll des Tickets."),
  idempotency_key: z.string().min(8).max(100).describe("Eindeutiger Schlüssel für genau diese Aktion, z. B. eine UUID. Derselbe Schlüssel führt die Aktion nie doppelt aus.")
};

const PREPARE = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const ACT = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true };

const URGENCY = ["emergency", "urgent", "normal", "low"] as const;
const RESPONSIBILITY = ["landlord", "tenant_small_maintenance", "unclear"] as const;
const CHANNEL = ["sms", "whatsapp", "email", "widget"] as const;
const AGENT_STATUS = ["new", "triaged", "awaiting_tenant", "awaiting_approval", "scheduled", "done"] as const;

async function contractorOf(db: Db, contractorId: string): Promise<Row> {
  const contractor = await one(db, "select * from contractors where id = $1 and org_id = $2 and active", [contractorId, ORG_ID]);
  if (!contractor) throw new ToolError("Kein aktiver Handwerker mit dieser ID. schaden_list_contractors liefert gültige IDs.");
  return contractor;
}

/** Prüft, ob der Kanal für diesen Empfänger zulässig ist; wirft sonst einen Fehler mit dem Ausweg. */
function assertChannelAllowed(message: Row, ticket: Row, contractor: Row | undefined): void {
  if (message.party === "contractor") {
    if (!contractor) throw new ToolError("Nachricht an einen Handwerker ohne contractor_id. Entwurf neu erstellen und contractor_id angeben.");
    if (message.channel === "whatsapp" && contractor.whatsapp_opt_in_at === null) {
      throw new ToolError("Dieser Handwerker hat WhatsApp nicht zugestimmt. Entwurf mit channel='email' neu erstellen.");
    }
    if (message.channel === "email" && !contractor.email) throw new ToolError("Für diesen Handwerker ist keine E-Mail-Adresse hinterlegt.");
    if ((message.channel === "sms" || message.channel === "whatsapp") && !contractor.phone) throw new ToolError("Für diesen Handwerker ist keine Telefonnummer hinterlegt.");
  }
  if (message.party === "tenant" && message.channel === "whatsapp" && ticket.channel !== "whatsapp") {
    throw new ToolError("WhatsApp an den Mieter geht nur, wenn die Meldung über WhatsApp kam. Entwurf mit channel='sms' oder 'email' neu erstellen.");
  }
}

export function registerWriteTools(server: McpServer): void {
  // ---------------------------------------------------------------- Vorbereiten

  server.registerTool(
    "schaden_propose_triage",
    {
      title: "Einstufung vorschlagen",
      description: `Legt einen Einstufungsvorschlag für ein Ticket ab: Kategorie, Dringlichkeit, Zuständigkeit, Kostenschätzung, möglicher Duplikat-Bezug, Selbsthilfe-Tipp.

Ändert das Ticket nicht. Eine Person bestätigt oder übersteuert den Vorschlag im Backoffice. Bei einem Notfall zusätzlich sofort schaden_escalate_emergency aufrufen.`,
      inputSchema: z.strictObject({
        ticket: ticketRef,
        category: z.string().min(2).describe("Kategorie, z. B. 'Sanitär, Armatur'"),
        urgency: z.enum(URGENCY).describe("emergency = Gefahr oder Folgeschaden jetzt; urgent = heute; normal; low"),
        is_emergency: z.boolean().default(false).describe("true bei Wasseraustritt, Gasgeruch, Stromausfall der Wohnung, Heizungsausfall im Winter, eingeschlossener Person"),
        responsibility: z.enum(RESPONSIBILITY).describe("landlord, tenant_small_maintenance (Kleinunterhalt, nur als Hinweis) oder unclear"),
        cost_estimate_min: z.number().min(0).optional().describe("Untere Kostenschätzung in CHF"),
        cost_estimate_max: z.number().min(0).optional().describe("Obere Kostenschätzung in CHF"),
        duplicate_of: ticketRef.optional().describe("Ticket, zu dem dieses vermutlich ein Duplikat ist"),
        self_help_tip: z.string().max(500).optional().describe("Tipp für den Mieter bis zum Termin, auf Deutsch"),
        reasoning: z.string().min(10).describe("Begründung der Einstufung, auf Deutsch"),
        confidence: z.number().min(0).max(1).describe("Sicherheit von 0 bis 1"),
        ...audit
      }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "triage_proposed", async (db, ticket) => {
          let duplicateId: string | null = null;
          if (args.duplicate_of) {
            const column = /^[0-9a-f-]{36}$/i.test(args.duplicate_of) ? "id" : "number";
            const other = await one(db, `select id from tickets where ${column} = $1 and org_id = $2`, [args.duplicate_of, ORG_ID]);
            if (!other) throw new ToolError(`duplicate_of '${args.duplicate_of}' gibt es nicht. schaden_find_similar_tickets liefert Kandidaten.`);
            if (other.id === ticket.id) throw new ToolError("Ein Ticket kann kein Duplikat von sich selbst sein.");
            duplicateId = other.id as string;
          }
          const proposal = await one(
            db,
            `insert into ticket_triage (ticket_id, agent_label, category, urgency, is_emergency, responsibility, cost_estimate_min, cost_estimate_max, duplicate_of, self_help_tip, reasoning, confidence)
             values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning id`,
            [ticket.id, AGENT_LABEL, args.category, args.urgency, args.is_emergency, args.responsibility, args.cost_estimate_min ?? null, args.cost_estimate_max ?? null, duplicateId, args.self_help_tip ?? null, args.reasoning, args.confidence]
          );
          return { result: { triage_id: proposal!.id, status: "proposed", note: "Vorschlag gespeichert. Eine Person bestätigt ihn im Backoffice." } };
        })
      )
  );

  server.registerTool(
    "schaden_add_internal_note",
    {
      title: "Interne Notiz",
      description: "Hängt eine interne Notiz an ein Ticket. Nur Mitarbeitende sehen sie; es geht nichts an Mieter oder Handwerker.",
      inputSchema: z.strictObject({ ticket: ticketRef, body: z.string().min(2).max(4000).describe("Text der Notiz, auf Deutsch"), ...audit }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "note_added", async (db, ticket) => {
          const note = await one(
            db,
            `insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, author_type, author_label)
             values ($1, 'note', 'staff', 'internal', 'de', $2, $2, 'sent', 'agent', $3) returning id`,
            [ticket.id, args.body, AGENT_LABEL]
          );
          return { result: { message_id: note!.id } };
        })
      )
  );

  server.registerTool(
    "schaden_draft_message",
    {
      title: "Nachricht entwerfen",
      description: `Erstellt einen Nachrichtenentwurf an Mieter, Handwerker oder Eigentümer. Es wird nichts versendet; dafür schaden_send_message.

Den Text auf Deutsch schreiben. Die Übersetzung in die Sprache des Empfängers passiert beim Versand. template_key bestimmt, ob ein Agent die Nachricht ohne Freigabe senden darf (siehe agent_message_templates in schaden_get_property_context).`,
      inputSchema: z.strictObject({
        ticket: ticketRef,
        to: z.enum(["tenant", "contractor", "owner"]).describe("Empfänger"),
        contractor_id: z.uuid().optional().describe("Pflicht, wenn to='contractor'"),
        channel: z.enum(CHANNEL).describe("Versandkanal"),
        body_german: z.string().min(2).max(2000).describe("Text auf Deutsch"),
        template_key: z.string().min(2).max(60).describe("Art der Nachricht, z. B. 'status_update', 'clarifying_question', 'intake_confirmation', 'free_text'"),
        ...audit
      }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "message_drafted", async (db, ticket) => {
          if (args.to === "contractor") {
            if (!args.contractor_id) throw new ToolError("contractor_id fehlt. Für to='contractor' ist sie Pflicht; schaden_list_contractors liefert IDs.");
            await contractorOf(db, args.contractor_id);
          }
          const message = await one(
            db,
            `insert into ticket_messages (ticket_id, direction, party, contractor_id, channel, language, body_original, body_german, status, template_key, author_type, author_label)
             values ($1, 'out', $2, $3, $4, 'de', $5, $5, 'draft', $6, 'agent', $7) returning id`,
            [ticket.id, args.to, args.to === "contractor" ? args.contractor_id : null, args.channel, args.body_german, args.template_key, AGENT_LABEL]
          );
          return { result: { message_id: message!.id, status: "draft" } };
        })
      )
  );

  server.registerTool(
    "schaden_draft_work_order",
    {
      title: "Auftrag entwerfen",
      description: "Erstellt einen Handwerkerauftrag im Status Entwurf mit Anweisung und Kostendach. Es wird nichts versendet; dafür schaden_send_work_order.",
      inputSchema: z.strictObject({
        ticket: ticketRef,
        contractor_id: z.uuid().describe("Handwerker aus schaden_list_contractors"),
        instructions: z.string().min(10).max(2000).describe("Was zu tun ist, auf Deutsch, mit Ort und Zugang"),
        cost_cap_chf: z.number().min(0).describe("Kostendach in CHF, bis zu dem ohne Rückfrage gearbeitet werden darf"),
        ...audit
      }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "work_order_drafted", async (db, ticket) => {
          await contractorOf(db, args.contractor_id);
          const order = await one(
            db,
            `insert into work_orders (ticket_id, contractor_id, instructions, cost_cap_chf, created_by_type, created_by_label)
             values ($1, $2, $3, $4, 'agent', $5) returning id`,
            [ticket.id, args.contractor_id, args.instructions, args.cost_cap_chf, AGENT_LABEL]
          );
          return { result: { work_order_id: order!.id, status: "draft" } };
        })
      )
  );

  server.registerTool(
    "schaden_propose_slots",
    {
      title: "Zeitfenster vorschlagen",
      description: "Legt Zeitfenster für den Handwerkertermin ab, z. B. die vom Mieter genannten. Der Handwerker wählt später eines davon.",
      inputSchema: z.strictObject({
        ticket: ticketRef,
        slots: z
          .array(z.strictObject({ starts_at: z.iso.datetime({ offset: true }).describe("Beginn, ISO 8601"), ends_at: z.iso.datetime({ offset: true }).describe("Ende, ISO 8601") }))
          .min(1)
          .max(10)
          .describe("Zeitfenster"),
        proposed_by: z.enum(["tenant", "contractor", "agent"]).default("tenant").describe("Von wem die Zeitfenster stammen"),
        ...audit
      }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "slots_proposed", async (db, ticket) => {
          const ids: unknown[] = [];
          for (const slot of args.slots) {
            if (new Date(slot.ends_at) <= new Date(slot.starts_at)) throw new ToolError(`Zeitfenster ${slot.starts_at}: Ende muss nach dem Beginn liegen.`);
            const inserted = await one(db, "insert into appointment_slots (ticket_id, starts_at, ends_at, proposed_by) values ($1, $2, $3, $4) returning id", [ticket.id, slot.starts_at, slot.ends_at, args.proposed_by]);
            ids.push(inserted!.id);
          }
          return { result: { slot_ids: ids } };
        })
      )
  );

  server.registerTool(
    "schaden_request_approval",
    {
      title: "Freigabe beantragen",
      description: `Beantragt die Freigabe einer Person. Verwenden, wenn ein Werkzeug eine Aktion ablehnt oder die Kosten über dem Limit liegen.

kind: cost_over_cap (Kosten über Limit), owner_approval (Eigentümer muss zustimmen), work_order, message, close_ticket, triage. Bei cost_over_cap, owner_approval und work_order geht ein bestätigt eingestuftes Ticket auf awaiting_approval.`,
      inputSchema: z.strictObject({
        ticket: ticketRef,
        kind: z.enum(["triage", "cost_over_cap", "owner_approval", "message", "work_order", "close_ticket"]).describe("Art der Freigabe"),
        amount_chf: z.number().min(0).optional().describe("Betrag in CHF, falls es um Kosten geht"),
        work_order_id: z.uuid().optional().describe("Betroffener Auftrag"),
        message_id: z.uuid().optional().describe("Betroffene Nachricht"),
        ...audit
      }),
      annotations: PREPARE
    },
    async args =>
      ok(
        await agentWrite(args, "approval_requested", async (db, ticket) => {
          const approvalId = await createApproval(db, ticket.id as string, args.kind, args.reason, args);
          const blocks = ["cost_over_cap", "owner_approval", "work_order"].includes(args.kind) && ticket.status === "triaged";
          if (blocks) await setTicketStatus(db, ticket.id as string, "awaiting_approval");
          return { result: { approval_id: approvalId, ticket_status: blocks ? "awaiting_approval" : ticket.status }, toStatus: blocks ? "awaiting_approval" : undefined };
        })
      )
  );

  // ------------------------------------------------------------------ Auslösen

  server.registerTool(
    "schaden_send_message",
    {
      title: "Nachricht senden",
      description: `Gibt einen Nachrichtenentwurf zum Versand frei (Status queued; der Versanddienst stellt zu).

Ohne Freigabe erlaubt, wenn template_key in den agent_message_templates der Verwaltung steht und der Kanal für den Empfänger zulässig ist. Sonst entsteht ein Freigabe-Antrag und es wird nichts versendet (sent=false, approval_id).`,
      inputSchema: z.strictObject({ message_id: z.uuid().describe("Entwurf aus schaden_draft_message"), ...audit }),
      annotations: ACT
    },
    async args => {
      const found = await one(pool_, "select m.ticket_id from ticket_messages m join tickets t on t.id = m.ticket_id where m.id = $1 and t.org_id = $2", [args.message_id, ORG_ID]);
      if (!found) throw new ToolError("Keine solche Nachricht. schaden_draft_message erstellt einen Entwurf und liefert die message_id.");
      return ok(
        await agentWrite({ ...args, ticket: found.ticket_id as string }, "message_sent", async (db, ticket) => {
          const message = (await one(db, "select * from ticket_messages where id = $1 for update", [args.message_id]))!;
          if (message.direction !== "out" || message.status !== "draft") throw new ToolError(`Nachricht ist kein Entwurf (Status ${String(message.status)}). Nur Entwürfe können gesendet werden.`);
          const contractor = message.contractor_id ? await contractorOf(db, message.contractor_id as string) : undefined;
          assertChannelAllowed(message, ticket, contractor);
          const org = (await one(db, "select agent_message_templates from organizations where id = $1", [ORG_ID]))!;
          if (!(org.agent_message_templates as string[]).includes(message.template_key as string)) {
            const approvalId = await createApproval(db, ticket.id as string, "message", `Vorlage '${String(message.template_key)}' ist für Agenten nicht freigegeben. ${args.reason}`, { message_id: args.message_id });
            return { result: { sent: false, approval_id: approvalId, note: "Nicht gesendet. Freigabe beantragt; eine Person entscheidet im Backoffice." } };
          }
          await db.query("update ticket_messages set status = 'queued', sent_at = now() where id = $1", [args.message_id]);
          return { result: { sent: true, message_id: args.message_id, status: "queued" } };
        })
      );
    }
  );

  server.registerTool(
    "schaden_send_work_order",
    {
      title: "Auftrag senden",
      description: `Sendet einen Auftragsentwurf an den Handwerker und setzt das Ticket auf dispatched.

Ohne Freigabe nur, wenn alles zutrifft: Einstufung von einer Person bestätigt, Ticket im Status triaged, Kostendach höchstens auto_dispatch_limit_chf und höchstens Kompetenzsumme, Handwerker für die Liegenschaft gesetzt, kein offener Duplikat-Verdacht. Sonst entsteht ein Freigabe-Antrag, das Ticket geht auf awaiting_approval und es wird nichts versendet (sent=false, blocked_by).`,
      inputSchema: z.strictObject({ work_order_id: z.uuid().describe("Entwurf aus schaden_draft_work_order"), ...audit }),
      annotations: ACT
    },
    async args => {
      const found = await one(pool_, "select w.ticket_id from work_orders w join tickets t on t.id = w.ticket_id where w.id = $1 and t.org_id = $2", [args.work_order_id, ORG_ID]);
      if (!found) throw new ToolError("Kein solcher Auftrag. schaden_draft_work_order erstellt einen Entwurf und liefert die work_order_id.");
      return ok(
        await agentWrite({ ...args, ticket: found.ticket_id as string }, "work_order_sent", async (db, ticket) => {
          const order = (await one(db, "select * from work_orders where id = $1 for update", [args.work_order_id]))!;
          if (order.status !== "draft") throw new ToolError(`Auftrag ist kein Entwurf (Status ${String(order.status)}).`);
          if (ticket.status !== "triaged") {
            throw new ToolError(`Ticket ist im Status ${String(ticket.status)}. Ein Auftrag kann erst gesendet werden, wenn eine Person die Einstufung bestätigt hat (Status triaged).`);
          }
          const contractor = await contractorOf(db, order.contractor_id as string);
          const limits = (await one(
            db,
            `select coalesce(p.competence_limit_chf, o.competence_limit_chf) as competence, o.auto_dispatch_limit_chf as auto,
                    exists (select 1 from property_contractors pc where pc.property_id = p.id and pc.contractor_id = $2) as assigned
               from properties p join organizations o on o.id = p.org_id where p.id = $1`,
            [ticket.property_id, order.contractor_id]
          ))!;
          const suspect = await one(db, "select 1 from ticket_triage where ticket_id = $1 and status = 'proposed' and duplicate_of is not null limit 1", [ticket.id]);

          const cap = order.cost_cap_chf as number;
          const blockedBy: string[] = [];
          if (ticket.triage_confirmed_at === null) blockedBy.push("Einstufung ist nicht bestätigt");
          if (cap > (limits.auto as number)) blockedBy.push(`Kostendach CHF ${cap} liegt über dem Limit für automatische Beauftragung (CHF ${String(limits.auto)})`);
          if (cap > (limits.competence as number)) blockedBy.push(`Kostendach CHF ${cap} liegt über der Kompetenzsumme (CHF ${String(limits.competence)})`);
          if (!limits.assigned) blockedBy.push("Handwerker ist für diese Liegenschaft nicht gesetzt");
          if (suspect) blockedBy.push("offener Duplikat-Verdacht");

          if (blockedBy.length > 0) {
            const kind = cap > (limits.competence as number) ? "cost_over_cap" : "work_order";
            const approvalId = await createApproval(db, ticket.id as string, kind, `${blockedBy.join("; ")}. ${args.reason}`, { amount_chf: cap, work_order_id: args.work_order_id });
            await setTicketStatus(db, ticket.id as string, "awaiting_approval");
            return { result: { sent: false, blocked_by: blockedBy, approval_id: approvalId, ticket_status: "awaiting_approval", note: "Nicht gesendet. Freigabe beantragt; eine Person entscheidet im Backoffice." }, toStatus: "awaiting_approval" };
          }

          let channel = contractor.preferred_channel as string;
          if (channel === "whatsapp" && contractor.whatsapp_opt_in_at === null) channel = "email";
          if (channel === "email" && !contractor.email) throw new ToolError("Für diesen Handwerker ist keine E-Mail-Adresse hinterlegt und WhatsApp ist nicht freigegeben. Eine Person muss die Stammdaten ergänzen.");
          if (channel !== "email" && !contractor.phone) throw new ToolError("Für diesen Handwerker ist keine Telefonnummer hinterlegt. Eine Person muss die Stammdaten ergänzen.");

          await db.query("update work_orders set status = 'sent', sent_via = $2, sent_at = now() where id = $1", [args.work_order_id, channel]);
          await db.query(
            `insert into ticket_messages (ticket_id, direction, party, contractor_id, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
             values ($1, 'out', 'contractor', $2, $3, 'de', $4, $4, 'queued', 'work_order', 'agent', $5, now())`,
            [ticket.id, order.contractor_id, channel, order.instructions, AGENT_LABEL]
          );
          await setTicketStatus(db, ticket.id as string, "dispatched");
          return { result: { sent: true, work_order_id: args.work_order_id, sent_via: channel, ticket_status: "dispatched" }, toStatus: "dispatched" };
        })
      );
    }
  );

  server.registerTool(
    "schaden_set_status",
    {
      title: "Status setzen",
      description: `Setzt den Status eines Tickets, sofern der Wechsel für Agenten erlaubt ist (schaden_get_allowed_actions zeigt die Möglichkeiten).

Nicht hierüber: dispatched (nur schaden_send_work_order), closed, cancelled, duplicate und die Bestätigung der Einstufung (nur Personen). Für diese schaden_request_approval verwenden.`,
      inputSchema: z.strictObject({ ticket: ticketRef, to_status: z.enum(AGENT_STATUS).describe("Zielstatus"), ...audit }),
      annotations: ACT
    },
    async args =>
      ok(
        await agentWrite(args, "status_changed", async (db, ticket) => {
          if (ticket.status === args.to_status) throw new ToolError(`Ticket ist bereits im Status ${args.to_status}.`);
          await setTicketStatus(db, ticket.id as string, args.to_status);
          return { result: { ticket_status: args.to_status, previous_status: ticket.status }, toStatus: args.to_status };
        })
      )
  );

  server.registerTool(
    "schaden_record_contractor_response",
    {
      title: "Antwort des Handwerkers erfassen",
      description: `Erfasst, was ein Handwerker auf einen Auftrag geantwortet hat, und führt Auftrag und Ticket nach.

accepted mit slot_id -> Termin steht (Ticket scheduled); accepted ohne slot_id -> angenommen, Termin offen; declined -> Ticket zurück auf triaged; done -> Abschluss (Ticket done), verlangt einen vereinbarten Termin.
source_message_id muss eine eingegangene Nachricht des Handwerkers zu diesem Ticket sein. Liegt der Rechnungsbetrag über dem Kostendach, entsteht automatisch ein Freigabe-Antrag.`,
      inputSchema: z.strictObject({
        work_order_id: z.uuid().describe("Auftrag aus schaden_get_ticket"),
        response: z.enum(["accepted", "declined", "done"]).describe("Antwort des Handwerkers"),
        source_message_id: z.uuid().describe("Eingegangene Nachricht des Handwerkers, auf die sich das stützt"),
        slot_id: z.uuid().optional().describe("Gewähltes Zeitfenster, bei accepted"),
        completion_note: z.string().max(2000).optional().describe("Was gemacht wurde, bei done"),
        invoiced_amount_chf: z.number().min(0).optional().describe("Rechnungsbetrag in CHF, bei done"),
        ...audit
      }),
      annotations: ACT
    },
    async args => {
      const found = await one(pool_, "select w.ticket_id from work_orders w join tickets t on t.id = w.ticket_id where w.id = $1 and t.org_id = $2", [args.work_order_id, ORG_ID]);
      if (!found) throw new ToolError("Kein solcher Auftrag. Die work_order_id steht in schaden_get_ticket.");
      return ok(
        await agentWrite({ ...args, ticket: found.ticket_id as string }, "contractor_response_recorded", async (db, ticket) => {
          const order = (await one(db, "select * from work_orders where id = $1 for update", [args.work_order_id]))!;
          const source = await one(db, "select 1 from ticket_messages where id = $1 and ticket_id = $2 and direction = 'in' and party = 'contractor' and contractor_id = $3", [args.source_message_id, ticket.id, order.contractor_id]);
          if (!source) throw new ToolError("source_message_id ist keine eingegangene Nachricht dieses Handwerkers zu diesem Ticket. Ohne eine solche Nachricht darf keine Antwort erfasst werden.");
          const id = ticket.id as string;

          if (args.response === "declined") {
            if (order.status !== "sent" && order.status !== "accepted") throw new ToolError(`Auftrag im Status ${String(order.status)} kann nicht abgelehnt werden.`);
            await db.query("update work_orders set status = 'declined', responded_at = now() where id = $1", [order.id]);
            await setTicketStatus(db, id, "triaged");
            return { result: { work_order_status: "declined", ticket_status: "triaged", note: "Nächsten Partner mit schaden_list_contractors suchen." }, toStatus: "triaged" };
          }

          if (args.response === "accepted") {
            if (order.status !== "sent" && order.status !== "accepted") throw new ToolError(`Auftrag im Status ${String(order.status)} kann nicht angenommen werden.`);
            if (!args.slot_id) {
              await db.query("update work_orders set status = 'accepted', responded_at = now() where id = $1", [order.id]);
              return { result: { work_order_status: "accepted", ticket_status: ticket.status, note: "Termin offen. Mit slot_id erneut erfassen, sobald er steht." } };
            }
            const slot = await one(db, "select * from appointment_slots where id = $1 and ticket_id = $2", [args.slot_id, id]);
            if (!slot) throw new ToolError("slot_id gehört nicht zu diesem Ticket. Die Zeitfenster stehen in schaden_get_ticket.");
            await db.query("update work_orders set status = 'scheduled', responded_at = coalesce(responded_at, now()), scheduled_start = $2, scheduled_end = $3 where id = $1", [order.id, slot.starts_at, slot.ends_at]);
            await db.query("update appointment_slots set work_order_id = $2 where id = $1", [args.slot_id, order.id]);
            await setTicketStatus(db, id, "scheduled");
            return { result: { work_order_status: "scheduled", ticket_status: "scheduled", scheduled_start: slot.starts_at, scheduled_end: slot.ends_at }, toStatus: "scheduled" };
          }

          if (order.status !== "scheduled") throw new ToolError(`Abschluss verlangt einen vereinbarten Termin; der Auftrag ist im Status ${String(order.status)}. Zuerst response='accepted' mit slot_id erfassen.`);
          await db.query("update work_orders set status = 'done', completed_at = now(), completion_note = $2, invoiced_amount_chf = $3 where id = $1", [order.id, args.completion_note ?? null, args.invoiced_amount_chf ?? null]);
          await setTicketStatus(db, id, "done");
          const result: Row = { work_order_status: "done", ticket_status: "done" };
          if (args.invoiced_amount_chf !== undefined && args.invoiced_amount_chf > (order.cost_cap_chf as number)) {
            result.approval_id = await createApproval(db, id, "cost_over_cap", `Rechnung CHF ${args.invoiced_amount_chf} liegt über dem Kostendach CHF ${String(order.cost_cap_chf)}.`, { amount_chf: args.invoiced_amount_chf, work_order_id: order.id as string });
            result.note = "Rechnung über dem Kostendach. Freigabe beantragt.";
          }
          return { result, toStatus: "done" };
        })
      );
    }
  );

  server.registerTool(
    "schaden_escalate_emergency",
    {
      title: "Notfall eskalieren",
      description: `Markiert ein Ticket als Notfall mit Dringlichkeit emergency und stellt einen Alarm für den Pikettdienst und die zuständige Person in die Warteschlange.

Immer erlaubt, auch ohne bestätigte Einstufung. Im Zweifel eskalieren: Ein falscher Alarm ist billiger als ein übersehener Notfall. Zurückstufen kann nur eine Person.`,
      inputSchema: z.strictObject({
        ticket: ticketRef,
        emergency_type: z.string().min(2).max(60).describe("Art des Notfalls, z. B. 'wasser', 'gas', 'strom', 'heizung', 'lift'"),
        ...audit
      }),
      annotations: ACT
    },
    async args =>
      ok(
        await agentWrite(args, "emergency_escalated", async (db, ticket) => {
          await db.query("update tickets set is_emergency = true, urgency = 'emergency', emergency_type = $2 where id = $1", [ticket.id, args.emergency_type]);
          const alert = await one(
            db,
            `insert into ticket_messages (ticket_id, direction, party, channel, language, body_original, body_german, status, template_key, author_type, author_label, sent_at)
             values ($1, 'out', 'staff', 'internal', 'de', $2, $2, 'queued', 'emergency_alert', 'agent', $3, now()) returning id`,
            [ticket.id, `NOTFALL (${args.emergency_type}) bei Ticket ${String(ticket.number)}: ${args.reason}`, AGENT_LABEL]
          );
          const org = await one(db, "select emergency_phone is not null as has_phone from organizations where id = $1", [ORG_ID]);
          return { result: { is_emergency: true, urgency: "emergency", alert_message_id: alert!.id, alert_status: "queued", emergency_phone_configured: org!.has_phone, already_emergency: ticket.is_emergency } };
        })
      )
  );
}



