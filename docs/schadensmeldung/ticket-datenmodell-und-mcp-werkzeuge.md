# Ticket-Datenmodell und MCP-Werkzeuge

Entwurf für das Backoffice der Schadensmeldung. Das Schema steht in [`schema.sql`](schema.sql) und ist die Quelle für Spalten und Typen; dieses Dokument erklärt den Aufbau, die Regeln und die Werkzeuge, mit denen Agenten arbeiten.

Stand: Entwurf. Das Schema lädt fehlerfrei in Postgres 16 und die Regeln unten sind dort getestet. Die Zugriffsregeln (Row Level Security) und die MCP-Werkzeuge sind noch nicht umgesetzt oder getestet. In Supabase ist nichts angelegt.

## Grundsätze

1. **Ein Ticketfluss, viele Eingänge.** Widget, QR-Code, Voicebot, E-Mail-Parser, WhatsApp und manuell erfasste Anrufe landen in derselben Tabelle. Der Kanal ist ein Feld und damit die Basis für die Kennzahl «Anteil digital».
2. **Vorschlag und Entscheid sind getrennt.** Agenten schreiben Vorschläge in `ticket_triage`. Erst die Bestätigung durch eine Person überträgt sie ins Ticket.
3. **Alles wird protokolliert.** Jede Aktion steht in `ticket_events` mit Akteur, Begründung und Zeitpunkt. Die Tabelle lässt sich nur ergänzen.
4. **Das Original bleibt unverändert.** `original_text` kann nach dem Eingang nicht mehr geändert werden. Die deutsche Übersetzung steht daneben.
5. **Mandantenfähig.** Jede Verwaltung ist eine Organisation; alle Daten hängen an `org_id`.

## Tabellen

| Tabelle | Inhalt | Wichtig für Agenten |
|---|---|---|
| `organizations` | Verwaltung mit Branding und Limiten | Kompetenzsumme, Limit für automatische Beauftragung, Kleinunterhalt-Hinweis |
| `staff_users` | Mitarbeitende mit Rolle (Admin, Bewirtschaftung, Hauswart) | wer bestätigt und freigibt |
| `properties`, `units` | Liegenschaft und Wohnung, je mit QR-Token | Kompetenzsumme pro Liegenschaft, Hauswart |
| `tenants` | Mieter mit Sprache und Kontakt | bevorzugte Sprache für Antworten |
| `contractors`, `property_contractors` | Handwerker, Gewerke, bevorzugter Kanal, WhatsApp-Einwilligung; Zuteilung pro Liegenschaft | erste Wahl pro Gewerk, Rahmenvertrag ja oder nein |
| `lifespan_reference` | Lebensdauer pro Bauteil, von der Verwaltung gepflegt | Kostenteilung nach Alter |
| `tickets` | die Meldung mit Original, Übersetzung, bestätigter Einstufung und Status | Kern |
| `ticket_attachments` | Fotos, Sprachaufnahmen, Dokumente, Rechnungen | Bildanalyse |
| `ticket_triage` | Einstufungsvorschläge mit Begründung und Sicherheit | hier schreiben Agenten |
| `ticket_messages` | Nachrichten an Mieter, Handwerker, Eigentümer sowie interne Notizen | Entwürfe und Versand |
| `work_orders` | Auftrag an einen Handwerker mit Kostendach, Termin und Abschluss | Entwurf und Versand |
| `appointment_slots` | Zeitfenster, die Mieter anbieten und Handwerker wählen | Terminabstimmung |
| `approvals` | Freigaben: Einstufung, Kosten über Limit, Eigentümer, Nachricht, Auftrag, Abschluss | Agenten beantragen, Menschen entscheiden |
| `ticket_events` | Protokoll, nur zum Anhängen, mit Schlüssel gegen doppelte Ausführung | jede Werkzeug-Aktion |
| `ticket_status_transitions` | erlaubte Statuswechsel und ob ein Agent sie auslösen darf | Regelwerk |

Mieter und Handwerker haben kein Login. Sie erreichen ihre Seiten über Token (`tickets.public_token` für die Statusseite, `work_orders.access_token` für die Auftragsseite). Diese Zugriffe laufen über Server-Funktionen, nie direkt auf die Tabellen.

## Status eines Tickets

| Status | Bedeutung |
|---|---|
| `new` | eingegangen, noch nicht bestätigt eingestuft |
| `triaged` | Einstufung von einer Person bestätigt |
| `awaiting_tenant` | Rückfrage an den Mieter offen |
| `awaiting_approval` | wartet auf Freigabe (Kosten, Eigentümer) |
| `dispatched` | Auftrag an Handwerker gesendet |
| `scheduled` | Termin steht |
| `done` | Handwerker meldet Abschluss |
| `closed` | abgeschlossen |
| `cancelled` | zurückgezogen |
| `duplicate` | mit anderem Ticket zusammengeführt |

