/**
 * Selbsttest: startet den gebauten Server über stdio, ruft die Werkzeuge wie ein Agent auf
 * und endet mit Fehlercode, sobald etwas nicht stimmt.
 *
 * Braucht eine leere Datenbank mit geladenem Schema und scripts/seed.sql:
 *   DATABASE_URL=postgres://... npm run build && npm run smoke
 */
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import pg from "pg";

const DATABASE_URL = process.env.DATABASE_URL ?? "";
const ORG = "a0000000-0000-4000-8000-000000000001";
const T1 = "a0000000-0000-4000-8000-000000000100";
const T2 = "a0000000-0000-4000-8000-000000000101";
const FOREIGN = "b0000000-0000-4000-8000-000000000100";
const CONTRACTOR = "a0000000-0000-4000-8000-000000000020";
const UNASSIGNED = "a0000000-0000-4000-8000-000000000021";
const STAFF = "a0000000-0000-4000-8000-000000000002";

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();

const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
    env: { ...getDefaultEnvironment(), DATABASE_URL, ORG_ID: ORG, AGENT_LABEL: "smoke-skill" }
  })
);

type Data = Record<string, any>;
let checks = 0;

async function call(name: string, args: Data): Promise<{ isError: boolean; data: Data; text: string }> {
  const result = await client.callTool({ name: `schaden_${name}`, arguments: args });
  const text = (result.content as { type: string; text: string }[]).map(c => c.text).join("\n");
  return { isError: result.isError === true, data: (result.structuredContent ?? {}) as Data, text };
}
const audit = (reason = "Selbsttest dieser Aktion") => ({ reason, idempotency_key: randomUUID() });
async function good(name: string, args: Data): Promise<Data> {
  const r = await call(name, args);
  assert.ok(!r.isError, `${name} sollte gelingen: ${r.text}`);
  checks++;
  return r.data;
}
async function bad(name: string, args: Data, expect: RegExp): Promise<void> {
  const r = await call(name, args);
  assert.ok(r.isError, `${name} sollte abgelehnt werden, lieferte: ${r.text}`);
  assert.match(r.text, expect, `${name}: unerwarteter Fehlertext: ${r.text}`);
  checks++;
}
/** Handlung einer Person im Backoffice, direkt in der Datenbank. */
async function asStaff(sql: string, params: unknown[] = []): Promise<void> {
  await db.query("begin");
  await db.query("select set_config('app.actor_type', 'staff', true)");
  await db.query(sql, params);
  await db.query("commit");
}
const scalar = async (sql: string, params: unknown[] = []) => Object.values((await db.query(sql, params)).rows[0])[0];

// --- Werkzeugliste
const { tools } = await client.listTools();
assert.equal(tools.length, 19, `19 Werkzeuge erwartet, ${tools.length} gefunden`);
assert.ok(tools.every(t => t.name.startsWith("schaden_") && t.description && t.annotations), "Jedes Werkzeug braucht Präfix, Beschreibung und Annotations");

// --- Lesen und Trennung der Organisationen
const list = await good("list_tickets", {});
assert.equal(list.total, 2, "nur die zwei Tickets der eigenen Organisation");
const number1 = list.tickets.find((t: Data) => t.id === T1).number as string;
const ticket = await call("get_ticket", { ticket: number1 });
assert.ok(!ticket.isError && ticket.data.id === T1, "Ticket über die Nummer lesbar");
for (const secret of ["0791234567", "pereira@example.com", "public_token", "access_token", "reporter_phone"]) {
  assert.ok(!ticket.text.includes(secret), `get_ticket darf '${secret}' nicht ausgeben`);
}
await bad("get_ticket", { ticket: FOREIGN }, /Kein Ticket/);
await bad("propose_triage", { ticket: FOREIGN, category: "Sanitär", urgency: "normal", responsibility: "landlord", reasoning: "Fremdes Ticket testen", confidence: 0.5, ...audit() }, /Kein Ticket/);
assert.equal((await good("find_similar_tickets", { ticket: T1 })).count, 1);
const context = await good("get_property_context", { property_id: ticket.data.property_id });
assert.equal(context.competence_limit_chf, 3000);
assert.equal(context.contractors.length, 1);
assert.ok(!JSON.stringify(context).includes("0797654321"), "keine Telefonnummer des Handwerkers");
assert.equal((await good("get_lifespan", { component: "geschirr" })).matches[0].years, 15);
await bad("list_tickets", { limit: 1000 }, /validation|Invalid/i);

