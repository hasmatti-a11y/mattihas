import pg from "pg";

const DATABASE_URL = process.env.DATABASE_URL;
const ORG = process.env.ORG_ID;

if (!DATABASE_URL || !ORG) {
  console.error("DATABASE_URL and ORG_ID environment variables are required");
  process.exit(1);
}

/** Organisation, an die dieser Server gebunden ist. Jede Abfrage filtert darauf. */
export const ORG_ID: string = ORG;
/** Name des Skills oder Agenten, der im Protokoll als Akteur erscheint. */
export const AGENT_LABEL = process.env.AGENT_LABEL ?? "agent";

// numeric als Zahl statt als Text zurückgeben
pg.types.setTypeParser(1700, value => Number(value));

export const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 5 });

export type Row = Record<string, unknown>;
export type Db = pg.Pool | pg.PoolClient;

/** Fehler, dessen Text der Agent liest. Sagt, was nicht geht und was stattdessen offensteht. */
export class ToolError extends Error {}

export async function rows(db: Db, text: string, params: unknown[] = []): Promise<Row[]> {
  const result = await db.query(text, params);
  return result.rows as Row[];
}

export async function one(db: Db, text: string, params: unknown[] = []): Promise<Row | undefined> {
  return (await rows(db, text, params))[0];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Nimmt die Ticket-ID oder die Nummer (M-2026-0417) und gibt die ID in dieser Organisation zurück. */
export async function resolveTicketId(db: Db, ref: string): Promise<string> {
  const column = UUID.test(ref) ? "id" : "number";
  const ticket = await one(db, `select id from tickets where ${column} = $1 and org_id = $2`, [ref, ORG_ID]);
  if (!ticket) {
    throw new ToolError(`Kein Ticket '${ref}' in dieser Organisation. schaden_list_tickets liefert gültige IDs und Nummern.`);
  }
  return ticket.id as string;
}

export interface WriteOutcome {
  /** Was das Werkzeug zurückgibt; wird im Protokoll gespeichert und bei Wiederholung erneut geliefert. */
  result: Row;
  /** Neuer Ticketstatus, falls das Werkzeug ihn geändert hat. */
  toStatus?: string;
}

export interface WriteArgs {
  ticket: string;
  reason: string;
  idempotency_key: string;
}

/**
 * Führt einen Schreibzugriff als Agent aus: eine Transaktion, Ticket gesperrt,
 * Akteur für die Datenbankregeln gesetzt, Protokolleintrag geschrieben.
 * Derselbe idempotency_key liefert das frühere Ergebnis, ohne etwas zu wiederholen.
 */
export async function agentWrite(
  args: WriteArgs,
  eventType: string,
  work: (db: pg.PoolClient, ticket: Row) => Promise<WriteOutcome>
): Promise<Row> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query("select set_config('app.actor_type', 'agent', true)");
    const ticketId = await resolveTicketId(client, args.ticket);
    const ticket = await one(client, "select * from tickets where id = $1 for update", [ticketId]);
    if (!ticket) throw new ToolError("Ticket nicht gefunden.");

    const earlier = await one(
      client,
      "select event_type, payload from ticket_events where ticket_id = $1 and idempotency_key = $2",
      [ticketId, args.idempotency_key]
    );
    if (earlier) {
      await client.query("rollback");
      if (earlier.event_type !== eventType) {
        throw new ToolError(
          `idempotency_key '${args.idempotency_key}' wurde für dieses Ticket schon für '${String(earlier.event_type)}' verwendet. Nimm einen neuen Schlüssel.`
        );
      }
      return { ...((earlier.payload as Row).result as Row), replayed: true };
    }

    const outcome = await work(client, ticket);
    const changed = outcome.toStatus !== undefined && outcome.toStatus !== ticket.status;
    await client.query(
      `insert into ticket_events
         (ticket_id, org_id, actor_type, actor_label, event_type, from_status, to_status, reason, payload, idempotency_key)
       values ($1, $2, 'agent', $3, $4, $5, $6, $7, $8, $9)`,
      [
        ticketId,
        ORG_ID,
        AGENT_LABEL,
        eventType,
        changed ? ticket.status : null,
        changed ? outcome.toStatus : null,
        args.reason,
        JSON.stringify({ result: outcome.result }),
        args.idempotency_key
      ]
    );
    await client.query("commit");
    return outcome.result;
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    // P0001: Regel der Datenbank (Trigger). Der Text nennt die verletzte Regel.
    if (error instanceof pg.DatabaseError && error.code === "P0001") {
      throw new ToolError(`${error.message}. schaden_get_allowed_actions zeigt, was für dieses Ticket jetzt erlaubt ist.`);
    }
    throw error;
  } finally {
    client.release();
  }
}

/** Setzt den Ticketstatus; die Datenbank prüft, ob der Wechsel für Agenten erlaubt ist. */
export async function setTicketStatus(db: Db, ticketId: string, toStatus: string): Promise<void> {
  await db.query("update tickets set status = $2 where id = $1", [ticketId, toStatus]);
}

/** Erstellt einen Freigabe-Antrag und gibt seine ID zurück. */
export async function createApproval(
  db: Db,
  ticketId: string,
  kind: string,
  reason: string,
  extra: { amount_chf?: number; work_order_id?: string; message_id?: string } = {}
): Promise<string> {
  const approval = await one(
    db,
    `insert into approvals (ticket_id, kind, reason, amount_chf, work_order_id, message_id, requested_by, requested_label)
     values ($1, $2, $3, $4, $5, $6, 'agent', $7) returning id`,
    [ticketId, kind, reason, extra.amount_chf ?? null, extra.work_order_id ?? null, extra.message_id ?? null, AGENT_LABEL]
  );
  return approval!.id as string;
}

/** Tool-Ergebnis: dieselben Daten als JSON-Text und als structuredContent. */
export function ok(data: Row) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }], structuredContent: data };
}
