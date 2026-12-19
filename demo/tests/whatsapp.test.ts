import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { ASK_TEXT, RATE_TEXT, UNSUPPORTED_TEXT, composeConfirmation, extractMessages, handleMessage, verifySignature, type WaContext, type WaDeps, type ReportResult } from "../supabase/functions/demo/whatsapp.ts";

// Zustellung, wie Meta sie für eine eingehende Nachricht schickt
const delivery = (messages: unknown[], phoneId = "106540352242922") => ({
  object: "whatsapp_business_account",
  entry: [{ id: "102290129340398", changes: [{ field: "messages", value: {
    messaging_product: "whatsapp", metadata: { display_phone_number: "15550783881", phone_number_id: phoneId },
    contacts: [{ profile: { name: "Maria Silva" }, wa_id: "41791234567" }], messages,
  } }] }],
});
const text = (id: string, body: string) => ({ from: "41791234567", id, timestamp: "1797690000", type: "text", text: { body } });
const image = (id: string, caption?: string) => ({ from: "41791234567", id, timestamp: "1797690000", type: "image", image: { id: "media1", mime_type: "image/jpeg", sha256: "x", ...(caption ? { caption } : {}) } });

function world(over: Partial<{ ctx: WaContext; report: ReportResult; media: string | null; replyOk: boolean; attachError: string }> = {}) {
  const log: string[] = [], sent: string[] = [], seen = new Set<string>();
  const deps: WaDeps = {
    async claim(id) { if (seen.has(id)) return false; seen.add(id); return true; },
    async context() { return over.ctx ?? { awaiting: null, recent: null }; },
    async media() { log.push("media"); return over.media === undefined ? "QUJD" : over.media; },
    async createReport(input) { log.push(`report:${input.text}:${input.photos.length}:${input.reporter_phone}:${input.reporter_name}`); return over.report ?? { status: 200, body: { accepted: true, number: "M-2026-0031", token: "a".repeat(32), is_emergency: false, language: "pt", confirmation: "Recebemos a sua comunicação.", self_help_tip: "Feche a válvula.", safety_steps: [], photos_stored: input.photos.length } }; },
    async reply(token, t) { log.push(`reply:${token}:${t}`); return { ok: over.replyOk ?? true, language: "pt" }; },
    async attach(id) { log.push(`attach:${id}`); return over.attachError ? { error: over.attachError } : { number: "M-2026-0031" }; },
    async translate(t, lang) { return `[${lang}] ${t}`; },
    async send(to, body) { sent.push(body); return true; },
    statusUrl: (token, lang) => `https://example.test/?t=${token}&lang=${lang}`,
  };
  return { deps, log, sent };
}

// Signatur
const raw = JSON.stringify(delivery([text("wamid.1", "A torneira pinga")]));
const sig = "sha256=" + createHmac("sha256", "geheim").update(raw).digest("hex");
assert.equal(await verifySignature(raw, sig, "geheim"), true);
assert.equal(await verifySignature(raw + " ", sig, "geheim"), false, "veränderter Text");
assert.equal(await verifySignature(raw, sig, "anderes"), false, "falsches Secret");
assert.equal(await verifySignature(raw, null, "geheim"), false);
assert.equal(await verifySignature(raw, "sha256=zz", "geheim"), false);
assert.equal(await verifySignature(raw, sig.replace("sha256=", "sha1="), "geheim"), false);
assert.equal(await verifySignature(raw, sig, ""), false, "leeres Secret");

// Nachrichten herausholen
assert.equal(extractMessages(JSON.parse(raw), "106540352242922").length, 1);
assert.equal(extractMessages(JSON.parse(raw), "106540352242922")[0].name, "Maria Silva");
assert.equal(extractMessages(JSON.parse(raw), "999").length, 0, "fremde Nummer");
assert.equal(extractMessages({ object: "page", entry: [] }, null).length, 0);
assert.equal(extractMessages(null, null).length, 0);
assert.equal(extractMessages({ object: "whatsapp_business_account", entry: [{ changes: [{ field: "messages", value: { messaging_product: "whatsapp", metadata: { phone_number_id: "1" }, statuses: [{ id: "x", status: "delivered" }] } }] }] }, "1").length, 0, "nur Zustellstatus");

const run = async (msg: unknown, w = world()) => ({ outcome: await handleMessage(extractMessages(delivery([msg]), null)[0], w.deps), ...w });

