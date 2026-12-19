// WhatsApp-Eingang über die WhatsApp Business Platform (Cloud API) von Meta.
// Dieses Modul kennt weder Datenbank noch Netz: Alles, was es dazu braucht, erhält es als "deps".
// So lässt sich der Ablauf mit nachgestellten Nachrichten prüfen.

export interface WaMessage {
  id?: string;
  from?: string;
  type?: string;
  text?: { body?: string };
  image?: { id?: string; caption?: string };
}
export interface WaIncoming { message: WaMessage; name: string | null }

interface TicketRef { id: string; number: string; language: string | null; token?: string }
export interface WaContext { awaiting: (TicketRef & { token: string }) | null; recent: TicketRef | null }

export interface ReportInput { text: string; photos: { data: string }[]; reporter_phone: string; reporter_name: string | null }
export interface ReportResult { status: number; body: Record<string, any> }

export interface WaDeps {
  claim(messageId: string): Promise<boolean>;
  context(phone: string): Promise<WaContext>;
  media(mediaId: string): Promise<string | null>; // JPEG als Base64, sonst null
  createReport(input: ReportInput): Promise<ReportResult>;
  reply(token: string, text: string): Promise<{ ok: boolean; language: string | null }>;
  attach(ticketId: string, photo: string): Promise<{ number?: string; error?: string }>;
  translate(text: string, language: string): Promise<string | null>;
  send(to: string, body: string): Promise<boolean>;
  statusUrl(token: string, language: string | null): string;
}

// Solange die Sprache des Mieters unbekannt ist: Deutsch und Englisch
export const ASK_TEXT = "Bitte beschreiben Sie kurz in einer Textnachricht, was kaputt ist. Fotos können Sie dazu senden.\n\nPlease describe briefly in a text message what is broken. You can add photos.";
export const UNSUPPORTED_TEXT = "Diese Art von Nachricht können wir hier nicht auswerten, auch keine Sprachnachrichten. Bitte beschreiben Sie den Schaden als Text.\n\nWe cannot process this type of message here, including voice messages. Please describe the damage as text.";
export const RATE_TEXT = "Die Demo hat ihr Stundenlimit erreicht. Bitte versuchen Sie es später nochmals.\n\nThe demo has reached its hourly limit. Please try again later.";
export const FAIL_TEXT = "Das hat leider nicht geklappt. Bitte senden Sie Ihre Nachricht später nochmals.\n\nSorry, that did not work. Please send your message again later.";

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

// Meta signiert den unveränderten Text der Anfrage mit dem App Secret: "sha256=<hex>" im Kopf X-Hub-Signature-256
export async function verifySignature(raw: string, header: string | null, secret: string): Promise<boolean> {
  if (!header || !header.startsWith("sha256=") || !secret) return false;
  const signature = hexToBytes(header.slice(7));
  if (!signature) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return await crypto.subtle.verify("HMAC", key, signature, encoder.encode(raw));
}

// Holt die eingehenden Nachrichten aus der Zustellung. Zustellungen für andere Nummern und reine Statusmeldungen fallen weg.
export function extractMessages(payload: any, phoneNumberId: string | null): WaIncoming[] {
  const found: WaIncoming[] = [];
  if (payload?.object !== "whatsapp_business_account" || !Array.isArray(payload.entry)) return found;
  for (const entry of payload.entry) {
    for (const change of Array.isArray(entry?.changes) ? entry.changes : []) {
      const value = change?.value;
      if (change?.field !== "messages" || value?.messaging_product !== "whatsapp") continue;
      if (phoneNumberId && value?.metadata?.phone_number_id !== phoneNumberId) continue;
      const names = new Map<string, string>();
      for (const c of Array.isArray(value.contacts) ? value.contacts : []) {
        if (typeof c?.wa_id === "string" && typeof c?.profile?.name === "string") names.set(c.wa_id, c.profile.name);
      }
      for (const message of Array.isArray(value.messages) ? value.messages : []) {
        if (message && typeof message === "object") found.push({ message, name: names.get(message.from) ?? null });
      }
    }
  }
  return found;
}

// Fester deutscher Text in der Sprache des Mieters; ohne Übersetzung bleibt er deutsch
async function say(deps: WaDeps, german: string, language: string | null | undefined): Promise<string> {
  if (!language || /^de/i.test(language)) return german;
  return (await deps.translate(german, language)) ?? german;
}

