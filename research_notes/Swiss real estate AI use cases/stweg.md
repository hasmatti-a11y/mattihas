# AI/Automation Use Cases for Swiss Condominium Administration (Stockwerkeigentum / STWEG-Verwaltung, Art. 712a ff. ZGB)

Research date: 7 Dec 2026. Method note: in this session, page fetches to law.ch and bj.admin.ch were blocked by the network. Findings below come from search-result content: official BJ and Parliament pages, law firms, universities (HSLU, Lucerne, Fribourg), WEKA, Raiffeisen/Beobachter info sheets and vendor sites.

I did not fetch the statutory article texts from fedlex. Where I paraphrase ZGB/OR articles from my own knowledge of the statute, I mark them "[statute, verify on fedlex]" and link the consolidated ZGB: https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de. A lawyer should check every legal rule before it goes into a client-facing tool.

---

## 1. Core recurring STWEG processes, the legal procedures they must respect, and their pain points

### Takeaway
STWEG administration runs on a yearly cycle, plus several event-driven processes:
- **Yearly cycle:** budget, annual accounts and cost split by Wertquoten, the Eigentümerversammlung (EV) with its invitation, agenda, quorum and minutes, and the Erneuerungsfonds.
- **Event-driven:** building works and their quorum class, defects after new construction, owner changes and collection of owner contributions, renovation, e-mobility and PV.

Almost every step is document- and rule-heavy, and the rules are mostly default law that each Reglement can change. That makes it a strong fit for AI that reads the Reglement plus the ZGB and produces compliant documents. It is also exactly where mistakes (wrong quorum, missing agenda item) make resolutions open to challenge.

### Cited Findings