Erlaubte Wechsel. «Agent» heisst: Ein Agent darf den Wechsel selbst auslösen. Alle anderen brauchen eine Person oder das System.

| Von | Nach | Agent |
|---|---|---|
| `new` | `triaged` | nein |
| `new`, `triaged` | `awaiting_tenant` | ja |
| `awaiting_tenant` | `new`, `triaged` | ja |
| `triaged` | `awaiting_approval` | ja |
| `triaged` | `dispatched` | ja, nur innerhalb der Limiten |
| `awaiting_approval` | `dispatched`, `triaged` | nein |
| `dispatched` | `scheduled`, `triaged` | ja |
| `scheduled` | `done`, `dispatched` | ja |
| `done` | `closed`, `triaged` | nein |
| `closed` | `triaged` | nein |
| `new`, `triaged` | `duplicate` | nein |
| alle offenen | `cancelled` | nein |

Die Datenbank setzt das durch: Ein Trigger weist jeden Wechsel ab, der nicht in `ticket_status_transitions` steht, und jeden nicht freigegebenen Wechsel, wenn der Akteur ein Agent ist.

## Regeln in der Datenbank

Diese Regeln sind im Schema umgesetzt und gegen eine lokale Postgres-Datenbank getestet:

- Die Ticketnummer (`M-2026-0001`) wird pro Organisation fortlaufend vergeben.
- Nicht erlaubte Statuswechsel werden abgewiesen.
- Ein Agent kann keinen Wechsel auslösen, der einer Person vorbehalten ist.
- `original_text` lässt sich nicht ändern.
- Ein Agent kann einen Notfall nicht zurückstufen.
- `ticket_events` lässt sich weder ändern noch löschen.
- Derselbe Ausführungsschlüssel wird pro Ticket nur einmal angenommen.
- Status `duplicate` verlangt einen Verweis auf das Hauptticket.

Folge der Protokollregel: Ein Ticket mit Ereignissen lässt sich nicht löschen. Für Löschbegehren nach Datenschutzgesetz braucht es einen eigenen, bewusst gebauten Weg (Anonymisieren statt Löschen). Das ist offen.

## MCP-Server `schaden-tickets`

Der Server ist die einzige Tür für Agenten. Er läuft serverseitig, ist an eine Organisation gebunden und setzt bei jedem Schreibzugriff den Akteur auf `agent`, damit die Regeln der Datenbank greifen.

Für alle Werkzeuge gilt:

- Jeder Schreibzugriff verlangt `reason` (ein Satz, warum) und `idempotency_key`.
- Jeder Aufruf erzeugt einen Eintrag in `ticket_events` mit dem Namen des Skills als `actor_label`.
- Lesende Werkzeuge geben keine Telefonnummern und E-Mail-Adressen zurück. Versand läuft über IDs.
- Eine Ablehnung nennt die verletzte Regel und den Weg, der stattdessen offensteht.

### Lesen

| Werkzeug | Eingabe | Rückgabe |
|---|---|---|
| `list_tickets` | `status[]`, `urgency[]`, `property_id`, `assigned_staff_id`, `channel`, `since`, `limit`, `cursor` | Kurzliste: Nummer, Titel, Status, Dringlichkeit, Kanal, Adresse, Alter |
| `get_ticket` | `ticket_id` oder `number` | Ticket mit Original und Übersetzung, Anhängen, Nachrichten, Aufträgen, offenen Freigaben, letztem Vorschlag, Protokoll |
| `get_attachment` | `attachment_id` | Bild oder Datei zur Analyse |
| `find_similar_tickets` | `ticket_id`, `days` (Standard 14) | offene Tickets derselben Liegenschaft mit ähnlicher Kategorie |
| `get_property_context` | `property_id` | Kompetenzsumme, Limit für automatische Beauftragung, Hauswart, offene Tickets, gesetzte Partner |
| `list_contractors` | `property_id`, `trade`, `emergency_only` | Partner in Reihenfolge der Priorität mit Rahmenvertrag, bevorzugtem Kanal, WhatsApp-Einwilligung |
| `get_lifespan` | `component` | Lebensdauer in Jahren und Quelle |
| `get_allowed_actions` | `ticket_id` | welche Statuswechsel und Werkzeuge für dieses Ticket jetzt erlaubt sind |

