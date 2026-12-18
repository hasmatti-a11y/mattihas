# Ticket-Datenmodell und MCP-Werkzeuge

Entwurf für das Backoffice der Schadensmeldung. Das Schema steht in [`schema.sql`](schema.sql) und ist die Quelle für Spalten und Typen; dieses Dokument erklärt den Aufbau, die Regeln und die Werkzeuge, mit denen Agenten arbeiten.

Stand: Das Schema lädt fehlerfrei in Postgres 16 und die Regeln unten sind dort getestet. Der MCP-Server ist gebaut ([`mcp/schaden-tickets-mcp-server`](../../mcp/schaden-tickets-mcp-server/README.md)) und besteht seinen Selbsttest gegen eine lokale Datenbank. Das Schema ist im Supabase-Projekt `schadensmeldung` (Region Zürich) eingespielt; dort sind die Zugriffsregeln (Row Level Security) geprüft. Der Selbsttest des MCP-Servers ist gegen Supabase noch nicht gelaufen, und der Versanddienst existiert noch nicht.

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
| `schaden_list_tickets` | `status[]`, `urgency[]`, `property_id`, `assigned_staff_id`, `channel`, `since`, `limit`, `cursor` | Kurzliste: Nummer, Titel, Status, Dringlichkeit, Kanal, Adresse, Alter |
| `schaden_get_ticket` | `ticket_id` oder `number` | Ticket mit Original und Übersetzung, Anhängen, Nachrichten, Aufträgen, offenen Freigaben, letztem Vorschlag, Protokoll |
| `schaden_get_attachment` | `attachment_id` | Angaben zum Anhang; der Dateiinhalt wird noch nicht ausgeliefert |
| `schaden_find_similar_tickets` | `ticket_id`, `days` (Standard 14) | offene Tickets derselben Liegenschaft mit ähnlicher Kategorie |
| `schaden_get_property_context` | `property_id` | Kompetenzsumme, Limit für automatische Beauftragung, Hauswart, offene Tickets, gesetzte Partner |
| `schaden_list_contractors` | `property_id`, `trade`, `emergency_only` | Partner in Reihenfolge der Priorität mit Rahmenvertrag, bevorzugtem Kanal, WhatsApp-Einwilligung |
| `schaden_get_lifespan` | `component` | Lebensdauer in Jahren und Quelle |
| `schaden_get_allowed_actions` | `ticket_id` | welche Statuswechsel und Werkzeuge für dieses Ticket jetzt erlaubt sind |

### Vorbereiten (frei für Agenten, ohne Wirkung nach aussen)

| Werkzeug | Eingabe | Wirkung |
|---|---|---|
| `schaden_propose_triage` | `ticket_id`, `category`, `urgency`, `is_emergency`, `responsibility`, `cost_estimate_min`, `cost_estimate_max`, `duplicate_of`, `self_help_tip`, `reasoning`, `confidence` | neuer Vorschlag in `ticket_triage` |
| `schaden_add_internal_note` | `ticket_id`, `body` | interne Notiz |
| `schaden_draft_message` | `ticket_id`, `to` (Mieter, Handwerker, Eigentümer), `contractor_id`, `channel`, `body_german`, `template_key` | Entwurf; die Übersetzung in die Sprache des Empfängers passiert beim Versand |
| `schaden_draft_work_order` | `ticket_id`, `contractor_id`, `instructions`, `cost_cap_chf` | Auftrag im Status Entwurf |
| `schaden_propose_slots` | `ticket_id`, `slots[]` | Zeitfenster zur Auswahl |
| `schaden_request_approval` | `ticket_id`, `kind`, `reason`, `amount_chf`, `work_order_id`, `message_id` | Freigabe-Antrag; Ticket geht bei Kosten auf `awaiting_approval` |

### Auslösen (mit Schranken)

| Werkzeug | Eingabe | Erlaubt, wenn | Sonst |
|---|---|---|---|
| `schaden_send_message` | `message_id` | Vorlage ist für Agenten freigegeben (Eingangsbestätigung, Statusmeldung, Rückfrage) und der Kanal ist für den Empfänger zulässig | Freigabe-Antrag |
| `schaden_send_work_order` | `work_order_id` | Einstufung bestätigt, Kostendach höchstens `auto_dispatch_limit_chf` und höchstens Kompetenzsumme, Partner ist für Liegenschaft und Gewerk gesetzt, kein offener Duplikat-Verdacht | Freigabe-Antrag |
| `schaden_set_status` | `ticket_id`, `to_status` | Wechsel ist für Agenten freigegeben | Ablehnung mit Verweis auf `schaden_request_approval` |
| `schaden_record_contractor_response` | `work_order_id`, `response` (angenommen, abgelehnt, erledigt), `source_message_id`, `slot_id`, `completion_note`, `invoiced_amount_chf` | Antwort stammt aus einer eingegangenen Nachricht des Handwerkers | Ablehnung |
| `schaden_escalate_emergency` | `ticket_id`, `emergency_type` | immer | – |

`schaden_escalate_emergency` setzt das Ticket auf Notfall, alarmiert den Pikettdienst und informiert die zuständige Person. Es ist bewusst das einzige Werkzeug ohne Schranke: Ein falscher Alarm ist billiger als ein übersehener Notfall.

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
| Triage | `schaden_get_ticket`, `schaden_get_attachment`, `schaden_find_similar_tickets`, `schaden_get_property_context`, `schaden_get_lifespan` | `schaden_propose_triage`, `schaden_escalate_emergency`, `schaden_draft_message` (Rückfrage) |
| Handwerkerauftrag | `schaden_get_ticket`, `schaden_list_contractors`, `schaden_get_property_context` | `schaden_draft_work_order`, `schaden_send_work_order`, `schaden_request_approval`, `schaden_propose_slots` |
| Statuspflege | `schaden_list_tickets`, `schaden_get_ticket`, `schaden_get_allowed_actions` | `schaden_record_contractor_response`, `schaden_set_status`, `schaden_draft_message`, `schaden_send_message` |
| Eigentümer-Reporting | `schaden_list_tickets`, `schaden_get_property_context` | – |

## Offen

- Löschen und Anonymisieren nach Datenschutzgesetz ist nicht entworfen.
- Die für Agenten freigegebenen Nachrichtenvorlagen stehen pro Verwaltung in `agent_message_templates` (Standard: Eingangsbestätigung, Statusmeldung, Rückfrage); die Vorlagentexte selbst fehlen.
- Der Versanddienst (SMS, WhatsApp, E-Mail, Pikett-Alarm) fehlt; der Server stellt Nachrichten nur in die Warteschlange.
- Abgleich mit dem ERP: Es gibt nur die Referenzfelder `erp_ref`, noch keinen Abgleich.
- Aufbewahrungsfristen für Fotos und Sprachaufnahmen sind nicht festgelegt.
- Kategorien und Gewerke sind freier Text; eine feste Liste ist sinnvoll, sobald echte Meldungen vorliegen.