// Bestätigung einer neuen Meldung. Bestätigung, Tipp und Sofortmassnahmen stehen schon in der Sprache des Mieters.
export function composeConfirmation(body: Record<string, any>, url: string, extra: string[] = []): string {
  const lines: string[] = [];
  lines.push(body.confirmation || "Ihre Meldung ist eingegangen und wird geprüft.");
  const steps: string[] = body.is_emergency && Array.isArray(body.safety_steps) ? body.safety_steps : [];
  if (steps.length > 0) lines.push(steps.map((s, i) => `${i + 1}. ${s}`).join("\n"));
  lines.push(...extra);
  if (body.self_help_tip && !body.is_emergency) lines.push(`💡 ${body.self_help_tip}`);
  lines.push(`№ ${body.number}\n${url}`);
  return lines.join("\n\n");
}

// Verarbeitet eine eingehende Nachricht und gibt zurück, was daraus wurde
export async function handleMessage(incoming: WaIncoming, deps: WaDeps): Promise<string> {
  const m = incoming.message;
  const from = m.from ?? "";
  if (!/^\d{6,20}$/.test(from) || typeof m.id !== "string" || m.id.length === 0) return "ignored";
  if (!(await deps.claim(m.id))) return "duplicate";

  let text = "";
  let mediaId: string | null = null;
  if (m.type === "text") text = (m.text?.body ?? "").trim();
  else if (m.type === "image") {
    text = (m.image?.caption ?? "").trim();
    mediaId = m.image?.id ?? null;
  } else {
    await deps.send(from, UNSUPPORTED_TEXT);
    return "unsupported";
  }
  text = text.slice(0, 2000);

  const ctx = await deps.context(from);
  const photo = mediaId ? await deps.media(mediaId) : null;

  // Offene Rückfrage der Verwaltung: Der Text ist die Antwort darauf
  if (ctx.awaiting && text.length >= 2) {
    const answered = await deps.reply(ctx.awaiting.token, text);
    if (answered.ok) {
      if (photo) await deps.attach(ctx.awaiting.id, photo);
      await deps.send(from, await say(deps, `Danke. Ihre Antwort zur Meldung ${ctx.awaiting.number} ist bei der Verwaltung eingegangen.`, answered.language ?? ctx.awaiting.language));
      return "reply";
    }
  }

  // Foto ohne Beschreibung: gehört zur Meldung von eben, sonst nachfragen
  if (text.length < 3) {
    const target = ctx.awaiting ?? ctx.recent;
    if (photo && target) {
      const attached = await deps.attach(target.id, photo);
      await deps.send(from, await say(deps, attached.error
        ? `Zur Meldung ${target.number} sind schon drei Fotos gespeichert. Dieses Foto wurde nicht übernommen.`
        : `Das Foto wurde zur Meldung ${target.number} hinzugefügt.`, target.language));
      return attached.error ? "photo_rejected" : "photo_attached";
    }
    await deps.send(from, ASK_TEXT);
    return "asked";
  }

  // Neue Meldung
  const result = await deps.createReport({ text, photos: photo ? [{ data: photo }] : [], reporter_phone: from, reporter_name: incoming.name });
  if (result.status === 429) {
    await deps.send(from, RATE_TEXT);
    return "rate_limited";
  }
  if (result.status !== 200) {
    await deps.send(from, FAIL_TEXT);
    return "failed";
  }
  if (result.body.accepted === false) {
    await deps.send(from, result.body.message || ASK_TEXT);
    return "rejected";
  }
  const language: string | null = result.body.language ?? null;
  const extra: string[] = [];
  if (result.body.is_emergency) extra.push(await say(deps, "Dies ist eine Demo: Es wird niemand alarmiert. Bei Gefahr rufen Sie die Feuerwehr 118 an.", language));
  if (mediaId && !result.body.photos_stored) extra.push(await say(deps, "Das Foto konnte nicht gespeichert werden. Sie können es nochmals senden.", language));
  await deps.send(from, composeConfirmation(result.body, deps.statusUrl(result.body.token, language), extra));
  return result.body.is_emergency ? "emergency" : "created";
}
