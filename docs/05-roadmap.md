# CLEO — Build Roadmap

Ordering principle: **revenue before review-gated channels.** The website widget needs no Meta approval — it ships first and funds/validates while Instagram and WhatsApp clear Meta's pipeline (~20-day app review; rejections reset the clock).

## Critical path started week 1 (parallel to all phases)

- [ ] Meta developer app created; **business verification** submitted (slowest external dependency)
- [ ] Domain, brand assets, `cleo.bot` (or equivalent) + `cdn.cleo.bot`
- [ ] Anthropic + Voyage + Stripe accounts, spend alerts on all
- [ ] Draft app-review screencasts checklist (clean demo workspace, test credentials, scoped-assistant narrative)

## Phase 0 — Foundations (wk 1–2)

Monorepo scaffold (Turborepo, packages/config, CI), Postgres + Drizzle schema v1 + RLS tests, auth + workspaces, BullMQ skeleton, deploy pipelines (Vercel + Railway), Sentry/Axiom/PostHog wired. Marketing site v1: hero act + pricing + waitlist (full Night Shift build continues in parallel).
**Exit:** signup → workspace → deployed on real domains.

## Phase 1 — Website channel = first revenue (wk 3–6)

Knowledge pipeline (upload/paste/URL/crawl → chunks → hybrid retrieval), CLEO Copilot onboarding (crawl → draft bot → playground), widget (Preact, SSE streaming, theming, snippet + install detection), guardrails v1 (strict-KB, number verifier, confidence gate), basic inbox (read + reply + pause), Stripe billing + credits ledger, hosted bot link (`cleo.bot/c/…`).
**Exit:** stranger signs up, pastes URL, installs widget, gets real customer answers; can pay. **Public launch #1** (PH/X) end of wk 6.

## Phase 2 — Instagram (wk 6–10, overlaps)

OAuth connect + pre-flight checklist UX, webhook ingestion, static DM auto-replies (**free tier**), AI DM replies, comment automation (keyword → public reply from comment bank + private DM), story replies, rate pacing + quality monitoring, **App Review submission wk 7** with screencasts (runs in dev mode with test users until approved).
**Exit:** comment-to-DM funnel works on a real creator account; review approved. **Launch #2** targeted at creators.

## Phase 3 — WhatsApp (wk 10–14)

Embedded Signup flow, message webhooks + 24 h window logic, static/AI/hybrid reply modes + rules builder, template sync + broadcasts with cost preview, voice-note transcription, opt-out handling, owner-notification via WhatsApp.
**Exit:** salon test cohort (5–10 real businesses) running daily on WhatsApp. **Launch #3.**

## Phase 4 — Compounding (wk 14+, priority by data)

Unified inbox v2 (assignment, notes, mobile PWA push), analytics v2 + ROI reporting, templates gallery per vertical, integrations (Zapier/webhooks, Cal.com booking, Shopify), agency workspaces + white-label, visual flow builder (only if rule sentences prove insufficient), i18n dashboard.

## Launch checklist (every public launch)

Load test webhook path (Meta retry storms) · guardrail red-team pass (prompt injection, price hallucination, off-scope requests) · RLS cross-tenant test suite green · billing edge cases (over-limit, failed card) · status page + on-call alerting · privacy policy / ToS / DPA · demo video + docs site.

## Budget guide (early)

| Item | $/mo |
|---|---|
| Infra (Vercel + Railway/Neon/Upstash + R2) | 50–150 |
| LLM COGS | ~$2–6 per 1k AI replies (scales with revenue; see architecture doc) |
| Tools (Sentry, PostHog, Axiom free tiers → ~50) | 0–50 |
| Domains, email | ~10 |

Biggest non-cash cost: Meta review iterations — budget 2 submission cycles per permission set.

## Open decisions (revisit before Phase 1 ends)

1. Better Auth vs Clerk (speed vs cost) — decide during Phase 0 scaffold.
2. ASR vendor for voice notes (Deepgram vs Groq Whisper) — decide in Phase 3.
3. Regional pricing + Razorpay (India) — after first 100 customers' geography is known.
4. Verify the Oct 2026 Meta service-message fee announcement before locking Pro-tier pricing.
