# Technical building blocks and feasibility: white-label damage-report widget for Swiss property managers (as of 17 Dec 2026)

Research note on reliability: the session's network blocked several primary hosts (developers.facebook.com, aws.amazon.com, docs.aws.amazon.com, courier.com). Anthropic facts come from the official docs fetched in full on 17 Dec 2026. WhatsApp, AWS Bedrock, STT and telephony prices come from search-result summaries of vendor or third-party pages and are marked "unverified" where the primary page could not be opened. All prices are USD unless stated.

## Embeddable widget (embed technique, theming, deep links, identification, abuse protection)

### Takeaway
Practitioner consensus favours a single script tag that mounts a web component with open Shadow DOM when the widget must blend into the host site, and an iframe (or a hosted page on a custom domain) when strict isolation is needed. For this product the hosted page matters at least as much as the embed, because QR codes, SMS links and WhatsApp links all land there, not on the manager's website.

### Cited Findings
- Shadow DOM isolates styles, not JavaScript; inherited CSS properties still pass through, so it is a weaker barrier than an iframe. — [dev.to: Things Shadow DOM does not isolate](https://dev.to/michael-yousrie/things-shadow-dom-does-not-isolate-3jj3)
- ARIA references across shadow roots do not work; one author advises not to build on the in-progress cross-root ARIA spec yet. Open mode is recommended as the pragmatic default, since closed mode is not real security. — [dev.to: Things Shadow DOM does not isolate](https://dev.to/michael-yousrie/things-shadow-dom-does-not-isolate-3jj3)
- Iframes are sandboxed under same-origin rules, so host-page JavaScript cannot control the widget UI; their drawbacks are height synchronisation, background flash, and fighting `overflow: hidden` on parent containers of sites you do not control. — [HackerNoon: Shadow DOM vs iframes](https://hackernoon.com/shadow-dom-vs-iframes-which-one-actually-works)
- A documented build pattern is Vite + React + Tailwind 4 compiled into a web component, installed with one script tag. — [Viget: Embeddable widgets with Vite, React, Tailwind 4 and Web Components](https://www.viget.com/articles/embeddable-widgets-with-vite-react-tailwind-4-web-components)
- Preact + Shadow DOM is another documented pattern for a small embeddable bundle. — [dev.to / CompanyCam](https://dev.to/companycam/build-an-embeddable-widget-using-preact-and-the-shadow-dom-33lm)
- Commercial widget vendors offer both formats side by side (iframe and web component). — [TradingView widget formats](https://www.tradingview.com/widget-docs/widget-formats/)

### Inferences
- Recommended shape (my inference, not sourced): one core app served three ways: (1) hosted page at `schaden.<verwaltung>.ch` via CNAME, (2) script tag that injects a floating button and opens the app in an iframe overlay, (3) inline web component for managers who want it in-page. The iframe overlay avoids CSP, CSS and cookie conflicts on unknown CMS sites (WordPress, Typo3, Wix), and camera/microphone permissions can be delegated with the iframe `allow="camera; microphone"` attribute.
- Theming per customer is cheapest as a JSON token set (logo, colours, font, radius, texts) loaded by tenant key at runtime and applied as CSS custom properties, which also pierce Shadow DOM.
- QR/NFC stickers per building or unit (entrance hall, lift, laundry room, boiler room) should encode a signed, opaque ID that pre-fills address and unit, so the tenant never types an address. This is the strongest lever for the "everything comes in through the widget" KPI because it also works for people who never visit the website.
- No-login identification options, in increasing friction: signed QR/NFC link, address autocomplete plus name, tenant or contract number, SMS or email one-time code. A reasonable default is no hard verification for submission but a verified phone or email for follow-up, with the back office matching the reporter against the tenant list.
- A PWA adds little for a once-a-year use case; a hosted mobile web page with "add to home screen" is enough.

### Gaps
- No sources were researched for WCAG 2.2 requirements, Swiss address autocomplete (Swiss Post / swisstopo APIs), spam protection (Cloudflare Turnstile, hCaptcha, rate limits), NFC tag costs, or custom-domain TLS automation. These points above are my own engineering judgement and need verification.
- No authoritative standard exists for embed technique; the cited material is developer blog posts.

## Speech-to-text (multilingual, Swiss German dialect, pricing, hosting)

### Takeaway
Speech-to-text costs well under one US cent per minute with the global vendors and about CHF 0.02 to 0.04 per minute with Swiss-hosted vendors, so price is not a constraint. The open question is quality for Swiss German and for low-resource languages such as Tigrinya and Albanian, which no source in this session benchmarked for the current commercial models.

### Cited Findings
- Swiss German "transcription" normally means producing Standard German text, a translation-like task. — [arXiv 2404.19310: Does Whisper understand Swiss German?](https://arxiv.org/abs/2404.19310)
- Whisper is "a viable ASR system for Swiss German, so long as the Standard German output is desired" (2024 study). — [arXiv 2404.19310](https://arxiv.org/abs/2404.19310)
- A 2026 preprint reports about 13.9% word error rate for Whisper large-v3 variants on a Swiss German test set, trained on 1,367 hours of broadcast speech paired with Standard German subtitles. — [arXiv 2606.07608](https://arxiv.org/html/2606.07608)
- ElevenLabs Scribe v2 lists at $0.22 per audio hour (about $0.0037 per minute); the realtime variant at $0.39 per hour; 90+ languages. Swiss German is not named in the results found. — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- OpenAI gpt-4o-transcribe costs $0.006 per minute as of 9 Dec 2026 (third-party price tracker). — [LiteLLM model page](https://models.litellm.ai/models/gpt-4o-transcribe)
- One single source reports a newer OpenAI model "gpt-transcribe" at $0.0045 per minute and a deprecation notice for gpt-4o-transcribe dated 26 Aug 2026. Unverified. — [XiaoHu.AI](https://xiaohu.ai/en/article/openai-transcription-models/)
- A secondary source states that OpenAI claims no Swiss German support. Unverified. — [GitHub issue, migilabs/Mispher](https://github.com/migilabs/Mispher/issues/4)
- Deepgram Nova-3 Multilingual pre-recorded is listed around $0.0052 per minute pay-as-you-go; streaming between $0.0058 (promotional) and $0.0092. Third-party figures that conflict with each other. — [Cartesia: Deepgram pricing 2026](https://www.cartesia.ai/learn/deepgram-pricing); [convertaudiototext.com](https://convertaudiototext.com/blog/deepgram-nova-3-explained)
- Azure Speech lists the locale de-CH (German, Switzerland) for fast transcription and for LLM speech transcription. — [Microsoft Learn: language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)
- Suisse Speech (vendor page): Swiss German recognition via WebSocket streaming and batch REST, hosted 100% in Zurich, CHF 2.20 per hour realtime and CHF 1.35 per hour batch, billed per second. — [suisse-speech.ch](https://suisse-speech.ch/de/speech-to-text/)
- Ateleris (vendor page): transcription API for Swiss German and 100 languages, from CHF 2.50 per audio hour, operated in Switzerland. — [transcription.ateleris.com](https://transcription.ateleris.com/de/)
- töggl is described as an end-user dictation tool at about CHF 0.10 per minute, trained on SRF data, hosted in Switzerland. The source is a competitor's comparison page, so it is not neutral. — [sprichmal.ch comparison](https://sprichmal.ch/en/blog/ki-diktat-tools-vergleich-schweiz-sprichmal-konkurrenz)
- Spitch and recapp IT were described in 2020 as the two providers of professional Swiss German speech solutions. — [CB Insights: recapp](https://www.cbinsights.com/company/recapp-it)

### Inferences
- A router design is sensible: detect language first, send Swiss German audio to a Swiss-German-specialised engine (Swiss vendor or Azure de-CH) and everything else to a broad multilingual model, then let Claude translate and normalise into German. Keep the original audio and original-language transcript on the ticket so staff can re-check doubtful translations.
- Because a damage report is 20 to 60 seconds of audio, batch (upload then transcribe) is enough; realtime streaming is only needed for an AI phone agent.
- Transcription errors matter less than in dictation, because Claude reads the transcript together with photos and can ask a confirming question ("Meinen Sie den Wasserhahn in der Küche?").

### Gaps
- No benchmark found comparing gpt-4o-transcribe, Scribe v2, Deepgram and Swiss vendors on Swiss German. A small in-house test set (20 to 30 recordings per language) is needed before choosing.
- No verified data on quality for Albanian, Portuguese, Serbian/Croatian/Bosnian, Turkish, Tigrinya, Arabic, Ukrainian and Tamil per vendor. Tigrinya is the most likely weak spot; unverified.
- No current pricing, API or hosting information found for recapp, Spitch or Vocinity; Google Speech-to-Text pricing was not researched.
- EU/Swiss hosting options for ElevenLabs, OpenAI and Deepgram were not verified.

## LLM: Claude API capabilities, model lineup, pricing, data residency, Agent Skills

### Takeaway
Claude covers the whole intake brain (photo understanding, translation, triage, tool calls) at a model cost between about one cent (Haiku 5.5) and 10 to 20 cents (Sonnet 5.5) per report. The first-party Claude API has no EU or Swiss residency option: inference geo is only "us" or "global" and data at rest is US only, so Swiss or EU residency has to go through Amazon Bedrock EU inference profiles or Google Cloud multi-region endpoints.

### Cited Findings
Models and prices (official pricing page, fetched 17 Dec 2026):
- Claude Haiku 5.5: $0.10 input / $0.50 output per million tokens for prompts up to 100,000 tokens; $0.50 / $2.50 above that. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Claude Sonnet 5.5: $2 / $10 per million tokens. Claude Sonnet 5: $2 / $10 (the introductory price became standard; the planned rise to $3 / $15 on 1 Sep 2026 was cancelled). — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Claude Opus 5.5: $4 / $20. Claude Opus 5: $5 / $25. Claude Fable 5.2: $8 / $40. Claude Haiku 4.5: $1 / $5. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Batch API gives 50% off input and output. Cache reads cost 0.1x base input on most models (0.05x on Opus 5.5 and Sonnet 5.5). — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Claude 4.7 and later models use a tokenizer that produces about 30% more tokens for the same text. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Anthropic's own guidance: start with Opus 5.5, then try a lower effort level, Sonnet 5.5 or Haiku 5.5 and compare cost per completed task. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- Claude Managed Agents bills tokens plus $0.08 per session-hour of running time. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- The API has no free tier; minimum credit purchase is $5. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)

Vision (damage photos):
- An image costs ⌈width/28⌉ × ⌈height/28⌉ visual tokens. A 1000×1000 px photo is 1,296 tokens; a 1920×1080 photo is 1,560 tokens on the standard tier (downsized to 1456×819) or 2,691 on the high-resolution tier; a 3840×2160 photo is 1,560 (standard) or 4,784 (high-resolution). — [Claude vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)
- Claude 4.7 and later models (which includes Haiku 5.5, Sonnet 5.5 and Opus 5.5) are on the high-resolution tier: max long edge 2,576 px and max 4,784 visual tokens per image. All other models are on the standard tier: 1,568 px and 1,568 tokens. Larger images are downscaled automatically. — [Claude vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)
- Per-image limit is 10 MB base64 on the Claude API and 5 MB on Amazon Bedrock; up to 600 images per request; Bedrock accepts base64 sources only. — [Claude vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)

Data residency and retention:
- `inference_geo` accepts only `"global"` (default) and `"us"`. "Workspace geo: Only `us` is currently available." Workspace geo governs data at rest and endpoint processing such as image transcoding. — [Claude data residency docs](https://platform.claude.com/docs/en/manage-claude/data-residency)
- On Amazon Bedrock and on Google-managed Claude on Google Cloud, the inference region is determined by the endpoint or inference profile. — [Claude data residency docs](https://platform.claude.com/docs/en/manage-claude/data-residency)
- Bedrock regional endpoints and Google Cloud multi-region endpoints carry a 10% premium over global endpoints for Claude 4.5 models and later. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- From the Zurich region (eu-central-2), AWS offers system-defined EU inference profiles; the example for Claude Sonnet 4.5 routes among eu-south-2, eu-west-1, eu-central-1 and eu-central-2. Search-result summary only; the page could not be opened. Unverified for current models. — [AWS Alps blog](https://aws.amazon.com/blogs/alps/unlocking-ai-flexibility-in-switzerland-a-guide-to-cross-region-inference-for-eu-data-processing-and-model-access)
- The data residency feature is eligible for zero data retention (excluding "Covered Models"). Agent Skills are not: "Agent Skills is not covered by ZDR arrangements." — [Claude data residency docs](https://platform.claude.com/docs/en/manage-claude/data-residency); [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)

Agent Skills ("Claude Skills"):
- A Skill is a folder with a `SKILL.md` file (YAML frontmatter with `name` up to 64 characters and `description` up to 1,024 characters) plus optional reference files and scripts. Claude loads only name and description at start (about 100 tokens per Skill), the instructions when triggered (under 5k tokens), and bundled files or scripts only when needed. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Skills work in claude.ai (custom Skills uploaded as zip files on Pro, Max, Ultra, Team and Enterprise with code execution enabled), Claude Code (`~/.claude/skills/` or `.claude/skills/`, shareable through plugins), the Claude API (`container.skills` plus the code execution tool) and Managed Agents. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Custom Skills do not sync across surfaces; they must be uploaded separately for claude.ai, the API and Claude Code. On the API they are shared workspace-wide. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- On the API, Skills run in a sandbox with no network access and no runtime package installation. In claude.ai, network access depends on user and admin settings. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Claude Enterprise organisations can turn on Skill content scanning for custom Skills uploaded in claude.ai and Claude Cowork. — [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Code execution used without web search or web fetch is billed by time: 1,550 free hours per organisation per month, then $0.05 per hour per container. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)

### Inferences
- Two distinct uses of Claude should be kept apart. (1) Product runtime: the widget backend calls the Messages API (or Bedrock) with a fixed system prompt, tool definitions and photos; this does not need Agent Skills at all. (2) Back-office assistant: property-manager staff work in Claude apps or Cowork with custom Skills and a connector (MCP server) to the ticket system.
- Because API Skills have no network access and are not ZDR-eligible, the tenant-facing pipeline is better built with plain prompts and client-side tools; Skills fit the staff-facing side.
- Candidate back-office Skills: triage and re-classification with the manager's own rules; craftsman work order (Handwerkerauftrag) drafting from ticket data and the manager's contractor list; cost allocation using the paritätische Lebensdauertabelle bundled as a reference file with a script for residual-value calculation; tenant reply drafting in the tenant's language; owner approval request above a cost threshold; monthly reporting to owners. The Lebensdauertabelle case fits the Skill format well: a lookup table plus a deterministic calculation.
- A full-resolution phone photo costs up to 4,784 tokens on current models. Downscaling in the browser to about 1,568 px on the long edge before upload cuts that to about 1,560 tokens, saves upload time on mobile networks and stays under Bedrock's 5 MB limit; the original can still be stored for the ticket.
- Model routing by step: Haiku 5.5 for language detection, translation and first classification; Sonnet 5.5 for photo assessment and the dialogue; a stronger model only for disputed liability or cost-allocation reasoning.
- For revDSG, sending tenant names, addresses, photos of homes and voice to a US-processed API is a cross-border disclosure that needs a legal basis and disclosure in the privacy notice. Bedrock with an EU inference profile called from Zurich keeps inference inside EU/CH regions and is the more defensible default. This is my reading, not legal advice, and no legal source was researched.

### Gaps
- Could not verify which current Claude models (Haiku 5.5, Sonnet 5.5, Opus 5.5) are available through EU inference profiles from eu-central-2, or whether any Claude model runs in Zurich only; AWS docs were blocked. Check with `aws bedrock list-inference-profiles --region eu-central-2`.
- Claude availability on Google Cloud europe-west6 (Zurich) not researched.
- Structured outputs, the MCP connector in the Messages API, and the Claude Agent SDK were not verified in this session against current docs. General ZDR terms and the standard API retention period were not fetched.
- No benchmark found for Claude's translation quality in Tigrinya, Albanian or Tamil, nor for accuracy on damage photos (mould vs. stain, crack severity). Needs an own evaluation set.

## WhatsApp Business Platform, SMS and contractor dispatch

### Takeaway
WhatsApp is workable for contractor dispatch at roughly $0.017 to $0.018 per utility message for Switzerland, but several sources report that since 1 October 2026 the 24-hour window no longer makes messages free. Meta's own pricing page could not be opened, so every WhatsApp price and rule below needs to be confirmed on Meta's rate card before it goes into a business case.

### Cited Findings
- Meta charges per message; rates vary by template category, volume tier and country or region; lower rates for utility and authentication templates unlock with volume. — [Meta: Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (search-result summary; page not opened)
- Meta's deprecated pricing page notes pricing updates for Meta Business Agent, service and utility messages launching 1 Aug 2026 and 1 Oct 2026. — [Meta: Pricing (deprecated)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/deprecated/) (search-result summary)
- Utility rate for "Rest of Western Europe" (the group Switzerland falls in, per third-party tables): $0.0171 with marketing at $0.0592, labelled "from 1 Oct 2026". — [SleekFlow](https://sleekflow.io/blog/whatsapp-business-price); a different figure of $0.0180 is given by [GoHighLevel changelog, July 2026](https://ideas.gohighlevel.com/changelog/updated-whatsapp-per-message-pricing-effective-july-2026)
- From 1 Oct 2026, utility templates sent inside an open 24-hour window become billable at the market's utility rate (they were free from July 2025). Third-party source. — [Courier blog](https://www.courier.com/blog/whatsapp-pricing-changes-october-2026); [wha.tools](https://wha.tools/blog/whatsapp-api-pricing-october-2026-24-hour-window)
- From Oct 2026, free-form replies inside the window are free only for the first 1,000 per phone number per month, then charged at the utility rate; the 72-hour free entry point window remains. Third-party source. — [Courier blog](https://www.courier.com/blog/whatsapp-pricing-changes-october-2026)
- This conflicts with the GoHighLevel July 2026 changelog, which says service conversations are free in every market; that page predates the October change. — [GoHighLevel changelog](https://ideas.gohighlevel.com/changelog/updated-whatsapp-per-message-pricing-effective-july-2026)
- Outside the 24-hour window, only approved template messages can be sent. — [8x8: WhatsApp concepts and fundamentals](https://developer.8x8.com/connect/docs/whatsapp/concepts-fundamentals/)
- Twilio voice, Switzerland: about $0.0419 per minute to landlines, $0.1802 per minute to mobiles; inbound on a local Swiss number about $0.0100 per minute plus $1.15 per month for the number. — [Twilio Voice pricing CH](https://www.twilio.com/de-de/voice/pricing/ch)
- Twilio outbound SMS to Switzerland: about $0.0725 per message (third-party page citing 2025 pricing). Unverified. — [sent.dm](https://www.sent.dm/resources/sms-pricing/switzerland-sms-pricing)

### Inferences
- A contractor has not opted in by default. Design the first contact as an email or SMS containing a magic link to a job page, with a one-tap "receive future jobs on WhatsApp" opt-in. That builds a compliant opt-in list per property manager and keeps the flow working for craftsmen who never opt in.
- The job page (no login, signed link) should be the source of truth: accept or decline, propose two or three time slots, see photos and tenant contact, upload completion photos and invoice. WhatsApp, SMS and email are only notification channels pointing at it. This also makes the product independent of Meta price and policy changes.
- Expect 3 to 6 billable WhatsApp messages per job (order, reminder, appointment confirmation, completion request), so roughly $0.05 to $0.11 per job at the rates above.
- White-label has a WhatsApp cost: each property manager that wants its own sender name needs its own WhatsApp Business Account, verified business and number. A shared sender under the vendor's brand is far simpler for an MVP.
- Tenant-side WhatsApp intake (tenant sends photos and voice notes to a number) would be a strong second intake channel alongside the widget and still counts as "structured digital intake" for the KPI.

### Gaps
- Meta's official rate for Switzerland, opt-in policy wording, template category rules, interactive buttons, WhatsApp Flows and media limits were not verified; developers.facebook.com must be allowed in the session's network settings to check.
- Business solution providers (Twilio, 360dialog, Bird, Infobip, Superchat, Userlike/Lime, Chatwerk, Guuru) were not compared; no pricing or Swiss-hosting facts collected.
- Swiss SMS gateways (ASPSMS, Swisscom) not researched; Twilio's official Swiss SMS rate not confirmed.

## Email inbound and outbound

### Takeaway
Any of the transactional email providers will do for outbound; for parsing contractor and tenant replies into tickets, Postmark and Mailgun are described as the stronger inbound options, with Mailgun the one offering an EU region.

### Cited Findings
- Postmark delivers the full message content and parsed data in one inbound webhook payload; entry plan $15 per month for 10,000 emails; one source says Postmark has no EU hosting. Third-party comparison. — [devtoolpicks: Resend vs Postmark vs Mailgun 2026](https://devtoolpicks.com/blog/resend-vs-postmark-vs-mailgun-solo-developers-2026)
- Resend's inbound webhooks carry only metadata, so bodies and attachments need extra API calls; entry paid plan $20 per month for 50,000 emails. Sources disagree on whether Resend has inbound at all. — [devtoolpicks](https://devtoolpicks.com/blog/resend-vs-postmark-vs-mailgun-solo-developers-2026); [Mailtrap: best inbound email APIs](https://mailtrap.io/blog/best-inbound-email-api/)
- Mailgun supports inbound routing by regular expression and lets you choose a US or EU region at account creation; it has no free tier. — [devtoolpicks](https://devtoolpicks.com/blog/resend-vs-postmark-vs-mailgun-solo-developers-2026)

### Inferences
- Use a per-ticket reply address (`ticket+<id>@reply.<domain>`) so replies thread into the ticket without parsing subject lines; pass the body and attachments to Claude for summary, translation and status extraction ("Termin am Dienstag 14 Uhr bestätigt").
- A forwarding address per property manager (`schaden@<verwaltung>.ch` forwarded to the system) turns existing email reports into tickets and then answers the tenant with a widget link for missing details. This supports the KPI by converting, not rejecting, the old channel.
- Sending from the manager's own domain needs SPF, DKIM and DMARC records per customer, which is an onboarding step to plan for.

### Gaps
- Vendor pricing pages were not opened; AWS SES and Swiss options (Infomaniak mail) not researched.

## Emergency flow

### Takeaway
No sources were researched on emergency best practice or liability, so this section is design reasoning only. The safe pattern is a deterministic rule layer in front of the AI, with the tenant always shown a phone number.

### Cited Findings
- Outbound calls to Swiss mobiles through Twilio cost about $0.18 per minute, which bounds the cost of automated Pikett escalation calls. — [Twilio Voice pricing CH](https://www.twilio.com/de-de/voice/pricing/ch)

### Inferences
- Put an "Is this an emergency?" choice on the first screen (water running, gas smell, fire, person stuck in lift, no heating in winter, locked out, total power loss) before any free text, and run keyword plus LLM detection on everything typed or spoken afterwards. Rules decide escalation; the LLM may raise urgency but never lower a rule-based emergency.
- For gas and fire, show only safety steps and the public emergency numbers (118 fire, 112, 117 police, 144 ambulance) and do not collect a form first. For lift entrapment, point to the lift's own alarm button.
- For manager-handled emergencies (burst pipe, heating failure), show immediate self-help (close the main stopcock, switch off the fuse) with a click-to-call button, and in parallel start an escalation chain: SMS plus automated voice call to the on-call person, a required key-press acknowledgement, and fallback to the next person after a few minutes, all logged with timestamps.
- Bias the AI toward over-escalation, record every triage decision with its inputs, keep the wording "if in doubt, call", and state in the contract with the property manager that the tool supports but does not replace the Pikett duty. Liability for a missed emergency under Swiss tenancy law (duty to remedy defects, tenant's duty to report) should be reviewed by a lawyer.
- Outside office hours the configuration must be per property: who is on call, which contractor has a 24-hour service, which cost ceiling applies without owner approval.

### Gaps
- No sources on Swiss liability for AI triage errors, on AI voice agents for Pikett calls, or on on-call rota tools (PagerDuty, Opsgenie alternatives). Twilio SMS price for Switzerland unconfirmed.

## Back office, ERP integration and hosting

### Takeaway
GARAIO REM has a documented GraphQL API for service partners; for Abacus AbaImmo, Rimo R5 and ImmoTop2 only partner-specific interfaces were found, with no public documentation. An own lightweight ticket board with email and webhook export is therefore the realistic first step, with ERP sync added per customer.

### Cited Findings
- GARAIO REM exposes a GraphQL API; service partners authenticate with client credentials via `/external/graphql/authenticate/token`; endpoint and credentials are obtained from garaio-rem@garaio.com; the schema is self-documenting and a reference server exists. — [GitHub: garaio/grem-graphql-api](https://github.com/garaio/grem-graphql-api)
- Allthings integrates GARAIO REM as an ERP source to load, map, transform and import data. — [Allthings marketplace](https://marketplace.allthings.me/en/solutions/erp--garaio-rem)
- For AbaImmo, a REST API interface operated jointly by Tayo and Abacus is described in the context of digital apartment handover. — [Axept: aXimmo digitale Wohnungsabnahme](https://www.axept.ch/onlinemagazin/aximmo-digitale-wohnungsabnahme-effizient-und-einfach)
- A third-party vendor syncs tenant data and building units through an AbaImmo interface. — [egonline: Schnittstelle zu AbaImmo](https://www.egonline.ch/2022/03/28/schnittstelle-zu-abaimmo/)
- Woonig lists an open API and import modules for Rimo R5, available on request. — [Woonig: Integration und Schnittstellen](https://www.woonig.com/integration-und-schnittstellen)
- For ImmoTop2, an interface to Abacus and Infoniqa is an add-on option of the Professional package. — [Vestonaut: ImmoTop2](https://vestonaut.com/immobilienverwaltung-software/immotop2)
- Supabase offers the region Central Europe (Zurich), eu-central-2; Postgres database, Auth and Storage objects stay in the chosen region. — [Supabase regions docs](https://supabase.com/docs/guides/platform/regions); [Supabase regions](https://supabase.com/regions)

### Inferences
- Minimum master data needed from the ERP is small: properties, units, tenants with contact details, caretaker, preferred contractors per trade. A nightly CSV or Excel import covers managers without an API; GraphQL sync covers GARAIO REM customers. Writing tickets and orders back into the ERP is the hard part and can wait.
- Output adapters in order of effort: structured email with PDF to a shared inbox, webhook, CSV export, then ERP-specific connectors. Many small managers will be content with the built-in board.
- A coherent Swiss-resident stack is Supabase in Zurich (database, auth, storage for photos and audio), a frontend host with a Zurich or Frankfurt edge, and Claude through Bedrock called from eu-central-2. That keeps data at rest in Switzerland and inference in EU/CH regions.
- The back-office board needs little: inbox by urgency, ticket detail with original and translated text, photos, AI summary and suggested trade, one-click contractor order, status timeline visible to the tenant, and KPI view for intake-channel share (widget vs. phone vs. email), since that share is the product's stated KPI.

### Gaps
- No official API documentation found for Abacus AbaImmo, Rimo R5 or ImmoTop2; ask Abacus and W&W Immo Informatik about partner programmes, costs and certification.
- Vercel, Infomaniak, Exoscale and Azure Switzerland North were not researched; Supabase pricing and whether Edge Functions run in Zurich were not verified.

## Rough unit economics per damage report

### Takeaway
Variable cost per report is roughly 10 to 40 US cents, driven mostly by SMS and WhatsApp messages and, if Sonnet is used for every step, by photo tokens. All figures are my own estimate from the unit prices cited above.

### Cited Findings
- Unit prices used: Haiku 5.5 $0.10 / $0.50 and Sonnet 5.5 $2 / $10 per million tokens; about 1,560 tokens per photo downscaled to roughly 1,568 px, up to 4,784 tokens per full-resolution photo on current models. — [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing); [Claude vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)
- STT $0.0037 to $0.006 per minute (global vendors), CHF 1.35 to 2.50 per hour (Swiss vendors). — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api); [LiteLLM](https://models.litellm.ai/models/gpt-4o-transcribe); [suisse-speech.ch](https://suisse-speech.ch/de/speech-to-text/); [Ateleris](https://transcription.ateleris.com/de/)
- WhatsApp utility message about $0.017 to $0.018 (unverified third-party figures). — [SleekFlow](https://sleekflow.io/blog/whatsapp-business-price); [GoHighLevel changelog](https://ideas.gohighlevel.com/changelog/updated-whatsapp-per-message-pricing-effective-july-2026)

### Inferences
Assumptions: 3 photos, 1 minute of voice, a 5-turn dialogue in which photos, system prompt and history are re-sent each turn without caching, giving about 45,000 input tokens in total with downscaled photos (about 90,000 with full-resolution photos) and 2,000 output tokens; 4 WhatsApp messages to the contractor; 2 SMS to the tenant.

| Item | Estimate per report |
| --- | --- |
| Claude, all steps on Haiku 5.5 | about $0.006 (about $0.01 with full-resolution photos) |
| Claude, all steps on Sonnet 5.5 | about $0.11 (about $0.20 with full-resolution photos) |
| Speech-to-text, 1 minute | $0.004 to $0.006 (Swiss vendor about CHF 0.02 to 0.04) |
| WhatsApp, 4 utility messages | about $0.07 |
| SMS, 2 messages to tenant | about $0.15 (unverified rate) |
| Email | well under $0.01 |
| Storage, about 10 MB of photos and audio | negligible (not priced here) |
| Total | about $0.23 to $0.43 with SMS; about $0.08 to $0.28 without SMS |

- Prompt caching (cache reads at 0.05x on Sonnet 5.5) would cut the Sonnet line substantially because photos and system prompt repeat every turn; Bedrock's 10% regional premium adds a little. Neither changes the order of magnitude.
- An emergency escalation adds about $0.18 per minute of call to a Swiss mobile plus SMS, still under $1 per incident.
- At these costs, pricing per managed unit per month or per report leaves a very high gross margin; the cost drivers are onboarding, ERP integration and support, not usage.

### Gaps
- Token volumes are assumptions, not measurements; a prototype with 50 real reports would replace them.
- Fixed platform costs (hosting plans, WhatsApp provider monthly fees, phone numbers, monitoring) were not priced.
