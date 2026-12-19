# Demo Schadensmeldung

Eine Meldung läuft wirklich durch: Mieter-Seite → Server-Funktion (Übersetzung und Einstufung mit Claude) → Ticket in der Datenbank → Backoffice.

| Teil | Ort |
|---|---|
| Mieter-Seite und Backoffice (statische Dateien) | `site/` |
| Server-Funktion | `supabase/functions/demo/index.ts`, eingespielt als Edge Function `demo` |
| Datenbank-Aufbau der Demo | `supabase/demo_setup.sql`, eingespielt im Supabase-Projekt `schadensmeldung` |

## Was noch zu tun ist

### 1. Zwei Secrets in Supabase hinterlegen

Supabase-Dashboard → Projekt `schadensmeldung` → Edge Functions → Secrets:

| Name | Wert |
|---|---|
| `ANTHROPIC_API_KEY` | API-Schlüssel aus der Claude Console |
| `DEMO_ACCESS_CODE` | frei gewählter Zugangscode für das Backoffice |

Ohne `ANTHROPIC_API_KEY` kommen Meldungen an, aber ohne Übersetzung und Einstufung. Ohne `DEMO_ACCESS_CODE` bleibt das Backoffice gesperrt.

### 2. Dateien auf Infomaniak laden

Den Inhalt von `site/` (neun Dateien: `index.html`, `backoffice.html`, `order.html`, `style.css`, `config.js`, `i18n.js`, `app.js`, `backoffice.js`, `order.js`) in einen Ordner der Website laden, zum Beispiel `/demo/`. Danach:

- Mieter-Seite: `https://www.velox-kai.ch/demo/`
- Backoffice: `https://www.velox-kai.ch/demo/backoffice.html`
- Auftragsseite des Handwerkers: `https://www.velox-kai.ch/demo/order.html?o=<Token>`. Den Link zeigt das Backoffice nach «Handwerker beauftragen» an.
- Als QR-Code-Eingang zählen: `https://www.velox-kai.ch/demo/?c=qr`
- Sprache vorwählen: `?lang=pt` (de, en, fr, it, pt, es, sq, tr, sr, hr, uk, ar)

Die Funktion nimmt Aufrufe von `https://www.velox-kai.ch` und `https://velox-kai.ch` an. Liegt die Demo unter einer anderen Adresse, das Secret `ALLOWED_ORIGINS` mit den Adressen setzen, durch Komma getrennt.

### 3. Auf einer Seite einbetten (optional)

```html
<iframe src="https://www.velox-kai.ch/demo/" title="Schaden melden – Demo"
        allow="microphone" style="width:100%;max-width:420px;height:820px;border:1px solid #dde1dc;border-radius:16px"></iframe>
```

`allow="microphone"` braucht es für die Spracheingabe.

## Grenzen der Demo

- **Offen und begrenzt:** höchstens 30 Meldungen pro Stunde, Text bis 2000 Zeichen, drei Fotos.
- **Löschung:** Meldungen und Fotos werden nach 7 Tagen entfernt, jeweils beim Eingang der nächsten Meldung. Im Backoffice löscht «Demo-Daten löschen» alles sofort.
- **Ablauf bis zum Abschluss:** Meldung → Einstufung bestätigen → Handwerker beauftragen → Handwerker nimmt an und wählt einen Termin → meldet die Arbeit als erledigt (Rapport, Betrag, Foto) → Verwaltung schliesst ab. Lehnt der Handwerker ab, schlägt das Backoffice den nächsten Partner vor. Liegt der Betrag über dem Kostendach, verlangt das Backoffice eine Freigabe.
- **Backoffice:** Board mit Spalten nach Stand und Bahnen nach Dringlichkeit, dazu eine Listenansicht, Suche und Filter nach Kanal. Eine Karte öffnet die Detailansicht mit Übersetzung, Fotos, Einstufung (bestätigen oder anpassen), Auftrag, internen Notizen und Verlauf. Karten lassen sich ziehen: «Neu» nach «Eingestuft», «Eingestuft» nach «Beauftragt», «Erledigt» nach «Abgeschlossen». «Anruf erfassen» legt eine Meldung mit Kanal Telefon an; daraus ergibt sich die Kennzahl «Anteil digital erfasst».
- **Rückfrage an den Mieter:** Die Verwaltung schreibt auf Deutsch, die Frage wird in die Sprache des Mieters übersetzt und erscheint auf seiner Statusseite. Seine Antwort wird auf Deutsch übersetzt und die Meldung kehrt in den vorherigen Stand zurück. In der Demo wird der Mieter nicht benachrichtigt; das Backoffice zeigt den Link zur Statusseite.
- **Stornieren:** aus jedem offenen Stand, mit Pflichtangabe des Grunds. Ein offener Auftrag an den Handwerker wird mit storniert; seine Auftragsseite zeigt das an.
- **Versand:** Ohne eingerichtetes WhatsApp (siehe unten) geht nichts automatisch hinaus. Das Backoffice bietet «Per WhatsApp senden»: WhatsApp öffnet sich mit vorbereitetem Text und Link, den Empfänger wählt man dort. Im Notfall wird niemand alarmiert.
- **Spracheingabe:** nutzt die Spracherkennung des Browsers. Sie läuft in Chrome, Edge und Safari, nicht in Firefox, kennt kein Schweizerdeutsch und schickt den Ton an den Browser-Hersteller.
- **Oberfläche:** in sechs Sprachen übersetzt (de, en, fr, it, pt, es). Bei den übrigen wählbaren Sprachen bleibt sie englisch; die Meldung selbst kann in jeder Sprache erfasst werden.
- **Daten:** Text und Fotos gehen zur Einstufung an die Claude-API (Verarbeitung in den USA). Darum der Hinweis, keine echten Personendaten einzugeben.
- **Modell:** `claude-opus-5-5` mit tiefem Aufwand. Im Vergleich an 16 Testmeldungen (`eval/haiku-vs-opus-results.json`) war `claude-haiku-5-5` rund 2,7-mal schneller und etwa 40-mal günstiger und stufte alle 16 gleich richtig ein, antwortete dem Mieter aber in 7 von 11 fremdsprachigen Fällen auf Deutsch statt in seiner Sprache. Darum bleibt Opus.

