# schaden-tickets-mcp-server

MCP-Server für die Ticket-Datenbank der Schadensmeldung. Er ist die einzige Tür, durch die Agenten (Claude, Cowork-Skills) mit Tickets arbeiten: 8 Werkzeuge zum Lesen, 6 zum Vorbereiten, 5 zum Auslösen.

Datenmodell und Regeln: [`docs/schadensmeldung`](../../docs/schadensmeldung/ticket-datenmodell-und-mcp-werkzeuge.md).

## Stand

- Gebaut mit dem MCP TypeScript SDK v2, Transport stdio.
- Der Selbsttest (`npm run smoke`) läuft gegen eine lokale Postgres-16-Datenbank durch.
- Noch nicht gegen Supabase und noch nicht mit einem echten Agenten getestet.
- **Kein Versand:** `schaden_send_message`, `schaden_send_work_order` und `schaden_escalate_emergency` stellen Nachrichten nur in die Warteschlange (Status `queued`). Der Dienst, der sie per SMS, WhatsApp oder E-Mail zustellt und den Pikett alarmiert, existiert noch nicht.
- **Keine Dateien:** `schaden_get_attachment` liefert nur die Angaben zum Anhang, nicht das Bild.
- Die Texte werden nicht übersetzt; das ist Aufgabe des Versanddienstes.

## Einrichten

```bash
npm install
npm run build
```

Umgebungsvariablen:

| Variable | Pflicht | Bedeutung |
|---|---|---|
| `DATABASE_URL` | ja | Postgres-Verbindung mit Schreibrecht auf das Schema |
| `ORG_ID` | ja | Organisation (Verwaltung), an die der Server gebunden ist. Er sieht und ändert nur deren Daten. |
| `AGENT_LABEL` | nein | Name des Skills oder Agenten; erscheint im Protokoll jedes Tickets. Standard `agent`. |

Der Server verbindet sich direkt mit der Datenbank und umgeht damit die Zugriffsregeln pro Organisation (Row Level Security). Die Trennung stellt er selbst über `ORG_ID` sicher. Die Verbindung gehört deshalb nur auf einen Server, nie in ein Endgerät.

## In Claude einbinden

```json
{
  "mcpServers": {
    "schaden-tickets": {
      "command": "node",
      "args": ["/pfad/zu/schaden-tickets-mcp-server/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgres://…",
        "ORG_ID": "…",
        "AGENT_LABEL": "triage-skill"
      }
    }
  }
}
```

## Selbsttest

Braucht eine leere Datenbank, in die das Schema und die Testdaten geladen sind:

```bash
psql "$DATABASE_URL" -f ../../docs/schadensmeldung/schema.sql -f scripts/seed.sql
DATABASE_URL=… npm run smoke
```

Ausserhalb von Supabase fehlt die Funktion `auth.uid()`, auf die das Schema verweist. Für lokale Tests vorher anlegen:

```sql
create schema auth;
create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
```

Der Test prüft unter anderem: Trennung der Organisationen, keine Kontaktdaten in den Antworten, Schutz gegen doppelte Ausführung, alle Schranken vor und nach der Bestätigung durch eine Person, Freigabe-Anträge bei überschrittenen Limiten, Kanalregeln für WhatsApp, Notfall-Eskalation und das Protokoll.

## Regeln für jeden Schreibzugriff

- `reason` und `idempotency_key` sind Pflicht. Derselbe Schlüssel liefert das frühere Ergebnis, ohne etwas zu wiederholen.
- Jeder gelungene Schreibzugriff erzeugt genau einen Eintrag in `ticket_events`.
- Was die Datenbank verbietet (Statuswechsel, Zurückstufen eines Notfalls), kommt als lesbarer Fehler mit dem Hinweis auf den erlaubten Weg zurück.

## Supabase

Das Schema ist im Supabase-Projekt `schadensmeldung` (Region Zürich, `eu-central-2`) eingespielt. Dort sind die Zugriffsregeln pro Organisation geprüft: Eine angemeldete Person sieht und ändert nur die Daten ihrer Verwaltung, ohne Anmeldung ist nichts lesbar. Der Selbsttest dieses Servers ist gegen Supabase noch nicht gelaufen; dafür braucht es die Datenbank-Verbindung des Projekts als `DATABASE_URL`.