// Neue Meldung, mit doppelter Zustellung
{
  const w = world();
  const a = await run(text("wamid.1", "A torneira pinga"), w);
  assert.equal(a.outcome, "created");
  assert.deepEqual(a.log, ["report:A torneira pinga:0:41791234567:Maria Silva"]);
  assert.equal(a.sent[0], "Recebemos a sua comunicação.\n\n💡 Feche a válvula.\n\n№ M-2026-0031\nhttps://example.test/?t=" + "a".repeat(32) + "&lang=pt");
  const b = await run(text("wamid.1", "A torneira pinga"), w);
  assert.equal(b.outcome, "duplicate"); assert.equal(w.sent.length, 1); assert.equal(w.log.length, 1);
}
// Foto mit Beschreibung
{ const r = await run(image("wamid.2", "Wasserfleck an der Decke")); assert.equal(r.outcome, "created"); assert.deepEqual(r.log, ["media", "report:Wasserfleck an der Decke:1:41791234567:Maria Silva"]); }
// Foto mit Beschreibung, Foto nicht ladbar
{ const r = await run(image("wamid.3", "Wasserfleck an der Decke"), world({ media: null })); assert.equal(r.outcome, "created"); assert.match(r.sent[0], /\[pt\] Das Foto konnte nicht gespeichert werden/); }
// Foto ohne Beschreibung, keine Meldung von eben
{ const r = await run(image("wamid.4")); assert.equal(r.outcome, "asked"); assert.equal(r.sent[0], ASK_TEXT); assert.deepEqual(r.log, ["media"]); }
// Foto ohne Beschreibung, Meldung von eben
{ const r = await run(image("wamid.5"), world({ ctx: { awaiting: null, recent: { id: "t1", number: "M-2026-0031", language: "de-CH" } } })); assert.equal(r.outcome, "photo_attached"); assert.deepEqual(r.log, ["media", "attach:t1"]); assert.equal(r.sent[0], "Das Foto wurde zur Meldung M-2026-0031 hinzugefügt."); }
// viertes Foto
{ const r = await run(image("wamid.6"), world({ attachError: "too_many", ctx: { awaiting: null, recent: { id: "t1", number: "M-2026-0031", language: "pt" } } })); assert.equal(r.outcome, "photo_rejected"); assert.match(r.sent[0], /^\[pt\] Zur Meldung M-2026-0031 sind schon drei Fotos/); }
// Antwort auf offene Rückfrage
{
  const ctx: WaContext = { awaiting: { id: "t1", token: "b".repeat(32), number: "M-2026-0031", language: "pt" }, recent: null };
  const r = await run(text("wamid.7", "A de água quente"), world({ ctx }));
  assert.equal(r.outcome, "reply"); assert.deepEqual(r.log, ["reply:" + "b".repeat(32) + ":A de água quente"]);
  assert.equal(r.sent[0], "[pt] Danke. Ihre Antwort zur Meldung M-2026-0031 ist bei der Verwaltung eingegangen.");
  // Rückfrage inzwischen nicht mehr offen: wird als neue Meldung behandelt
  const s = await run(text("wamid.8", "A de água quente"), world({ ctx, replyOk: false }));
  assert.equal(s.outcome, "created");
}
// Sprachnachricht, Standort usw.
{ const r = await run({ from: "41791234567", id: "wamid.9", type: "audio", audio: { id: "m" } }); assert.equal(r.outcome, "unsupported"); assert.equal(r.sent[0], UNSUPPORTED_TEXT); assert.equal(r.log.length, 0); }
// zu kurz, kein Schaden, Limit, Fehler
{ const r = await run(text("wamid.10", "ok")); assert.equal(r.outcome, "asked"); }
{ const r = await run(text("wamid.11", "Kaufen Sie jetzt"), world({ report: { status: 200, body: { accepted: false, message: "Das ist keine Schadensmeldung." } } })); assert.equal(r.outcome, "rejected"); assert.equal(r.sent[0], "Das ist keine Schadensmeldung."); }
{ const r = await run(text("wamid.12", "Heizung kalt"), world({ report: { status: 429, body: { error: "rate_limited" } } })); assert.equal(r.outcome, "rate_limited"); assert.equal(r.sent[0], RATE_TEXT); }
{ const r = await run(text("wamid.13", "Heizung kalt"), world({ report: { status: 400, body: { error: "x" } } })); assert.equal(r.outcome, "failed"); }
// Notfall
{
  const r = await run(text("wamid.14", "Banyoda su akıyor"), world({ report: { status: 200, body: { accepted: true, number: "M-2026-0032", token: "c".repeat(32), is_emergency: true, language: "tr", confirmation: "Bildiriminiz alındı.", self_help_tip: "ipucu", safety_steps: ["Ana vanayı kapatın.", "Elektriği kesin."], photos_stored: 0 } } }));
  assert.equal(r.outcome, "emergency");
  assert.equal(r.sent[0], "Bildiriminiz alındı.\n\n1. Ana vanayı kapatın.\n2. Elektriği kesin.\n\n[tr] Dies ist eine Demo: Es wird niemand alarmiert. Bei Gefahr rufen Sie die Feuerwehr 118 an.\n\n№ M-2026-0032\nhttps://example.test/?t=" + "c".repeat(32) + "&lang=tr");
}
// ohne KI: deutscher Ersatztext
assert.equal(composeConfirmation({ number: "M-1", confirmation: null }, "u"), "Ihre Meldung ist eingegangen und wird geprüft.\n\n№ M-1\nu");
// ungültiger Absender
{ const w = world(); assert.equal(await handleMessage({ message: { id: "x", from: "abc", type: "text", text: { body: "Hallo Welt" } }, name: null }, w.deps), "ignored"); assert.equal(w.sent.length, 0); }
console.log("WhatsApp-Ablauf: alle Prüfungen bestanden");
