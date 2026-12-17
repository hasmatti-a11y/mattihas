# Adoption-Hebel, Feature-Ideen und Geschäftsmodell-Muster für digitale Schadensmeldung (Stand Dezember 2026)

> Methodischer Hinweis für den Report-Writer: In dieser Session waren Seitenabrufe (WebFetch) für mehrere Hosts netzwerkseitig gesperrt (u. a. curem.uzh.ch, madetech.com, bitkom.org). Alle Befunde unten stammen deshalb aus Suchergebnis-Auszügen, nicht aus gelesenen Volltexten. Zahlen sind entsprechend als "laut Suchauszug" zu behandeln und vor Verwendung in Kundenunterlagen an der Originalquelle zu prüfen. Herstellerangaben sind als **[Vendor]** markiert, unabhängige/öffentliche Quellen als **[Unabhängig]**.

## 1. Channel-Shift-Evidenz: Welcher Digitalanteil wird erreicht, und was bewegt ihn?

### Takeaway
Realistisch belegte Digitalanteile bei Reparaturmeldungen liegen in öffentlichen UK-Fällen bei 14-28 % innerhalb von 3-6 Monaten (Start jeweils 3 %); 80 % ist ein einzelner Hersteller-Best-Case. Der stärkste dokumentierte Befund ist negativ: Solange das Telefon als gleichwertige Option offen bleibt, bleibt die Online-Nutzung tief, d. h. der KPI wird durch Umlenkung der Telefon-/E-Mail-Kanäle entschieden, nicht durch das Formular allein.

