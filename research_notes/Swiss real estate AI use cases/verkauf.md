# AI-/Automations-Use-Cases für die Schweizer Wohneigentums-Vermarktung (Verkauf von STWE und EFH)

Research-Stand: 7.12.2026. Methode: Websuche (WebFetch war für mehrere Domains, z.B. swissmarketplace.group und offlist.ch, im Session-Netzwerk gesperrt; Fakten stützen sich daher auf Such-Snippets/Zusammenfassungen der verlinkten Seiten — vor Kundenverwendung Primärquelle öffnen). Viele Anbieterquellen (Neho, properti, PriceHubble, SMG) sind Eigendarstellungen.

---

## 1. Kernprozess Verkauf in der Schweiz und Pain Points

### Takeaway
Der Schweizer Verkaufsprozess ist dokumentenlastig (Grundbuch, STWEG-Unterlagen, Steuern, Finanzierungsnachweise) und rechtlich an die öffentliche Beurkundung gebunden; die grössten Zeitfresser und Fehlerquellen liegen bei Unterlagenbeschaffung/-prüfung, Interessentenqualifikation (Tragbarkeit) und der Phase zwischen Zuschlag und Beurkundung (nicht bindende Reservation). Genau dort entstehen die besten KI-Hebel.

### Cited Findings
**Prozess-Schritte & Mechanik**
- Bieterverfahren läuft typischerweise: Dossiervorbereitung → Besichtigungen → mehrere Bieterrunden; Makler begleitet — [Comparis Bieterverfahren](https://www.comparis.ch/immobilien/verkaufen/vermarktungsphase/bieterverfahren)
- Nach Zuschlag soll der Verkäufer möglichst schnell einen Reservationsvertrag unterzeichnen lassen und eine Anzahlung verlangen; der eigentliche Kaufvertrag wird vom Notar aufgesetzt, was Zeit braucht — [VZ Vermögenszentrum](https://www.vermoegenszentrum.ch/wissen/immobilien-im-bieterverfahren-verkaufen)
- Eine Reservationsvereinbarung ohne öffentliche Beurkundung ist bei Grundstückgeschäften i.d.R. formnichtig (Art. 216 Abs. 2 OR; BGer behandelt sie wie formpflichtigen Vorvertrag) — [WEKA Reservationsvereinbarung](https://www.weka.ch/themen/bau-immobilien/immobilienkauf-und-verkauf/formvorschriften/article/reservationsvereinbarung-reservationsvereinbarung-bei-immobiliengeschaeften/)
- In der Praxis wird oft aus Kostengründen auf Beurkundung verzichtet → nicht bindend, beide Parteien können zurücktreten; Reservationsbetrag üblich CHF 5'000–50'000 bei Standardobjekten, wird an den Kaufpreis angerechnet; UBS empfiehlt Absicherung via Zahlungsversprechen der Bank — [UBS Reservationsbetrag](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/house-down-payment.html)
- Rechtlich verbindlich wird der Kauf erst durch öffentliche Beurkundung beim Notar — [UBS Bieterverfahren](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/buy-your-home-by-bidding-process.html)

**Bewertung**
- Wüest Partner und IAZI sind die etablierten Anbieter hedonischer Bewertung; PriceHubble als neuerer Proptech-Konkurrent — [Handelszeitung](https://www.handelszeitung.ch/geld/gratis-bewertungen-von-immobilien-im-internet-was-taugen-solche-angebote-265730)
- Standard-Bewertungsgebühren gem. Handelszeitung: CHF 450 (Wüest Partner), CHF 350 (IAZI) (Angaben anderer Seiten weichen ab) — [Handelszeitung](https://www.handelszeitung.ch/geld/gratis-bewertungen-von-immobilien-im-internet-was-taugen-solche-angebote-265730)
- RealAdvisor kombiniert fünf Modelle (IAZI, Wüest Partner, PriceHubble + 2 interne) — [RealAdvisor Blog](https://realadvisor.ch/de/blog/wie-bewerten-man-eine-renditeliegenschaft)
- IAZI-Benchmark soll >15'000 Transaktionen/Jahr umfassen (Vendor-/Makler-Angabe) — [acheteur.ch](https://acheteur.ch/de/post/iazi-bewertung); Online-Bewertungen nur als Startpunkt, nicht alleinige Entscheidungsbasis — [grundheim.ch](https://www.grundheim.ch/de/ratgeber/immobilienbewertung)
- Genauigkeitsangaben (85–90 % PriceHubble/Wüest, 80–85 % IAZI) kursieren in Verbraucher-Vergleichen, sind aber nicht verifizierbar — [I&M Immobilien](https://im-immobilien.ch/immobilienbewertung-in-zuerich-ostschweiz-die-4-besten-anbieter-2025-im-vergleich/)

**Unterlagen / STWEG-Due-Diligence (Käufersicht = Verkaufsdokumentation muss das beantworten)**
- Vor Kauf prüfen: Höhe Erneuerungsfonds, geplante Sanierungen, Protokolle der letzten 3–5 Versammlungen, langfristiger Instandhaltungsplan; unterdotierter Fonds = teure Überraschungen — [Neho Erneuerungsfonds](https://neho.ch/de/blog/erneuerungsfonds-bei-hausverkauf)
- „Über die Hälfte der Stockwerkeigentümer haben zu wenig Geld im Erneuerungsfonds“ — [BDO](https://www.bdo.ch/de-ch/publikationen/erneuerungen-beim-stockwerkeigentum)
- Erneuerungsfonds ist untrennbar an die Einheit gebunden; Verkäufer erhält Einzahlungen nicht zurück; Protokolle zeigen Sanierungsthemen und „Stimmung in der Gemeinschaft“; Jahresrechnungen zeigen tatsächliche Kosten; Reglement legt Mehrheitsregeln fest — [ZKB Factsheet STWE](https://www.zkb.ch/media/dokumente/merkblaetter/factsheet_stockwerkeigentum.pdf)
- Alle Protokolle ansehen, da gefasste Beschlüsse auch für Neuzuzüger gelten; Begründungsakt, Reglement und Kaufvertrag juristisch prüfen lassen — [Beobachter](https://www.beobachter.ch/wohnen/eigentum/stockwerkeigentum-darauf-ist-beim-kauf-zu-achten)
- Wertquotenberechnung und Nebenkostenabrechnungen auf Plausibilität prüfen — [WEKA Checkliste](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stockwerkeigentum-kauf-einer-stockwerkeinheit/)
- Liegt der Sanierungsbedarf über dem geäufneten Fonds, drohen finanzielle Überraschungen — [law.ch](https://law.ch/lawinfo/kaufvertrag/besondere-vertragsarten/kauf-stockwerkeinheit/)

**Finanzierbarkeit (Käuferqualifikation)**
- Tragbarkeit: kalkulatorischer Zins 5 % auf die gesamte Hypothek + Amortisation + 1 % Nebenkosten (vom Verkehrswert) — [PostFinance Hypothekenrechner](https://www.postfinance.ch/de/privat/finanzieren/hypotheken/hypothekenrechner.html); [AXA](https://www.axa.ch/de/privatkunden/blog/vorsorge/wohneigentum/tipps-eigenheimkauf.html)
- Mind. 20 % Eigenmittel, davon mind. 10 % „hart“ (nicht aus 2. Säule) — [UBS Eigenmittel](https://www.ubs.com/ch/de/private/mortgages/information/magazine/articles/how-much-equity-for-house-purchase.html); [AXA Finanzierung](https://axa.ch/de/privatkunden/blog/zuhause/familie-und-kind/finanzierung-eigenheims.html)
- Bei PK-Verpfändung/-Bezug als weiche Mittel kann die Hypothek auf bis 90 % steigen (weiche Mittel reduzieren Hypothek nicht) — [UBS](https://www.ubs.com/ch/de/private/mortgages/information/magazine/articles/how-much-equity-for-house-purchase.html)
- Tragbarkeitsgrad i.d.R. max. 33 % (UBS); Raiffeisen rechnet im AHV-Alter mit 38 % — [UBS Tragbarkeit](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/affordability.html); [Raiffeisen Tragbarkeit im Alter](https://www.raiffeisen.ch/rch/de/wissen/vorsorgen/tragbarkeit-im-alter/hypothek.html)
- SBVg-Richtlinien (Fassung Dez. 2023): Mindestanteil Eigenmittel darf nicht aus der 2. Säule stammen (weder Vorbezug noch Verpfändung); FINMA hat 2024 Änderungen an Eigenmittel-/Amortisationsanforderungen kommuniziert — [SBVg Richtlinien Dez. 2023](https://bfadmin.cdbf.ch/Serveur/documents/7268); [FINMA 27.3.2024](https://www.finma.ch/de/news/2024/03/20240327-mm-hypothekarfinanzierungen/)

**Steuern beim Verkauf**
- Grundstückgewinnsteuer (GGST) kantonal geregelt; in ZH von der Gemeinde erhoben, progressiver Satz ca. 10–40 %, Ermässigungen/Zuschläge nach Besitzdauer — [Comparis GGST](https://www.comparis.ch/immobilien/verkaufen/vertragsabschlussphase/grundstueckgewinnsteuer)
- Maximaler Besitzdauerrabatt erreicht in ZH nach 20 Jahren (max. 50 %), LU nach 33, BE nach 35 Jahren; bei <5 Jahren teils prohibitive Zuschläge in allen Kantonen — [ZKB GGST](https://www.zkb.ch/de/private/blog/private/steuern/grundstueckgewinnsteuer.html); [VZ](https://www.vermoegenszentrum.ch/wissen/grundstuckgewinnsteuern)
- ZH: erste CHF 5'000 Gewinn steuerfrei — [UBS GGST](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/property-gains-tax.html)
- Aufschub der GGST in allen Kantonen bei Ersatzbeschaffung selbstgenutzten Wohneigentums innert nützlicher Frist (i.d.R. 2 Jahre) — [UBS Steuern Wohneigentum](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/home-ownership-and-taxes-switzerland.html)
- Handänderungssteuer: keine in ZH (abgeschafft) und SZ; Kantone unterscheiden sich stark — [ZKB Übertragung](https://www.zkb.ch/de/private/blog/private/steuern/uebertragung-von-immobilien.html); [UBS](https://www.ubs.com/ch/de/services/guide/mortgages-and-financing/articles/home-ownership-and-taxes-switzerland.html)
- Offizielle kantonale Übersichten: ESTV Dossiers „Besteuerung der Grundstückgewinne“ und „Handänderungssteuer“ — [ESTV GGST PDF](https://www.estv2.admin.ch/stp/ds/d-besteuerung-grundstueckgewinne-de.pdf); [ESTV HÄST PDF](https://www.estv2.admin.ch/stp/ds/d-handaenderungssteuer-de.pdf)
- Monistisches vs. dualistisches System (Kantone unterschiedlich) — [WEKA](https://www.weka.ch/themen/finanzen-controlling/steuern/immobilienbesteuerung/article/besteuerung-von-grundstueckgewinnen-monistisches-und-dualistisches-system/)

**Marktumfeld 2026**
- Wüest Partner Q2 2026: EFH und STWE je ca. +4,3 % ggü. Vorjahr; Q3 2026: STWE +1,7 % ggü. Vorquartal, EFH stagnierend — [Südostschweiz](https://www.suedostschweiz.ch/schweiz-und-welt/preise-fuer-eigentumswohnungen-steigen-im-dritten-quartal-deutlich-2-2198006); [cash.ch](https://www.cash.ch/news/top-news/wuest-partner-sieht-schweizer-wohneigentumsmarkt-weiter-robust-957140)
- UBS Real Estate Focus 2026: +4,1 % y/y (STWE +4,8 %, EFH +3,4 %) — [UBS](https://www.ubs.com/global/de/media/display-page-ndp/de-20260326-real-estate-focus-2026.html)
- Insertionsdauer weiter verkürzt (OWI/SREI, Herbst 2024–Herbst 2025) — [BWO Wohnungsmarkt auf einen Blick 1/2026](https://www.bwo.admin.ch/dam/de/sd-web/AW90uAQvIhVz/WM_2026_1_d.pdf)

### Inferences
- **Verkäufermarkt** (steigende Preise, kurze Insertionsdauer): Der Engpass des Maklers ist nicht das Finden von Käufern, sondern das **Gewinnen von Verkaufsmandaten** (Akquise) — deckt sich mit properti-Aussage, dass in CH Verkäufer-Leads zählen (s. Abschnitt 4). Die „Wow“-Deliverables sollten daher primär auf Verkäufer-Akquise zielen.
- Pain Points mit hohem KI-Hebel (ableitbar aus obigen Prozessfakten):
  1. Unterlagen-Beschaffung bei Grundbuchamt, Gemeinde, Verwaltung, GVZ — viele E-Mails, Nachfassen, Dateichaos.
  2. Lesen/Auswerten von 3–5 Jahren STWEG-Protokollen, Jahresrechnungen, Reglement — manuell stundenlang, KI in Minuten.
  3. Hunderte Anfragen pro Inserat, viele nicht finanzierbar → Vorqualifikation (Tragbarkeit) ist Kernzeitersparnis.
  4. Zeit zwischen Zuschlag und Beurkundung (Reservation nicht bindend) → Abspringer-Risiko; Backup-Bieter und schneller Notartermin/Finanzierungsbestätigung entscheiden.
  5. Verkäufer-Reporting („Was passiert mit meinem Objekt?“) ist häufigste Unzufriedenheitsquelle (Inferenz, nicht belegt).
  6. Steuerfragen (GGST, Aufschub, Besitzdauer) entscheiden oft über Verkaufszeitpunkt — ein Makler, der das sofort beziffert, gewinnt Vertrauen.

### Gaps
- Kein verifizierter, kantonsvollständiger Tabellensatz zu GGST-Tarifen/HÄST-Sätzen 2026 (ESTV-PDFs identifiziert, aber nicht abrufbar in dieser Session).
- Exakte SBVg-Amortisationsregel (gängig: Belehnung innert 15 Jahren auf 2/3 des Belehnungswerts) konnte in dieser Session nicht primär bestätigt werden → vor Verwendung im Tragbarkeitsrechner in SBVg-PDF prüfen.
- Keine Schweizer Zahlen zu durchschnittlicher Zeit/Kosten pro Verkaufsmandat (Stunden für Unterlagen, Besichtigungen etc.).

---

## 2. Katalog konkreter KI-Use-Cases (demo-fähig mit Claude Cowork: E-Mail, Excel, PDF, Word, PowerPoint, Web)

### Takeaway
Die stärksten „Wow“-Demos für einen KMU-Makler sind (a) ein **48h-Verkäufer-Pitch-Paket** (Bewertungsbandbreite + Mikrolage + Steuerschätzung + Vermarktungsplan als PPT/PDF), (b) **STWEG-Due-Diligence-Ampel** aus Protokollen/Jahresrechnungen, (c) **mehrsprachige Verkaufsdokumentation aus Plänen/Fotos**, (d) **automatische Tragbarkeits-Vorqualifikation** von Interessenten und (e) ein **Live-Verkaufs-Dashboard** für den Eigentümer. Alle bauen auf öffentlich verfügbaren Schweizer Daten (geo.admin.ch, ESTV, Bankregeln) und Standard-Office-Formaten auf.

### Cited Findings (Bausteine / Datenquellen, auf die sich die Use Cases stützen)
- geo.admin.ch stellt BAFU-Lärmdaten (sonBASE, Layer `ch.bafu.laerm-strassenlaerm_tag`) via WMS/WMTS und JSON-API bereit; Modell sonROAD18, Werte sind Schätzungen — [BAFU sonBASE](https://www.bafu.admin.ch/bafu/en/home/topics/noise/state/gis-laermdatenbank-sonbase.html); [opendata.swiss Strassenlärm Tag](https://opendata.swiss/en/dataset/larmbelastung-durch-strassenverkehr-lr_tag)
- ÖV-Güteklassen (ARE) als REST-Service `https://api3.geo.admin.ch/rest/services/api/MapServer/ch.are.gueteklassen_oev`; kommerzielle Nutzung erlaubt mit Quellenangabe — [opendata.swiss ÖV-Güteklassen](https://ckan.opendata.swiss/dataset/ov-guteklassen-are1/resource/efb5931f-4d64-4722-8adb-c013654ebf62)
- PriceHubble Lead Generator: Gratis-Bewertung auf Makler-Website gegen Kontaktdaten (AVM-basiert); Property Advisor für Detailbewertung beim Kundenbesuch inkl. Marktanalysen, ESG-Insights und teilbaren Unterlagen; „Property Lead Engine“ (Nov. 2025) für Makler/Banken — [PriceHubble Lead Generator](https://www.pricehubble.com/products/lead-generator); [PriceHubble Advisory](https://www.pricehubble.com/uk/solution/advisory-solutions); [Property Lead Engine](https://www.pricehubble.com/fr-ch/pricehubble-news/property-lead-engine)
- PriceHubble-Partnerschaft mit BETTERHOMES („grösster unabhängiger Makler der Schweiz“) — [PriceHubble/betterhomes](https://www.pricehubble.com/de-ch/blog/betterhomes-und-pricehubble)
- PriceHubble lancierte (DE) ein Tool zur Reaktivierung „schlummernder Kundenpotenziale“ (Bestandskunden-Reaktivierung) — [cash-online.de](https://www.cash-online.de/a/pricehubble-launcht-tool-zur-reaktivierung-schlummernder-kundenpotenziale-718940/)
- ImmoScout24/Homegate: KI erstellt Inserate-Titel/Beschreibungen; für Profis seit ca. einem Jahr, ab Feb. 2026 für Private — [SMG Medienmitteilung „KI für alle“](https://swissmarketplace.group/de/media-release/ki-fuer-alle-2026-de/)
- Virtual Staging: Kennzeichnung im Bild + unbearbeitetes Vergleichsfoto werden empfohlen — [immopix](https://immopix.ai/blog/ki-kennzeichnungspflicht-immobilienfotos/); [cleemo](https://cleemo.com/de/blog/virtuelles-home-staging-ki-kennzeichnungspflicht-makler)
- STWEG-Prüfpunkte (Fonds, 3–5 Jahre Protokolle, Instandhaltungsplan, Reglement-Mehrheiten, Wertquoten, NK-Abrechnungen) — siehe Abschnitt 1 ([Neho](https://neho.ch/de/blog/erneuerungsfonds-bei-hausverkauf), [ZKB](https://www.zkb.ch/media/dokumente/merkblaetter/factsheet_stockwerkeigentum.pdf), [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stockwerkeigentum-kauf-einer-stockwerkeinheit/))
- EY 2026: 40 % der Branche nutzen KI für Schriftverkehr, weitere 29 % planen es; nur 6 % nutzen KI operativ für Bewertung/Entscheidungsunterstützung — [EY 2026](https://www.ey.com/de_ch/newsroom/2026/03/between-stability-and-transformation-investment-prospects-in-the-swiss-real-estate-market-2026)

### Inferences — Use-Case-Katalog
(Alle folgenden Use Cases sind **Designvorschläge** auf Basis obiger Fakten; Aufwand = grobe Einschätzung für Demo-Build mit Claude.)

**A. Verkäufer-Akquise (Mandatsgewinnung) — höchster „Wow“-Faktor**

| # | Use Case | Input | Output / Deliverable | Wow / Nutzen | Demo-Aufwand |
|---|---|---|---|---|---|
| A1 | **48h-Verkäufer-Pitchdeck** („Ihr Verkaufsplan“) | Adresse, Wohnfläche, Zimmer, Baujahr, Fotos (Handy), ggf. Bewertung aus IAZI/PriceHubble/RealAdvisor | 12–15 Folien PPT: Bewertungsbandbreite (mehrere Modelle triangulieren), Vergleichsinserate (Homegate/ImmoScout/Newhome), Mikrolage-Steckbrief, Zielkäufer-Personas, Vermarktungsplan & Zeitachse, Netto-Erlösrechnung nach Provision/GGST | Makler kommt mit fertigem, personalisiertem Plan zum Erstgespräch statt Prospekt | mittel (2–3 Tage) |
| A2 | **Netto-Erlös- & Steuerrechner für Verkäufer** | Kaufpreis/Kaufjahr, wertvermehrende Investitionen (Belege), Kanton/Gemeinde, geplanter Verkaufspreis | Excel + 1-Seiter: GGST-Schätzung mit Besitzdauerrabatt/-zuschlag, Hinweis Aufschub bei Ersatzbeschaffung (2 J.), HÄST je Kanton, Maklerprovision, Hypothek-Ablöse/Vorfälligkeit | Beantwortet die wichtigste Verkäuferfrage „Was bleibt mir?“; Timing-Argument (z.B. 20-J.-Schwelle ZH) | mittel; Steuer-Tabellen kantonal pflegen (Start ZH, AG, ZG, SZ, LU, BE) |
| A3 | **Mikrolage-Report** | Adresse | PDF: ÖV-Güteklasse, Strassenlärm (sonBASE), Distanzen Schule/Einkauf, Steuerfuss Gemeinde, Solarpotenzial, Zonenplan-Auszug-Link, Naturgefahren | Objektive Behördendaten statt Werbesprech; auch als Käufer-Beilage | gering–mittel (geo.admin-APIs) |
| A4 | **Life-Event-Prospecting** | Öffentliche Quellen: Todesanzeigen/Erbschaften (sensibel!), Baugesuche, Firmenhandelsregister (Pensionierung von Inhabern), eigene CRM-Altkontakte | Priorisierte Kontaktliste + personalisierte, takt­volle Briefe (Word) | Neue Mandate ohne Portalkosten | mittel; **revDSG/Ethik-Check zwingend** |
| A5 | **Bestandskunden-Reaktivierung** („Was ist Ihr Haus heute wert?“) | CRM-Export früherer Käufer (z.B. Verkauf vor 5–10 Jahren) | Automatisches, jährliches Wert-Update-Mail mit Marktindex (Wüest/UBS-Zahlen), Einladung zum Gespräch | Wiederkehrende Mandatsquelle; analog PriceHubble-Reaktivierungstool | gering |
| A6 | **Website-Bewertungs-Lead-Magnet + KI-Erstantwort** | Formular auf Makler-Website | Sofortige Bandbreite + Mikrolage-PDF per Mail, Terminvorschlag, CRM-Eintrag | 24/7 Lead-Erfassung, Speed-to-Lead | gering (wenn AVM-Lizenz vorhanden) |
| A7 | **Wettbewerbs-Vergleich „Warum ich vs. Fixpreis-Makler“** | Objektdaten, Provisionsmodelle | 1-Seiter: Rechenbeispiel Mehrerlös vs. Provisionsdifferenz, Leistungsvergleich | Argumentationshilfe gegen Neho & Co. | gering |
| A8 | **Akquise-Gesprächs-Assistent** | Transkript/Notizen des Erstgesprächs | Protokoll, offene Punkte, Mandatsvertrag-Entwurf (Word), Unterlagen-Checkliste an Verkäufer | Professionelle Nachbereitung am selben Tag | gering |

**B. Unterlagen & Due Diligence**

| # | Use Case | Output | Nutzen |
|---|---|---|---|
| B1 | **Automatisierte Unterlagenbeschaffung** | Checkliste je Objekttyp (STWE/EFH, Kanton) + vorformulierte Anfragen an Grundbuchamt, Gemeinde (Zonenplan, Baubewilligungen), Verwaltung (Reglement, Protokolle, Fonds, Budget), Gebäudeversicherung (Police/Schätzung), Energie (GEAK), Kataster belasteter Standorte; Tracker in Excel mit Status & Nachfass-Mails | Spart Tage pro Mandat, nichts vergessen |
| B2 | **STWEG-Due-Diligence-Ampel** | KI liest Reglement, Begründungsakt, 3–5 Jahre Protokolle, Jahresrechnungen, Budget → Ampel-Report: Fondsstand vs. Gebäudealter/Sanierungsbedarf, beschlossene/anstehende Sanierungen & Sonderumlagen, Streitigkeiten, Zahlungsrückstände, Nutzungsbeschränkungen (Haustiere, Vermietung, Kurzzeitvermietung), Mehrheitsregeln | Verkäufer kann Fragen proaktiv beantworten; Käufer-Vertrauen; weniger Abspringer nach Bankprüfung |
| B3 | **Grundbuchauszug-Analyse** | Dienstbarkeiten, Anmerkungen, Grundpfandrechte, Vormerkungen in Klartext erklärt; Flag „Notar/Jurist klären“ | Fehler-Prävention, Käufer-FAQ |
| B4 | **Dokumentenraum (Datenraum) automatisch strukturiert** | Dateien umbenannt/indexiert, Inhaltsverzeichnis, Versionen, Freigabelog pro Interessent | Professioneller Auftritt, revDSG-konforme Weitergabe |
| B5 | **Plausibilitätscheck Inserat vs. Unterlagen** | Abgleich Wohnfläche (Plan vs. Inserat), Zimmerzahl, Baujahr, Nebenkosten, Wertquote | UWG-Risiko reduzieren (keine falschen Angaben) |

**C. Vermarktung**

| # | Use Case | Output | Nutzen |
|---|---|---|---|
| C1 | **Verkaufsdokumentation aus Plänen & Fotos** (DE/FR/IT/EN) | Word/PDF-Exposé: Objektbeschrieb, Raumprogramm aus Grundriss extrahiert (Flächen pro Raum), Ausbaustandard, Lage (aus A3), Kosten (NK, Fonds-Beitrag), Kaufnebenkosten-Hinweis, rechtliche Disclaimer | Stunden → Minuten; viersprachig für Romandie/Tessin/Expats |
| C2 | **Portal-Inserate-Varianten** | Titel/Text optimiert für Homegate, ImmoScout24, Newhome, Comparis, Flatfox; A/B-Varianten, Zeichenlimits | Ergänzt (nicht ersetzt) die SMG-eigene KI-Textfunktion; konsistente Markenstimme |
| C3 | **Virtual Staging & Renovations-Visualisierung** | Möblierte Varianten leerer Räume, „Küche neu“-Visualisierung mit Kostenschätzung; Kennzeichnung „Visualisierung“ im Bild + Originalfoto | Emotion + Investitionsklarheit; rechtlich sauber |
| C4 | **Social-Media-/Video-Kit** | Kurzvideo-Skript, Reels-Untertitel, LinkedIn-Post, Newsletter an Käuferpool | Reichweite ausserhalb der Portale |
| C5 | **Off-Market-/Pre-Marketing an Käuferpool** | Anonymisierter Teaser an gematchte Suchprofile vor Portal-Publikation | Vermarktung „leise“, Verkäuferwunsch nach Diskretion |

**D. Interessenten- & Käufermanagement**

| # | Use Case | Output | Nutzen |
|---|---|---|---|
| D1 | **Anfragen-Triage aus Portal-Mails** | Klassifiziert Anfragen (ernsthaft/Info/Spam), extrahiert Kontaktdaten ins CRM, beantwortet Standardfragen, sendet Dokumentation + Selbstauskunftslink | Spart Stunden pro Inserat |
| D2 | **Tragbarkeits-Vorqualifikation** | Interessent gibt Einkommen, Eigenmittel (hart/PK), Kaufpreisvorstellung → Ampel: 5 % kalk. Zins + 1 % NK + Amortisation ≤ 33 % Einkommen; ≥ 20 % EM, ≥ 10 % hart; Hinweis „Finanzierungsbestätigung der Bank einreichen“ | Nur finanzierbare Interessenten an Besichtigungen; transparente, faire Kriterien |
| D3 | **Buyer-Matching** | Suchprofile (CRM, frühere Anfragen) × neue Objekte → Ranking + personalisiertes Mail | Schnellverkauf, Off-Market |
| D4 | **Besichtigungs-Scheduling** | Kalender-Slots, Bestätigungen, Erinnerungen, Wegbeschreibung, Absage-Nachrücker | Weniger No-Shows |
| D5 | **Besichtigungs-Feedback & Follow-up-Sequenz** | Kurzumfrage nach Besichtigung, Sentiment-Auswertung, individuelle Nachfass-Mails (Tag 1/3/7) | Daten für Verkäufer-Reporting, höhere Abschlussquote |
| D6 | **Käufer-FAQ-Bot zum Objekt** | Beantwortet Fragen aus Datenraum (Fonds, NK, Reglement) mit Quellenangabe | 24/7, entlastet Makler |

**E. Abschluss**

| # | Use Case | Output | Nutzen |
|---|---|---|---|
| E1 | **Bieterverfahren-Dashboard** | Excel/Web: Gebote, Finanzierungsnachweis-Status, Bedingungen, Backup-Bieter, Runden; automatische, gleichbehandelnde Kommunikation an alle Bieter | Transparenz für Verkäufer, Nachvollziehbarkeit |
| E2 | **Reservations- & Notar-Paket** | Entwurf Reservationsvereinbarung (mit Hinweis Formnichtigkeit ohne Beurkundung), Datenblatt für Notar (Parteien, Preis, Termine, Grundbuchdaten, Fonds-Übernahme, Nutzen-/Schaden-Übergang), Checkliste Bankbestätigung | Verkürzt Zeit Zuschlag → Beurkundung (Abspringer-Risiko) |
| E3 | **Übergabe-Kit** | Übergabeprotokoll (Zählerstände, Schlüssel, Mängel), Info an Verwaltung/Werke/Gemeinde, Abrechnungen (NK, Fonds) | Saubere Abwicklung, Weiterempfehlung |
| E4 | **Post-Sale Bewertungs-/Empfehlungsanfrage** | Automatische Bitte um Google/RealAdvisor-Bewertung, Empfehlungsprogramm | Social Proof für nächste Akquise |

**F. Verkäufer-Transparenz**

| # | Use Case | Output | Nutzen |
|---|---|---|---|
| F1 | **Live-Verkaufs-Dashboard für Eigentümer** | Wöchentlicher Report/Webseite: Inserat-Views, Anfragen, Besichtigungen, Feedback-Sentiment, Preiseinschätzungen der Interessenten, Gebote; Empfehlung (z.B. Preis/Fotos anpassen) | Der „Wow“-Moment für Verkäufer; differenziert gegen Fixpreis-Anbieter |
| F2 | **Wöchentlicher KI-Statusbrief** | Persönliches Mail im Makler-Ton, generiert aus CRM-Aktivitäten | Kein „Ich höre nichts vom Makler“ |

**Top-5-Demo-Empfehlung** für ein KI-Beratungs-KMU: A1 (Pitchdeck) + A3 (Mikrolage) + A2 (Steuer/Netto-Erlös) als zusammenhängende „Akquise-Box“; B2 (STWEG-Ampel); C1 (mehrsprachige Doku); D2 (Tragbarkeit); F1 (Verkäufer-Dashboard).

### Gaps
- Keine unabhängigen Schweizer Messwerte, wie viel Zeit KI-generierte Verkaufsdokus/Triage tatsächlich sparen.
- API-Zugang/Preise für Portale (Homegate/ImmoScout24 Statistik-Exporte für Views/Anfragen) nicht geprüft; F1 hängt davon ab, ob Portal-Statistiken exportierbar sind (sonst manuell/CSV/Mail-Parsing).
- sonnendach.ch-API und Naturgefahren-Layer nicht verifiziert in dieser Session.
- Lizenzbedingungen IAZI/Wüest/PriceHubble-APIs für KMU nicht geprüft.

---

## 3. Provisionsökonomie und Wettbewerb durch Low-Fee-/Proptech-Makler

### Takeaway
Klassische Provision 2–3 % (+MWST), in der Romandie ~3 %, im Tessin oft mehr; Fixpreis-Anbieter (Neho ab CHF 12'000) setzen den Preis unter Druck. Ein klassischer Makler differenziert sich mit KI nicht über tieferen Preis, sondern über **sichtbar mehr Leistung, Daten, Tempo und Transparenz** (Mehrerlös-Argument).

### Cited Findings
- Übliche Maklerprovision für STWE: 2–3 % des Verkaufspreises; Fixpreismodell hat sich etabliert — [Neho Ratgeber](https://neho.ch/de/blog/ubliche-maklerprovision-hausverkauf)
- Ca. 2–3 % zzgl. MWST; Romandie rund 3 %, Tessin oft mehr; Höhe frei verhandelbar; Gericht kann unverhältnismässig hohe Provision nach Art. 417 OR herabsetzen — [ImmoScout24 Magazin](https://www.immoscout24.ch/c/de/immobilien-magazin/verkaufen/makler/maklerprovision); [Homegate Ratgeber](https://www.homegate.ch/c/de/ratgeber/verkaufen/makler/maklerprovision); [Houzy](https://www.houzy.ch/post/maklerprovision-schweiz)
- Häufig zitiert: „Üblich ist in der Schweiz eine Maklerprovision von 3 %“ — [Bilanz](https://www.bilanz.ch/archiv/immo-startup-greift-mit-spottpreis-die-makler-zunft-an/xlv91pg)
- Neho Preisentwicklung: anfangs CHF 7'500 pauschal, später 9'500, heute „Festpreis ab CHF 12'000“ (eigene Website); acheteur.ch nennt ab CHF 14'000 exkl. MWST ohne Besichtigungen — [Blick](https://www.blick.ch/life/wohnen/immobilien/angriff-auf-die-immo-makler-neue-firma-vermittelt-haeuser-zum-spottpreis/d8cnhzr); [Neho](https://neho.ch/de/immobilie-verkaufen); [acheteur.ch](https://acheteur.ch/de/haus-verkaufen)
- Neho: nach eigenen Angaben >120 Mitarbeitende, 22 Regionalbüros, >CHF 4 Mrd. Transaktionsvolumen seit 2017; CEO: nach Anzahl Verkäufe grösster Vermittler der Schweiz (Eigenangabe) — [Leader Digital](https://www.leaderdigital.ch/specials/investsg-2024-581/mit-maklerfestpreisen-den-markt-aufmischen-11990.html); [Blick](https://www.blick.ch/life/wohnen/immobilien/angriff-auf-die-immo-makler-neue-firma-vermittelt-haeuser-zum-spottpreis/d8cnhzr)
- properti: >11'000 Transaktionen seit 2019 (Eigenangabe), Plattform-/„KI-nativ“-Modell, Matching mit >50'000 vorqualifizierten Interessenten, Partnerschaft mit PostFinance (Gratis-Marktwertschätzung, von lokalen Maklern validiert) — [properti Autopilot-Artikel](https://properti.com/ch/de/insights/properti/portale-crms-und-traditionelle-makler-welcher-teil-der-immobilienbranche-uberlebt-den-autopiloten/); [properti × PostFinance](https://properti.com/ch/en/insights/properti/properti-enters-into-a-new-strategic-partnership-with-postfinance/)
- RealAdvisor: behauptet, ein Drittel der Schweizer Verkäufer nutze die Plattform vor dem Verkauf (Eigenangabe); RealAdvisor Pro = Team-CRM mit Lead-Sharing; Maklerprofile mit Transaktionen & Bewertungen, vollständigere Profile ranken höher — [RealAdvisor Pro Agencies](https://realadvisor.ch/en/pro/agencies)

### Inferences
- Rechenbeispiel (illustrativ): STWE CHF 1,2 Mio. → 2,5 % = CHF 30'000 vs. Fixpreis ~CHF 12–14'000; Differenz ~CHF 16–18'000 ≈ 1,5 % des Preises. Der klassische Makler muss also glaubhaft ≥1,5 % Mehrerlös oder klar mehr Sicherheit/Komfort liefern. KI-Deliverables (A1, A2, B2, F1, E1) sind genau die **sichtbaren Belege** für dieses Mehr.
- Differenzierungsachsen mit KI: (1) Tempo — Pitch & Bewertung in 24–48 h; (2) Tiefe — STWEG-/Grundbuch-Analyse, Steuer- und Netto-Erlös-Simulation; (3) Transparenz — Live-Dashboard; (4) Bieterverfahren professionell → Preisfindung maximieren; (5) Mehrsprachigkeit; (6) lokale Persönlichkeit + Besichtigungen durch Profi (Fixpreis-Angebote teils ohne Besichtigungen, s. acheteur.ch).
- Gleichzeitig senkt KI die Kosten des Maklers pro Mandat → Option für hybride Modelle (z.B. tiefere Basisprovision + Erfolgsbonus über Zielpreis).
- Die Konkurrenz (properti, PriceHubble-Kunden, RealAdvisor) hat bereits Daten- und Lead-Plattformen; ein KMU-Makler kann mit Claude-Workflows ähnliche Outputs ohne eigene Plattform erzeugen — das ist die Positionierung für eine KI-Beratung.

### Gaps
- Keine unabhängigen Marktanteilszahlen (Fixpreis vs. klassisch) in der Schweiz gefunden.
- Keine aktuelle Finanzierungs-/Umsatzinfo zu Neho/properti 2025/26 verifiziert.
- Keine Belege, dass klassische Makler tatsächlich höhere Verkaufspreise erzielen (Mehrerlös-Argument ist branchenüblich, aber nicht unabhängig belegt).

---

## 4. Schweizer Beispiele für KI im Verkauf und quantifizierte Resultate

### Takeaway
Die Schweizer Portale (SMG) haben 2025/26 KI-Inseratetexte und KI-/Dialog-Suche lanciert; Proptechs (properti, PriceHubble, RealAdvisor) setzen auf AVM, Lead-Generierung und Matching. Branchenumfragen zeigen breites Interesse, aber geringe operative Tiefe — **harte, unabhängige Resultatzahlen fehlen weitgehend**.

### Cited Findings
- ImmoScout24 & Homegate: KI erstellt Inserate (Titel/Beschreibung) „in Sekunden“; für professionelle Anbieter seit ca. einem Jahr, seit Feb. 2026 auch für Private — [SMG „KI für alle“ (DE)](https://swissmarketplace.group/de/media-release/ki-fuer-alle-2026-de/); [EN](https://swissmarketplace.group/media-release/ki-fuer-alle-2026-en/); [immo!nvest](https://www.immo-invest.ch/en/kuenstliche-intelligenz-hilft-beim-inserieren-von-wohnraum/)
- ImmoScout24: KI-Suche in natürlicher Sprache (März 2026) als Toggle neben klassischen Filtern — [SMG März 2026](https://swissmarketplace.group/de/media-release/immoscout24-ki-suche-03-2026-de/); [AIM Group](https://aimgroup.com/2026/03/24/immoscout24-ch-introduces-ai-based-search-function-for-property-listings/)
- ImmoScout24: dialogbasierte Suche (Mai 2026), zunächst Web — [SMG Dialog-Suche](https://swissmarketplace.group/de/media-release/immoscout24-dialog-suche-de); [Swiss-Press](https://www.swiss-press.com/immoscout24-fuehrt-dialogbasierte-immobiliensuche/1827090)
- immo!nvest (Nov. 2026): KI-Suchfunktionen und erste ChatGPT-Integrationen könnten die Aggregator-Rolle von Homegate/ImmoScout24 angreifbar machen — [immo!nvest](https://www.immo-invest.ch/en/kuenstliche-intelligenz-hilft-beim-inserieren-von-wohnraum/)
- Laut Plattform J will ImmoScout24 KI-bearbeitete Bilder obligatorisch kennzeichnen (Details offen) — [Plattform J](https://www.plattformj.ch/artikel/247450/)
- SVIT/Maklerkammer-Umfrage 2025: 53 % investieren bis 2 % des Umsatzes in KI, 16 % bis 5 %, 3 % bis 10 %; mehr als ein Viertel nutzt noch kein KI-gestütztes Vermarktungstool — [SVIT Jahresbericht 2025](https://www.svit.ch/de/svit-jahresbericht-2025); [Schweiz Immobilia 01/2026](https://www.svit.ch/system/files/publications/2026-01/Immobilia_0126_low.pdf)
- EY 2026: 40 % erwarten starken KI-Einfluss aufs Geschäftsmodell, nur 16 % nutzen KI aktiv im Alltag; 40 % automatisieren Schriftverkehr; 6 % nutzen KI operativ in Bewertung/Entscheidung — [EY](https://www.ey.com/de_ch/newsroom/2026/03/between-stability-and-transformation-investment-prospects-in-the-swiss-real-estate-market-2026)
- properti: KI-native Plattform; >11'000 Transaktionen; Agenten-Portal mit Leads, automatisierter Administration, Listing-Erstellung bis digitale Verträge; Gründer: in CH zählen v.a. Verkäufer-Leads — [properti](https://properti.com/ch/de/insights/properti/portale-crms-und-traditionelle-makler-welcher-teil-der-immobilienbranche-uberlebt-den-autopiloten/); [Künzi/DelPrete-Interview](https://properti.com/ch/de/insights/properti/scaling-proptech-in-switzerland-levent-kuenzi-im-gespraech-mit-mike-delprete/)
- PriceHubble: AVM-basierte Lead-Generatoren, Property Advisor (u.a. von AgentSelly eingesetzt), Property Lead Engine (Nov. 2025), Partnerschaft mit BETTERHOMES — [PriceHubble Lead Generator](https://www.pricehubble.com/products/lead-generator); [Kundenauftritt-Blog](https://pricehubble.com/de-ch/blog/professioneller-kundenauftritt); [betterhomes](https://www.pricehubble.com/de-ch/blog/betterhomes-und-pricehubble)
- Weitere Marketingtrend: Sichtbarkeit von Maklerbüros in ChatGPT/Gemini/Google AI Mode (GEO) wird als neues Akquise-Thema beworben — [hierarchy.ch](https://hierarchy.ch/news/immobilienmakler-marketing-zuerich-ki-empfehlungen)
- Virtual-Staging-Anbieter werben mit Mehrerlös-Zahlen (z.B. „+11'200 € Verkaufserlös“) — Werbeaussage eines deutschen Anbieters, nicht verifiziert — [immostage.ai](https://www.immostage.ai/ki-immobilien/staging/)
- Weitere CH-Daten: MAS-Arbeit (CUREM/UZH, 2024/25) zum Thema im Umfeld Real Estate, Inhalt nicht geprüft — [CUREM PDF](https://www.curem.uzh.ch/dam/jcr:07746181-6e03-4ac5-9dbe-0dc67061bf5d/Hofstetter%20Yanis_AbAr_Lg24-25.pdf); pom+ Digital Real Estate Umfrage 2025 — [pom+](https://www.pom.ch/fileadmin/user_upload/Uploads/design/Bilder/Blog/Pressemitteilungen/2025/Umfrage-DE_2025_V06.pdf)

### Inferences
- Portal-KI (Inseratetexte) wird zur Commodity — für einen Makler differenziert das nicht mehr. Differenzierung liegt in **objektspezifischer Analyse** (STWEG, Steuern, Mikrolage) und **Prozess-Automatisierung** (Triage, Tragbarkeit, Reporting).
- Mit dialog-/KI-basierter Suche auf Portalen werden strukturierte, vollständige und faktisch korrekte Inseratsdaten wichtiger (Maschinen-Lesbarkeit) → Use Case C2/B5 gewinnt an Bedeutung.
- Grosse Lücke zwischen Absicht und Umsetzung (EY: 16 % aktiv; SVIT: >1/4 ohne KI-Vermarktungstool) = Marktchance für KI-Beratung bei KMU-Maklern.

### Gaps
- Keine unabhängigen KPIs (z.B. Zeitersparnis, Conversion, Mehrerlös) aus Schweizer KI-Projekten gefunden; SMG nennt keine Nutzungszahlen.
- Newhome-, Comparis- und Flatfox-KI-Funktionen nicht recherchiert/gefunden.
- Volltext der Maklerkammer-Umfrage nicht abrufbar (Zahl „>1/4 ohne KI-Vermarktungstool“ aus unvollständigem Snippet).

---

## 5. Rechtliche und Compliance-Rahmenbedingungen

### Takeaway
Für KI im Maklerverkauf sind fünf Rahmen relevant: revDSG (Verhältnismässigkeit/Zweckbindung bei Interessentendaten, Auslagerung an KI-Cloud), UWG (keine irreführenden Bilder/Angaben — KI-Hinweis heilt Irreführung nicht), Lex Koller (Käuferqualifikation Ausland), Formvorschriften (Beurkundung; Reservation) und — neu — die GwG-Revision 2026 für bestimmte Makler-/Beratungstätigkeiten.

### Cited Findings
**Datenschutz (revDSG)**
- revDSG gilt seit 1.9.2023, auch für im Ausland veranlasste Sachverhalte mit Wirkung in der Schweiz — [Vischer DARO](https://www.vischer.com/fileadmin/uploads/vischer/Documents/Publications_Presentations/DARO_revidiertesDSG_Nov_2020.pdf)
- SVIT hat eine Branchenempfehlung DSG für Verwalter/Makler (inkl. Anhänge, v1.1 Juli 2024) — [SVIT Branchenempfehlung DSG](https://www.svit.ch/sites/default/files/2022-12/svit_branchenempfehlung_dsg_de_2212%5B1%5D.pdf); [Anhang E](https://svit.ch/sites/default/files/2024-07/svit_branchenempfehlung_dsg_anhangE_de_v1.1_2407.pdf)
- EDÖB-Merkblatt (Juli 2025) zu Anmeldeformularen Mietwohnungen: nur für die Auswahl notwendige Angaben, Verhältnismässigkeit (analog für Kaufinteressenten anwendbar — Inferenz) — [EDÖB Merkblatt](https://www.edoeb.admin.ch/dam/en/sd-web/F7ojQw99LBH-/Merkblatt%20zu%20Anmeldeformularen%20f%C3%BCr%20Mietwohnungen%20DE_20250715.pdf)
- Bundesbericht zu Wirtschaftsauskunfteien thematisiert Rechtfertigungsgründe für Kreditwürdigkeitsprüfung — [admin.ch PDF](https://www.newsd.admin.ch/newsd/message/attachments/66648.pdf)

**Werbung / Lauterkeit (UWG), KI-Bilder**
- Irreführende Werbung ist nach UWG (SR 241) unzulässig; wegretuschierte Mängel = unwahre Angabe über Beschaffenheit; ein KI-Hinweis macht ein irreführendes Bild nicht zulässig — [immopix](https://immopix.ai/blog/ki-kennzeichnungspflicht-immobilienfotos/)
- Eine Quelle behauptet, SVIT empfehle Kennzeichnung als „Visualisierung“ (nicht verifiziert); andere Quelle: in CH keine gesetzliche KI-Kennzeichnungspflicht — widersprüchlich, beide sind Anbieterblogs — [immobild-ki.de](https://immobild-ki.de/ki-kennzeichnungspflicht-immobilien); [nextconcept-immo](https://nextconcept-immo.com/blog/ki-bilder-immobilienverkauf)
- EU AI Act Art. 50 (Transparenz) gilt nicht direkt in CH, relevant bei EU-Käufern/-Werbung — [immostage.ai Ratgeber](https://www.immostage.ai/ratgeber/rechtliche-grundlagen-virtual-staging/)
- Berichte über geschönte Online-Inserate in Bern; ImmoScout24 plant Kennzeichnungspflicht für KI-bearbeitete Bilder — [Plattform J](https://www.plattformj.ch/artikel/247450/)

**Lex Koller (BewG)**
- EU/EFTA-Bürger mit CH-Wohnsitz und C-Ausweis kaufen wie Schweizer; Drittstaatsangehörige mit B-Ausweis können Hauptwohnung ohne Bewilligung kaufen (nicht vermieten); Personen mit Wohnsitz im Ausland brauchen Bewilligung; reine Kapitalanlage wird nicht bewilligt — [law.ch Hauptwohnung](https://law.ch/lawinfo/immobilienerwerb-durch-auslaender/bewilligungspflicht-nach-immobiliennutzung/hauptwohnung/); [Comparis](https://www.comparis.ch/hypotheken/immobilienkauf/immobilie-kaufen-auslaender)
- Ferienwohnungen nur in vom Kanton bezeichneten Fremdenverkehrsorten, nationales Kontingent auf Kantone verteilt — [law.ch Ferienwohnungen](https://law.ch/lawinfo/immobilienerwerb-durch-auslaender/bewilligungsgruende/ferienwohnungen-wohneinheiten-in-apparthotels/); offizielle FAQ — [BJ FAQ Lex Koller](https://www.bj.admin.ch/dam/de/sd-web/4c4DJ25jQFCr/faq-lex-koller-d.pdf); [GR FAQ 08.09.2026](https://www.gr.ch/DE/institutionen/verwaltung/dvs/giha/lexkoller/Dokumente%20lex/FAQ%20Erwerb%20von%20Grundst%C3%BCcken%20durch%20Personen%20im%20Ausland_08.09.2026.pdf)
- Diskussion über Reform/Aufhebung (BWO-Analyse) — [BWO](https://www.bwo.admin.ch/dam/fr/sd-web/TcC9pJh-O2La/aufhebung_der_lexkolleranalysederauswirkungenausoekonomischersic.1.pdf)

**Formvorschriften**
- Reservationsvereinbarung ohne Beurkundung i.d.R. formnichtig (Art. 216 Abs. 2 OR) — [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilienkauf-und-verkauf/formvorschriften/article/reservationsvereinbarung-reservationsvereinbarung-bei-immobiliengeschaeften/)
- Herabsetzung unverhältnismässiger Maklerlohn (Art. 417 OR) — [ImmoScout24 Magazin](https://www.immoscout24.ch/c/de/immobilien-magazin/verkaufen/makler/maklerprovision)

**Geldwäscherei (GwG-Revision)**
- Laut WEKA fallen ab 1.10.2026 bestimmte Beratungstätigkeiten von Immobilienmaklern (Kauf/Verkauf von Grundstücken) unter das GwG; Ausnahmen u.a. Erwerb von Wohnliegenschaften zur Eigennutzung; Schwelle CHF 5 Mio. erwähnt; Verweis auf AS 2026 322 / AS 2026 364 — nur eine Quelle, Wortlaut nicht geprüft — [WEKA GwG Makler](https://www.weka.ch/themen/bau-immobilien/immobilien/immobilienkauf-und-verkauf/article/immobilienmakler-revision-des-geldwaeschereigesetzes/)

### Inferences
- **Design-Regeln für alle Use Cases:** (1) Interessenten-Selbstauskunft stufenweise (Basisdaten → Finanzierungsnachweis erst bei ernsthaftem Interesse/vor Bieterrunde); (2) Löschkonzept für abgelehnte Interessenten; (3) Datenschutzerklärung nennt KI-Dienstleister & Auslandbekanntgabe (Claude/Anthropic-Cloud; Länderliste/Garantien prüfen); (4) keine Weitergabe ganzer Interessentenlisten an Verkäufer, nur aggregiert (F1 Dashboard entsprechend anonymisieren); (5) Life-Event-Prospecting (A4) mit Todesanzeigen ist rechtlich/ethisch heikel → nur zurückhaltende, postalische Ansprache, keine Profilbildung über Trauernde.
- **KI-Bilder:** Virtual Staging nur leerer/bestehender Räume, keine Mängelentfernung, keine erfundenen Ausstattungen; Bildlabel „Visualisierung / virtuell möbliert“ + Originalfoto daneben — UWG-sicherer Standard und vermutlich kompatibel mit künftiger ImmoScout24-Pflicht.
- **Lex-Koller-Check** als Baustein in D2 (Tragbarkeit): Wohnsitz/Ausweis abfragen → Flag „Bewilligung nötig?“ (bes. Feriendestinationen GR/VS/TI).
- **GwG-Check** (falls ab 10/2026 anwendbar): KYC-Formular/Identifikation + Mittelherkunft als automatisierter Workflow — potenziell eigener Compliance-Use-Case für Makler (Inferenz, abhängig von endgültigem Geltungsbereich).
- KI-generierte Steuer-, Rechts- und Finanzierungsaussagen immer als unverbindliche Schätzung kennzeichnen; finale Prüfung durch Notar/Steueramt/Bank.

### Gaps
- Keine Schweizer Primärquelle zu einer gesetzlichen KI-Bildkennzeichnungspflicht; SVIT-Empfehlung nicht verifiziert.
- GwG-Revision 2026: genaue Pflichten/Schwellen für Wohneigentums-Makler nicht primär (Fedlex) bestätigt.
- Keine Prüfung, ob Lex-Koller-Reform 2026 verabschiedet wurde.
- revDSG-spezifische Vorgaben zur Bonitätsprüfung von Kaufinteressenten (vs. Mietinteressenten) nicht explizit gefunden.
