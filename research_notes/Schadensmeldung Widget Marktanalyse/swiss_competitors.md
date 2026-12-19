# Swiss competitor landscape: digital tenant damage reporting / repair ticketing (as of Dec 2026)

**Method caveat (applies to everything below):** Direct page fetches were blocked in this session (flatfox.ch, livit.ch, muenger.swiss failed to resolve; these hosts are not in the session's network allowlist). All findings therefore come from web-search result extracts of the cited pages, not from reading the full pages. Almost all sources are vendor marketing; the one independent source is a 2022 University of Zurich (CUREM) master thesis. Anything marked "unverified" could not be confirmed.

## Which Swiss providers exist and what exactly do they offer?

### Takeaway
The market splits into four groups: (a) tenant apps/portals (Allthings, Huperty, the ERP vendors' own portals), (b) login-free web intake tools that sit on the manager's website or behind a QR code (imofix.io, Flatfox Mieteranliegen, Easy Contact), (c) small new all-in-one tools (Otti One, Liegenschaftsportal, RoDan, Verwaltli, mieterportal.net), and (d) a new 2025-26 wave of AI phone/chat assistants (Atreo, Wiven, GrischaVoice, Tytos, primeweb). The two direct competitors to a "website widget, no login" approach are **imofix.io** (backed by GARAIO REM since Sept 2025, used by VERIT) and **Flatfox Mieteranliegen** (iframe/link/QR, used by Regimo Bern).

### Cited Findings

**imofix.io (imofix.io ag, Zug) - closest direct competitor**
- Founded 2021, Zug proptech; digital system for handling resident requests and order management — [startupticker](https://www.startupticker.ch/en/news/proptech-unternehmen-garaio-rem-investiert-in-imofix-io)
- GARAIO REM took a stake in imofix.io in September 2025; imofix.io stays independent — [startupticker](https://www.startupticker.ch/en/news/proptech-unternehmen-garaio-rem-investiert-in-imofix-io); [GARAIO REM](https://www.garaio-rem.ch/de/community-news-blog-events/garaio-rem-und-imofix.io-spannen-zusammen)
- Positioned as "the Anliegen- und Auftragsmanagement of GARAIO REM": tenants are guided step by step through the damage report and add brand, serial number and photos of the defective appliance; end-to-end workflow from resident request to craftsman order to invoice handling, including automatic creditor processing with AI — [GARAIO REM blog](https://www.garaio-rem.ch/de/community-news-blog-events/intelligentes-anliegen-und-auftragsmanagement-mieteranliegen-reparaturen-und-handwerkerauftraege-im-griff)
- The damage-report function can be integrated into the property manager's website and needs no tenant login; craftsmen can also use the tool to receive orders online (though craftsmen were found less engaged than tenants); multilingual (languages not listed) — [CUREM thesis, Bopp 2022](https://www.curem.uzh.ch/dam/jcr:e7a056b3-cf05-43c8-8fa8-e3618cb9c5e3/Bopp%20Floriane%20AbAr%20Lg21-22%20web.pdf)
- Pricing model as described in the 2022 thesis: monthly fee per property-management employee plus a fixed amount per order, the latter billed to the craftsman (differs from competitors charging integration fee plus licence by number of units). Dated 2022, current prices unverified — [CUREM thesis](https://www.curem.uzh.ch/dam/jcr:e7a056b3-cf05-43c8-8fa8-e3618cb9c5e3/Bopp%20Floriane%20AbAr%20Lg21-22%20web.pdf); the per-order craftsman invoice is also explained on [imofix.io/rechnungen](https://imofix.io/rechnungen/)
- Says it works with common property-management software and also without a data connection; 3 months free trial; request types beyond damage (invoice questions, applications etc.); product page "Intelligente Meldung" — [imofix.io](https://imofix.io/intelligente-imofix-meldung/)
- Customer: VERIT Immobilien partnered with imofix.io for its damage-reporting platform — [verit.ch](https://verit.ch/online-services/mietercenter/schadenmeldung)

**Flatfox "Mieteranliegen" (Flatfox AG, part of SMG Swiss Marketplace Group)**
- Tenants submit requests via the manager's own website with no login; result is a digital ticket processed in Flatfox and forwarded directly to craftsmen — [Flatfox](https://flatfox.ch/c/de/magazin/aus-der-branche/flatfox-news/digitale-loesung-mieteranliegen/)
- Regimo Bern: only a QR code and a link on their website had to be integrated; requests come in via QR code or website without login — [Flatfox / Regimo Bern](https://flatfox.ch/c/de/magazin/aus-der-branche/flatfox-news/digitale-mieteranliegen-mit-regimo-bern/)
- Plans Free / Light / Professional / Enterprise with iframe options for letting, Mieteranliegen and termination; which plan includes what is not clear from the extract — [Flatfox](https://flatfox.ch/c/de/flatfox-rundum-vermieten-praxis/)
- "Automatisierter Kreditorenauftrag": data synced with the manager's ERP — [Flatfox](https://flatfox.ch/c/de/magazin/aus-der-branche/flatfox-news/automatisierter-kreditorenauftrag/)
- Also a separate Flatfox Mieterportal onboarded via letter post — [Flatfox](https://flatfox.ch/c/de/magazin/aus-der-branche/flatfox-news/mieterportal-digital-briefpost/)

**Allthings (Basel; tenant app / white-label app platform)**
- Tenants report issues 24/7 via ticket system with photos; managers work tickets in the "Allthings Cockpit"; external FM firms can access the ticketing — [moneycab interview](https://www.moneycab.com/?p=1004529)
- Native white-label app offered — [Allthings support](https://support.allthings.me/hc/de/articles/10816486281372-Native-Whitelabel-App-Was-ist-eine-Whitelabel-App)
- Email-to-ticket function for cross-channel intake; "automated workflows" promoted as new — [Allthings](https://allthings.me/en/allthings-integrates-email-to-ticket-function-for-cross-channel-communication); [allthings.me](https://allthings.me/en)
- Swiss customers: Regimo/Pensimo (about 15,000 rental objects, article undated), Weber Verwaltungen AG (83-93% monthly tenant usage per vendor case study), Privera (portal launched nationwide, 2018), Credit Suisse "Living Services" (about 4,500 tenants initially, plus 7,000 flats planned) — [immobilienbusiness.ch](https://www.immobilienbusiness.ch/en/?p=16791); [Allthings Weber](https://www.allthings.me/en/blog/digitale-kommunikation-steigert-effizienz-und-mieterzufriedenheit); [Allthings Privera](https://blog.allthings.me/de/privera-lanciert-ihr-online-mieterportal-schweizweit); [moneycab](https://www.moneycab.com/?p=1004529)
- Often-quoted vendor-side stat: damage report takes up to 94 minutes classic vs 28 minutes with tenant app; 65% of tenants use the app for damage reports (attributed to a Deloitte study, relayed by a Vodafone blog, German market) — [Vodafone](https://www.vodafone.de/immobilienwirtschaft/magazin/blog/digitale-mieterkommunikation.html)

**Huperty (Zurich, founded 2019)**
- Tenant/owner app; standard requests such as damage report or key order go to the manager and appear as a ticket in the manager's cockpit; also owner portal, craftsman portal, owners' meeting module; ERP interfaces claimed; app can take the manager's corporate design — [Radio Gong advertorial](https://www.radiogong.com/aktuelles/huperty-immobiliensoftware-nicht-nur-digitalisieren-sondern-auch-automatisieren); [immobilienbusiness.ch advertorial 2022](https://www.immobilienbusiness.ch/en/publireportage/2022-11-13/digitales-immobilienmanagement-fuer-eigentuemer/); [Huperty LinkedIn](https://ch.linkedin.com/company/huperty)

**ERP vendors' own portals**
- Abacus AbaImmo: integrated tenant portal where tenants record damage and orders, fed back into the ERP (2020); AbaImmoLite converts a damage report into a craftsman order with one click; 2026 release carries description and photo attachments from damage case into order/quote request — [proptechnews.ch 2020](https://proptechnews.ch/2020/11/23/proptech-abaimmo-auf-der-ueberholspur/); [Abacus AbaImmoLite](https://www.abacus.ch/abaimmolite); [OBT AbaImmo Neuerungen 2026](https://www.obt.ch/downloads/res_10150/AbaImmo_Neuerungen2026_V1_de.pdf)
- GARAIO REM: own tenant portal listed as a service, "OnSite" app for staff capturing damage on site with photos; tenant damage intake delegated to imofix.io — [GARAIO REM](https://www.garaio-rem.ch/de/garaio-rem-erweitern); [OnSite](https://www.garaio-rem.ch/de/garaio-rem-erweitern/applikation-onsite)
- Extenso Rimo R5: "EasyTicket" module for digital tenant damage reports with flat details and description — [extenso.ch](https://www.extenso.ch/)
- Aareon: CRM-Portal / tenant portal with damage report into handler cockpit (German product docs, 2025-26); Swiss-specific offering not confirmed — [Aareon Leistungsbeschreibung 06/2026](https://www.aareon.de/hubfs/Aareon%20-%20Documentencenter/CRM-Portal/Leistungsbeschreibung%20CRM-Portal_20260622.pdf)

**Small / newer Swiss tools**
- Easy Contact: damage report via QR code or direct link, no app, no login (used by Münger) — [muenger.swiss](https://muenger.swiss/aktuelles/schadenfall-melden-leicht-gemacht-easy-contact/)
- Otti One: Swiss-hosted property management app; tenants attach photos in tenant portal — [ottione.ch](https://www.ottione.ch/)
- Liegenschaftsportal.ch: tenant damage report with photos from smartphone, status visible; assignment, prioritisation, cost approval; interface to craftsman software artisan24.ch — [liegenschaftsportal.ch](https://liegenschaftsportal.ch/); [artisan24.ch](https://artisan24.ch/)
- RoDan: browser-based Swiss management software, damage report by QR code in stairwell, AI agent inside the software; German only — [rodan.ch](https://rodan.ch/)
- mieterportal.net ("Schäden und Mieterfragen als Tickets"), Verwaltli, IVS (Xamu Systems, CH/DE, portal plus mobile app) — [mieterportal.net](https://mieterportal.net/); [verwaltli.ch](https://verwaltli.ch/); [xamu-systems.com](https://xamu-systems.com/ivs)

**Craftsman / claims platforms**
- Yarowa (also "Jarowa", Zug, founded 2017): networks of service providers for insurers and property managers; service-provider and order management, automated coverage check. Funding reported at USD 12.9m (CB Insights) — [datacareer](https://www.datacareer.ch/company/3701/jarowa-ag); [CB Insights](https://www.cbinsights.com/company/jarowa); [thecompanycheck](https://www.thecompanycheck.com/company/b/yarowa/l4delbzt75hfcs2mr)
- Buildigo (Bussigny): craftsman marketplace, up to three offers per project; fully acquired by Die Mobiliar on 8 June 2020 — [CB Insights](https://www.cbinsights.com/company/buildigo)
- Renovero: describes itself as Switzerland's largest craftsman platform for 20+ years (quote comparison for owners); development outsourced to Renuo in 2022 — [Renuo](https://www.renuo.ch/references/renovero)

### Inferences
- Login-free web intake already exists in Switzerland (imofix.io, Flatfox, Easy Contact). A new widget cannot claim "no login on the manager's website" as unique; differentiation would have to come from voice input, automatic translation to German, AI triage/emergency flow and WhatsApp craftsman dispatch, none of which I found documented for imofix.io or Flatfox.
- ERP vendors are closing the gap by partnership or ownership (GARAIO REM with imofix.io), which makes ERP integration a likely gatekeeper for larger managers.
- Craftsman marketplaces (Buildigo, Renovero, Ofri) target private owners; I found no evidence they are integrated in managers' ticketing.

### Gaps
- No usable results for: Fairwalter, W&W ImmoTop2 portal, Quorum, Immomig, Casasoft, emonitor (damage features), Ofri, Houzy, Smino, Novalytica, reparaturmeldung.ch / mieterschaden.ch. Not evidence of absence; searches simply returned nothing relevant.
- No public pricing found for Allthings, Huperty, Flatfox Mieteranliegen, or current imofix.io prices; no customer/unit counts for imofix.io, Huperty, Flatfox Mieteranliegen.
- Ownership of Easy Contact (vendor behind it) not identified.
- Dealroom valuation for Yarowa (USD 45-68m) is an estimate, not verified.

## How do large Swiss property managers currently take damage reports?

### Takeaway
The large managers mostly push tenants into a login-based portal/app (Wincasa Home, myLivit, Privera Mieterportal, Apleona Leona), with a public web form as fallback and a phone hotline for emergencies. VERIT uses the login-free imofix.io flow; Privera additionally offers a login-free multilingual form.

### Cited Findings
- **Wincasa:** "Wincasa Home" tenant portal as web and native app (launched July/Aug 2021); damage reports and key orders in a few clicks, status visible online, standardised questions — [wincasa.ch](https://wincasa.ch/en-ch/tenants-en/wincasa-home-tenant-portal); [netzwoche 2021](https://www.netzwoche.ch/news/2021-08-06/wincasa-lanciert-die-mieterplattform-wincasa-home); [App Store](https://apps.apple.com/ch/app/wincasa-home/id1493947904?l=en-GB)
- **Livit:** "myLivit" tenant portal (login) for requests and damage reports; emergencies via hotline number posted in the building entrance showcase — [livit.ch](https://livit.ch/en/report-concerns-or-damage)
- **Privera:** tenant portal at privera-mieterportal.ch with registration code, illustrated damage/repair reports (built on Allthings, 2018); separate online form at service.privera.ch in DE/FR/IT plus 11 further languages from May 2021 — [privera.ch](https://www.privera.ch/mieterportal); [Allthings blog](https://blog.allthings.me/de/privera-lanciert-ihr-online-mieterportal-schweizweit); [LinkedIn post 2021](https://www.linkedin.com/posts/philm_privera-schaden-online-melden-activity-6781458861984366592--sqJ)
- **VERIT:** "Schaden-/Reparaturmeldung" in its online Mietercenter, run on imofix.io — [verit.ch](https://verit.ch/online-services/mietercenter/schadenmeldung)
- **Apleona Real Estate CH:** "Leona" tenant portal for registered tenants; unregistered tenants use the branch's request form or email — [Apleona](https://realestate-ch.apleona.com/mieterportal-leonach/)
- **Regimo (Pensimo group):** Allthings app for about 15,000 objects; Regimo Bern uses Flatfox Mieteranliegen via QR code and website link — [immobilienbusiness.ch](https://www.immobilienbusiness.ch/en/?p=16791); [Flatfox](https://flatfox.ch/c/de/magazin/aus-der-branche/flatfox-news/digitale-mieteranliegen-mit-regimo-bern/)
- **Smaller managers:** plain web forms, e.g. iREM (technician calls back to schedule), immo-treuhand.ch tenant portal, Münger with Easy Contact — [irem.ch](https://www.irem.ch/schaden); [immo-treuhand.ch](https://www.immo-treuhand.ch/mieterportal); [muenger.swiss](https://muenger.swiss/aktuelles/schadenfall-melden-leicht-gemacht-easy-contact/)

### Inferences
- Emergency handling is consistently out-of-band (phone hotline, notice board); no manager found with a digital emergency flow.
- The top segment is already served by portals and in-house builds; the open field is likely small and mid-sized managers still on plain forms, email and phone.

### Gaps
- Bernet, Intercity, von Graffenried and other mid-sized managers: no results found; their intake method is unverified.
- Could not open any manager page to check current state, form fields, languages or underlying vendor.
- No data on what share of reports still arrives by phone/email at these firms.

## Is there a Swiss embeddable white-label widget for damage reports? Any AI triage or voice input?

### Takeaway
Embeddable, login-free intake exists (imofix.io website integration, Flatfox iframe), but I found no Swiss product documented as combining a white-label widget with voice input, any-language-to-German translation, AI triage and an emergency flow. AI is arriving mainly as phone assistants and generic chatbots; the closest feature match is in Germany/Austria (eEmployed, BrycLabs, Allimmo).

### Cited Findings
- imofix.io integrates into the manager's website without tenant login; has an "Intelligente Meldung" product page — [CUREM thesis](https://www.curem.uzh.ch/dam/jcr:e7a056b3-cf05-43c8-8fa8-e3618cb9c5e3/Bopp%20Floriane%20AbAr%20Lg21-22%20web.pdf); [imofix.io](https://imofix.io/intelligente-imofix-meldung/)
- Flatfox offers iframe options for Mieteranliegen — [Flatfox](https://flatfox.ch/c/de/flatfox-rundum-vermieten-praxis/)
- Swiss AI phone assistants: Atreo (AI phone assistant marketed for GARAIO REM users), GrischaVoice (Chur; answers tenant calls, forwards emergencies to on-call, files damage reports in inbox) — [atreo.ch](https://www.atreo.ch/fuer/garaio-rem); [grischavoice.ch](https://www.grischavoice.ch/)
- Swiss AI agents/chatbots: Wiven (AI agent for GARAIO REM), Tytos (chatbot damage report with instant confirmation), primeweb (real-estate chatbot from CHF 39), AI Properties "Lena" (WhatsApp chatbot reached by QR scan) — [wiven.ai](https://www.wiven.ai/en/integrations/garaio-rem/); [tytos.ch](https://tytos.ch/en/blog/ki-chatbot-schweizer-unternehmen); [primeweb.ch](https://primeweb.ch/ki-chatbot/immobilien); [ai-properties.com](https://ai-properties.com/)
- DACH benchmarks: eEmployed (DE; WhatsApp AI guides damage report, photo analysis, emergency detection, human handover, DE/EN/TR/ES/AR/RU), BrycLabs (DE; chat intake with AI image analysis and follow-up questions, ticket in seconds), Allimmo "Alli" (AT; WhatsApp-first plus website and portal, 24/7 damage reports) — [eemployed.de](https://eemployed.de/); [bryclabs.de](https://bryclabs.de/de/produkt/chatbot); [allimmo.at](https://www.allimmo.at/)

### Inferences
- The specific combination the idea targets appears unoccupied in Switzerland on the evidence found, but this is absence of findings from limited searching, not proof.
- AI vendors are attaching to ERPs (GARAIO REM named by both Atreo and Wiven), suggesting integration-led go-to-market.

### Gaps
- Whether imofix.io "Intelligente Meldung" uses AI triage, voice or translation: page not readable, unverified.
- Whether AI Properties is Swiss-based: unverified.
- No pricing for Atreo, Wiven, GrischaVoice, Tytos.