## WhatsApp einrichten (optional)

Der Mieter schreibt an eine WhatsApp-Nummer der Verwaltung, daraus wird eine Meldung mit Kanal «WhatsApp». Er erhält die Bestätigung in seiner Sprache mit Nummer, Tipp und Link zur Statusseite. Ein Foto mit Beschreibung wird mitgespeichert; ein Foto ohne Text hängt sich an die Meldung der letzten 30 Minuten. Rückfragen der Verwaltung gehen per WhatsApp an ihn zurück, seine Antwort landet übersetzt im Backoffice.

Nötig ist die WhatsApp Business Platform (Cloud API) von Meta:

1. Auf developers.facebook.com eine App vom Typ «Business» anlegen und das Produkt «WhatsApp» hinzufügen. Zum Ausprobieren stellt Meta eine Testnummer bereit; für den Betrieb braucht es eine eigene Nummer, die nicht schon in der WhatsApp-App benutzt wird.
2. In Supabase unter Edge Functions → Secrets hinterlegen:
   - `WHATSAPP_VERIFY_TOKEN`: frei gewählte, lange Zeichenfolge
   - `WHATSAPP_APP_SECRET`: «App Secret» aus den Grundeinstellungen der Meta-App
   - `WHATSAPP_ACCESS_TOKEN`: Zugriffstoken (für den Betrieb das dauerhafte Token eines Systembenutzers)
   - `WHATSAPP_PHONE_NUMBER_ID`: «Phone number ID» der Nummer
   - optional `WHATSAPP_API_VERSION` (Vorgabe `v23.0`; die aktuelle Version zeigt Meta im Dashboard) und `PUBLIC_SITE_URL` (Vorgabe `https://www.velox-kai.ch/demo/`)
3. In der Meta-App unter WhatsApp → Konfiguration als Webhook eintragen: Callback-URL `https://aacnphgkakxngidvwmls.supabase.co/functions/v1/demo`, Verify Token wie oben. Danach das Feld `messages` abonnieren.

Grenzen: Sprachnachrichten werden nicht ausgewertet (der Mieter wird um Text gebeten). Fotos nur als JPEG bis 1,2 MB. Freie Antworten an den Mieter sind nur innerhalb von 24 Stunden nach seiner letzten Nachricht möglich; danach verlangt Meta eine freigegebene Vorlage, die es hier noch nicht gibt. Handwerker werden nicht automatisch per WhatsApp angeschrieben, dafür gibt es den Knopf im Backoffice. Die Telefonnummer des Mieters wird mit der Meldung gespeichert und mit ihr gelöscht.

Prüfen lässt sich der Ablauf ohne Meta mit `node tests/whatsapp.test.ts` (Node 22.18 oder neuer): Signatur, doppelte Zustellung, Text, Foto, Rückfrage, Notfall.

## Geprüft

- Datenbank-Funktionen lokal gegen Postgres 16: anlegen, Status, Liste, bestätigen, beauftragen, löschen, Stundenlimit.
- Server-Funktion in Supabase: Meldung mit Foto wird angenommen und gespeichert, Eingaben werden geprüft, das Backoffice ist ohne Code gesperrt.
- Mieter-Seite im Browser gegen die echte Funktion: Formular, Foto, Senden, Bestätigung, Statusseite.
- Backoffice im Browser mit nachgestellten Antworten: Liste, Detail, bestätigen, beauftragen, Fehlermeldung.

- Mit Claude-Schlüssel: Übersetzung, Einstufung und Notfall-Erkennung an echten Meldungen in mehreren Sprachen.
- Handwerker-Seite im Browser gegen die echte Funktion: Auftrag ansehen, Termin wählen, Abschluss mit Betrag und Foto melden; die Statusseite des Mieters zeigt Termin und Abschluss.

- Backoffice im Browser mit nachgestellten Antworten: Board, Detailansicht, Einstufung anpassen, Notiz, Ziehen, Suche, Filter, Liste, Anruf erfassen, hell und dunkel, automatischer Barrierefreiheits-Test ohne Verstösse.

- Gestaltung und Bewegung (Übergänge mit Richtung, feste Aktionsleiste am Handy, wandernde Karten im Board): alle drei Seiten im Browser hell und dunkel, automatischer Barrierefreiheits-Test ohne Verstösse; bei «Bewegung reduzieren» entfallen die Animationen.
- WhatsApp: Ablauf mit nachgestellten Zustellungen von Meta und die Datenbank-Funktionen lokal. Live: Ohne Secrets weist die Funktion Prüfung (403) und Zustellung (503) ab; über die Webseite lässt sich der Kanal WhatsApp nicht vortäuschen.

Noch nicht geprüft: das Backoffice gegen die echte Funktion (der Zugangscode ist nur dem Betreiber bekannt), echte Geräte, die Spracheingabe, WhatsApp gegen Meta (Empfang, Versand, Laden von Fotos).
