# Swiss & International PropTech / AI-in-Real-Estate Landscape (for an AI-automation consultancy serving Swiss real estate KMUs)

Research date: December 2026. Method: web search plus fetches. Note: many Swiss vendor sites could not be fetched in this session because the network blocked them (wwimmo.ch, flatfox.ch, support.allthings.me, pwc.ch, ey.com, swissmarketplace.group, immo-invest.ch, edana.ch). Findings on those sites therefore come from search snippets, which are less reliable than full-page reads. Almost all ROI figures are vendor-reported and have not been independently audited.

## 1. Swiss real estate ERP / software landscape: data access, APIs, AI features

### Takeaway
The main Swiss ERPs (ImmoTop2, GARAIO REM, Rimo R5, AbaImmo) do expose data, but unevenly. GARAIO REM has the most modern published interfaces (GraphQL plus an AMQP message bus). ImmoTop2 offers REST services and database views or stored procedures through an open DMS interface. Rimo integrations often still run on daily CSV syncs. I found no evidence of generative-AI assistants built into the Swiss ERPs themselves. The AI that does exist is narrow automation, for example invoice coding (GARAIO Smart.Invoice). That leaves room for cross-system agents that sit on top of these ERPs.

### Cited Findings
**W&W ImmoTop2**
- W&W Immo Informatik AG publishes an "Offene DMS Schnittstelle für das Immobilien-ERP ImmoTop2" on GitHub. "REST-Services sind die bevorzugte Schnittstelle", with read and write access. An alternative is a database interface: a direct network connection to the ImmoTop2 DB, with views for reading master data and stored procedures for writing. ODBC is "no longer recommended". Staging directories and control files move documents around. — [GitHub wwimmo/immotop2-dms-schnittstelle](https://github.com/wwimmo/immotop2-dms-schnittstelle)
- The DMS interface's staging tables cover documents and invoice postings (DmsBeleg, DmsBelegPosten, DmsBelegPostenUnterhalt, DmsBelegPostenGeraet). ImmoTop2 is the master for document index values. — [GitHub wwimmo](https://github.com/wwimmo/immotop2-dms-schnittstelle); [Smartdoc ImmoTop2 connector](https://www.smartdoc.ch/uebersicht-schnittstellen/immotop2-dokumentenmanagement-smartdoc-schnittstelle-integration-2/)
- W&W markets the open DMS interface as an add-on to "e-Dossier Plus", for automating and digitising the creditor (accounts payable) process. — [wwimmo.ch: ImmoTop2 Prozesse digitalisieren](https://www.wwimmo.ch/immotop2-prozesse-digitalisieren-und-automatisieren/) (search snippet only; the page could not be fetched)
- ImmoTop2 has interfaces to Sage 50 and Abacus accounting. The Abacus/Infoniqa interface is an optional add-on to the Professional package. — [buchhaltungsprogramme.ch](https://www.buchhaltungsprogramme.ch/produkt/immotop2) (search snippet)
- Third parties already integrate with ImmoTop2: DocuWare via Smartdoc, Egon/egonline for meter data, Woonig import modules, and Allthings (ERP sync). — [Smartdoc](https://www.smartdoc.ch/uebersicht-schnittstellen/); [egonline guide (2023)](https://www.egonline.ch/wp-content/uploads/2023/11/Anleitung-ImmoTop2-Schnittstelle_05102023.pdf); [Woonig](https://www.woonig.com/integration-und-schnittstellen); [Allthings marketplace](https://marketplace.allthings.me/en/solutions/erp--immotop2--rimo-r4--rimo-r5)

**Rimo R4/R5**
- Allthings groups "ImmoTop2 / Rimo R4 / Rimo R5" under one ERP connector. Per its support article, the sync currently runs as a regular full data sync via CSV files and is one-way (ERP to Allthings), with an API connection "planned". Master data updates once a day. — [Allthings marketplace](https://marketplace.allthings.me/en/solutions/erp--immotop2--rimo-r4--rimo-r5); [Allthings support: ERP Rimo ImmoTop](https://support.allthings.me/hc/en-us/articles/21051809475228-ERP-Rimo-ImmoTop) (snippet only)
- Sources conflict on who makes Rimo R4/R5: one names eXtenso IT-Services AG, another associates it with W&W. This needs to be checked with the vendor. — search-result summaries; no primary source fetched
- RIMO Sign, an iPad app for apartment handover reports (Wohnungsprotokoll), syncs with Rimo R4/R5 through dedicated data interfaces. — [App Store: RIMO Sign Wohnungsprotokoll R5](https://apps.apple.com/us/app/id923389707)
- Rimo R5 is on the list of software supporting the DTA-VHKA standard for heating and hot-water billing data exchange. — [smart-me DTA-VHKA docs](https://dok.smart-me.com/schnittstellen/dta-vhka-files)

**GARAIO REM**
- Bern-based. It says more than 200 Swiss property management firms use its products and that more than 1.3 million rental units in Switzerland are managed with them. — [CB Insights](https://www.cbinsights.com/company/garaio-rem); [b2match event profile](https://www.b2match.com/e/12-immosummit/participations/712890) (company self-description)
- Public GitHub "grem-graphql-api": a self-describing GraphQL API. Tokens come from `/external/graphql/authenticate/token`, using client_credentials for service partners and password grant for users. A demo server exists, and credentials are issued by GARAIO on request. — [GitHub garaio/grem-graphql-api](https://github.com/garaio/grem-graphql-api)
- "REM-Cloud Message Bus" is a RabbitMQ/AMQP interface with contexts Masterdata, Notification and Owner Portal. — [GitHub Garaio-REM remcloud-message-bus-api](https://github-users.yhajoa.workers.dev/Garaio-REM/remcloud-message-bus-api) (mirror)
- Its AI-adjacent feature is "Smart.Invoice", which automates vendor invoices and suggests account assignments from existing master data. — [immobilienbusiness.ch: Smart.Invoice](https://www.immobilienbusiness.ch/en/?p=65502)
- GARAIO REM invested in the Zug PropTech imofix.io. — search summary of [CB Insights](https://www.cbinsights.com/company/garaio-rem) (not verified in primary source)
- Privera moved fully to GARAIO REM in May 2023 and runs it on Swiss-hosted Microsoft Azure. — [Privera / immobilien business PDF (2023)](https://www.privera.ch/_file/1680/immobilien-business-einfuehrung-garario-rem-2023.pdf)

**Abacus AbaImmo**
- A modular solution that can be extended with all Abacus modules (payroll, HR, time tracking). Features include automated to-do lists, deadline reminders and automatic rent adjustments. — [Abacus AbaImmo flyer](https://www.ABACUS.ch/fileadmin/ablage/02_dokumente/01_flyer/de/flyer_abacus_abaimmo-immobilienbewirtschaftung_de.pdf); [Abacus AbaImmo brochure 2019](https://media.abacus.ch/abacus/produkte/AbaImmo/Abacus_Prosp_AbaImmo_2019_de_web.pdf) (older)
- I found no AI or generative-AI feature specific to AbaImmo. — searches returned none (see Gaps)

**Fairwalter**
- Cloud-based property management platform. Its datasheet mentions interfaces to common applications. smart-me documents a Fairwalter integration where Fairwalter pulls smart-me data via API. — [Fairwalter datasheet](https://uploads-ssl.webflow.com/5d684580a5bd60fd32b954e5/62fde440a5e413e84e1f088c_FW_Datenblatt_de.pdf); [smart-me Fairwalter docs](https://doc.smart-me.com/third-party-systems/fairwalter)
- Fairwalter runs a blog post titled "KI in der Immobilienverwaltung: Was heute schon funktioniert". I could not fetch its content. — [Fairwalter blog](https://blog.fairwalter.com/de-ch/ki-immobilienverwaltung-was-heute-funktioniert)

**Flatfox (SMG group)**
- Flatfox lists IDX as an interface that works with all systems, in both send and receive directions. It names REM, GARAIO REM and Rimo R4 as supported systems. Listings can be exported via IDX to third-party portals such as Newhome, which needs a separate account and may carry fees. I found no public Flatfox developer API documentation. — [Flatfox FAQ: Interfaces](https://flatfox.ch/en/faq/faq-flatfox-business/interfaces/) (search snippet)

**Allthings (tenant/CRM platform)**
- Integrates with Swiss ERPs: ImmoTop2/Rimo via CSV daily sync as above, and GARAIO REM via a "secure and encrypted connection" that syncs properties, buildings and units. — [Allthings marketplace GARAIO REM](https://marketplace.allthings.me/en/solutions/erp--garaio-rem)

**IDX / listing data formats**
- IDX 3.01 is the widely used legacy Swiss listing-exchange format. The open-source SwissRETS standard (by Qualipool) positions itself as a replacement for "old and static formats like the widely used IDX 3.01". — [GitHub qualipool/swissrets](https://github.com/qualipool/swissrets)
- OpenEstate-IO can read and write IDX 3.01. — [OpenEstate news](https://openestate.org/news/en/new-open-source-project-openestate-io)
- eCH-0129 is listed as an official Swiss data standard for "Objektwesen" (eCH-0127 V3.0.0 overview, Nov 2025). — [eCH overview PDF](https://www.ech.ch/sites/default/files/imce/eCH-Dossier/eCH-Dossier_PDF_Publikationen/Hauptdokument/AUXI_d_DEF_2025-11-20_eCH-0127_V3.0.0_%C3%9Cbersicht%20Standards%20Objektwesen.pdf)

**Homegate / ImmoScout24 (SMG)**
- SMG reports AI-generated listing descriptions were added to automated listing creation as part of its 2024 innovations, saving about 14 minutes per listing on average. — [SMG media release: Innovations 2024 (Jan 2025)](https://swissmarketplace.group/wp-content/uploads/2025/01/250127_MM_SMG-Innovationen-2024.pdf) (snippet)
- 2026: "Create an apartment listing in seconds: ImmoScout24 and Homegate bring AI to everyone". The AI generates the full title and description, including location and surroundings, and targets private owners. — [SMG media release 2026](https://swissmarketplace.group/media-release/ki-fuer-alle-2026-en/) (snippet)
- In March and May 2026, ImmoScout24 CH launched AI-based, dialogue-style property search. — [SMG release 03-2026](https://swissmarketplace.group/media-release/immoscout24-ai-searches-03-2026-en/); [SMG release 2026-05-21 PDF](https://swissmarketplace.group/wp-content/uploads/2026/05/Media-release-20260521-ImmoScout24-dialogue-based-property-search-EN.pdf)
- In 2024, SMG's Casasoft worked with IAZI on AI that "solves a key problem in the marketing of property in Switzerland". — [SMG media release Jul 2024](https://swissmarketplace.group/media-release/2024-07-casasoft-iazi-en/)

### Inferences
- Integration ranking for a consultancy: GARAIO REM (GraphQL, AMQP events) is the easiest target for real-time agents. ImmoTop2 (REST plus DB views) is workable but usually needs on-premise or network access and W&W cooperation. Rimo is probably file- or export-based. AbaImmo probably goes through the general Abacus REST API (not verified here).
- Listing-text generation is now a free commodity at SMG, so a consultancy should not pitch "AI Inseratetexte".
- Because CSV and daily-sync patterns are still common (the Allthings–Rimo case), "glue" automations that read exports, email and PDFs and write back via DMS interfaces are a practical entry point.

### Gaps
- I could not confirm Quorum/Immopac, Emonitor or Allthings AI features, or any official Abacus AbaImmo AI roadmap. Searches gave nothing and the vendor sites were blocked.
- Who makes Rimo R5 (eXtenso vs. W&W) is unresolved.
- I could not see API licensing or costs for ImmoTop2 or GARAIO.
- No public Homegate/ImmoScout24 CH listing API documentation turned up.

## 2. Swiss PropTech scene and which AI features startups already ship

### Takeaway
Switzerland has a large PropTech scene: 429 active PropTechs in mid-2024. Generative-AI products are most visible at PriceHubble (AI Agents Suite, voice lead agent, MCP server) and SMG (listing text, conversational search). In property management, Swiss providers mostly offer tenant apps and portals with chatbots (for example, Livit's MIA damage-reporting bot) rather than end-to-end agentic workflows.

### Cited Findings
- SwissPropTech Report 2024: 429 active Swiss PropTechs as of July 2024. The annual survey started in 2017. — [SwissPropTech Report 2024 (issuu)](https://issuu.com/swisscircle/docs/swissproptech_report_web_en)
- There is also a SwissPropTech Magazin 2025. — [SwissPropTechMagazin 2025 PDF](https://www.betterhomes.ch/_Resources/Persistent/3/4/f/d/34fd2cc61364046d6d91929ecab48ba4ac1bb8ae/SwissPropTechMagazin_2025.pdf) (not read)
- **PriceHubble** (Zurich), from its own releases:
  - AI Agents Suite (27 Apr 2025): a "Copilot" that values properties, prepares pitches, drafts valuation reports and responds to client inquiries. — [PriceHubble news](https://www.pricehubble.com/pricehubble-news/ai-agents-suite)
  - Lead Calling AI Agent (Sep 2025): voice qualification of leads. — [PriceHubble](https://www.pricehubble.com/pricehubble-news/lead-calling-ai-agent)
  - Property Lead Engine (Nov 2025). — [PriceHubble](https://www.pricehubble.com/pricehubble-news/property-lead-engine)
  - **Model Context Protocol suite (16 Dec 2025)**, including a "Valuation MCP" that gives AI agents direct access to PriceHubble valuation outputs. — [PriceHubble MCP launch](https://www.pricehubble.com/pricehubble-news/pricehubble-launches-model-context-protocol)
- **Livit**: MIA is a chatbot that records damage reports regardless of office hours and holidays. Separately, a "Livit Tenant Coach" was piloted on 109 apartments in Zurich during renovations. — [Livit success stories](https://www.livit.ch/en/property-owner/success-stories)
- **Wincasa**: Wincasa Home tenant platform (2021, no AI mentioned). Its CEO called AI a "game changer" but said it needs established tech infrastructure, consistent data and data-protection compliance. — [Wincasa](https://wincasa.ch/en-ch/about-wincasa/media/wincasa-home-macht-das-leben-ihrer-mieter-leichter)
- **Properti**: marketed with virtual staging, 360° tours and automation of admin and valuation. This is its own content and does not explicitly say AI. — [properti.com](https://properti.com/ch/en/insights/real-estate-market/the-top-real-estate-agents-in-switzerland-reviews-and-experiences-2024/)
- **Neho**: customers handle the whole sales process from home. I found no AI-specific claims. — [properti.com article](https://properti.com/ch/en/insights/real-estate-market/the-top-real-estate-agents-in-switzerland-reviews-and-experiences-2024/)
- Swiss AI-consultancy competitors already market property-management AI to Swiss firms, covering tenant inquiries and service charges. — [the-ai-agency.ch](https://www.the-ai-agency.ch/en/industries/property-management/); [Edana (Feb 2026)](https://edana.ch/en/2026/02/09/how-ai-is-redefining-property-management-in-switzerland/); [taskstreams.ai](https://taskstreams.ai/en/ai-for-property-management)

### Inferences
- PriceHubble's MCP server is a direct integration point for Claude-based agents in valuation and brokerage workflows. A consultancy could combine it with ERP data instead of building valuation itself.
- Swiss AI-automation boutiques already exist (Edana, the-ai-agency.ch), so differentiation has to come from real estate depth and specific ERP integrations.

### Gaps
- I could not verify AI features at Allthings, Emonitor, Keyspace, Bricks, Raumgleiter, Archilyse, Nomoko or Gaiia, or the Swiss PropTech association's (swissproptech.ch) 2025/26 report figures. Searches returned nothing relevant and several sites were blocked.

## 3. International proven AI use cases with quantified ROI

### Takeaway
In the US, AI leasing agents, maintenance triage and AP or invoice automation are mature and come with large vendor-reported savings: EliseAI reports more than 10 million leasing hours saved in 2025, AppFolio users report 10–12.5 hours per week, and Yardi reports an 86% cut in invoice processing time at one client. Germany and the UK are earlier: email summarisation (casavi), AI phone answering, and listing descriptions of about 10 minutes per property (Reapit). The use cases that transfer most easily to Switzerland are maintenance intake and triage, inbox and email handling, invoice processing, and multilingual tenant communication.

### Cited Findings
**EliseAI (US)**, all vendor-reported:
- In 2025, LeasingAI saved onsite teams 10,830,860 hours across its portfolio, and AI saved a further 5,003,779 hours for maintenance and resident teams. — [EliseAI: A year to remember](https://eliseai.com/blog/a-year-to-remember-for-multifamily-eliseai)
- The Ardizzone Group: more than 3,000 maintenance calls answered and more than 3,000 work orders submitted autonomously in Q4 2024. Median work-order completion fell from 29 to 17 hours, and about $50k was saved in a quarter. Wording varies across EliseAI pages. — [EliseAI Ardizzone](https://eliseai.com/customer-stories/revamped-leasing-and-revenue-management-at-the-ardizzone-group-with-eliseai)
- Student Quarters: 26% fewer emergency maintenance dispatches, 533 hours saved and $27,624 in annualized savings. — [EliseAI Student Quarters](https://eliseai.com/customer-stories/maintenance-masterclass-how-student-quarters-cut-emergency-maintenance-call-volume-by-26-with-eliseai)
- Woodward Properties: 50% fewer emergency maintenance dispatches (Apr–May 2026). — [EliseAI Woodward](https://eliseai.com/customer-stories/how-woodward-properties-built-a-24-7-operating-model-with-eliseai)
- SRG Residential: more than 20% of emergency maintenance calls de-escalated. — [EliseAI SRG](https://eliseai.com/customer-stories/how-srg-residential-improved-leasing-performance-and-the-resident-experience-with-eliseai)
- Landmark Properties: more than 85,000 hours saved. — [EliseAI Landmark](https://eliseai.com/customer-stories/landmark-properties-improves-their-operational-efficiency-and-customer-experiences-with-eliseai)

**AppFolio Realm-X (US)**, vendor-reported:
- Users save about 10 hours a week, later stated as 12.5 hours a week (user survey, Aug 2025). Leasing Performer raises showings by up to 35%, about a third of them from after-hours leads. Maintenance Performer resolves 1 in 4 work orders directly with the resident. Accounting beta users save 17 hours a month. — [AppFolio AI agents](https://www.appfolio.com/newsroom/appfolio-ai-agents); [AppFolio Performers](https://www.appfolio.com/articles/performers)
- VSC: about 3,400 hours over 3 months across 33 properties, roughly $85,700 in labor value. — [AppFolio VSC](https://www.appfolio.com/blog/how-vsc-saved-3400-hours-with-appfolio-realm-x-leasing)
- Core 3: about 2,344 hours over 180 days, roughly $58,000, while holding 95% occupancy. — [AppFolio Core 3](https://www.appfolio.com/blog/how-core-3-maintains-95-percent-occupancy-with-realm-x)

**Yardi Virtuoso (US/global)**, vendor-reported:
- Virtuoso AI Agents platform launched in Sep 2025, with a marketplace and a no-code "Composer". — [Yardi press release Sep 2025](https://www.yardi.com/news/press-releases/yardi-launches-virtuoso-ai-agents-to-deploy-ai-powered-workflows/)
- KETTLER: 86% less invoice processing time and 48 hours of human processing eliminated (Smart AP). Virtuoso Support resolves 78% of questions without escalation, and more than 70 agents are on the marketplace (Jun 2026). — [Yardi press release Jun 2026](https://www.yardi.com/news/press-releases/yardi-delivers-ai-agents-for-every-multifamily-role-and-workflow/)
- More than 6,500 hours saved per 100,000 invoices, and 40–60% of invoices approved automatically. — [Yardi: From automation to agentic AI](https://www.yardi.com/blog/from-automation-to-agentic-ai-in-multifamily/)

**Entrata ELI+ (US)**: the case studies (Westland, Campbell Communities) report qualitative benefits, and I saw no specific percentages. — [Entrata blog Nov 2025](https://www.entrata.com/blog/real-results-and-the-future-of-leasing-with-eli-from-entrata)

**UK**
- Reapit's AI property-description tool saved agents 450 hours in just over a month, about 10 minutes per description. Reapit AI ("RAI") assistant was announced in Jun 2025 for an early-2026 launch; I could not confirm it has launched. — [Reapit press release](https://reapit.com/press-releases/double-aimpact-reapits-property-descriptions-tool-saves-450-hours-for-agents-while-fi-chatbot-takes-off); [Reapit RAI announcement](https://www.reapit.com/content-hub/reapit-announces-reapit-ai-rai-an-ai-assistant-set-to-transform-estate-agency-operations)
- Rex: AI SMS and email drafting plus natural-language CRM filters, in beta. No time-savings figures published. — [Rex: Coming soon Rex AI](https://rexsoftware.com/uk/articles/coming-soon-rex-ai)

**Germany (DACH comparators)**
- casavi Assist summarises the core content of tenant emails with one click. casavi claims work is about a third faster with casavi AI (press release, not verified). — [vdiv advertorial](https://vdiv.de/aktuelles/advertorials-details/effizienzsteigerung-durch-kuenstliche-intelligenz); [casavi rebranding press release 2026](https://a.storyblok.com/f/291603014912326/x/60553c725d/casavi-pressemitteilung-rebranding-2026.pdf)
- VDIV Verwalter-Monitor (more than 400 firms): 22.2% already use AI tools and 45.1% plan to. More than 70% of German property managers report capacity bottlenecks. AI call answering is claimed to save up to 7.5 working hours a day; the source is unclear and comes from an advertorial context. — [vdiv: KI-Anruf-Service](https://vdiv.de/publikationen/magazine/detail/ki-anruf-service)
- AI phone-assistant vendors (fonio, Famulor) claim 75–80% reductions in call volume or time. This is marketing and unverified. — [fonio](https://www.fonio.ai/de/ki-telefonassistenten/ki-telefonassistent-hausverwaltungen); [Famulor](https://www.famulor.io/de/blog/ai-voice-agent-for-property-management-the-2026-guide)
- GdW figure cited secondhand: about 60–70% of tenant inquiries are repetitive or FAQ-like (2024). — [ki-syndikat.de](https://www.ki-syndikat.de/usecases/immobilien/02-mieterkommunikation/) (secondary source)
- A Berlin data-protection authority is examining a property platform accused of secretly training an AI model on customer emails. — [netzpolitik.org 2025](https://netzpolitik.org/2025/berliner-datenschutzbehoerde-prueft-immobilienplattform-trainierte-heimlich-ki-modell-mit-kundenmails/)

### Inferences
- The proven use cases are the same across markets: (1) 24/7 maintenance intake and triage with emergency de-escalation, (2) leasing inquiry handling and viewing scheduling, (3) AP and invoice coding and approval, (4) email summarisation and drafting. In Switzerland, (3) is partly covered by GARAIO Smart.Invoice and ImmoTop2 e-Dossier/DMS add-ons. That makes (1), (2) and (4), especially in multiple languages (DE/FR/IT/EN), the clearer openings for KMUs.
- US unit economics (large multifamily portfolios, high leasing churn) do not map directly onto Swiss KMU portfolios with low vacancy. Leasing-agent ROI will be smaller in Switzerland, where tight markets create oversupply of applicants rather than a lead shortage. Applicant-dossier screening and response may matter more than lead conversion.

### Gaps
- No independent, audited ROI studies were found. All figures are vendor-reported.
- Zillow, Casafari, Immomio, objego and Domus specifics were not researched; I ran out of time.

## 4. Studies on AI adoption in real estate (global, Europe, Switzerland)

### Takeaway
Globally, nearly everyone is piloting AI but few have scaled it: JLL finds about 90% piloting and only 5% achieving all goals. In Switzerland, active day-to-day AI use is low at roughly 15–16% (EY 2026, pom+ 2025), though 40% expect AI to change their business model significantly. Adoption is strongly regional, with 33% in German-speaking Switzerland versus 0% in Romandie, where 62% plan to adopt. McKinsey's often-cited estimate is USD 110–180bn of gen-AI value for real estate.

### Cited Findings
- JLL Global Real Estate Technology Survey 2025 (published 28 Oct 2025, 1,500+ decision-makers, 16 markets): 88% of investors, owners and landlords are piloting AI, on average about 5 use cases at once. 92% of occupiers run CRE AI pilots, but only 5% achieved all program goals. — [JLL press release (CH)](https://www.jll.com/en-ch/newsroom/real-estates-ai-reality-check-companies-piloting-only-achieved-all-ai-goals)
- PwC/ULI Emerging Trends in Real Estate Europe 2026 (1,276 respondents) reports a significant increase in AI/ML use. Snippets conflict on the share: "75% applying AI, up from 40%" versus "up from 51% last year". Check the PDF before citing. — [PwC/ULI ETRE Europe 2026](https://www.pwc.com/gx/en/industries/financial-services/real-estate/emerging-trends-real-estate/europe.html); [ULI](https://knowledge.uli.org/reports/emerging-trends/2026/emerging-trends-in-real-estate-europe-2026)
- PwC Global CEO Survey (real estate cut): 29% of real estate CEOs report revenue increases from AI and 32% report lower costs. — search snippet referencing PwC (exact edition unverified)
- McKinsey (2024): gen AI could create USD 110–180bn or more of value for real estate. McKinsey has seen firms gain over 10% NOI from AI, but many struggle to scale. — [McKinsey: Generative AI can change real estate](https://www.mckinsey.com/industries/real-estate/our-insights/generative-ai-can-change-real-estate-but-the-industry-must-change-to-reap-the-benefits) (2024 data, older)
- **EY Switzerland, "Investitionsperspektiven im Schweizer Immobilienmarkt 2026"** (survey Nov–Dec 2025, n=96): 40% expect AI to change their business model significantly, but only 16% actively use AI in daily operations and only 6% for valuation and decision support. Active use is 33% in German-speaking Switzerland and 0% in Romandie, where 62% plan to introduce it. — [EY CH press release Mar 2026](https://www.ey.com/de_ch/newsroom/2026/03/between-stability-and-transformation-investment-prospects-in-the-swiss-real-estate-market-2026); [architekturblatt summary](https://www.architekturblatt.de/zwischen-stabilitaet-und-transformation-investitionsperspektiven-im-schweizer-immobilienmarkt-2026/)
- EY Switzerland 2025 edition (survey Nov 2024, n=106): 37% actively use AI to process image, speech and audio data (28% plan to), and 26% use it for data analysis (33% plan to). — [EY CH Jan 2025](https://www.ey.com/de_ch/newsroom/2025/01/investors-in-switzerland-view-real-estate-as-the-preferred-asset-class-and-continue-to-focus-on-residential-properties) (older)
- pom+ Digital Real Estate Index 2025 (n=172, Dec 2024–Jan 2025): 16% actively use AI, while 75% rate its benefit high or very high. The digitalisation score fell to 4.0. — [pom+ DREI 2025](https://www.pom.ch/de/digital-real-estate-index-2025); [fmpro-swiss](https://www.fmpro-swiss.ch/services/marktplatz/digitaler-stillstand-in-der-immobilienwirtschaft-trotz-ki-und-investitionen)
- KPMG Swiss Real Estate Sentiment Index 2025 exists (Sep 2025). I did not see its AI content. — [KPMG SRESI 2025](https://kpmg.com/ch/de/medien/medienmitteilungen/2025/09/sresi-2025.html)
- Germany's VDIV Verwalter-Monitor shows 22.2% using AI tools and 45.1% planning to. — [vdiv](https://vdiv.de/publikationen/magazine/detail/ki-anruf-service)

### Inferences
- The gap between perceived value (75% high, per pom+) and active use (about 16%) is the consultancy's addressable gap: Swiss firms believe in AI but lack implementation capacity.
- Romandie has 0% active use and 62% planning to adopt. That is an underserved market for a French-capable offering.
- JLL's "pilot purgatory" result supports a pitch built on narrow workflows with measurable KPIs rather than broad "AI strategy".

### Gaps
- I could not find HSLU, ZHAW or IFZ studies specific to AI in Swiss real estate, or a SwissPropTech Report 2025/2026 with AI adoption figures.
- The exact PwC ETRE Europe 2026 AI percentage is unresolved because sources conflict.

## 5. Gaps / white space for a consultancy using Claude agents

### Takeaway
The white space is cross-system, document-heavy and multilingual workflows that sit between ERPs, inboxes, tenant portals and craftsmen. Swiss ERP vendors and portals cover single-system automation (listing text, invoice coding, tenant apps) but not agentic orchestration across them. Integration hooks exist (GARAIO GraphQL/AMQP, ImmoTop2 REST/DMS, IDX, PriceHubble MCP).

### Cited Findings
- SMG already gives AI listing text away for free, saving about 14 minutes per listing, which makes it a commodity. — [SMG 2025 release](https://swissmarketplace.group/wp-content/uploads/2025/01/250127_MM_SMG-Innovationen-2024.pdf); [SMG 2026](https://swissmarketplace.group/media-release/ki-fuer-alle-2026-en/)
- GARAIO already covers invoice coding with Smart.Invoice, and ImmoTop2 covers creditor DMS automation via add-ons. — [immobilienbusiness.ch](https://www.immobilienbusiness.ch/en/?p=65502); [wwimmo.ch](https://www.wwimmo.ch/immotop2-prozesse-digitalisieren-und-automatisieren/)
- ERP-to-portal integrations are often one-way, daily and CSV-based, for example Allthings with Rimo/ImmoTop2. — [Allthings marketplace](https://marketplace.allthings.me/en/solutions/erp--immotop2--rimo-r4--rimo-r5)
- Agents can call PriceHubble's MCP servers directly. — [PriceHubble MCP](https://www.pricehubble.com/pricehubble-news/pricehubble-launches-model-context-protocol)
- Proven international use cases are maintenance triage, inquiry handling, AP and email summarisation (see section 3).

### Inferences
- Candidate offerings, none of them commodity in CH per this research:
  1. A multilingual (DE/FR/IT) inbox agent for Bewirtschafter that classifies, summarises, drafts replies and creates tickets or work orders in GARAIO or ImmoTop2.
  2. Maintenance intake and triage with an emergency decision tree and craftsman dispatch, modelled on EliseAI's 26–50% emergency-dispatch reductions.
  3. Document workflows: Nebenkostenabrechnung checks, Mietvertrag and Protokoll extraction, STWEG meeting minutes and owner reporting.
  4. Owner and investor reporting that merges ERP, PriceHubble valuations and market data.
  5. Applicant-dossier screening and summarisation. This is sensitive and needs revDSG care.
- Avoid pitching listing text, basic chatbots or tenant apps. SMG, Allthings, Livit and Wincasa already cover those.

### Gaps
- No Swiss source quantifies the share of repetitive tenant inquiries. The 60–70% GdW figure is German and secondhand.

## 6. Data and regulatory constraints in Switzerland (revDSG, residency, secrecy)

### Takeaway
The revised FADP (revDSG/nDSG, in force since Sep 2023) applies directly to AI processing. The FDPIC (EDÖB) confirmed this in Nov 2023 and repeated it in 2025, and Switzerland still has no AI-specific law. Swiss buyers expect Swiss or EU hosting; Privera runs GARAIO on Swiss Azure. For Claude specifically, AWS Bedrock Zurich offers storage in Switzerland, but inference for most current Claude models is routed within EU plus Zurich, not CH-only. Clients need to be told this openly.

### Cited Findings
- EDÖB notice of 9 Nov 2023, "Geltendes Datenschutzgesetz ist auf KI direkt anwendbar": the technology-neutral revDSG applies to AI processing whatever future AI rules look like. — [omnilex copy of EDÖB notice](https://app.omnilex.ai/de/sources/court-decision/ch_edoeb:ch-ed-c3-96b-002-b0c42be673ecf1766191-2023-11-09/chedob002)
- A May 2025 EDÖB update repeats the position. Swiss AI remains largely unregulated, so existing laws set the limits. — [netzwoche May 2025](https://www.netzwoche.ch/news/2025-05-12/so-betrifft-das-schweizer-datenschutzgesetz-ki-anwendungen)
- economiesuisse says Switzerland has no specific rules for developing or using AI applications. This is an older page. — [economiesuisse FAQ KI](https://www.economiesuisse.ch/de/api/pdf/artikel/faq-zur-kuenstlichen-intelligenz-ki)
- The SVIT industry recommendation on the DSG (Dec 2022) names the EDÖB as the authority for reporting data breaches. — [SVIT Branchenempfehlung DSG](https://www.svit.ch/sites/default/files/2022-12/svit_branchenempfehlung_dsg_de_2212%5B1%5D.pdf)
- AWS: customers choose the storage region, e.g. Europe (Zurich). Zurich-sourced EU cross-region inference routes only between EU regions and Zurich; one example shows a Zurich request processed in Spain. Claude Opus 4.6 in Zurich appears only under Geo/Global routing, not in-region. — [AWS Alps blog: cross-region inference](https://aws.amazon.com/blogs/alps/unlocking-ai-flexibility-in-switzerland-a-guide-to-cross-region-inference-for-eu-data-processing-and-model-access); [AWS Bedrock model-region table](https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html)
- Anthropic separates data residency (storage) from inference residency (processing) and offers regional deployment options via cloud partners. — [Claude regional compliance](https://claude.com/regional-compliance)
- Swiss provider practice: Privera runs GARAIO REM on Swiss-hosted Microsoft Azure. — [Privera 2023](https://www.privera.ch/_file/1680/immobilien-business-einfuehrung-garario-rem-2023.pdf)
- Wincasa's CEO names data-protection compliance as a precondition for AI. — [Wincasa](https://wincasa.ch/en-ch/about-wincasa/media/wincasa-home-macht-das-leben-ihrer-mieter-leichter)
- In the EU, AI used for tenant selection or credit scoring may fall under EU AI Act high-risk rules, with obligations from Aug 2026. This matters for Swiss firms serving EU clients or using EU-regulated tools. — [Haufe: KI bei Mieterauswahl](https://www.haufe.de/immobilien/ki-bei-der-mieterauswahl-was-vermieter-beachten-muessen_22_700252.html); [boerse-express](https://www.boerse-express.com/news/articles/immobilienwirtschaft-ki-regeln-ab-august-2026-bis-35-mio-euro-strafe-909113)
- German best practice (VDIV/ista): the property manager remains the controller; demand data processing agreements; pilot with anonymised data first. — [ista blog](https://www.ista.com/de/blog/vermieten-verwalten/datenschutz-in-der-hausverwaltung-so-sind-mieterdaten-sicher/); [vdiv legal perspective](https://vdiv.de/publikationen/magazine/detail/einsatz-von-ki-aus-juristischer-perspektive)

### Inferences
- A consultancy should offer a standard compliance package: a revDSG-compliant data processing agreement, a list of subprocessors, EU/CH hosting via Bedrock Zurich or EU geo profiles, no training on customer data, PII minimisation and redaction, human-in-the-loop for tenant-selection decisions, and transparency that tenants are talking to an AI.
- "Swiss-only inference" cannot currently be promised for frontier Claude models (as of the AWS docs cited). Offer "Swiss storage + EU inference" and document it.

### Gaps
- I did not find an EDÖB statement on cross-border disclosure for LLM inference, or on whether the US counts as adequate (the Swiss-US Data Privacy Framework). This needs a follow-up check.
- Professional-secrecy rules for property managers and brokers (contractual and fiduciary duties, not a statutory professional-secrecy regime like lawyers') were not researched in depth.
- I did not research how Allthings, Fairwalter or Emonitor handle hosting.