// --- Einstufung vorschlagen; Wiederholung mit demselben Schlüssel führt nichts doppelt aus
const triageArgs = { ticket: T1, category: "Sanitär, Armatur", urgency: "normal", responsibility: "landlord", cost_estimate_min: 180, cost_estimate_max: 350, reasoning: "Tropfender Hahn, kein Folgeschaden.", confidence: 0.8, ...audit() };
const first = await good("propose_triage", triageArgs);
const again = await good("propose_triage", triageArgs);
assert.equal(again.replayed, true);
assert.equal(again.triage_id, first.triage_id);
assert.equal(await scalar("select count(*)::int from ticket_triage where ticket_id = $1", [T1]), 1);
assert.equal(await scalar("select status from tickets where id = $1", [T1]), "new", "Vorschlag ändert das Ticket nicht");
await bad("add_internal_note", { ticket: T1, body: "anderes Werkzeug, gleicher Schlüssel", reason: "Schlüssel prüfen", idempotency_key: triageArgs.idempotency_key }, /schon für/);

// --- Schranken vor der Bestätigung durch eine Person
await bad("set_status", { ticket: T1, to_status: "triaged", ...audit() }, /braucht einen Menschen/);
await bad("set_status", { ticket: T1, to_status: "closed", ...audit() }, /validation|Invalid/i);
await bad("set_status", { ticket: T1, to_status: "done", ...audit() }, /nicht erlaubt/);
const order1 = await good("draft_work_order", { ticket: T1, contractor_id: CONTRACTOR, instructions: "Armatur in der Küche abdichten, 3. OG links.", cost_cap_chf: 300, ...audit() });
await bad("send_work_order", { work_order_id: order1.work_order_id, ...audit() }, /Einstufung bestätigt/);
const allowed = await good("get_allowed_actions", { ticket: T1 });
assert.deepEqual(allowed.agent_may_set, ["awaiting_tenant"]);
assert.ok(allowed.needs_a_person.includes("triaged"));

// --- Person bestätigt; Auftrag innerhalb der Limiten geht ohne Freigabe raus
await asStaff("update tickets set status = 'triaged', category = 'Sanitär', triage_confirmed_by = $2, triage_confirmed_at = now() where id = $1", [T1, STAFF]);
const sent = await good("send_work_order", { work_order_id: order1.work_order_id, ...audit() });
assert.equal(sent.sent, true);
assert.equal(sent.sent_via, "email", "ohne WhatsApp-Einwilligung fällt der Versand auf E-Mail zurück");
assert.equal(await scalar("select status from tickets where id = $1", [T1]), "dispatched");
await bad("send_work_order", { work_order_id: order1.work_order_id, ...audit() }, /kein Entwurf/);

// --- Antwort des Handwerkers nur mit eingegangener Nachricht
await bad("record_contractor_response", { work_order_id: order1.work_order_id, response: "accepted", source_message_id: randomUUID(), ...audit() }, /keine eingegangene Nachricht/);
const inbound = (await db.query(
  "insert into ticket_messages (ticket_id, direction, party, contractor_id, channel, body_original, status, author_type) values ($1, 'in', 'contractor', $2, 'email', 'Kann morgen kommen.', 'received', 'contractor') returning id",
  [T1, CONTRACTOR]
)).rows[0].id as string;
const slots = await good("propose_slots", { ticket: T1, slots: [{ starts_at: "2026-12-21T08:00:00+01:00", ends_at: "2026-12-21T10:00:00+01:00" }], ...audit() });
await bad("record_contractor_response", { work_order_id: order1.work_order_id, response: "done", source_message_id: inbound, ...audit() }, /vereinbarten Termin/);
const scheduled = await good("record_contractor_response", { work_order_id: order1.work_order_id, response: "accepted", source_message_id: inbound, slot_id: slots.slot_ids[0], ...audit() });
assert.equal(scheduled.ticket_status, "scheduled");
const done = await good("record_contractor_response", { work_order_id: order1.work_order_id, response: "done", source_message_id: inbound, completion_note: "Dichtung ersetzt", invoiced_amount_chf: 420, ...audit() });
assert.equal(done.ticket_status, "done");
assert.ok(done.approval_id, "Rechnung über dem Kostendach erzeugt einen Freigabe-Antrag");

