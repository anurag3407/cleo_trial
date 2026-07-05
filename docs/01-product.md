# CLEO — Product Definition

## One-liner

**Hire an AI employee for your inbox.** CLEO answers every WhatsApp message, Instagram DM and comment, and website chat — trained on your business, live in five minutes, no code.

## The problem

Small businesses lose customers in the gap between "message received" and "owner finally replies." The owner is cutting hair, coaching a client, or asleep. Existing tools are either single-channel (Chatbase = website only, Wati = WhatsApp only, ManyChat = Instagram-centric), built for marketers who understand "flows" and "triggers," or enterprise-priced (Intercom Fin). Nobody serves the salon owner who just wants *"answer my customers when I can't."*

## Positioning

CLEO is not a "chatbot builder." It's a **staff member you hire**. The entire product language follows: you don't "configure a bot," you *train CLEO*; you don't "upload a knowledge base," you *teach her about your business*; you don't "set fallback intents," you decide *when she should get you*.

> Compliance note that shapes positioning: since Jan 2026 Meta prohibits general-purpose third-party AI assistants on WhatsApp/Instagram — third-party AI must be **scoped to a specific business function** (support, booking, order questions). CLEO is exactly that: a single-business assistant answering from that business's own knowledge. This must stay true in guardrails, marketing copy, and the Meta app-review demo. *(Verify current policy text before build.)*

## Personas

| Persona | Channel gravity | What they buy |
|---|---|---|
| **Salon / clinic / gym owner** | WhatsApp | Bookings not missed at 9 PM; price/hours questions answered without them |
| **Creator / coach selling courses** | Instagram | Comment-to-DM funnels ("comment PRICE"), DM auto-replies that convert followers |
| **Small D2C / local e-commerce** | Website + Instagram | Product & shipping FAQs, lead capture, order questions |
| **Freelancer / agency** (later, expansion revenue) | All | Managing CLEO for 5–50 client businesses, white-label |

## Feature map by channel

### Website widget (fastest to ship, zero platform risk)
- 2-line install: `<script>` snippet or `@cleo/react` component — Clerk-grade DX (copy, paste, done)
- Trained on uploaded docs + crawled website; streaming answers; strict-KB mode
- Lead capture mid-chat (name/phone/email), human handoff to email or WhatsApp deep link
- Theming: colors, position, avatar, launcher, welcome bubbles; custom CSS on higher tiers
- Later: booking embed (Cal.com), AI actions calling customer webhooks ("check my order")

### Instagram
- Connect via Facebook OAuth (professional account + linked FB Page required)
- **DM auto-replies**: static (free forever — the growth hook) or AI from knowledge base
- **Comment automation**: keyword-triggered public reply + private DM — the comment-to-DM funnel that built ManyChat
- **AI comments** from an owner-approved comment bank (approved phrasings stored per workspace; AI picks/adapts within guardrails — never free-generates public comments)
- Story reply & mention automation; ice-breaker menu setup
- Everything configurable: trigger keywords, exact messages, all-vs-first-time senders, business hours

### WhatsApp
- Connect via **Meta Embedded Signup** (WhatsApp Business Cloud API). No QR-code/unofficial clients — those get numbers banned
- Reply modes per rule: **Static** ("He'll reach back soon"), **AI** (RAG over knowledge base), **Hybrid** (AI, but static fallback when confidence is low)
- Filters: all messages / first-time only / keyword match / contact labels / business hours
- Voice notes understood (transcribe → answer)
- Broadcasts via approved templates; opt-out (STOP) honored automatically
- Human handoff: "talk to a human" intent pauses CLEO + notifies owner

### Shared spine (works across all channels)
- **One knowledge base** per workspace: PDFs, docs, pasted text, URLs, full-site crawl, Q&A pairs editor; auto re-crawl
- **CLEO Copilot onboarding**: paste your website/Instagram handle → CLEO reads it and builds her own first draft (persona, FAQ, tone) → you test in a playground → go live. *The* aha moment.
- **Unified inbox**: every conversation across channels; pause CLEO per conversation; reply as human; mobile PWA + push
- **Automation rules** in plain language: `When [someone comments on any post] and [comment contains "price"] → [DM them: …]`
- **Teach loop**: thumbs-down any answer → "Teach CLEO the right answer" → KB updated instantly
- **Analytics**: conversations handled, resolution rate, leads captured, top questions, unanswered questions ("gaps"), estimated hours saved
- **Templates gallery**: prebuilt setups per vertical (salon, realtor, coach, restaurant, e-com) — one click, prefilled rules + KB checklist

