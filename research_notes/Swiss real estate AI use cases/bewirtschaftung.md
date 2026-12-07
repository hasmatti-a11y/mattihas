# AI/Automation Use Cases for Swiss Rental Property Management (Immobilienbewirtschaftung), as of Dec 2026

> Research note on method: Web search worked, but page fetching was blocked for most Swiss hosts in this session (bwo.admin.ch, allthings.me, proptechnews.ch, immobilienbusiness.ch, immopilot.io). Findings below come from search-result extracts of those pages and are cited to the underlying URL. Where a fact could only be read in a snippet, treat it as needing a final check before you publish it to a client. Time-saving figures in the use-case catalog are **my estimates** (Inferences), not sourced benchmarks. I found no published Swiss benchmark for minutes saved per process.

---

## Q1. Core recurring processes of a Swiss Bewirtschafter, with pain points and time sinks

### Takeaway
A Swiss Bewirtschafter runs a small set of high-volume, rule-heavy, document-heavy processes: Mieterwechsel (tenant change), Mietzinsgestaltung (rent setting under strict cost-based rent law with Formularpflicht), Nebenkosten/Heizkosten, Mängel/Unterhalt, Inkasso/Betreibung, and owner reporting. These run under a tight labour market and a market with almost no vacant flats (0.93 %). Most of these processes are text, form and rule work, which suits LLM agents well. Legal exposure, though, means the agent should draft and a human should sign.