### Vorbereiten (frei für Agenten, ohne Wirkung nach aussen)

| Werkzeug | Eingabe | Wirkung |
|---|---|---|
| `propose_triage` | `ticket_id`, `category`, `urgency`, `is_emergency`, `responsibility`, `cost_estimate_min`, `cost_estimate_max`, `duplicate_of`, `self_help_tip`, `reasoning`, `confidence` | neuer Vorschlag in `ticket_triage` |
| `add_internal_note` | `ticket_id`, `body` | interne Notiz |
| `draft_message` | `ticket_id`, `to` (Mieter, Handwerker, Eigentümer), `channel`, `body_german`, `template_key` | Entwurf; die Übersetzung in die Sprache des Empfängers passiert beim Versand |
| `draft_work_order` | `ticket_id`, `contractor_id`, `instructions`, `cost_cap_chf` | Auftrag im Status Entwurf |
| `propose_slots` | `ticket_id`, `slots[]` | Zeitfenster zur Auswahl |
| `request_approval` | `ticket_id`, `kind`, `reason`, `amount_chf`, `work_order_id`, `message_id` | Freigabe-Antrag; Ticket geht bei Kosten auf `awaiting_approval` |

### Auslösen (mit Schranken)

| Werkzeug | Eingabe | Erlaubt, wenn | Sonst |
|---|---|---|---|
| `send_message` | `message_id` | Vorlage ist für Agenten freigegeben (Eingangsbestätigung, Statusmeldung, Rückfrage) und der Kanal ist für den Empfänger zulässig | Freigabe-Antrag |
| `send_work_order` | `work_order_id` | Einstufung bestätigt, Kostendach höchstens `auto_dispatch_limit_chf` und höchstens Kompetenzsumme, Partner ist für Liegenschaft und Gewerk gesetzt, kein offener Duplikat-Verdacht | Freigabe-Antrag |
| `set_status` | `ticket_id`, `to_status` | Wechsel ist für Agenten freigegeben | Ablehnung mit Verweis auf `request_approval` |
| `record_contractor_response` | `work_order_id`, `response` (angenommen, abgelehnt, erledigt), `slot_id`, `completion_note`, `invoiced_amount_chf` | Antwort stammt aus einer eingegangenen Nachricht des Handwerkers | Ablehnung |
| `escalate_emergency` | `ticket_id`, `emergency_type` | immer | – |

`escalate_emergency` setzt das Ticket auf Notfall, alarmiert den Pikettdienst und informiert die zuständige Person. Es ist bewusst das einzige Werkzeug ohne Schranke: Ein falscher Alarm ist billiger als ein übersehener Notfall.

Der Standardwert von `auto_dispatch_limit_chf` ist 0. Ohne bewusste Einstellung der Verwaltung beauftragt ein Agent also nie selbst.

### Nicht für Agenten

Diese Aktionen gibt es nur in der Oberfläche für Mitarbeitende:

- Einstufung bestätigen oder übersteuern
- Freigaben entscheiden
- Notfall zurückstufen
- Ticket schliessen, stornieren oder als Duplikat zusammenführen
- Stammdaten ändern (Liegenschaften, Mieter, Handwerker, Limiten)
- Daten löschen oder exportieren

## Zuordnung zu Skills

| Skill | Liest | Schreibt |
|---|---|---|
| Triage | `get_ticket`, `get_attachment`, `find_similar_tickets`, `get_property_context`, `get_lifespan` | `propose_triage`, `escalate_emergency`, `draft_message` (Rückfrage) |
| Handwerkerauftrag | `get_ticket`, `list_contractors`, `get_property_context` | `draft_work_order`, `send_work_order`, `request_approval`, `propose_slots` |
| Statuspflege | `list_tickets`, `get_ticket`, `get_allowed_actions` | `record_contractor_response`, `set_status`, `draft_message`, `send_message` |
| Eigentümer-Reporting | `list_tickets`, `get_property_context` | – |

## Offen

- Zugriffsregeln (Row Level Security) sind geschrieben, aber nicht getestet.
- Löschen und Anonymisieren nach Datenschutzgesetz ist nicht entworfen.
- Die Liste der für Agenten freigegebenen Nachrichtenvorlagen fehlt.
- Abgleich mit dem ERP: Es gibt nur die Referenzfelder `erp_ref`, noch keinen Abgleich.
- Aufbewahrungsfristen für Fotos und Sprachaufnahmen sind nicht festgelegt.
- Kategorien und Gewerke sind freier Text; eine feste Liste ist sinnvoll, sobald echte Meldungen vorliegen.