### Cited Findings
- **[Vendor, öffentlich gefördert]** "Housing Repairs Online" (Made Tech, Local Digital Fund, UK-Gemeinden): Online-Meldungen stiegen innert drei Monaten nach Launch von 3 % auf 28 %; eingehende Reparaturanrufe sanken um 67 %; Online-Meldung dauerte im Schnitt 3 Min 54 Sek gegenüber 18 Min am Telefon. — [Made Tech Case Study](https://madetech.com/case-studies/building-a-housing-repairs-service-for-easy-reuse-across-the-uk)
- **[Unabhängig]** Leicester City Council: Bis 23. Januar 2023 rund 16'500 online gemeldete Reparaturen = 14 % aller Reparaturmeldungen, gegenüber 3 % sechs Monate zuvor. — [Leicester Channel Shift Report, Feb 2023](https://cabinet.leicester.gov.uk/documents/s139903/Channel%20shift%20report%20for%20HSC%20270223.pdf)
- **[Vendor]** Fixflo-Kunde Complete Prime Residential (UK-Vermietungsagentur): 80 % der Meldungen kommen über die Software. — [Fixflo Success Story](https://www.fixflo.com/resources/success-stories/lettings-complete-prime-residential)
- **[Unabhängig]** Local-Digital-Discovery (Southwark u. a.): Selbst wo Online-Kanäle bestehen, ist die Nutzung "relativ tief"; die meisten Nutzer kommen per Telefon; Anbieter realisieren die erwarteten Einsparungen aus Channel Shift nicht immer. — [Local Digital Projektseite](https://localdigital.gov.uk/funded-project/housing-repairs-online-discovery); [Final Report PDF](https://media.localdigital.gov.uk/uploads/2022/03/16113717/Final-Report-Housing-Repairs-Discovery-.pdf)
- **[Unabhängig]** Genannte Ursachen tiefer Online-Nutzung: "Failure demand" (Anrufe für Statusnachfragen zu bestehenden Meldungen), Präferenz für Gespräch mit Mensch, dringende/gefährliche Reparaturen als ungeeignet für Digitalkanal, fehlendes Vertrauen in digitale Services. — [Southwark Housing Repairs Projekt](https://southwark.gov.uk/innovate/collabrative-project/housing-repairs-projects); [Repairs Online Alpha Report](https://media.localdigital.gov.uk/uploads/2022/03/17090154/Repairs-Online_-Alpha-Report.pdf)
- **[Vendor-nah]** Thames Valley Housing Association: über 6'500 online eingereichte Reparaturmeldungen nach Neugestaltung des Online-Angebots (keine Prozentangabe). — [diginomica](https://diginomica.com/new-approach-online-services-reaps-big-rewards-major-uk-housing-body)
- **[Unabhängig]** Ausgangslage DACH (Bitkom, publiziert 23.1.2026, n=1'003, davon 491 Mieter, Deutschland): 82 % kontaktieren Hausverwaltung/Vermieter per Telefon, 66 % per Brief, 58 % per E-Mail, 6 % per Messenger (WhatsApp/Telegram/Signal), 2 % Videocall, 1 % App/Self-Service-Portal. Bitkom führt den tiefen App-Wert vor allem darauf zurück, dass solche Angebote meist gar nicht bereitgestellt werden. — [Bitkom Presseinformation](https://www.bitkom.org/Presse/Presseinformation/Anruf-statt-App-Kontakt-Hausverwaltung-analog)
- **[Unabhängig/DE]** QR-Code-Aushang als Einstieg ist in DACH im Markt: ImmoScout24 "ReparaturManager" lässt Vermieter einen QR-Code aushängen, über den Mieter den Schaden melden. Keine Adoptionszahlen. — [ImmoScout24 News](https://www.immobilienscout24.de/unternehmen/news-medien/news/default-title/reparaturmanager-schnelle-und-direkte-hilfe-bei-reparaturen-in-der-eigenen-wohnung/)

### Inferences
- Die belegte Spanne "3 % -> 14-28 % in 3-6 Monaten" stammt aus kommunalen UK-Beständen mit weiterhin offener Hotline. Für ein KMU mit aktiver Kanalumlenkung (Telefonansage, E-Mail-Autoresponder, QR im Treppenhaus) ist ein höherer Wert plausibel, aber nicht belegt; 80 % ist ein Einzelfall aus Herstellermaterial.
- Statusnachfragen ("failure demand") sind ein Haupttreiber von Anrufen. Proaktive Statusmeldungen wirken daher doppelt auf den KPI: Sie verhindern Folgeanrufe und machen den Digitalkanal beim nächsten Schaden zur ersten Wahl.
- Die Messung von 3:54 Min online vs. 18 Min Telefon ist das stärkste Verkaufsargument gegenüber Mietern und Verwaltung.
- Der KPI sollte sauber definiert werden: Meldungen via Voicebot/E-Mail-Parser landen im selben Ticket, sind aber streng genommen nicht "Widget". Empfehlung: zwei Kennzahlen führen, (a) Anteil strukturiert-digital erfasster Tickets, (b) Anteil Widget-Direkteingang.

### Gaps
- Keine Zahlen gefunden zur isolierten Wirkung einzelner Hebel (QR-Code, SMS-Link, IVR "Drücken Sie 1 für Link per SMS", E-Mail-Autoresponder). Solche A/B-Belege scheinen öffentlich nicht zu existieren.
- Keine Schweizer Zahlen zum Digitalanteil von Schadensmeldungen (Livit, Wincasa, Apleona/Leona usw.) auffindbar.
- Keine Zahlen aus niederländischen Corporaties und kein HACT-/Inside-Housing-Benchmark gefunden.
- Die Made-Tech-Zahl nennt im Auszug nicht, welche Gemeinde gemessen wurde und ob Login nötig war; Volltext war nicht abrufbar.

## 2. Warum scheitern Mieter-Apps an der Adoption (vs. Web/No-Login)?

### Takeaway
Die verfügbaren DACH-Zahlen zeigen Mieter-App-Nutzung im tiefen zweistelligen Bereich oder darunter (22 % personalisierter Zugang bei GBG Mannheim; 13 % Nutzung dort, wo eine App angeboten wird; 1 % in der Gesamtbevölkerung der Mieter). Die oft genannte Spanne "20-40 % Registrierung" ist damit am unteren Ende gestützt, einen direkten Vergleich App vs. No-Login-Web mit Zahlen habe ich nicht gefunden.

### Cited Findings
- **[Unabhängig]** GBG Mannheim (2021): 22 % der Mieter haben einen personalisierten App-Zugang und wählen sich im Schnitt einmal pro Monat ein; Nutzerzahlen stagnierten nach anfänglichem Anstieg. — [Wohnungswirtschaft heute, 2021](https://dev.wohnungswirtschaft-heute.de/wp-content/uploads/2021/09/Mannheim-Wohnungsbaugesellschaft-customer-experience.pdf)
- **[Sekundärquelle, Jahr unklar]** "Servicemonitor Wohnen" (immo.consult): nur 24 % der Mieter sagen, ihr Vermieter biete eine App an; davon nutzen sie 13 %; 54 % gehen davon aus, dass es keine App gibt. — [Vodafone Immobilienwirtschaft Blog](https://www.vodafone.de/immobilienwirtschaft/magazin/blog/digitale-mieterkommunikation.html)
- **[Sekundärquelle, Jahr unklar]** Deloitte: Unter App-Nutzern ist Schadensmeldung die meistgenutzte Funktion (65 %). — [Vodafone Immobilienwirtschaft Blog](https://www.vodafone.de/immobilienwirtschaft/magazin/blog/digitale-mieterkommunikation.html)
- **[Unabhängig]** Bitkom 2026: 22 % der Mieter ohne App-Angebot würden gerne eine nutzen. — [Bitkom](https://www.bitkom.org/Presse/Presseinformation/Anruf-statt-App-Kontakt-Hausverwaltung-analog)
- **[Vendor]** Plentific-Studie: 46 % der Befragten hätten gerne eine App, um Reparaturbedarf schnell zu melden. — [Plentific Blog](https://www.plentific.com/de-de/resource-center/blog/entspannter-wohnen-und-arbeiten-mit-digitalen-tools)
- **[Vendor, CH]** Gegenbeispiel Allthings bei Weber Verwaltungen AG (Schweiz): 83-93 % der Mieter nutzen die App mindestens einmal pro Monat; Effizienzgewinne "bis zu 90 %". Der Auszug nennt nicht, ob die Basis alle Mieter oder nur registrierte sind. — [Allthings Case Study Weber](https://www.allthings.me/en/blog/digitale-kommunikation-steigert-effizienz-und-mieterzufriedenheit)
- **[Vendor-Doku]** Property Meld (US): Benachrichtigungen gehen nur an Bewohner mit abgeschlossener Registrierung; unregistrierte Bewohner erhalten in bestimmten Fällen keine Terminmeldung. Illustriert, wie Registrierungspflicht die Prozesskette bricht. — [Property Meld Help](https://help.propertymeld.com/hc/en-us/articles/45585948217363-Notifications-Received-Resident)
- **[Akademisch, CH]** Eine CUREM-Abschlussarbeit (Universität Zürich, Lehrgang 21/22, Bopp) behandelt die Implementierung von Mieterportalen in der Schweizer Bewirtschaftung und enthält Abbildungen zu App-Nutzung und Onboarding-Rate; Werte waren nicht abrufbar. — [CUREM UZH PDF](https://www.curem.uzh.ch/dam/jcr:e7a056b3-cf05-43c8-8fa8-e3618cb9c5e3/Bopp%20Floriane%20AbAr%20Lg21-22%20web.pdf)

### Inferences
- Schadensmeldung ist ein seltener Anlass (wenige Male pro Jahr). Eine App, die dafür Download, Registrierung und Passwort verlangt, steht in schlechtem Verhältnis zum Anlass; ein Web-Widget ohne Login mit Identifikation über Adresse/Objekt-QR umgeht genau die Hürde, an der die 22 %/13 % hängen bleiben. Das ist eine plausible Ableitung, kein gemessener Vergleich.
- Die 65 % (Schadensmeldung als Top-Funktion) zeigen: Der Use Case trägt, das Vehikel "App" ist das Problem.
- Die Weber/Allthings-Zahl zeigt, dass hohe Nutzung bei kleinen Schweizer Verwaltungen möglich ist, wenn die Verwaltung den Kanal konsequent durchsetzt; sie ist aber Herstellerangabe mit unklarer Bezugsgrösse.

### Gaps
- Keine belastbare Quelle für die Spanne "20-40 % Registrierungsquote" als Branchen-Benchmark gefunden; nur Einzelwerte.
- Kein veröffentlichter Direktvergleich Conversion App-Login vs. No-Login-Webformular.
- Die CUREM-Arbeit ist die wahrscheinlich beste Schweizer Quelle; curem.uzh.ch muss in den Netzwerkeinstellungen der Session freigegeben werden, um sie zu lesen.

## 3. Telefon- und E-Mail-Leckage: Voicebots, E-Mail-Parsing, WhatsApp

### Takeaway
KI-Telefonassistenten für Hausverwaltungen sind 2026 in DACH ein dichtes Anbieterfeld (fonio, Famulor, Zeeg, Retell u. a.) und in der grossen Wohnungswirtschaft angekommen (Gesobau "Clara"); belastbare, unabhängige Ergebniszahlen fehlen aber. Die besten Zahlen kommen aus US-Multifamily (EliseAI: 17-40 % der Work Orders durch KI erstellt/abgewickelt). WhatsApp ist bei Mietern heute ein Nebenkanal (6 %).

### Cited Findings
- **[Vendor]** EliseAI, Busboom Group: 40 % aller Work Orders vollständig durch KI abgewickelt, Antwort innert 1-2 Minuten, 99 % Abschlussbestätigung; Einsatz primär per SMS, nicht Voice. — [EliseAI Busboom Case Study](https://info.eliseai.com/hubfs/Busboom_Maintenance_Multifamily_CaseStudy_011424.pdf)
- **[Vendor]** EliseAI, The Ardizzone Group: VoiceAI nahm 3'000 Wartungsanrufe entgegen und legte Work Orders automatisch an; mediane Erledigungszeit sank von 29 auf 17 Stunden. — [EliseAI Ardizzone](https://eliseai.com/customer-stories/revamped-leasing-and-revenue-management-at-the-ardizzone-group-with-eliseai)
- **[Vendor]** EliseAI, The Michaels Organization (Q3 2025): KI erstellte 17 % aller Work Orders; 46 % der KI-eröffneten Work Orders am selben Tag geschlossen. — [EliseAI Michaels](https://eliseai.com/customer-stories/how-the-michaels-organization-plans-to-expand-its-use-of-eliseai-maintenance-after-success-across-its-military-housing-portfolio)
- **[Fachpresse]** Gesobau (Berlin) setzt Voicebot "Clara" ein: identifiziert Anrufer über Name und Adresse, nimmt das Anliegen auf und klärt es in vielen Fällen ohne Mitarbeiter. Keine Quote im Auszug. — [Haufe, Die Wohnungswirtschaft 5/2026](https://www.haufe.de/immobilien/zeitschrift/wohnungswirtschaft/die-wohnungswirtschaft-ausgabe-52026-wohnungswirtschaft/ki-gestuetzte-voicebots-in-der-mieterkommunikation-685606.html)
- **[Vendor]** Famulor: Nicht-Notfall-Schadensmeldungen machen ca. 30 % des Anrufvolumens einer Hausverwaltung aus; beschriebenes Muster: Voice-Agent nimmt Schaden auf, schickt Foto-Upload-Link per SMS, legt Ticket in der Verwaltersoftware an. — [Famulor Leitfaden 2026](https://www.famulor.io/de/blog/ai-voice-agent-for-property-management-the-2026-guide)
- **[Vendor]** fonio: "Senkung des Anrufvolumens von bis zu 75 %" (ohne Messmethodik). — [fonio](https://www.fonio.ai/de/ki-telefonassistenten/ki-telefonassistent-hausverwaltungen)
- **[Vendor]** Zeeg: konfigurierbare Abfragefelder (Adresse, Wohnung, Schadensart, Dringlichkeit, Rückrufnummer), Übergabe per E-Mail/Webhook; Assistent gibt sich zu Beginn als KI zu erkennen (EU AI Act). — [Zeeg](https://zeeg.me/de/ki-telefonassistent/hausverwaltung)
- **[Fachpresse]** Haufe-Ratgeber "5 grösste Fehler": Notrufe nie vollständig automatisieren; ohne Zugriff auf aktuelle Stammdaten oder bei falscher Mieteridentifikation verliert das System an Qualität; Chatbots werden oft vorgeschaltet, ohne dass dahinter eine funktionierende Bearbeitungslogik steht. — [Haufe](https://www.haufe.de/immobilien/wohnungswirtschaft/digitale-mieterkommunikation_260_688212.html)
- **[Unabhängig]** Messenger (WhatsApp/Telegram/Signal) werden nur von 6 % der deutschen Mieter für den Kontakt zur Verwaltung genutzt. — [Bitkom 2026](https://www.bitkom.org/Presse/Presseinformation/Anruf-statt-App-Kontakt-Hausverwaltung-analog)
- **[Vendor-Blog]** Modellrechnungen: Chatbots mit Zugriff auf Mietvertrag/Hausordnung/FAQ senken manuell zu bearbeitende Anfragen um 60-75 %, realer Nutzen könne 20-30 % unter der Modellrechnung liegen. — [KI-Syndikat](https://www.ki-syndikat.de/usecases/facility/05-mieterkorrespondenz-automatisierung/)
- **[Verband]** Der deutsche Verwalterverband VDIV führt einen eigenen Magazinbeitrag "KI-Anruf-Service" (Inhalt nicht abgerufen). — [VDIV](https://vdiv.de/publikationen/magazine/detail/ki-anruf-service)

### Inferences
- Das von Famulor beschriebene Muster "Anruf -> KI nimmt auf -> SMS-Link für Fotos -> gleiches Ticket" ist die naheliegende Brücke zwischen Telefon und Widget: Der Anrufer landet für Fotos und Status im Widget-Flow und lernt den Kanal kennen.
- Die tiefen 6 % für Messenger spiegeln vermutlich fehlendes Angebot, nicht fehlende Bereitschaft (analog zur Bitkom-Begründung bei Apps); für die Schweiz mit sehr hoher WhatsApp-Verbreitung ist WhatsApp als Einstieg plausibel, aber unbelegt.
- Wenn ~30 % der Anrufe Schadensmeldungen sind (Herstellerangabe), ist das obere Limit der Telefonentlastung durch dieses Produkt auch etwa dort; der Rest sind andere Anliegen.

### Gaps
- Keine unabhängigen Ergebniszahlen zu Voicebots in DACH-Hausverwaltungen (Gesobau-Quote, Automatisierungsgrad) im Auszug; Haufe-Volltext wäre zu prüfen.
- Keine Fallzahlen zu E-Mail-zu-Ticket-KI-Parsing und zu WhatsApp-Intake-Anteilen gefunden.
- Keine Schweizer Voicebot-Referenz (Schweizerdeutsch-Erkennung!) gefunden; Dialektfähigkeit ist ein offenes Risiko, das ich nicht belegen konnte.

## 4. Feature-Ideen mit Wert-Evidenz

### Takeaway
Mit Zahlen belegt (durchwegs Herstellerangaben) sind Selbsthilfe/geführte Diagnose (ca. 20 % weniger Meldungen), Video-Ferndiagnose (10 % weniger Handwerkereinsätze; 3 von 80 Anrufen mit Einsatz) und KI-Triage mit schnellerer Erledigung (29 -> 17 Std.). Für die meisten anderen Ideen der Liste fand ich Produktbeschreibungen, aber keine Wirkungszahlen.

### Cited Findings
- **[Vendor]** Geführte Selbsthilfe: Fixflo gibt an, dass das Anleiten von Bewohnern zur Selbstbehebung kleiner Probleme zu rund 20 % weniger gemeldeten Fällen führt. — [Fixflo Repair Reporting](https://fixflo.com/features/reactive-repair-reporting)
- **[Vendor]** Video-Ferndiagnose: Haslams (UK) hatte über Weihnachten 2021 80 Anrufe, nur drei führten zu einem Handwerkereinsatz; Fixflo beziffert die Ersparnis für Eigentümer auf 33'000 GBP. — [Fixflo Blog Haslams](https://fixflo.com/blog/how-fixflos-video-maintenance-solution-helped-haslams-save-landlords-33k)
- **[Vendor]** Aidenn Repairs und Help me Fix: 10 % weniger Handwerkereinsätze durch Video-Triage. — [Fixflo Blog Video Maintenance](https://fixflo.com/blog/how-video-maintenance-can-scale-your-lettings-business-while-improving-service)
- **[Vendor]** Weniger Nachfrage-Anrufe durch Statustransparenz: Blueleaf-Direktor berichtet spürbar weniger "Chase-up"-Anrufe (ohne Zahl). — [Fixflo Case Study Blueleaf](https://www.fixflo.com/resources/case-studies/lettings-blueleaf?hsLang=en)
- **[Vendor]** Terminierung direkt zwischen Bewohner und Handwerker: Bei Property Meld schlagen Bewohner Termine vor, der Handwerker kann ablehnen und Alternativen anbieten; Handwerker kommunizieren per E-Mail/SMS, Antworten laufen automatisch in den Ticket-Chat; Terminierungsgeschwindigkeit ist pro Handwerker auswertbar; Zufriedenheitsumfrage nach Abschluss ist Standardfunktion. — [Property Meld Vendor Help](https://help.propertymeld.com/hc/en-us/articles/45762549310611-Communicating-in-Property-Meld-Vendor); [Property Meld Scheduling](https://propertymeld.com/scheduling-efficiency); [GetApp](https://www.getapp.com/real-estate-property-software/a/property-meld)
- **[Vendor]** SLA-Messung als Reporting-Feature: Perennial Properties schliesst 58 % der Work Orders innerhalb SLA (EliseAI). — [EliseAI Perennial](https://eliseai.com/customer-stories/how-perennial-properties-modernized-their-maintenance-ops-with-eliseai)
- **[Vendor]** EliseAI verknüpft KI-Einsatz mit Bewohner-NPS anhand von Grace-Hill-Umfragedaten (Werte nicht im Auszug). — [EliseAI NPS](https://eliseai.com/resources/measuring-eliseais-impact-on-resident-nps-with-grace-hill-survey-data)
- **[Fachbeitrag]** Automatische Beauftragung bei Kleinschäden: Bei kleineren Meldungen kann das System automatisch einen Handwerker beauftragen, der einen zeitlich begrenzten Gebäudezugang erhält. — [Wohnungswirtschaft heute, 2019](https://wordpress.wohnungswirtschaft-heute.de/wp-content/uploads/2019/03/Integration-von-Dienstleistungen-in-digitale-Plattform.pdf)
- **[Vendor-Blog]** KI-Kategorisierung: Chatbot stuft eine Meldung automatisch als nicht-kritische Reparatur ein und erstellt das Ticket. — [KI-Syndikat Handwerker-Beauftragung](https://www.ki-syndikat.de/usecases/immobilien/20-handwerker-beauftragung/)
- **[Vendor, CH]** Foto-Meldung ermöglicht direkte Handwerkerbeauftragung ohne Vorbesichtigung (Allthings-Interview, Robert Beer). — [Moneycab](https://www.moneycab.com/dossiers/robert-beer-managing-director-austria-switzerland-allthings-im-interview/amp/)
- **[Historisch]** Mobile Schadensmeldung mit direktem Handwerkerauftrag existiert bei Aareon seit Jahren als Produktbaustein ("Mobile Schadensmeldung / Mobiler Auftrag"). — [Aareon PDF](https://www.aareon.de/sixcms/media.php/23/MobileSchadensmeldung_MobilerAuftrag.pdf)

### Inferences
Ideenliste, priorisiert nach Wirkung auf den KPI "Anteil Meldungen via Widget" (eigene Einschätzung, wo keine Quelle steht, ist es Hypothese):
- **KPI-Treiber Einstieg:** Kein Login; QR-Code pro Liegenschaft (Treppenhaus, Waschküche, Briefkasten) und pro Gerät (Geschirrspüler, Heizung) mit vorbefülltem Objekt; Kurz-URL auf jeder Korrespondenz; Telefonansage "Link per SMS"; E-Mail-Autoresponder mit Link; WhatsApp-Einstieg, der in denselben Flow mündet.
- **KPI-Treiber Belohnung:** Verbindliches Reaktionsversprechen nur für den Digitalkanal ("Online-Meldung: Rückmeldung innert X Std."), Live-Status-Link, Terminwahl direkt mit dem Handwerker. Die UK-Evidenz zu Statusnachfragen stützt das.
- **Ticketvermeidung:** Selbsthilfe-Schritte vor dem Absenden (Sicherung, Siphon, Heizkörper entlüften), 20 % laut Fixflo; Duplikaterkennung bei Gebäudestörungen ("Heizungsausfall ist bereits gemeldet, hier abonnieren") senkt Flut und Anrufe gleichzeitig.
- **Triage:** Notfall-Flow (Wasser, Gas, Strom, Einschluss) mit sofortiger Telefonweiterleitung an Pikett; nach Haufe nie voll automatisieren. Zuständigkeitsprüfung "kleiner Unterhalt" nach Schweizer Mietrecht als Hinweis, nicht als Entscheid.
- **Handwerker-Seite:** Auftragsannahme per Link/WhatsApp ohne App, Terminbestätigung, Foto-Abschlussrapport; automatische Eskalation bei Nichtreaktion.
- **Verwaltung/Eigentümer:** Offertschwellen mit Eigentümerfreigabe per Link, Rechnungsabgleich zum Ticket, Garantie-/Geräteverzeichnis, Portfolio-Reporting (Kosten je Liegenschaft, SLA, Zufriedenheit), Versicherungs-Übergabe bei Wasserschaden, Hauswart-Mobilansicht, Zufriedenheitsabfrage nach Abschluss.
- **Mehrsprachigkeit/Sprache:** Spracheingabe mit automatischer Übersetzung ins Deutsche adressiert genau die Gruppe, die sonst anruft, weil Schreiben auf Deutsch schwerfällt; dazu fand ich keine Wirkungszahlen.

### Gaps
- Keine Wirkungszahlen gefunden für: Duplikaterkennung, automatische Zuständigkeitsprüfung, Garantie-/Asset-Tracking, Versicherungs-Hand-off, Offertschwellen, Rechnungsabgleich, Hauswart-Ansicht, mehrsprachige/Sprach-Eingabe, bildgeführte Diagnose als separater Effekt.
- Alle bezifferten Feature-Effekte sind Herstellerangaben aus UK/US; keine DACH-Messung.

## 5. Geschäftsmodell- und Preis-Muster, Vertriebspartnerschaften

### Takeaway
Öffentliche Preislisten sind in diesem Segment die Ausnahme: Allthings und casavi nennen keine Preise, nur Paketstufen (Allthings mit Free-Stufe und 30-Tage-Test). Das einzige konkrete Preisraster stammt von immocloud (Deutschland, Staffelpreis nach Einheiten, umgerechnet grob 0.80-2.00 EUR pro Einheit und Monat). Zu Schweizer Partnerkanälen (Buildigo/Mobiliar, Helvetia, AXA, SVIT, ERP-Hersteller) fand ich keine verwertbaren Belege.

### Cited Findings
- **[Vendor]** Allthings: vier Produktpakete von "Free" bis individuellem Enterprise, dazwischen Essential und Professional; alle mit 30-Tage-Test; keine öffentlichen Preise. — [Allthings Produktpakete](https://allthings.me/en/new-product-packages-on-the-allthings-platform-from-a-free-version-to-customized-enterprise-offerings)
- **[Vendor]** casavi: App für Mieter/Eigentümer kostenlos; Preis für Verwaltungen nicht veröffentlicht. — [Capterra casavi](https://www.capterra.com/p/181295/casavi/)
- **[Drittquelle]** immocloud (DE, Verwaltungssoftware allgemein): ab 9.99 EUR/Monat bis 5 Einheiten, 15.99 bis 15, 25.99 bis 30, 39.99 bis 50 Einheiten (Jahresabo); darüber Preis auf Anfrage. — [KI-Syndikat Tool-Profil immocloud](https://www.ki-syndikat.de/tools/immocloud/)
- **[Vendor, CH]** ERP-Anbindung als Verkaufsvoraussetzung: Allthings wirbt mit Kompatibilität zu allen gängigen Schweizer Immobilien-ERP inkl. Garaio REM. — [Allthings Lösungen](https://www.allthings.me/en/loesungen)
- **[Vendor]** Plentific positioniert Schadenmeldung/Instandsetzung in DACH mit ERP-Integration und Handwerker-Marktplatz. — [Plentific DE](https://www.plentific.com/de-de/schadenmeldung-und-instandsetzung/)
- **[Vendor]** Property Meld vertreibt über ERP-Partnerschaft (AppFolio-Partnerseite) und bietet ein Handwerker-Netzwerk ("find reliable vendors in your area"). — [AppFolio Partner](https://www-dyn.appfolio.com/partners/propertymeld); [Property Meld](https://propertymeld.com/?p=4562)
- **[Unabhängig]** Capterra Schweiz: Property Meld 3.9/5 bei 38 Bewertungen, Preis-Leistung 3.5/5. — [Capterra CH](https://www.capterra.ch/software/149045/property-meld)
- **[Marktsignal CH]** Schweizer Verwaltungen bauen eigene Portale (Apleona "Leona.ch", umgesetzt von Wunderman Thompson, 2021); kleinere Verwaltungen nutzen generische Formular-Tools (Jotform-Meldeportale). — [Netzwoche 2021](https://www.netzwoche.ch/news/2021-03-05/wunderman-thompson-digitalisiert-die-mieterkommunikation); [Beispiel Jotform-Meldeportal](https://form.jotform.com/253334321677356)
- **[Marktsignal DE]** ImmoScout24 nutzt die Schadensmeldung als Zuführkanal für Handwerkervermittlung (ReparaturManager), d. h. Monetarisierung über die Handwerkerseite statt über die Verwaltung. — [ImmoScout24](https://www.immobilienscout24.de/unternehmen/news-medien/news/default-title/reparaturmanager-schnelle-und-direkte-hilfe-bei-reparaturen-in-der-eigenen-wohnung/)

### Inferences
- Vier Erlösmuster sind im Markt sichtbar: (1) Abo pro Einheit/Monat mit Staffel, (2) Freemium-Einstieg mit Upgrade (Allthings), (3) Monetarisierung über Handwerker-Marktplatz/Vermittlung (ImmoScout24, Plentific, Property Meld), (4) Eigenentwicklung durch Agentur für grosse Verwalter (Apleona). Muster 4 belegt, dass Web-Agenturen bereits Auftragnehmer sind; ein White-Label-Widget für Agenturen ist daher ein plausibler Kanal, aber als Reseller-Modell nicht belegt.
- Dass kleine Verwaltungen heute Jotform-Formulare einsetzen, zeigt Zahlungsbereitschaft nahe null für "nur Formular"; der Preis muss am Backoffice-Nutzen (Triage, Handwerker-Dispatch, weniger Anrufe) hängen, nicht am Widget.
- Für KMU ist ein Paketpreis nach Einheiten-Staffel (statt Verhandlung) passend, weil Wettbewerber ihre Preise verstecken; Transparenz wäre ein Differenzierungsmerkmal.

### Gaps
- Keine Preisangaben für Fixflo, Plentific, casavi, Allthings, Property Meld gefunden; keine Per-Ticket-Preismodelle belegt; keine Setup-Fee-Benchmarks.
- Keine Belege zu Buildigo/Mobiliar, Helvetia, AXA als Vertriebspartner für Verwaltungssoftware, zu SVIT-Kooperationen oder zu Schweizer ERP-Marktplätzen (Garaio REM, Abacus/AbaImmo, Rimo, W&W ImmoTop2, Quorum). Die Suche lieferte dazu nichts Verwertbares; das ist eine Recherchelücke, kein Negativbefund.
- Keine dokumentierten White-Label-/Reseller-Programme für Web-Agenturen in diesem Segment gefunden.

## 6. Risiken und Einwände

### Takeaway
Die am besten belegten Risiken sind (a) ausbleibende Einsparung, wenn das Telefon gleichwertig offen bleibt, (b) Qualitätsverlust bei fehlender Stammdaten-/ERP-Anbindung und (c) Notfälle, die nicht voll automatisiert werden dürfen. Zum Einwand "einfacheres Melden erzeugt mehr Tickets" gibt es nur das Hersteller-Gegenargument (20 % weniger Meldungen dank Selbsthilfe).

### Cited Findings
- **[Unabhängig]** Einsparungen aus Channel Shift werden nicht immer realisiert; Online-Nutzung bleibt tief, wo Telefon verfügbar bleibt. — [Local Digital Final Report](https://media.localdigital.gov.uk/uploads/2022/03/16113717/Final-Report-Housing-Repairs-Discovery-.pdf)
- **[Unabhängig]** Digitale Exklusion: Die Discovery prüfte ausdrücklich, ob die Mieterschaft mit den digital Ausgeschlossenen übereinstimmt; Präferenz für menschlichen Kontakt und Misstrauen gegenüber digitalen Services sind genannte Barrieren. — [Local Digital Projektseite](https://localdigital.gov.uk/funded-project/housing-repairs-online-discovery); [Alpha Report](https://media.localdigital.gov.uk/uploads/2022/03/17090154/Repairs-Online_-Alpha-Report.pdf)
- **[Fachpresse]** Notrufe nie vollständig automatisieren; fehlender Stammdatenzugriff und Fehlidentifikation des Mieters untergraben das System; vorgeschaltete Bots ohne Bearbeitungslogik dahinter sind ein typischer Fehler. — [Haufe](https://www.haufe.de/immobilien/wohnungswirtschaft/digitale-mieterkommunikation_260_688212.html)
- **[Fachpresse/Recht]** Transparenzpflichten nach EU-KI-Verordnung mit Stichtag 2.8.2026 (relevant für Bots, die mit Mietern sprechen; für CH-Anbieter mit EU-Kunden oder als Good Practice). — [Haufe KI-Verordnung](https://www.haufe.de/id/beitrag/stichtag-282026-transparenzpflichten-nach-der-ki-verordnung-HI17250587.html)
- **[Leitfaden]** Bei Chatbot-Einsatz wird eine ausdrückliche Einwilligung der Mietenden als erforderlich bezeichnet (deutsche DSGVO-Sicht). — [ImmoScout24 KI-Wissen](https://www.immobilienscout24.de/wissen/ki-wissen/mieterkommunikation-ki.html)
- **[Unabhängig]** Nutzung kann nach Anfangsanstieg stagnieren (GBG Mannheim, 22 %). — [Wohnungswirtschaft heute 2021](https://dev.wohnungswirtschaft-heute.de/wp-content/uploads/2021/09/Mannheim-Wohnungsbaugesellschaft-customer-experience.pdf)
- **[Vendor]** Gegenargument "mehr Tickets": Selbsthilfe-Führung senkt Meldungen um ca. 20 % (Fixflo). — [Fixflo](https://fixflo.com/features/reactive-repair-reporting)
- **[Verband]** Kleinteilige Strukturen bremsen die Digitalisierung der Verwalterbranche (Titel eines Beitrags zur Bitkom-Erhebung). — [it-daily](https://www.it-daily.net/shortnews/anruf-statt-app-kommunikation-vermieter)

### Inferences
- Für ältere oder wenig digitale Mieter bleibt das Telefon nötig; ein Voicebot, der dasselbe Ticket erzeugt, hält den Prozess einheitlich, ohne diese Gruppe auszuschliessen. Der KPI sollte deshalb nicht 100 % anstreben.
- Haftung für KI-Ratschläge: Selbsthilfe-Tipps auf einen geprüften, festen Katalog beschränken (keine frei generierten Reparaturanleitungen bei Gas, Strom, Wasser); das ist Ableitung aus der Haufe-Notfallregel, keine zitierte Rechtsmeinung.
- WhatsApp gegenüber Handwerkern: datenschutzrechtlich heikel (Mieterdaten, Fotos aus Wohnungen). Sicherer ist WhatsApp nur als Benachrichtigung mit Link auf eine geschützte Auftragsseite. Schweizer Rechtslage (revDSG) habe ich nicht recherchiert.
- ERP-Integration ist für KMU eher Einwand als Hürde, wenn das Produkt zuerst eigenständig funktioniert (Stammdatenimport per CSV) und die Anbindung später folgt.

### Gaps
- Keine Belege zur Akzeptanz von WhatsApp-Aufträgen bei Handwerkern gefunden.
- Keine Schweizer Rechtsquellen (revDSG, Mietrecht "kleiner Unterhalt", Haftung für automatisierte Auskünfte) recherchiert.
- Keine Daten, ob einfachere Meldung die Ticketzahl tatsächlich erhöht.
- Keine Zahlen zu Nutzung durch ältere Mieter.