### Cited Findings
**Market and staffing context**
- Leerwohnungsziffer as of 1 June 2026: **0.93 %** (previous year 1.00 %), the first time below 1 % and the sixth decline in a row. 45,493 flats were empty, of which 34,690 were for rent (−6.7 % YoY). 15 cantons were below 1 %. — [SRF](https://www.srf.ch/news/schweiz/wohnungssuche-bleibt-schwierig-leerwohnungsziffer-sinkt-2026-erstmals-unter-1-prozent); [BFS](https://www.bfs.admin.ch/de/newnsb/kgvqAd91MYZr); [Bilanz](https://www.bilanz.ch/invest/immobilien/leerwohnungsziffer-in-der-schweiz-sinkt-2026-erstmals-unter-1-prozent/1tzw6kj)
- Canton Zurich is the exception: the rate rose slightly, from 0.48 % to 0.52 % (4,189 empty flats). — [Kanton Zürich](https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2026/08/leerwohnungsziffer-bleibt-tief.html)
- Implication for Bewirtschafter: vacancy management matters less in most of German-speaking Switzerland. Applicant volume per listing (screening dossiers) is the bigger time sink. (Inference; see below.)
- Staff shortage: an Atreo article cites a SVIT survey from 2024 in which about half of property management firms use specialised management software. It also says the BFS expects several thousand unfilled positions in Bewirtschaftung by 2030 and that units per Bewirtschafter keep rising. The article gives no primary source for these figures. — [Atreo](https://www.atreo.ch/ressourcen/digitalisierung-schweizer-immobilienverwaltung-2026)
- A widely cited "200–400 units per FTE Bewirtschafter" benchmark comes from a vendor blog with no primary data. SVIT's 2025 salary survey does not systematically cover workload. — [immopilot.io](https://immopilot.io/blog/personalmangel-bewirtschaftung-schweiz-2026)
- A 2020 SVIT immobilia issue already described scarcity of Bewirtschafter with eidg. Fachausweis and featured "bots support Bewirtschafter". — [SVIT immobilia 01/2020](https://www.svit.ch/sites/default/files/2020-01/immobilia_0120.pdf)

**Rent setting (Mietzinsgestaltung): rule-heavy and form-bound**
- The hypothekarischer Referenzzinssatz is **1.25 %**, valid from 2 Dec 2026 (BWO announcement of 1 Dec 2026). The underlying average rate is 1.31 % (cut-off date 30 Sep 2026). The rate changes only if the average falls below 1.13 % (to 1.00 %) or rises above 1.37 % (to 1.50 %). BWO publishes quarterly, on the first working day of March, June, September and December. — [BWO](https://www.bwo.admin.ch/de/newnsb/R0jrFaoqLAtgPEOHaRvTI); [BWO Entwicklung](https://www.bwo.admin.ch/de/entwicklung-referenzzinssatz-und-durchschnittszinssatz); [Allthings](https://www.allthings.me/wissen/referenzzinssatz)
- Tenants whose rent is still based on a reference rate of 1.5 % or higher can in principle still claim a reduction. A rent increase based on the reference rate alone is not possible now. — [Pilatushof](https://www.pilatushof.ch/referenzzinssatz-bleibt-bei-125-was-bedeutet-das-fuer-die-miete/); [homematch](https://homematch.ch/de/guides/referenzzinssatz)
- The reference rate that counts is the one published at the time of the rent adjustment. Teuerung (inflation) may be passed on at most **40 % of the LIK** change. For indexed leases, rent follows only the LIK, regardless of the reference rate. — [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/mietzins-und-nebenkosten/article/referenzzinssatz-reduktion-des-mietzinses-bei-einer-senkung-dieses-zinssatzes/); [law.ch](https://law.ch/lawnews/2023/11/mietzins-anpassung-am-ende-des-indexierten-mietvertrags/)
- General cost increases (allgemeine Kostensteigerung): conciliation authorities and lower courts often accept flat rates (Pauschalen) of 0.25 %–1 % per year. The Mieterverband cites 0.25–0.5 % and considers flat rates fundamentally impermissible. Courts in Zurich say the landlord bears the burden of proof and accept flat rates only exceptionally. — [Gerichte ZH](https://www.gerichte-zh.ch/de/themen/miete/mietzinsgestaltung/missbrauchskriterien/kostensteigerungen); [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/mietzins-und-nebenkosten/article/mietzins-erhoehung-wann-muessen-kostensteigerungen-nachgewiesen-werden/); [Mieterverband Merkblatt Mietzinssenkung](https://mieterverband.ch/dam/jcr:fd452173-0c4e-468d-8150-efe0dff0b22e/2503_Merkblatt_Mietzinssenkung.pdf)
- Value-adding investments (wertvermehrende Investitionen / Mehrleistungen) are a separate basis for rent increases, with their own calculation practice. — [Gerichte ZH Mehrleistungen](https://www.gerichte-zh.ch/de/themen/miete/mietzinsgestaltung/missbrauchskriterien/mehrleistungen)
- The VMWG/OR text (including Art. 13 VMWG, which sets the percentage change per 0.25-point step of the reference rate; commonly 3 % per 0.25 point at today's levels) is reproduced in the Mieterverband's statute booklet. — [MV Gesetz und Verordnung 2024](https://mieterverband.ch/dam/jcr:13dab540-8099-413d-81d3-00ee139a67c1/mp_Gesetz_und_Verordnung_2024_Einlageseiten_web.pdf) *(I could not open the PDF here. The 3 % figure is standard practice but should be checked against Art. 13 VMWG before use.)*

**Mieterwechsel / Wohnungsrückgabe**
- The paritätische Lebensdauertabelle was developed jointly by the Mieterverband and HEV. It lists average lifetimes for fittings, e.g. laminate (medium quality) 15 years, solid glued parquet 40 years, solid wood doors 30 years. It is used to calculate tenant liability for excessive wear on a pro-rata Zeitwert/Restwert basis. It is not law, but courts and the associations recognise it. — [comparis](https://www.comparis.ch/immobilien/umzug/tipps/lebensdauertabelle-mieterschaeden); [MV Lebensdauertabelle 2024 PDF](https://mieterverband.ch/dam/jcr:511293fb-f710-4111-8f7f-edd8de79a9f7/mp_Lebensdauertabelle_2024_Einlageseiten_Web.pdf)
- Existing handover apps in Switzerland: HEV Protokoll-App, RIMO Sign (R5), HD-Sign (Hausdata R4) and Abacus AbaCheck (needs a current AbaImmo). The RIMO/Hausdata vendor claims more than 3,600 Swiss customers. I found no Swiss handover app with AI image assessment. — [RIMO Sign App](https://apps.apple.com/us/app/id923389707); [AbaCheck](https://apps.apple.com/tc/app/abacheck/id1389704317); [HD-Sign](https://apps.apple.com/us/app/id1078231938)
- Computer-vision damage detection produces false positives (shadows, reflections), as the vendor Paraspot AI notes. — [KI-Syndikat on Paraspot](https://www.ki-syndikat.de/tools/paraspot-ai/)
- The Mieterverband publishes its own interactive Wohnungsabnahmeprotokoll template. — [MV Abnahmeprotokoll](https://mieterverband.ch/dam/jcr:b5496e2f-0438-4ab3-8903-fd697e714c01/2021_Wohnungsabnahmeprotokoll_mp_interaktiv.pdf)

### Inferences
Below are the core processes with their typical pain points, from domain knowledge combined with the sources above. Time sinks are qualitative.

| # | Process | Main pain points / time sinks |
|---|---|---|
| 1 | **Mieterwechsel** (Kündigung, Inserat, Besichtigung, Bewerbung, Vertrag, Übergabe) | Hundreds of applications per flat in tight markets. Manual checks of the dossier, Betreibungsauszug and income. Writing ads. Scheduling viewings. Filling in the Formular Anfangsmietzins correctly (now including the previous tenant's reference rate and LIK). |
| 2 | **Wohnungsabnahme/-übergabe** | Writing up the protocol. Deciding wear vs damage. Calculating Restwert with the Lebensdauertabelle. Disputes. Commissioning craftsmen for repairs before the next tenant moves in. |
| 3 | **Mängel/Reparaturen** | Unstructured phone, email and photo reports. Triage (urgent or not, tenant or landlord cost). Choosing a craftsman. Follow-up. Invoice checks against the order. |
| 4 | **Mietzinsanpassung** (Referenzzins, LIK 40 %, Kostensteigerung, Mehrleistungen) | Calculating each lease's basis (reference rate, LIK level, Kostenstand). Producing the amtliches Formular per tenant and canton. Meeting deadlines and notice dates. Handling tenants' reduction requests. |
| 5 | **Heiz- und Nebenkostenabrechnung** | Collecting invoices, allocation keys and meter data. Plausibility checks. Explaining the statement to tenants. Handling objections. |
| 6 | **Mahnwesen/Betreibung/Ausweisung** | Dunning sequences, the Zahlungsbefehl, Rechtsöffnung, and termination for arrears under Art. 257d OR. |
| 7 | **Mieterkommunikation** | High volume of repetitive questions in DE/FR/IT/EN plus migrant languages. Notices (water shut-off, renovation). |
| 8 | **Schlichtungsbehörde** | Preparing case files, arguments and calculations. |
| 9 | **Unterhaltsplanung / Investitionsplanung** | Component condition and lifecycle. Budgeting. ESG-driven heating replacement. |
| 10 | **Versicherungsschäden** | Claim notices, documentation, communication with insurer and craftsman, allocation between building and liability insurance. |
| 11 | **Eigentümerreporting** | Quarterly and annual reports. Ad-hoc owner questions ("why are costs higher?"). For institutional clients: KPI and ESG data delivery. |

### Gaps
- No primary-source figures for units/mandates per Bewirtschafter FTE or hours per process in Switzerland. SVIT does not publish this systematically, per the vendor blog cited above.
- I could not verify the claimed BFS forecast of unfilled Bewirtschaftung jobs to 2030; Atreo gives no primary source.

---

## Q2. Concrete AI use cases per process (inputs, outputs, time saving)

### Takeaway
The best fits for a small AI consultancy using Claude with connectors are rule-plus-document workflows. These include portfolio-wide rent-adjustment engines, Formular generation, damage triage with dispatch, Nebenkosten plausibility checks, dossier screening, handover protocols with Lebensdauertabelle costing, and multilingual communications. Each can be shown with an ERP export (CSV/Excel), PDFs and a mailbox.

### Cited Findings
- Fairwalter has announced a **"Fairwalter MCP Server"** that connects AI assistants such as ChatGPT or Claude to its platform, so users can control processes through agents. It sits alongside a public API. This was announced in a LinkedIn post and availability is unverified. — [LinkedIn, Fairwalter](https://www.linkedin.com/in/samuel-baumgartner-04129891/); [allthings comparison](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- Allthings positions itself as a layer on top of an ERP and says it connects to GARAIO REM, W&W ImmoTop2, Rimo R5, Abacus AbaImmo and Thurnherr Immob10. — [Allthings](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- GARAIO REM Mieterservices (Bern) offer a tenant portal, ticketing and application process integrated into GARAIO REM. — [Allthings comparison](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- Atreo (an AI phone assistant) says it integrates with GARAIO REM, casavi and Fairwalter, handling inbound calls and standard questions. — [Atreo integrations](https://www.atreo.ch/fuer)
- AI damage detection from photos exists in Germany (KI-Syndikat describes CV models that classify scratches, water stains, cracks, mould and damaged fittings). The same source says there is no directly comparable GDPR-compliant tool for the German market. — [KI-Syndikat use case](https://www.ki-syndikat.de/usecases/immobilien/18-wohnungsuebergabe-protokoll/)
- Since 1 Oct 2025, the Formular for the Anfangsmietzins in cantons with Formularpflicht must state the previous tenant's reference rate and LIK level. A lease on the old form has an invalid initial rent. Staggered-rent (Staffelmiete) increases no longer need the amtliches Formular (written notice suffices). A facsimile signature on the form is now allowed (Art. 269d Abs. 4 OR). — [SVIT](https://www.svit.ch/de/vmwg-verschaerfung-der-formularpflicht); [Bratschi](https://www.bratschi.ch/en/publikationen/aenderungen-der-mietrechtlichen-bestimmungen-des-obligationenrechts-und-der-verordnung-ueber-die-miete-und-pacht-von-wohn-und-geschaeftsraeumen-vmwg-per-1-oktober-2025); [Geissmann](https://www.geissmannlegal.ch/publikation/vmwg-revision-2025/); [admin.ch MM](https://www.admin.ch/de/nsb?id=104590)

### Inferences: Use-case catalog
*(Time savings are my estimates for a typical 10–20 person KMU. Validate them in a pilot.)*

**A. Mietzinsgestaltung**
1. **Portfolio rent-adjustment engine (Referenzzins / LIK / Kostensteigerung).** Input: ERP rent-roll export (lease, current rent, reference rate basis, LIK basis, last Kostenstand date, index clauses, Staffel), current BWO rate and LIK. Output: an Excel workbook listing each lease's reduction exposure (tenants still on ≥1.5 %) and its increase potential (LIK 40 % plus cost flat rate plus a reserve). It also gives a portfolio CHF impact and filled-in amtliche Formulare (PDF) or letters, each with the cantonal Schlichtungsbehörde address. Time: days of work per quarter drop to hours. This is a "wow" demo because few Bewirtschafter know their portfolio's exposure at the push of a button.
2. **Senkungsbegehren responder.** It reads a tenant's reduction request (email/letter), pulls the lease basis, calculates the offsetting factors (LIK, Kostensteigerung, Mehrleistungen) and drafts a legally structured reply.
3. **Anfangsmietzins form checker (post-1 Oct 2025).** It checks each new lease and form for the mandatory previous-tenant reference rate and LIK fields and flags non-compliant leases. This avoids the "invalid initial rent" risk.
4. **Mehrleistungs-Überwälzung calculator** after renovations. It splits the investment into value-adding and maintenance shares, calculates the permitted increase and drafts the Formular with its justification.

**B. Mieterwechsel**
5. **Inserat generator.** From photos, floor plan and ERP data it writes a listing in DE/FR/EN in Homegate/Flatfox style, with a teaser and a checklist.
6. **Applicant dossier screening.** It extracts data from PDFs (Betreibungsauszug, payslips, ID, references), checks rent-to-income ratio, open Betreibungen and completeness, and produces a ranked shortlist with reasons. It keeps a human in the loop and uses non-discriminatory criteria, because of data protection (revDSG) and AGG-like fairness expectations.
7. **Viewing scheduler and applicant communication**: rejection and invitation emails in bulk, personalised.
8. **Lease drafting**: lease, Formular Anfangsmietzins, Hausordnung and deposit letter, filled from ERP data.

**C. Abnahme/Übergabe**
9. **Photo/video-to-protocol.** The Bewirtschafter dictates and photographs room by room. The agent writes a structured protocol and classifies defects as normal wear or tenant damage. It applies the Lebensdauertabelle (age of the element times remaining lifetime) to produce a **pre-calculated tenant cost share**, then drafts the Mängelliste letter and craftsman orders. "Wow": the cost allocation is ready on site.
10. **Kautionsabrechnung**: deposit release or claim letter to the bank, with costs offset.

**D. Mängel/Reparaturen**
11. **Damage-report triage.** It reads email, WhatsApp and portal tickets with photos, classifies them (emergency / urgent / normal; landlord or tenant "kleiner Unterhalt"; possible insurance case), asks follow-up questions, picks a craftsman from the approved list and drafts the order (Auftrag). It also informs the tenant and logs everything to the ERP and SharePoint.
12. **Craftsman invoice check**: compares invoice against order, quote and price list, catches double billing, and proposes the cost allocation (Nebenkosten vs maintenance vs capex).
13. **Recurring-issue detection**: mining tickets per building (e.g. repeated water leaks lead to a recommendation to replace the pipes).

**E. Heiz- und Nebenkosten**
14. **Nebenkosten plausibility check.** It compares invoices against prior years, per-m² and per-unit benchmarks and allocation keys, flags anomalies (e.g. hot water +40 %, missing invoices, cost items not agreed in the lease) and produces explanation notes.
15. **Tenant objection handling**: drafts responses with the evidence attached.

**F. Inkasso**
16. **Dunning and Betreibung assistant**: payment reconciliation exceptions, tone-graded reminders, the Art. 257d OR warning letter with its 30-day deadline, and pre-filled Betreibungsbegehren data.

**G. Kommunikation**
17. **Multilingual tenant inbox agent**: categorises, answers standard questions from lease, Hausordnung and knowledge base, and drafts replies for approval (DE/FR/IT/EN plus PT/SQ/TR/ES).
18. **Notice generator**: water shut-off, Heizungsrevision, renovation announcements, per building and language.

**H. Schlichtung/Recht**
19. **Case-file builder**: timeline, documents, calculations and an argument draft for the Schlichtungsverhandlung.

**I. Versicherung**
20. **Claims assistant**: assigns the claim to a policy (Gebäudeversicherung, Haftpflicht, Wasserschaden), writes the claim notice and chases the insurer.

**J. Unterhalt/Strategie**
21. **Lifecycle and maintenance planner**: from building data, the Lebensdauertabelle and component ages, a 10–25 year capex plan with heating replacement, roof, façade and windows.

### Gaps
- I found no published Swiss time-savings figures per process for AI automation.
- I found no independent evaluation of Fairwalter's MCP server or of GARAIO REM's AI features in production.

---

## Q3. Landlord-facing "wow" deliverables beyond the annual accounting dashboard

### Takeaway
The strongest "wow" outputs turn the Bewirtschafter's own data into decisions for the owner: rent-potential maps, legally sound rent-adjustment scenarios, ESG/CO2 pathways tied to heating-replacement plans, capex forecasts, and a chat over all the property's documents. Market data shows a large gap between asking rents and existing rents, which is exactly where rent-potential analysis earns attention.

### Cited Findings
- Wüest Partner: asking rents were on average more than 10 % above existing rents in 2025. From 2016 to 2025, asking rents rose 17 % and existing rents 5 %. In Zurich a move costs about 20 % more rent. Tenants with cheap existing rents tend to stay (lock-in). — [Bilanz](https://www.bilanz.ch/invest/immobilien/mietpreise-schweiz-2026-umzug-kann-bis-zu-50-teurer-werden/zfw7m94); [plattformj](https://www.plattformj.ch/artikel/245330/)
- Wüest Partner forecast for 2026: existing rents −0.8 %, asking rents only moderately higher. — [cash.ch](https://www.cash.ch/news/top-news/schweizer-wohnimmobilien-knappheit-bleibt-trotz-neuer-dynamik-im-bau-932960)
- Homegate rent index data for 2026 is mixed: +1.8 % YoY (Aug–Aug), while a Jul–Jul reading showed the first decline since 2019/20. The methods and periods differ. — [Südostschweiz](https://www.suedostschweiz.ch/schweiz-und-welt/angebotsmieten-im-jahresvergleich-gestiegen-oder-doch-nicht-2-2162635); [cash.ch: Angebotsmieten sinken erstmals](https://www.cash.ch/news/top-news/angebotsmieten-in-der-schweiz-sinken-erstmals-nach-funf-jahren-wieder-968889)
- The BWO publishes a quarterly Wohnungsmarkt report (WM 2026). ZKB publishes an Immobilienbarometer. Both are public data sources for market context. — [BWO WM 2026/2](https://www.bwo.admin.ch/dam/de/sd-web/AW90uAQvIhVz/WM_2026_2_d.pdf); [ZKB Immobilienbarometer 26/2](https://www.zkb.ch/media/zkb/dokumente/blog/immobilien/Immobilienbarometer_26_2.pdf)
- The revised CO2-Gesetz and the Klima- und Innovationsgesetz (KIG) took effect on **1 Jan 2025**. The KIG includes an Impulsprogramm for replacing larger heat generators, integrated into the Gebäudeprogramm. Under the CO2-Gesetz (Art. 9 Abs. 4), cantons must require notification when a heating system is replaced. — [admin.ch](https://www.admin.ch/de/newnsb/qGTPQ1ZqqKag); [BAFU Förderungen Gebäude](https://www.bafu.admin.ch/de/foerderungen-im-gebaeudebereich); [UVEK KIG Faktenblatt](https://www.uvek.admin.ch/dam/bafu/de/dokumente/klima/dossiers/klg-faktenblatt-4.pdf.download.pdf/KIG-Faktenblatt-04_D_EV02.pdf)
- More than CHF 636 m was committed in 2025 under the Gebäudeprogramm and Impulsprogramm. The Entlastungspaket 27 plans cuts affecting the Gebäudeprogramm. — [admin.ch](https://www.admin.ch/de/newnsb/qGTPQ1ZqqKag); [BAFU](https://www.bafu.admin.ch/de/foerderungen-klimaschutz)
- Canton Zurich publishes changes to its 2026 subsidy brochure, an example of cantonal subsidy data an agent can parse. — [Kanton ZH Förderbroschüre 2026](https://www.zh.ch/content/dam/zhweb/bilder-dokumente/themen/umwelt-tiere/energie/energieberatung-und-energiefoerderung/Anpassungen_F%C3%B6rderbroschüre_2026.pdf)
- MuKEn 2025 (the cantonal model energy regulations) call in particular for a ban on installing new fossil heating systems, according to a WWF paper. Cantonal adoption status is unclear. — [WWF Infomail 11/2025](https://www.wwf.ch/sites/default/files/doc-2025-11/20251107_Infomail_Sieben%20Instrumente%20f%C3%BCr%20einen%20zukunftsf%C3%A4higen%20Geb%C3%A4udepark.pdf)

### Inferences: "Wow" deliverables, ranked by demo impact
1. **Mietzinspotenzial-Radar.** Per unit: existing rent vs market rent (Homegate/Flatfox listings scraped or a Wüest/IAZI/PriceHubble licence), legal headroom (Referenzzins/LIK/Kostensteigerung basis), and potential realisable at re-letting (turnover probability by tenancy length). Output: a map or heatmap plus a CHF-per-year "locked potential" vs "legally realisable now". Owners immediately see money.
2. **Referenzzins-Szenario-Cockpit.** "What if the rate goes to 1.00 % or 1.50 %?" shows the portfolio cash-flow impact, the number of tenants entitled to reductions or eligible for increases, and pre-generated letters. Given the BWO thresholds (1.13 % / 1.37 %), the agent can monitor quarterly and alert the owner.
3. **CO2-/Energie-Pfad & Heizungsersatz-Plan.** From energy invoices (oil, gas, electricity, district heating) already in the Nebenkosten data: kg CO2e/m² EBF per building, a REIDA-style benchmark comparison, a net-zero pathway, the heating replacement timeline with subsidy estimates (Gebäudeprogramm, cantonal), and the rent impact via Mehrleistungsüberwälzung. One project serves both ESG and rent.
4. **Lebenszyklus-/Capex-Forecast.** A 25-year maintenance and renewal budget per building (component ages × Lebensdauertabelle), with a reserve-adequacy check and a renovation scenario comparison (pinselsanierung vs Gesamtsanierung vs Ersatzneubau), including the rent effect.
5. **"Frag dein Haus" (natural-language Q&A over documents).** Lease contracts, plans, insurance policies, past invoices, protocols and minutes in SharePoint. The owner or Bewirtschafter asks "When was the roof last repaired and by whom?" or "Which leases have index clauses?" and gets answers with citations.
6. **Tenant-sentiment and service dashboard.** Ticket categories, response times, recurring defects per building, and tenant churn risk.
7. **Leerstands- and Fluktuationsprognose.** Predicted turnover per unit (tenancy age, rent gap vs market, life-stage proxies), with expected re-letting gains and vacancy cost.
8. **Quarterly owner letter, auto-written.** A narrative commentary on the existing accounting dashboard: variance explanations ("Heizkosten +18 % because of a gas price increase and a colder Q1"), action items, and upcoming legal or market events.
9. **Due-diligence data room in hours.** For owners who want to sell or refinance: rent roll, lease abstracts, defects, capex and ESG summarised from raw documents.

### Gaps
- No licensing or pricing info found on Wüest Partner, IAZI or PriceHubble market-rent APIs for small consultancies.
- Cantonal MuKEn 2025 adoption status per canton was not found.

---

## Q4. Private vs institutional landlords

### Takeaway
Private landlords want simplicity, cash, explanations and legal certainty. Institutional owners (Immobilienfonds, Anlagestiftungen, Pensionskassen) need standardised, auditable KPI and ESG data: AMAS environmental KPIs, the REIDA CO2 methodology, KGAST conventions and net-zero pathways. Data quality from the Bewirtschafter is the bottleneck, so AI-driven data extraction and validation is a strong selling point for institutional mandates.

### Cited Findings
- AMAS requires its members to publish environmental KPIs for real estate funds: energy carrier mix, energy consumption, energy intensity, CO2 emissions and CO2 intensity. The basis is Zirkular 04/2022 (May 2022). Zirkular 06/2023 clarifies options and interpretation. These are binding self-regulation for members. — [PwC](https://www.pwc.ch/de/insights/accounting/umwelttransparenz-in-immobilienfonds.html); [finews](https://www.finews.ch/news/finanzplatz/51678-amas-fuehrt-umweltrelevante-kennzahlen-ein)
- Anlagestiftungen are not bound by AMAS but voluntarily follow the AMAS KPIs (per KGAST, cited by KPMG). — [KPMG](https://kpmg.com/ch/de/home/themen/2023/11/immobilienanlagen-netto-null-ziel.html)
- AMAS recommends following REIDA's methodology paper ("Methodische Grundlagen"). REIDA provides a Swiss CO2 benchmark based on measured consumption. — [PwC](https://www.pwc.ch/de/insights/accounting/umwelttransparenz-in-immobilienfonds.html); [UBS](https://www.ubs.com/ch/de/assetmanagement/capabilities/real-estate/sustainability.html)
- REIDA benchmark participants averaged 13.1 kg CO2e/m² EBF (an older reporting year, from an industry article). — [immo-invest.ch](https://immo-invest.ch/en/meilenstein-der-transparenz-ueber-treibhausgasemissionen-der-immobilienbranche)
- Some fund managers have their environmental KPIs externally assured, e.g. EY's assurance report on the 2023 KPIs of Zürich Anlagestiftung. — [Zurich Invest / EY](https://www.zurichinvest.ch/-/media/zurich-invest-ag/dokumente-downloadcenter-intern/nachhaltigkeit-immobilien/assurance-bericht-ey-umweltkennzahlen-2023-zuerich-anlagestiftung.pdf?sc_lang=en)
- Klima-Allianz rates Swiss pension funds' real estate against net zero by 2040 and found that pension funds are not on a 1.5 °C path. Its criteria stress using heating replacements to push efficiency and solar. — [Klima-Allianz Pensionskassen Klimareport 2025](https://klima-allianz.ch/wp-content/uploads/Pensionskassen-Immobilien-Klimareport-2025-04.pdf); [Klima-Rating Immobilien](https://www.klima-allianz.ch/immobilien-rating)
- SRF reported that pension-fund properties waste a lot of CO2. — [SRF](https://www.srf.ch/news/wirtschaft/pensionskassen-und-klima-liegenschaften-von-pensionskassen-verschleudern-viel-co)
- GEAK (the cantonal building energy certificate) and SNBS are accepted evidence in sustainability reporting contexts. — [Klima-Allianz criteria](https://www.klima-allianz.ch/immobilien-rating)

### Inferences
| Dimension | Private landlord (1–20 buildings) | Institutional (fund, Anlagestiftung, PK) |
|---|---|---|
| Core question | "Does it pay? Is everything legal? Do I have to do anything?" | "Are KPIs complete, consistent and auditable? Are we on the net-zero path? Where is the value?" |
| Reporting | Annual statement and dashboard (already built), plain-language letter | Quarterly KPI packs, AMAS/REIDA environmental KPIs, KGAST-style metrics (vacancy rate, Mietausfallquote, Nettorendite, WAULT for commercial), audit trail |
| ESG | Heating replacement, subsidies, solar, cost/benefit | CO2 intensity, energy mix, absenkpfad, data coverage %, assurance-ready |
| Data | Scattered PDFs and emails, often no meter data | Many buildings, heterogeneous ERP fields, metering gaps; data quality is the issue |
| AI value | Explanation, automation of letters, "Frag dein Haus", rent potential | Data extraction from energy invoices into AMAS KPI templates, anomaly and completeness checks, auto-commentary, scenario modelling, assurance documentation |
| Wow output | One-page "Liegenschafts-Check" with action list | Portfolio ESG cockpit with REIDA benchmark and a capex/CO2 pathway |

- Selling angle for KMU Bewirtschafter: offering AMAS-ready ESG data delivery would let a small firm compete for institutional mandates that otherwise go to Wincasa or Livit. (Inference)

### Gaps
- I could not access current KGAST KPI definitions or the latest REIDA benchmark report (2025/2026 values).
- I found no data on what share of KMU Bewirtschafter serve institutional clients.

---

## Q5. Current Swiss facts (legal and market, late 2026)

### Takeaway
The legal frame is stable but formal requirements are stricter. The reference rate is 1.25 % (unchanged on 1 Dec 2026). Voters rejected the 2024 Untermiete/Eigenbedarf revisions, so the status quo applies. The VMWG revision in force since 1 Oct 2025 tightened the Formularpflicht (previous-tenant reference rate and LIK) and relaxed it for Staffelmiete and facsimile signatures. Vacancy is at a multi-year low (0.93 %).

### Cited Findings
- Referenzzinssatz 1.25 %, valid from 2 Dec 2026. Average rate 1.31 % (as of 30 Sep 2026). Thresholds are 1.13 % and 1.37 %. Next publication early March 2027 (quarterly rhythm). — [BWO](https://www.bwo.admin.ch/de/newnsb/R0jrFaoqLAtgPEOHaRvTI); [BWO Entwicklung](https://www.bwo.admin.ch/de/entwicklung-referenzzinssatz-und-durchschnittszinssatz)
- On 24 Nov 2024 Swiss voters rejected both rent-law revisions: Untermiete 51.6 % No, Eigenbedarf 53.8 % No. The status quo remains. — [SRF](https://www.srf.ch/news/schweiz/abstimmungen-24-november-2024/eidgenoessische-abstimmungen-buerger-erteilen-mietrechtvorlagen-eine-absage); [admin.ch](https://www.admin.ch/gov/de/start/dokumentation/abstimmungen/20241124.html)
- The VMWG revision was adopted by the Federal Council on 21 March 2025 and has been in force since **1 Oct 2025**:
  - In cantons with Formularpflicht, the Anfangsmietzins form must state the previous tenant's reference rate and LIK. Using the old form makes the initial rent invalid.
  - Staffelmiete increases no longer require the amtliches Formular.
  - Art. 269d Abs. 4 OR allows a mechanically reproduced signature (facsimile) on the form.
  - Sources: [SVIT](https://www.svit.ch/de/vmwg-verschaerfung-der-formularpflicht); [Bratschi](https://www.bratschi.ch/en/publikationen/aenderungen-der-mietrechtlichen-bestimmungen-des-obligationenrechts-und-der-verordnung-ueber-die-miete-und-pacht-von-wohn-und-geschaeftsraeumen-vmwg-per-1-oktober-2025); [Der Hauseigentümer](https://der-hauseigentuemer.ch/artikel/bundesrat-setzt-nderungen-der-mietrechtsverordnung-in-kraft-267056); [LW-P](https://www.lw-p.ch/de/rechtsthemen/aenderungen-im-mietrecht-ab-1-oktober-2025-formvorschriften-im-fokus/)
- The 2024 consultation draft proposed banning flat-rate general cost increases (Kostensteigerungspauschale). I could not confirm whether this made it into the final version. — [Städteverband Stellungnahme](https://staedteverband.ch/cmsfiles/240705_stellungnahme_&_fragebogen_ssv_miete_und_pacht_von_wohn-_und_gesch%C3%A4ftsr%C3%A4umen_(vmwg)_-_2024.pdf); [MLL News](https://www.mll-news.com/revision-der-verordnung-ueber-die-miete-und-pacht-von-wohn-und-geschaeftsraeumen/)
- The revised CO2-Gesetz and KIG have been in force since 1 Jan 2025. — [admin.ch](https://www.admin.ch/de/newnsb/qGTPQ1ZqqKag)
- Market: vacancy 0.93 % (1 Jun 2026). Wüest Partner forecasts existing rents −0.8 % in 2026. Asking rents are more than 10 % above existing rents. — see Q1/Q3 sources.

### Inferences
- Because flat-rate Kostensteigerung is contested and the burden of proof sits with the landlord, an AI agent that **documents actual cost development per property** from ERP cost accounts strengthens rent increases legally. This is a defensible differentiator.
- The new Formular rule (previous-tenant reference rate and LIK) is a concrete compliance hook. "Audit all leases signed since 1 Oct 2025" is an easy first project to sell.
- With the reference rate at 1.25 % and stable, the 2027 opportunity lies mainly in tenants still on ≥1.5 % (reduction exposure) and in LIK and cost-based increases. A portfolio scan quantifies both.

### Gaps
- Whether the Kostensteigerungspauschale ban was adopted: not confirmed (check fedlex AS 2025 / VMWG Art. 12a/12b).
- No 2026 Mietrecht parliamentary changes found beyond the VMWG. One unreliable portal (cksaksens.com) claimed a "Mietrecht Revision 2026" with new grounds for termination. I found no corroboration, and it contradicts the 2024 referendum outcome, so I did not use it.
- LIK level for Dec 2026 not retrieved.

---

## Q6. Swiss examples of AI in Bewirtschaftung, and the vendor landscape

### Takeaway
Large Swiss managers are moving carefully: Livit runs a beta chatbot "Livio" (with Typewise), and Wincasa restricts tenant data to Microsoft Copilot. ERP and PropTech vendors (Fairwalter MCP, Allthings, GARAIO tenant services, Atreo voice) are opening interfaces. Published quantified results are scarce. The only hard number found is Livio's "over 1,300 enquiries answered" since launch.

### Cited Findings
- **Livit**: launched the AI chatbot **"Livio"** with the Swiss AI firm **Typewise**, under its "Xplore" innovation label. Livio draws only on vetted content from the Livit website and answers recurring tenant questions. Interactions are systematically evaluated. Press release dated 9 Feb 2026. A Livit post reports **more than 1,300 enquiries answered** since launch, still in a test or beta phase. — [Livit MM 09.02.2026](https://www.livit.ch/sites/default/files/2026-02/20260209_MM_Livio_DE.pdf?v=1770712776); [immo!nvest](https://www.immo-invest.ch/en/digitaler-assistent-erleichtert-den-mietalltag/); [Livit Xplore](https://www.livit.ch/en/property-owner/why-choose-livit-advantages-you/digitization/xplore)
- **Wincasa**: according to a report on the 112th Schweizer Immobiliengespräch (published 7 Dec 2026), tenant data may only be processed with Microsoft **Copilot**, not other AI tools, and the company moves step by step. A 2025 interview with CEO Philipp Schoch discussed a chatbot and automating administrative tasks. — [Immobilien Business](https://www.immobilienbusiness.ch/de/allgemein/2026-12-07/rueckblick-112-schweizer-immobiliengespraech/); [carigiet index](https://index.carigiet.com/firma/wincasa-ag#zuerich)
- **Privera**: part of PHM Group since 2024. No AI details found. — [Valindex](https://valindex.ch/en/industry/real-estate-services/)
- **bewy.ch**: described by PropTech News as a Bewirtschaftung that compares itself with Wincasa and Livit but runs AI-supported processes and develops AI agents with ETH Zurich. — [PropTech News "KI kommt in der Bewirtschaftung an" (15.10.2025)](https://proptechnews.ch/2025/10/15/ki-kommt-in-der-bewirtschaftung-an/)
- **Implenia** has also become a property manager (market consolidation). — [MarketScreener](https://de.marketscreener.com/kurs/aktie/IMPLENIA-AG-173800/news/Implenia-ist-nun-auch-ein-Immobilienverwalter-43380859/)
- **Fairwalter**: announced an MCP server for AI assistants (ChatGPT, Claude) plus a public API; it has no tenant portal of its own. — [LinkedIn](https://www.linkedin.com/in/samuel-baumgartner-04129891/); [Allthings comparison](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- **Allthings**: a tenant/operations layer on top of ERPs (GARAIO REM, ImmoTop2, Rimo R5, AbaImmo, Immob10). Its Nov 2026 software comparison is self-published and biased. — [Allthings](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- **emonitor**: marketing, letting and sales software, without a tenant portal for ongoing operations (per the Allthings comparison). — [Allthings](https://www.allthings.me/wissen/software-immobilienbewirtschaftung-vergleich)
- **GARAIO REM**: integrated tenant services (portal, ticketing, applications). — same source
- **Atreo**: AI phone assistant for Swiss property managers. It integrates with GARAIO REM, casavi and Fairwalter. — [Atreo](https://www.atreo.ch/fuer)
- **RIMO R4/R5 and Hausdata**: claim more than 3,600 Swiss customers and offer handover apps (RIMO Sign, HD-Sign). **Abacus**: AbaCheck app. — [App Store RIMO Sign](https://apps.apple.com/us/app/id923389707); [AbaCheck](https://apps.apple.com/tc/app/abacheck/id1389704317)
- A Domblick article (Feb 2026) says the discussion about digital ecosystems in real estate is being "reopened". — [Domblick](https://www.domblick.eu/2026/02/18/diskussion-digitale-oekosysteme-neu-eroeffnet-teil-1/)
- Older academic work: a CUREM master's thesis on digitalisation in property management, and an OST student project on AR-based handover protocols. — [CUREM Bopp](https://www.curem.uzh.ch/dam/jcr:e7a056b3-cf05-43c8-8fa8-e3618cb9c5e3/Bopp%20Floriane%20AbAr%20Lg21-22%20web.pdf); [OST AR Wohnungsprotokolle](https://eprints.ost.ch/id/eprint/924/1/HS%202020%202021-SA-EP-Schweizerhof-Marxer-AR%20basierte%20Wohnungsprotokolle.pdf)

### Inferences
- The large players focus on **tenant-facing chatbots** with limited scope (Livit) and on locked-down Microsoft tools (Wincasa). There is white space for **back-office agents** (rent-adjustment engine, Nebenkosten checks, dossier screening, owner reporting) at KMU Bewirtschafter, who cannot build these themselves.
- Integration path for a small consultancy:
  1. ERP exports (CSV/Excel from ImmoTop2, Rimo R5, AbaImmo, GARAIO) plus SharePoint/Outlook connectors. This works today with any ERP.
  2. Native MCP where it exists (Fairwalter, announced).
  3. Allthings or GARAIO APIs for tickets.
- The Wincasa "Copilot only" stance shows that **data protection (revDSG) and data residency** are the main objections. Demos should cover Swiss/EU hosting, no training on customer data, role permissions and human approval before sending.
- Credibility for proposals: cite Livit/Typewise and Wincasa as proof the market is moving, while noting that published ROI numbers are still missing. The consultancy can differentiate by measuring and publishing pilot KPIs itself.

### Gaps
- No quantified Swiss AI results beyond Livit's 1,300 enquiries were found: no hours saved, no FTE effect, no NPS.
- Verit, Apleona, Flatfox and Quorum AI activities were not found in this round of searches.
- W&W ImmoTop2 and Rimo R5 AI roadmaps were not found.
- These hosts were blocked for full-page reading in this session and need allowing for deeper verification: bwo.admin.ch, allthings.me, proptechnews.ch, immobilienbusiness.ch, immopilot.io.