// --- Zweites Ticket: Auftrag über dem Limit und an nicht gesetzten Partner braucht Freigabe
await asStaff("update tickets set status = 'triaged', triage_confirmed_by = $2, triage_confirmed_at = now() where id = $1", [T2, STAFF]);
const order2 = await good("draft_work_order", { ticket: T2, contractor_id: UNASSIGNED, instructions: "WC-Spülkasten prüfen und Ventil ersetzen.", cost_cap_chf: 900, ...audit() });
const blocked = await good("send_work_order", { work_order_id: order2.work_order_id, ...audit() });
assert.equal(blocked.sent, false);
assert.equal(blocked.blocked_by.length, 2, `zwei Gründe erwartet: ${JSON.stringify(blocked.blocked_by)}`);
assert.equal(await scalar("select status from tickets where id = $1", [T2]), "awaiting_approval");
assert.equal(await scalar("select status from work_orders where id = $1", [order2.work_order_id]), "draft", "nichts versendet");
assert.equal(await scalar("select count(*)::int from ticket_messages where ticket_id = $1 and party = 'contractor'", [T2]), 0);

// --- Nachrichten: freigegebene Vorlage geht raus, freier Text braucht Freigabe, Kanalregeln greifen
const status = await good("draft_message", { ticket: T2, to: "tenant", channel: "sms", body_german: "Ihre Meldung wird geprüft.", template_key: "status_update", ...audit() });
assert.equal((await good("send_message", { message_id: status.message_id, ...audit() })).sent, true);
const free = await good("draft_message", { ticket: T2, to: "tenant", channel: "sms", body_german: "Bitte zahlen Sie die Reparatur selbst.", template_key: "free_text", ...audit() });
const held = await good("send_message", { message_id: free.message_id, ...audit() });
assert.equal(held.sent, false);
assert.equal(await scalar("select status from ticket_messages where id = $1", [free.message_id]), "draft");
const wa = await good("draft_message", { ticket: T2, to: "tenant", channel: "whatsapp", body_german: "Statusmeldung", template_key: "status_update", ...audit() });
await bad("send_message", { message_id: wa.message_id, ...audit() }, /WhatsApp an den Mieter/);
const waContractor = await good("draft_message", { ticket: T2, to: "contractor", contractor_id: CONTRACTOR, channel: "whatsapp", body_german: "Rückfrage", template_key: "status_update", ...audit() });
await bad("send_message", { message_id: waContractor.message_id, ...audit() }, /nicht zugestimmt/);
await bad("draft_message", { ticket: T2, to: "contractor", channel: "email", body_german: "ohne ID", template_key: "status_update", ...audit() }, /contractor_id fehlt/);

// --- Notfall: immer erlaubt, und der Agent kann nicht zurückstufen
const emergency = await good("escalate_emergency", { ticket: T2, emergency_type: "wasser", ...audit("Mieter meldet, dass Wasser aus der Decke läuft") });
assert.equal(emergency.alert_status, "queued");
assert.equal(await scalar("select urgency from tickets where id = $1", [T2]), "emergency");
assert.equal((await good("list_tickets", {})).tickets[0].id, T2, "Notfall steht zuoberst");

// --- Protokoll: jede gelungene Schreibaktion hat genau einen Eintrag mit Akteur und Begründung
const events = (await db.query("select actor_type, actor_label, reason, idempotency_key from ticket_events where org_id = $1", [ORG])).rows;
assert.ok(events.length >= 15, `mindestens 15 Protokolleinträge erwartet, ${events.length} gefunden`);
assert.ok(events.every(e => e.actor_type === "agent" && e.actor_label === "smoke-skill" && e.reason && e.idempotency_key));
assert.equal(await scalar("select count(*)::int from ticket_events where org_id <> $1", [ORG]), 0, "keine Spuren in der fremden Organisation");

await client.close();
await db.end();
console.error(`Selbsttest bestanden: ${checks} Werkzeugaufrufe geprüft, ${events.length} Protokolleinträge.`);