## Trust features (the real differentiator)

Non-tech owners' #1 fear: *"What if it says something wrong to my customer?"*

1. **Strict-KB mode (default)** — CLEO only answers from the owner's content; otherwise sends the owner-written fallback and flags the conversation.
2. **Never invents numbers** — a guardrail verifies any price/date/quantity in a reply against retrieved KB text before sending.
3. **Show-your-work inbox** — every AI reply displays which sources it used; owner can correct in one tap.
4. **Test before live** — every wizard ends in a playground; nothing goes live untested.
5. **Instant off switch** — global pause, per-channel pause, per-conversation takeover.

## Growth loops

1. **Free static Instagram DM auto-reply, forever.** Free tier does the job people currently pay ManyChat for; "⚡ via CLEO" watermark on free-tier bubbles → viral loop.
2. **Comment-to-DM recipes** are inherently public — every funnel a creator runs advertises the mechanic to their audience.
3. **Website widget branding** ("Powered by CLEO") on free/starter tiers.
4. Later: template marketplace with creator rev-share; agency program.

## Pricing (v1 hypothesis — validate)

| Tier | Price | Included |
|---|---|---|
| **Free** | $0 | 1 Instagram static DM automation, website bot with 50 AI replies/mo, CLEO branding |
| **Starter** | $29/mo | 1 channel fully unlocked, 1,000 AI replies, 20 knowledge sources, remove branding on widget |
| **Pro** | $79/mo | All 3 channels, 5,000 AI replies, comment automation, broadcasts, voice notes, integrations, no branding |
| **Business** | $199/mo | 3 workspaces, 15,000 AI replies, API + webhooks, white-label widget, priority support |
| Add-on | $10 / 1,000 extra AI replies | Metered via credits ledger |

Notes: WhatsApp *template* message fees from Meta are passed through at cost (service replies inside the 24 h window are currently free from Meta; **a fee on non-template service messages is slated for Oct 2026** — pricing must keep room for this; see risks). AI COGS per reply ≈ $0.002–0.01 (see architecture doc) → 75–90 % gross margin at these prices.

## Competitors & wedge

| Competitor | Strength | Gap CLEO exploits |
|---|---|---|
| ManyChat | IG automation, flows | Marketer-oriented, flow-builder complexity, weak AI answers, no real KB |
| Chatbase / Chatling | Website RAG bots | Single channel, no IG/WA, developer-flavored |
| Wati / AiSensy | WhatsApp BSP features | Ops/broadcast tools, clunky UX, weak AI, no website/IG |
| Tidio / Crisp | Website chat + inbox | Bolted-on AI, no social automation depth |
| Intercom Fin | Best-in-class AI support | $$$, enterprise, needs a support team to exist |

**Wedge**: one knowledge base + one inbox + three channels, packaged for people who will never read documentation, at $29.

## North-star metrics

- **Time-to-live-bot** < 5 minutes (median, signup → first automated reply capability)
- **Activation**: workspace receives its first real automated reply within 24 h of signup
- **Resolution rate** > 60 % of inbound handled without human
- **Week-4 retention** of activated workspaces > 70 %
- Free→paid conversion > 5 %

## Risks & mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Meta policy shifts (Oct 2026 service-message fees; scoped-AI enforcement; native "Meta Business Agent" competing) | High | Official APIs + scoped-assistant positioning; website widget is platform-independent revenue; pricing headroom for passthrough fees; watch Meta announcements quarterly |
| App review delays (~20 days, rejection resets clock) | High | Submit earliest possible with clean screencasts + test credentials; Phase 1 (website) ships revenue before any review completes |
| Account bans from bad automation | High | Official APIs only, rate pacing under platform caps (~200 DMs/h on IG), opt-in enforcement, quality-rating monitoring with auto-throttle |
| Hallucination destroys owner trust | High | Strict-KB default, price verifier, confidence gate, teach loop; trust is the brand |
| ManyChat/Chatbase add each other's features | Medium | Speed + non-tech UX + unified KB; they carry legacy UI and legacy users |
| WhatsApp-heavy markets are price-sensitive | Medium | Free IG tier grows top-of-funnel cheaply; regional pricing later |