**Assembly (Eigentümerversammlung) – convening, quorum, minutes**
- Quorum to hold valid votes: half of all owners, who must also hold half of the Wertquoten, present or represented (minimum 2 persons). If attendance is too low, a second meeting is quorate with one third of all owners, minimum two (Art. 712p ZGB). The Reglement can make the quorum stricter, but not easier. — [WEKA: Voraussetzungen an Eigentümerversammlungen](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stweg-versammlung-voraussetzung-an-eigentuemerversammlungen/); [WEKA: Voraussetzungen für die Versammlung](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stockwerkeigentuemerversammlung-voraussetzungen-fuer-die-versammlung-der-stockwerkeigentuemer/)
- [statute, verify on fedlex] Under Art. 712p Abs. 2 ZGB, the second meeting may not take place until 10 days after the first. — [fedlex ZGB](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)
- Notice period (Art. 712n ZGB): the statute sets no fixed number of days. A cantonal court, citing legal doctrine, said a reglement period should reasonably be at least 10 days and held that 10 days was enough. — Valais court decision via [api-justsearche.vs.ch](https://api-justsearche.vs.ch/api/documents/16e7bc4648039cc8ddaf1537f1909b7a/file/) (summarised in search results)
- The agenda (Traktandenliste) must list every item to be decided, or the resolutions may not be valid. — [Raiffeisen/Beobachter Infoblatt Ablauf Versammlung](https://www.raiffeisen.ch/content/dam/wwwmicrosites/casa/pdf/beobachter-artikel/infoblatt-ablauf-versammlung-stockwerkeigentum_CHL.pdf); [Raiffeisen: Ablauf STWE-Versammlung](https://www.raiffeisen.ch/rch/de/wissen/wohnen/ablauf-stockwerkeigentuemer-versammlung.html)
- Proxies: the Reglement can allow an owner to be represented by a third party with written authorisation; the proxy need not be a member of the community. — [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stockwerkeigentuemerversammlung-voraussetzungen-fuer-die-versammlung-der-stockwerkeigentuemer/)
- Minutes are mandatory and must be kept (Art. 712n ZGB). They record who attended or was represented, with which Wertquoten, and whether the meeting was quorate. — [captain.legal Protokoll-Vorlage Art. 712m ZGB](https://www.captain.legal/ch-de/immobilien/protokoll-stockwerkeigentuemerversammlung-schweiz-vorlage-art-712m-zgb/); [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stockwerkeigentuemerversammlung-voraussetzungen-fuer-die-versammlung-der-stockwerkeigentuemer/)
- [statute, verify on fedlex] Art. 712n ZGB: the Verwalter convenes and chairs the meeting unless decided otherwise, and the minutes must be kept by the Verwalter or the chair. Art. 712m Abs. 1 lists the assembly's core powers:
  1. administrative matters not assigned to the Verwalter;
  2. appointing and supervising the Verwalter;
  3. electing a committee or delegate;
  4. approving each year the budget, the accounts and the cost allocation;
  5. creating an Erneuerungsfonds;
  6. building insurance.
  — [fedlex ZGB](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)

**Voting majorities (heads vs. Wertquoten)**
- The statutory "qualified" majority means a majority of all owners who together hold more than half of the shares ("die zugleich zu mehr als der Hälfte anteilsberechtigt ist"). Art. 647c–d ZGB are default rules: the founding act, or a later unanimous agreement, can change the required majorities. — [Univ. Luzern, Vortrag Derungs/Meier STWE 2025](https://www.unilu.ch/fileadmin/fakultaeten/rf/institute/wbrecht/dok/03_Vortrag_Derungs_Meier_STWE_2025.pdf)
- Resolutions are passed by head count as a rule; Wertquoten also matter for qualified majorities. — [WEKA](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/stweg-versammlung-voraussetzung-an-eigentuemerversammlungen/)
- Building works: necessary works need a majority of all owners (Art. 647c). Useful works need a majority of all owners who also represent the larger part of the property (Art. 647d). — [Raiffeisen/Beobachter Infoblatt](https://www.raiffeisen.ch/content/dam/wwwmicrosites/casa/pdf/beobachter-artikel/infoblatt-ablauf-versammlung-stockwerkeigentum_CHL.pdf)
- [statute, verify on fedlex] Further thresholds:
  - Luxury works (Art. 647e) need the consent of all owners. If they are approved by a majority of heads and shares instead, outvoted owners who are not permanently disadvantaged do not have to bear the costs.
  - Adopting or amending the Reglement (Art. 712g Abs. 3) needs a majority of heads that also holds more than half of the shares.
  - Reglement provisions on exclusive use rights (Art. 712g Abs. 4, in force since 2012) can only be changed with the consent of the owners directly affected.
  - Ordinary resolutions (Art. 712m Abs. 2 with Art. 67 Abs. 2 ZGB): simple majority of the votes present.
  - Written circular resolution (Art. 66 Abs. 2 ZGB): all owners must agree to the proposal.
  — [fedlex ZGB](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)
- Classifying a measure is legally contested: whether it is necessary or useful, or whether a renovation is basic or upgrades value, can change the quorum. The Lucerne seminar slides flag disputes where "der Verwalter definiert das Quorum" and the result is then contested. Practice is not uniform: "welches Mehr gilt, kann nicht eindeutig beantwortet werden – kann im Einzelfall unterschiedlich sein". — [Univ. Luzern, Derungs/Meier 2025](https://www.unilu.ch/fileadmin/fakultaeten/rf/institute/wbrecht/dok/03_Vortrag_Derungs_Meier_STWE_2025.pdf)
- Energy renovations as a quorum problem were the subject of a dedicated Baurechtstagung 2025 talk. — [Unifr, Dähler: Energetische Sanierung (BRT 2025)](https://www.unifr.ch/ius/baurecht/de/assets/public/JDCBRT2025/DaehlerMarieAnne_BRT25_Energetische%20Sanierung.pdf)

**Challenging resolutions**
- A resolution that breaches the law or the Reglement is normally only voidable, so it must be challenged in court (Art. 712m Abs. 2 ZGB with Art. 75 ZGB). Nullity is reserved for exceptionally serious defects. — [ZH Obergericht RV190003](https://www.gerichte-zh.ch/fileadmin/user_upload/entscheide/oeffentlich/RV190003-O7.pdf) (via search summary)
- [statute, verify on fedlex] Art. 75 ZGB: the challenge period is one month from the day the member learned of the resolution. That makes the date the minutes are sent out practically important. — [fedlex ZGB](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)

**Written and virtual decisions (current law)**
- Circular (written) resolutions are allowed by analogy to Art. 66 Abs. 2 ZGB, but only if all owners agree. The Reglement can rule them out. — [Rütimann Rechtsanwälte: Versammlungs- und Zirkularbeschluss](https://www.lind.team/stweg-beschlussfassung.html); [stockwerkbewirtschaftung.ch Ratgeber](https://stockwerkbewirtschaftung.ch/ratgeber/)
- The Covid special rules for written votes and video meetings in STWEG lapsed when the revised company law took effect on 1 Jan 2023. The Fachkammer Stockwerkeigentum recommends a model Reglement clause that expressly allows virtual meetings and written votes. — [Fachkammer Stockwerkeigentum](https://fachkammerstockwerkeigentum.ch/die-zulaessigkeit-von-schriftlichen-beschlussfassungen-und-virtuellen-versammlungen-im-stockwerkeigentum/); see also [MLL News: StWE, virtuelle Versammlungen und schriftliche Abstimmungen](https://www.mll-news.com/stwe-virtuelle-versammlungen-und-schriftliche-abstimmungen-anpassungen-fuer-eine-moderne-zukunft/)
- Per the SVIT FAQ, only the Verwalter (not an individual owner) can order a written or electronic vote. The Fachkammer recommends using such votes only for uncontested topics. — [SVIT FAQ Durchführung STWE-Versammlungen](https://www.svit.ch/sites/default/files/2020-05/FAQ%20zur%20Durchf%C3%BChrung%20von%20Stockwerkeigent%C3%BCmerversammlungen%20gem%C3%A4ss%20Art.pdf); [SVIT immobilia: Versammlungen in Zeiten von Corona](https://www.svit.ch/de/immobilia/artikel/stockwerkeigentum-versammlungen-zeiten-von-corona)

**Finances: contributions, lien, collections**
- The community's lien (Art. 712i ZGB) covers only contributions from the last three years. BGE 150 III 113 addressed how this three-year window is calculated. Doctrine and cantonal case law had diverged on both its start and end. — [BGE 150 III 113 (Unifr)](https://unifr.ch/ius/huerlimann-kaup/de/assets/public/files/Aktuelles/BGE%20150%20III%20113.pdf); [law.ch Stockwerkeigentümerbeitragspfandrecht](https://law.ch/lawinfo/stockwerkeigentum-eigentumswohnungen/kostentragung/stockwerkeigentuemerbeitragspfandrecht)
- Practical guidance for unpaid contributions exists in a Raiffeisen/Beobachter info sheet ("Wenn Eigentümer nicht zahlen"). — [Raiffeisen/Beobachter](https://www.raiffeisen.ch/content/dam/wwwmicrosites/casa/pdf/beobachter-artikel/infoblatt-wenn-eigentuemer-nicht-zahlen-im-stockwerkeigentum_CHL.pdf)
- [statute, verify on fedlex] Further finance rules:
  - Common costs are split by Wertquoten unless agreed otherwise (Art. 712h).
  - The community has its own assets, including the Erneuerungsfonds, and can sue and enforce debts in its own name (Art. 712l).
  - It has a retention right over movable objects (Art. 712k).
  - Reglement, resolutions and court judgments also bind a buyer of a unit (Art. 649a). This is the legal reason a sale due-diligence pack must include the minutes.
  - The Verwalter's statutory tasks include executing resolutions, enforcing the house rules, distributing costs, billing and collecting (Art. 712s).
  — [fedlex ZGB](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)

**Construction defects (new law from 1 Jan 2026)**
- The OR revision on construction defects took effect on 1 Jan 2026 and applies to contracts signed from that date; earlier contracts stay under the old law. The notice period for open and hidden defects is now 60 days from delivery or discovery. It cannot be shortened by contract (stricter clauses are void). For buying property, including condominium units, Art. 219a OR is the key rule. — [CMS Legal Flash](https://cms.law/de/che/publication/legal-flash/wichtige-neuerungen-im-bau-und-immobilienrecht-per-1.-januar-2026); [WEKA Mängelrügen ab 1.1.2026](https://www.weka.ch/themen/bau-immobilien/bau/bauschaeden-und-haftung/article/maengelruegen-gesetzliche-aenderungen-ab-1-januar-2026/); [BJ: Haftung für Baumängel](https://www.bj.admin.ch/de/haftung-fuer-baumaengel); [Walder Wyss Newsletter 217](https://www.walderwyss.com/assets/content/publications/Newsletter-Nr.-217-DE_-Teilrevision-des-kauf-und.pdf)
- SIA 118's "immediate notice" rule clashes with the new 60-day period. SIA issued SIA 118-C1:2026 to align with the law. A University of Fribourg contribution criticises the adjustment as incomplete. The five-year limitation period for building defects is now partly mandatory. — [Unifr BRDC 5/25 SIA](https://www.unifr.ch/ius/baurecht/assets/public/uploads/BRDC_5_25_SIA.pdf); [GTAI Rechtsmeldung](https://www.gtai.de/de/trade/schweiz/recht/schweiz-privates-baurecht-erhaelt-neue-regelungen-zu-baumaengeln-1898574)
- Consumer press emphasises that buyers' rights in new-build condominium purchases are "massively strengthened", including the right to have defects repaired (kaufrechtlicher Nachbesserungsanspruch). — [Beobachter: Neue Regeln beim Wohnungskauf](https://www.beobachter.ch/wohnen/immobilien/diese-neuen-regeln-sichern-sie-beim-wohnungskauf-ab-921770); [Bilanz](https://www.bilanz.ch/invest/neue-bauvertragsregeln-2026-kaeuferrechte-massiv-gestaerkt/5sw4ynm); [cash.ch](https://www.cash.ch/news/top-news/baumangel-beim-wohnungskauf-diese-punkte-gilt-es-neu-zu-beachten-905134); [WEKA Nachbesserung](https://www.weka.ch/themen/bau-immobilien/bau/bauschaeden-und-haftung/article/nachbesserung-der-kaufrechtliche-nachbesserungsanspruch/)

**Energy: PV and self-consumption models (ZEV / vZEV / LEG)**
- 2026 practitioner presentations compare which self-consumption model fits which building: ZEV (self-consumption group), vZEV (virtual ZEV) and LEG (local electricity community). — [Swissbau 2026, Enpuls/Jastrob](https://www.swissbau.ch/media/raw/0145033dd25a6de9adc29bcf479cc5804dc1382596997d5647eda82be77a9e96/02_Jastrob_20260121_Vortrag_Enpuls_MesseBasel_v2.pdf); [Kanton Zürich: LEG, vZEV und Solarstromeinspeisung](https://www.zh.ch/content/dam/zhweb/bilder-dokumente/themen/umwelt-tiere/energie/energiepraxis/leg_vzev_und_solarstromeinspeisung.pdf); [WEKA Solarstrom in Mehrparteienliegenschaften](https://www.weka.ch/themen/bau-immobilien/immobilien/grund-und-wohneigentum/article/solarstrom-solarstrom-in-mehrparteienliegenschaften/)

### Inferences
- The highest-risk legal pain point a tool can address is getting the quorum class right for each agenda item (Art. 712g, 712m, 647a–e, 66/67 ZGB, plus Reglement deviations). Courts and doctrine admit grey zones, so a tool should flag ambiguous classifications for a human decision and must never decide them silently.
- Every recurring STWEG step produces or needs a document (invitation, agenda, proxy form, attendance and Wertquoten list, minutes, budget, accounts, Fonds statement, defect notice). That suits a Claude agent working with Word, Excel and PDF.
- The 60-day mandatory defect-notice period (contracts from 1.1.2026) creates a deadline-tracking need right after handover of new-build STWEG. Mixed portfolios will run old-law and new-law contracts side by side for years.

### Gaps
- I could not fetch the exact wording of Art. 712a–712t, 647a–e and 66/67/75 ZGB this session. The [statute] paraphrases above rest on my knowledge of the statute and must be checked on fedlex.
- I found no authoritative source stating which quorum applies to founding or joining a vZEV/LEG or installing PV on common roof areas (search results were explicitly silent).
- Heating-cost billing rules (cantonal VHKA duties, the Verwalter's Wertquoten vs. consumption split): not researched in this pass.

---

## 2. Concrete AI use cases (demo-able with Claude Cowork + email/Excel/PDF/Word/ERP exports) and "wow" deliverables

### Takeaway
The best-grounded, demo-able use cases follow the yearly cycle and the legal pain points above:
1. a Reglement-aware generator for EV invitations with a quorum note per agenda item;
2. turning the meeting recording or notes into minutes, with a vote ledger by heads and Wertquoten;
3. a live vote calculator;
4. a 20–30-year Erneuerungsfonds and maintenance model with what each owner pays under each scenario;
5. a Q&A assistant over the Reglement, minutes and house rules;
6. a one-click sale due-diligence pack, justified by Art. 649a ZGB.

Vendors already market pieces of this, such as automatic minutes, e-voting and "KI-Reglementsprüfung" (see Section 5). The open gap is an integrated agent working from the Verwalter's existing ERP exports.

### Cited Findings (evidence that each use case addresses a real need or exists in market)
- AXION (STWEG platform) advertises agenda items, votes, "automatische Protokollerstellung", e-voting and "KI-Reglementsprüfung", from CHF 4.90 per unit per month. — [axion.immo](https://axion.immo/)
- Ownerhub offers a STWEG owner portal with documents, votes, damage reports and "AI-Suche", with data hosted in Switzerland. — [ownerhub.ch](https://ownerhub.ch/)
- LIMMOBI (cloud) covers owner contributions, budget, Erneuerungsfonds and annual accounts for STWEG, with AI invoice analysis; pricing is per unit. — [limmobi.ch condo](https://limmobi.ch/condo/CH/de_CH)
- ImmoSpice is a cloud platform for properties and STWEG with AI invoice processing. — [immospice.ch](https://immospice.ch/index.html)
- GARAIO REM has a STWEG accounting and management module with a meeting module and an owner portal connection. — [GARAIO REM Stockwerkeigentum](https://www.garaio-rem.ch/de/garaio-rem-entdecken/funktionen/stockwerkeigentum)
- W&W ImmoTop2 covers rental and STWEG; the W&W Portal brings owners and condominium owners in digitally. — [wwimmo.ch ImmoTop2](https://www.wwimmo.ch/produkte/immotop2/)
- Fairwalter says AI in Swiss property management has "die Pilotphase verlassen" in 2026 (e.g. automated invoice capture), driven by skills shortages and regulatory complexity, and "ersetzt Immobilienverwalter:innen nicht". — [Fairwalter blog: KI in der Immobilienverwaltung](https://blog.fairwalter.com/de-ch/ki-immobilienverwaltung-was-heute-funktioniert)
- mory.ai claims its AI does "80% der Verwaltungsarbeit automatisch", with Swiss administrators reviewing the remaining 20%. This is a marketing claim and is not independently verified. — [mory.ai](https://www.mory.ai/)
- Dinvest markets a digital owner-meeting process "vom Antrag bis zum Protokoll". — [dinvest.ag](https://dinvest.ag/)
- Data protection: SVIT's immobilia (July 2026) carried an article on the revised data protection act (DSG) for STWEG administrators. This matters for recording and transcribing assemblies. — [immobilia 07/2026 (PDF)](https://www.svit.ch/system/files/publications/2026-07/Immobilia_0726_low.pdf)
- Sales context: Reglement, resolutions and judgments bind buyers [statute: Art. 649a ZGB, verify] ([fedlex](https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de)). Fund size and planned renovations are key affordability signals, given the underfunding data in Section 4. — [HSLU Schlussbericht SanStockWE](https://sites.hslu.ch/architektur/wp-content/uploads/sites/11/2023/03/Schlussbericht_SanStockWE.pdf)

### Inferences – Use-case catalog (designed by the researcher; legal hooks cited above)

**A. Eigentümerversammlung (EV) pipeline – flagship demo**
1. **Reglement parser → "STWEG rulebook" JSON.** Claude reads the founding act, Reglement, house rules and amendments (PDF or scans) and extracts:
   - Wertquoten per unit;
   - notice period;
   - proxy rules (who may act as proxy, written form);
   - whether circular or virtual decisions are allowed;
   - any changed quorums;
   - exclusive use rights;
   - the Fonds rules.

   Every later step uses this. It is what makes the system legally correct rather than generic.
2. **Invitation generator with a quorum note per agenda item.** Input: a draft agenda in email or Word, plus the unit and owner list exported from ImmoTop2, Rimo, GARAIO, Fairwalter or Abacus. Output:
   - a Word/PDF invitation;
   - for each agenda item, its legal classification (ordinary / important / necessary / useful / luxury / Reglement change / special-use-right change) with the statutory and Reglement source and the required majority (heads, Wertquoten, unanimity);
   - an "ambiguous: Verwalter decides" flag where the class is unclear;
   - a proxy form;
   - a deadline calendar (sending date ≥ Reglement period, 10 days recommended; earliest date for a second meeting if the first is not quorate).
3. **Agenda completeness check.** The agent compares proposed motions against the agenda and flags anything the meeting would vote on that is not listed. This addresses the risk of invalid resolutions from items missing on the agenda.
4. **Live vote calculator (Excel or a small web app).** It records attendance and proxies and checks the meeting quorum under Art. 712p: half the heads and half the Wertquoten. For each vote it computes heads present, heads of all owners and Wertquoten simultaneously, and shows pass/fail against the threshold chosen in step 2. It handles units owned by several people, which carry one vote [statute: Art. 712o, verify], and conflict-of-interest abstentions. This is a strong demo: the Verwalter types "yes 14 / no 5 / abstain 2 by unit number" and gets an instant legal result.
5. **Minutes from a recording (AI-assisted minutes).** Transcription, then a draft resolution log in Word with each resolution worded exactly as voted, vote counts by heads and Wertquoten, attendance and quorum check, and action items (owner, deadline). The minutes date can feed an internal tracker estimating the one-month Art. 75 window [verify]. A DSG-compliant consent notice for recording is required (see the immobilia July 2026 DSG article).
6. **Post-EV follow-up automation.** The agent sends the minutes to all owners, creates tasks in the ERP or Outlook, drafts contractor tender emails and updates the decision register.
7. **Circular-resolution workflow.** Generates the ballot and tracks returns. Under current law it enforces the "all owners agree" rule unless the Reglement provides otherwise, and it lets only the Verwalter start a ballot (SVIT FAQ).

**B. Finance**

8. **Budget and annual accounts narrative pack.** From the ERP export, Claude drafts the Jahresbericht, explains variances in plain German, French or Italian, and produces a per-owner statement split by Wertquoten (or by the Reglement's own keys).
9. **Erneuerungsfonds and 20–30-year maintenance model (Excel), the wow deliverable.** Input: building insurance value, year built, component list (roof, facade, windows, heating, pipe risers, lift, underground garage). The output shows:
   - component life cycles and the cost curve;
   - the fund balance under three scenarios (status quo, 0.5% and 1% of building insurance value per year);
   - the funding gap per year;
   - **what each owner pays per year and the special levy per unit if the gap is not closed**, using the HSLU benchmark of 0.5–1.5% of insurance value against the real-world 0.25%.

   It positions the Verwalter for the proposed right of owners to sue for an adequate fund (Section 3).
10. **Arrears and lien tracker.** Flags arrears approaching the three-year limit for registering the community lien (Art. 712i; see BGE 150 III 113 on the calculation) and drafts reminders and the debt-enforcement (Betreibung) file.
11. **AI invoice capture and allocation.** Already common in vendors (LIMMOBI, ImmoSpice, Fairwalter). It is a commodity, so use it as an add-on, not a lead offer.

**C. Owner communication and knowledge**

12. **Reglement and minutes Q&A assistant** ("May I install an awning or a heat pump outdoor unit? What majority do I need?"). It answers with citations to the Reglement clause, the earlier resolution and the ZGB article, and says when the question must go to the assembly. Ownerhub and AXION show the market wants this.
13. **Email triage for the Verwalter's STWEG mailbox.** Classifies damage report / request / complaint / neighbour dispute, drafts replies grounded in the Reglement and house rules, and escalates conflicts.
14. **Multilingual owner newsletters and plain-language summaries** of complex decisions such as pipe-riser renovation or PV/LEG.

**D. Building, defects, energy**

15. **Defect-deadline cockpit after a new build.** Tracks the handover date, the 60-day notice clock per defect (contracts from 1.1.2026; old law before), the 5-year limitation period, and drafts the defect notice letters. It should mark which owner, or the community, holds which claim.
16. **Comprehensive or pipe-riser renovation decision pack.** Options, costs, financing (fund vs. levy vs. mortgage), the quorum class with a "verify" flag, a consultation FAQ and a draft motion text.
17. **E-mobility charging decision pack** (basic infrastructure vs. individual wallboxes, cost keys, Reglement change needed?). It anticipates the coming federal "right to charge" (Section 3).
18. **PV / ZEV / vZEV / LEG feasibility and decision pack.** Model comparison (Enpuls/ZH material), cost split, required resolutions (flagged "legal check": no authoritative quorum source found).

**E. Transactions**

19. **Sale due-diligence pack for a selling owner** (PDF data room plus a summary). It contains:
   - minutes of the last 3–5 years with an AI digest of the resolutions and disputes that bind the buyer (Art. 649a [verify]);
   - the fund balance and this unit's share;
   - planned or pending renovations and levies;
   - arrears status and lien risk (Art. 712i);
   - Reglement highlights (exclusive use rights, pets, short-term letting);
   - any pre-emption or objection rights (Art. 712c, only if agreed [verify]).

   This is a wow deliverable for brokers and buyers' banks.
20. **New-owner onboarding pack**, generated automatically when the land register notifies an owner change.

**"Wow" deliverables for boards and owners (ranked by demo impact)**
- Live quorum and vote dashboard during the EV (heads + Wertquoten, green/red).
- Minutes in the inbox the same evening, with a resolution register.
- A 30-year "fund health" chart with each owner's personal number ("your unit: CHF X/yr now vs. CHF Y levy in 2034").
- A Reglement chatbot with article-level citations.
- A one-click sale due-diligence PDF.

### Gaps
- I found no independent (non-vendor) data on time savings from AI minutes or e-voting in Swiss STWEG.
- I found no Swiss case law or authority on whether AI-generated minutes or transcripts need special consent beyond the DSG basics. The immobilia DSG article was identified but not read.
- I did not verify the export and API capabilities of ImmoTop2, Rimo, Abacus, GARAIO or Fairwalter for STWEG data (owner lists, Wertquoten, Fonds ledgers).

---

## 3. Current legislative developments (status as of Dec 2026)

### Takeaway
A targeted revision of the STWEG law (Motion 19.3410 Caroni) went to consultation from 20 Sept to 20 Dec 2024. The Federal Council adopted its message (Botschaft) to Parliament on **13 May 2026**. It is **not yet in force**, and I found no evidence that the parliamentary committees had dealt with it by Dec 2026.

Key content:
- a right for owners to sue for an Erneuerungsfonds to be created or adequately funded (no general duty to have one);
- explicit rules for STWEG created before the building exists (off-plan purchases);
- exclusive use rights regulated in the statute;
- extending a building right (Baurecht) by majority instead of unanimity;
- (in the draft) recording of orally passed resolutions in the minutes.

Separately, a federal "right to charge" (E-Mobility) bill under the Energy Act was in consultation until 12 Oct 2026, and the OR construction-defect revision has applied since 1 Jan 2026.

### Cited Findings
- Consultation opened on 20 Sept 2024 and ran to 20 Dec 2024. The draft:
  - regulates exclusive use rights on common parts (parking spaces, gardens), including how they are created and changed;
  - lets individual owners go to court to require a fund to be created or an inadequate one to be topped up;
  - sets rules for STWEG off-plan;
  - covers the recording of orally passed resolutions;
  - allows a building right to be extended by majority decision.
  — [bauimmorecht.ch](https://bauimmorecht.ch/vernehmlassung-fuer-punktuelle-anpassungen-im-stockwerkeigentumsrecht-gestartet/); [brumann müller recht](https://www.bm-recht.ch/recht-aktuell/2024/09/20/anpassungen-stockwerkeigentumsrecht/); [BJ erläuternder Bericht VE](https://www.bj.admin.ch/dam/de/sd-web/aIVsZiS4xwkh/ve-ber-d.pdf); [Univ. Luzern, Vortrag Sevhonkian (BJ) STWE 2024](https://www.unilu.ch/fileadmin/fakultaeten/rf/institute/wbrecht/dok/03_Vortrag_Sevhonkian_STWE_2024.pdf)
- Draft detail: the fund lawsuit is brought against the community, and per the explanatory report it must be filed by at least two owners. There is no mandatory fund. — [BJ VE-Bericht](https://www.bj.admin.ch/dam/de/sd-web/aIVsZiS4xwkh/ve-ber-d.pdf); [Univ. Luzern Sevhonkian 2024](https://www.unilu.ch/fileadmin/fakultaeten/rf/institute/wbrecht/dok/03_Vortrag_Sevhonkian_STWE_2024.pdf) (via search summary; the two-owner requirement should be checked against the final Botschaft)
- Consultation feedback: four participants rejected the bill as a whole (AR, SZ, SVP, HEV). The fund lawsuit was broadly welcomed (12 participants explicitly). — [BJ Vernehmlassungsergebnis/Stellungnahmen](https://www.bj.admin.ch/dam/it/sd-web/6HOcJGoQQrXb/stellungnahmen.pdf) (via search summary)
- SVIT filed a consultation response (Dec 2024). — [SVIT Vernehmlassung ZGB-Stockwerkeigentum](https://www.svit.ch/sites/default/files/2024-12/svit_vernehmlassungen_zgb-stockwerkeigentum_de_2412_0.pdf)
- On 13 May 2026 the Federal Council took note of the consultation results and adopted the Botschaft. The core content is the creation of STWEG before construction and the right to sue for an Erneuerungsfonds. The Federal Council rejected a general duty to have a fund as too great an intrusion on owners' autonomy, although some consultation responses demanded one. — [BJ Stockwerkeigentumsrecht (13.5.2026)](https://www.bj.admin.ch/de/stockwerkeigentumsrecht); [admin.ch Medienmitteilung](https://www.admin.ch/de/newnsb/H37Zao7MkbPzmY5PnFuln); [law.ch 05/2026](https://law.ch/lawnews/2026/05/stockwerkeigentumsrecht-bundesrat-will-es-modernisieren/); [Qualicasa](https://www.qualicasa.ch/zgb-revision-stockwerkeigentum/); [valtis.ch](https://valtis.ch/blog/stockwerkeigentum-zgb-reform-2026/); [skytreuhand.ch](https://skytreuhand.ch/wissen/revision-stockwerkeigentumsrecht-zgb/)
- Draft Botschaft text on the BJ site: [BJ Botschaft (bot-d.pdf)](https://www.bj.admin.ch/dam/bj/de/data/gesellschaft/gesetzgebung/stockwerkeigentum/bot.pdf.download.pdf/bot-d.pdf)
- Background: a 2014 Caroni postulate asked how STWEG owners could exercise their voting rights. Current law has no statutory basis for virtual meetings or majority-based written votes; these rely on the Reglement or on unanimity. — [Fachkammer Stockwerkeigentum](https://fachkammerstockwerkeigentum.ch/die-zulaessigkeit-von-schriftlichen-beschlussfassungen-und-virtuellen-versammlungen-im-stockwerkeigentum/); [MLL News](https://www.mll-news.com/stwe-virtuelle-versammlungen-und-schriftliche-abstimmungen-anpassungen-fuer-eine-moderne-zukunft/)
- **E-mobility "right to charge":** Motion 23.3936 Grossen ("Laden von Elektroautos im Mietverhältnis und Stockwerkeigentum") was adopted by both chambers; the Council of States voted 24:18. On 19 June 2026 the Federal Council opened consultation on an Energy Act amendment. It would oblige residential owners to install basic charging infrastructure on request of tenants or STWEG owners, with a separate section on cost allocation in STWEG. The consultation ended 12 Oct 2026; I found no Botschaft yet. — [Parlament News 11.6.2025](https://www.parlament.ch/de/services/news/Seiten/2025/20250611120346176194158159026_bsd084.aspx); [electrive](https://www.electrive.net/2025/06/12/recht-auf-laden-soll-in-der-schweiz-kommen/); [admin.ch Medienmitteilung](https://www.admin.ch/de/newnsb/66VYsJf9n5dbavk-IhLan); [law.ch 06/2026](https://law.ch/lawnews/2026/06/elektrofahrzeug-ladeinfrastruktur-zu-hause-bundesrat-will-zugang-verbessern/); [pctipp](https://www.pctipp.ch/themen/news/besserer-zugang-zu-ladeinfrastruktur-zu-hause)
- **Construction defects:** in force since 1.1.2026 (Federal Council decision of 30 April 2025): 60-day notice period, cannot be shortened by contract; see Section 1. — [CMS](https://cms.law/de/che/publication/legal-flash/wichtige-neuerungen-im-bau-und-immobilienrecht-per-1.-januar-2026); [BJ](https://www.bj.admin.ch/de/haftung-fuer-baumaengel)

### Inferences
- The fund lawsuit, once enacted, turns underfunding into a litigation risk for communities and indirectly for Verwalter. A defensible, documented long-term maintenance and fund plan (Use case 9) becomes a compliance and risk tool, not just a nice-to-have. This is a timely sales argument for 2027 and beyond.
- Virtual or hybrid EVs will stay Reglement-dependent unless Parliament adds a statutory basis. A "Reglement update kit" use case (gap analysis of the current Reglement against Fachkammer model clauses for virtual meetings and written votes, plus a motion to amend under Art. 712g Abs. 3) is low-effort and high-value.
- The right-to-charge bill will create a wave of assembly items on charging infrastructure in 2027–2028, which suits templated decision packs (Use case 17).

### Gaps
- I could not confirm the Botschaft's Bundesblatt reference or the Curia Vista business number for the 2026 STWEG bill, nor its final article list, in particular whether the Botschaft added anything on virtual meetings or circular resolutions. Parliamentary committee scheduling (RK-S/RK-N) after May 2026 is unconfirmed; the RK-N press release of 29.10.2026 found was on an unrelated topic.
- Earliest plausible entry into force is unknown.

---

## 4. Pain points reported by Verwalter and owners

### Takeaway
The dominant structural pain point is an ageing STWEG stock with underfunded renewal funds:
- about **180,000 buildings** with STWEG units built before 1980 are in need of renovation (HSLU);
- about **one in five** communities have no fund at all;
- actual contributions average about **0.25%** of building insurance value, against recommended 0.5–1.5%.

On top of this come contested quorums for energy renovations, owner conflicts, the skills shortage among administrators, and new data-protection duties.

### Cited Findings
- Recommended fund contribution: 0.5–1.5% of building insurance value per year (Pikali et al. 2014). Actual contributions average 0.25% (based on a 2010 survey cited in the report). — [HSLU Schlussbericht SanStockWE (2023)](https://sites.hslu.ch/architektur/wp-content/uploads/sites/11/2023/03/Schlussbericht_SanStockWE.pdf)
- In another HSLU survey, more than half of respondents had reserves below 0.4%, which is clearly too low. — [HSLU Forschungsbericht energetische Sanierungen](https://www.hslu.ch/-/media/campus/common/files/dokumente/w/w-ibr/regionaloekonomie/hslu-forschungsbericht-herausforderungen-bei-energetischen-sanierungen.pdf/?sc_lang=de-ch)
- An HSLU study commissioned by the Federal Office for Housing (BWO): one in five communities have no fund, and where one exists it is almost always underfunded. Around 180,000 buildings with STWEG units built before 1980 need renovation. — [Raiffeisen: Massiver Sanierungsstau beim Stockwerkeigentum](https://www.raiffeisen.ch/rch/de/wissen/wohnen/massiver-sanierungsstau-beim-stockwerkeigentum.html); [BWO: Erneuerungsfonds im Stockwerkeigentum](https://www.bwo.admin.ch/dam/de/sd-web/jT4kzIOYpviH/erneuerungsfondsimstockwerkeigentum.pdf)
- No statutory duty to have a fund exists today. — [HSLU Schlussbericht](https://sites.hslu.ch/architektur/wp-content/uploads/sites/11/2023/03/Schlussbericht_SanStockWE.pdf); confirmed by Federal Council choice in [BJ 13.5.2026](https://www.bj.admin.ch/de/stockwerkeigentumsrecht)
- A BFH master's thesis calls the commonly cited 0.2–0.5% recommendations questionable. — [BFH MAS-Arbeit Zürcher](https://www.bfh.ch/dam/jcr:4efc2d2e-e1ab-4a12-99f5-48ad8393eef0/mas-arbeit-andre-zuercher.pdf)
- NZZ: "Wieso ein voller Erneuerungsfonds Harmonie bringt", meaning full funds reduce conflict. — [NZZ](https://www.nzz.ch/wirtschaft/wieso-ein-voller-erneuerungsfonds-harmonie-bringt-ld.1794001)
- Other reports on renovation backlogs and financing models: [casafair](https://casafair.ch/project/stockwerkeigentum-in-schuss-halten/); [CUREM MAS Suter](https://www.curem.uzh.ch/dam/jcr:277fe7ab-9bcf-49b5-a2ca-4d48755d8ee6/Suter_Stephan_AbAr_Lg18-19.pdf); [Lenzin MAS ENBau: Auswege aus dem Sanierungsstau](https://www.el-architekten.ch/de-wAssets/docs/publikationen/2013_10_20_MasterarbeitENBau_RolandLenzin_ohneAnhang_v02.pdf)
- Stock size:
  - STWEG dwellings grew from 58,515 (1980) to 122,456 (1990), 237,716 (2000), 373,474 (2010) and 445,559 (2017);
  - about 446,400 in 2019; another source gives 456,787 for 2020;
  - about 12% of dwellings (end 2017).
  — [BFS Strukturerhebung 2010](https://www.bfs.admin.ch/bfs/de/home/statistiken/bau-wohnungswesen.assetdetail.34992.html); [REMAX](https://www.remax.ch/de/news-events-trends/stockwerkeigentum-die-spezielle-und-beliebte-art-zu-wohnen-12589) (figures are from secondary aggregation; sources vary)
- In the canton of Zurich one in five dwellings is STWEG. Public register data cannot separate STWEG from rental flats, so exact numbers and locations are unknown. — [ZKB Blog](https://zkb.ch/de/blog/immobilien/eine-60-jaehrige-erfolgsgeschichte.html)
- Skills shortage and regulatory complexity drive AI adoption in Swiss property management (vendor view). — [Fairwalter](https://blog.fairwalter.com/de-ch/ki-immobilienverwaltung-was-heute-funktioniert). A vendor blog counted 243 Immobilienbewirtschafter:in and 65 Sachbearbeiter:in vacancies on jobs.ch on 1.6.2026 (unverified). — [ImmoPilot](https://immopilot.io/blog/ai-bewirtschaftung-2026-was-funktioniert)
- Contested quorums ("Der Verwalter definiert das Quorum") and the necessary-vs-useful classification of energy renovations are recurring sources of disputes. — [Univ. Luzern Derungs/Meier 2025](https://www.unilu.ch/fileadmin/fakultaeten/rf/institute/wbrecht/dok/03_Vortrag_Derungs_Meier_STWE_2025.pdf); [Unifr Dähler BRT 2025](https://www.unifr.ch/ius/baurecht/de/assets/public/JDCBRT2025/DaehlerMarieAnne_BRT25_Energetische%20Sanierung.pdf)
- Unpaid contributions and the lien calculation are a live legal issue (BGE 150 III 113). — [Unifr](https://unifr.ch/ius/huerlimann-kaup/de/assets/public/files/Aktuelles/BGE%20150%20III%20113.pdf)

### Inferences
- A rough sizing using the cited stock data: about 446k–457k STWEG dwellings, with the 1980–2000 cohort (about 180k dwellings) now 25–45 years old. That cohort is entering its first major renewal cycle (facades, windows, heating replacement, pipe risers). Combined with 0.25% funding, special levies and conflicts are a near-certainty. The fund model is the single most persuasive "wow" demo.
- Small STWEG (6–20 units) are often run by part-time or small Verwalter, where EV prep and minutes take a disproportionate share of time. This is an inference; I found no time-use study.

### Gaps
- I found no reliable quantitative data on STWEG conflict frequency (court or conciliation statistics) or on Verwalter hours per EV. Beobachter and Tages-Anzeiger conflict articles were not retrieved.
- I did not read the full BWO "Erneuerungsfonds im Stockwerkeigentum" document.

---

## 5. Swiss software and startups addressing STWEG digitisation

### Takeaway
The market splits into three groups:
- established ERP suites with STWEG modules and owner portals (W&W ImmoTop2, GARAIO REM, Fairwalter, Rimo R5, Abacus);
- newer cloud and STWEG-native platforms (LIMMOBI, ImmoSpice, AXION, Ownerhub, Bewy, mory.ai);
- portal and app layers (W&W Portal, Woonig, picmyplace/Puck).

AI features advertised in 2026 are mostly invoice capture, AI search, automatic minutes and "Reglement check". All claims are vendor-sourced with no independent benchmarks.

### Cited Findings
- **AXION:** STWEG platform for agenda items, votes and minutes; "KI-Reglementsprüfung"; automatic minutes; e-voting; from CHF 4.90 per unit per month. — [axion.immo](https://axion.immo/)
- **Ownerhub:** STWEG owner portal with documents, votes, damage reports and AI search; data in Switzerland. — [ownerhub.ch](https://ownerhub.ch/)
- **LIMMOBI:** cloud STWEG software (contributions, budget, Erneuerungsfonds, annual accounts) with AI invoice analysis; per-unit pricing. — [limmobi.ch condo](https://limmobi.ch/condo/CH/de_CH); [limmobi.ch Bewirtschafter](https://limmobi.ch/de/immobilienbewirtschafter/)
- **ImmoSpice:** cloud platform for properties and STWEG with AI invoice processing. — [immospice.ch](https://immospice.ch/index.html)
- **Bewy:** modern property management (service plus software) with an owner portal and AI agents that pre-process tenant requests; takes STWEG mandates from 12 parties. — [bewy.ch](https://bewy.ch/)
- **mory.ai:** Swiss property management "mit KI-Tempo", claiming AI does 80% of the work (marketing claim). — [mory.ai](https://www.mory.ai/)
- **GARAIO REM:** STWEG accounting and management, meeting module, owner portal. — [garaio-rem.ch](https://www.garaio-rem.ch/de/garaio-rem-entdecken/funktionen/stockwerkeigentum)
- **W&W ImmoTop2:** rental and STWEG management; W&W Portal for owners and STWEG owners. — [wwimmo.ch](https://www.wwimmo.ch/produkte/immotop2/)
- **Fairwalter:** Swiss property software publishing on AI in administration. — [fairwalter.com](https://www.fairwalter.com/); [Fairwalter blog](https://blog.fairwalter.com/de-ch/ki-immobilienverwaltung-was-heute-funktioniert)
- **Woonig:** tenant and STWEG app (iOS). — [App Store: Woonig Mieter/STWE](https://apps.apple.com/app/woonig/id1476238924)
- **picmyplace (Puck):** Swiss provider named in an Austrian WKO PropTech whitepaper as offering an owner-meeting tool. — [WKO PropTech-Whitepaper](https://www.wko.at/oe/immowebinar/proptech-tools-eigentuemerversammlung-whitepaper.pdf)
- **Valtis:** publishes practical guides on AI in property management and on the STWEG reform. — [valtis.ch KI-Leitfaden](https://valtis.ch/blog/ki-immobilienbewirtschaftung-schweiz-praxisleitfaden/)
- **Benchmark from the German market (not Swiss):** etg24 reports 325,000 online votes by 23,090 owners. Germany legalised virtual WEG meetings, Switzerland has not, but this shows adoption potential. — [vdiv.de magazine](https://vdiv.de/publikationen/magazine/detail/virtuelle-eigentuemerversammlung-1) (via search summary)

### Inferences
- Positioning for a small AI consultancy: do not compete with the ERPs or STWEG portals. Sell an **agent layer** that works on the Verwalter's existing exports (ImmoTop2, GARAIO, Rimo, Abacus, Fairwalter) plus their Word templates, and adds what platforms lack:
  - Reglement-specific legal logic (quorum classification with citations);
  - long-term fund modelling;
  - sale due-diligence packs;
  - multilingual narrative documents.
- AXION's "KI-Reglementsprüfung" and automatic minutes show that legal-logic features are now the differentiator vendors compete on. A demo should therefore emphasise correctness, citations and human sign-off.

### Gaps
- I found no specific information on **Rimo R5**, **Abacus Immobilien**, **Emonitor**, **Allthings** or **Wincasa** STWEG features or AI functions in this pass; searches returned other vendors. "Stockwerk.ch" as a product could not be confirmed.
- I found no user counts, market shares or independent reviews for any vendor.
- Pricing is known only for AXION (from CHF 4.90 per unit per month).
