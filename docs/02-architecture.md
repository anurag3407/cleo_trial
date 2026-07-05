# CLEO — Technical Architecture

Opinionated for a 1–3 engineer team: **modular monolith, queue-backed workers, one Postgres**. Every service boundary below is a module first, a microservice only when scale demands.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Monorepo | Turborepo + pnpm, TypeScript everywhere | One language, shared types end-to-end |
| Marketing site | Next.js 15 (App Router) | SEO + the motion-heavy premium site (see 04-frontend) |
| Dashboard | Next.js 15, TanStack Query, Zustand | App-like SPA feel, server components where cheap |
| Widget | **Preact + Vite**, shadow DOM, < 45 KB gz | Must not fight host-page CSS/JS; tiny; framework-agnostic |
| API | **NestJS (Fastify adapter)** | Structured modules, DI, guards — modular monolith discipline |
| Workers | BullMQ consumers (same repo, separate deploy) | Webhook processing, ingestion, crawling, broadcasts |
| DB | **Postgres 16 + pgvector** (Neon), Drizzle ORM | One DB for relational + vectors; RLS tenancy; swap to dedicated vector DB only at scale |
| Cache / queues | Redis (Upstash) | BullMQ, rate limiters, webhook dedup, config hot-cache |
| Object storage | Cloudflare R2 | Uploads, avatars, widget.js CDN (zero egress fees) |
| Auth | Better Auth (email, Google) | Cheap, owned; Clerk is the buy-option if speed > control |
| LLM | Anthropic Claude (router below) | Prompt caching + structured outputs + batch API fit this workload |
| Embeddings | Voyage `voyage-3.5-lite` (cheap) / `voyage-3.5` (quality) | Anthropic-recommended; ~negligible cost per doc |
| ASR (voice notes) | Deepgram or Groq Whisper | Anthropic has no ASR; pick by latency/price at build time |
| Realtime | SSE for widget streaming; Pusher/Soketi for inbox live updates | SSE is trivial + proxy-safe; websockets only where needed |
| Payments | Stripe (metered credits + subscriptions) | Usage ledger → Stripe metered billing |
| Deploy | Vercel (web, app, widget CDN via R2), Railway or Fly.io (api, workers, redis, pg if not Neon) | Boring, cheap, scales past MVP |
| Observability | Sentry + Axiom (logs) + PostHog (product) | Debug Meta webhooks without SSH archaeology |

## Monorepo layout

```
cleobot/
  apps/
    web/        # marketing site (Next.js)
    app/        # dashboard (Next.js)
    api/        # NestJS: REST + webhooks + SSE
    workers/    # BullMQ consumers: messaging, ingestion, crawler, broadcasts, analytics
    widget/     # Preact chat widget → widget.js on CDN
  packages/
    core/       # pure-TS domain logic: automation engine, guardrails, prompts (unit-testable, no IO)
    db/         # Drizzle schema + client + RLS helpers
    ui/         # design system (Tailwind v4 + shadcn-derived components)
    sdk/        # @cleo/js + @cleo/react published to npm
    config/     # eslint, tsconfig, env schema (zod)
```

## System overview

```mermaid
flowchart LR
  subgraph Channels
    WA[WhatsApp Cloud API]
    IG[Instagram Graph API]
    W[Website Widget]
  end
  subgraph Edge
    GW[Webhook Gateway /webhooks/meta]
    API[REST + SSE API]
  end
  subgraph Core
    Q[(Redis / BullMQ)]
    ENG[Automation Engine workers]
    AI[AI Service: Claude router + guardrails]
    ING[Ingestion + Crawler workers]
  end
  PG[(Postgres + pgvector)]
  R2[(R2 storage)]
  D[Dashboard] --> API
  WA -- webhooks --> GW
  IG -- webhooks --> GW
  W -- SSE /v1/chat --> API
  GW -- enqueue --> Q
  API -- enqueue --> Q
  Q --> ENG
  ENG --> AI
  ENG -- send --> WA
  ENG -- send --> IG
  AI --> PG
  ENG --> PG
  ING --> PG
  ING --> R2
  API --> PG
```

## Multi-tenancy & data model

Hierarchy: **workspace → channels → bots → conversations**. Every tenant-owned table carries `workspace_id` with Postgres **RLS** enforced (`SET app.workspace_id` per request); the API never writes a query that could cross tenants.

Key tables (columns abridged):

| Table | Purpose / notable columns |
|---|---|
| `users`, `workspaces`, `memberships` | Auth + tenancy root; membership role (owner/member) |
| `channels` | `type` (whatsapp/instagram/website), encrypted platform tokens, platform ids (phone_number_id, ig_user_id), status, quality_rating |
| `bots` | Per channel (or shared): name, avatar, persona config (tone, language, emoji), reply mode (static/ai/hybrid), fallback_message, strict_kb bool, business_hours |
| `knowledge_sources` | type (file/url/crawl/qa/text), status, r2_key, recrawl_interval |
| `documents`, `chunks` | Parsed text; `chunks.embedding vector(1024)`, `chunks.tsv tsvector` for hybrid search |
| `automations` | trigger (jsonb), conditions (jsonb), actions (jsonb), priority, enabled — see rule schema below |
| `contacts` | Per-channel identity (wa_id / ig_scoped_id / anon cookie), name, labels[], opt_out |
| `conversations` | channel, contact, status (bot/human/closed), last_msg_at, bot_paused |
| `messages` | direction, role (contact/bot/human), content, meta (sources used, confidence, model), platform_msg_id (dedup) |
| `leads` | Captured fields + source conversation |
| `wa_templates` | Synced approved template messages + categories |
| `comment_bank` | Owner-approved public comment phrasings (Instagram) |
| `usage_ledger` | Append-only credit debits/credits per workspace (AI replies metering → Stripe) |
| `webhook_inbox` | Raw event log, idempotency key = platform event id |
| `audit_log` | Who changed what (trust + debugging + compliance) |

Automation rule shape (stored as jsonb, edited by the plain-language builder in the dashboard):

```json
{
  "trigger": { "type": "ig_comment", "post_scope": "any" },
  "conditions": [
    { "field": "text", "op": "contains_any", "value": ["price", "cost"] },
    { "field": "business_hours", "op": "outside" }
  ],
  "actions": [
    { "type": "public_reply", "from": "comment_bank" },
    { "type": "private_dm", "mode": "ai", "opening": "Hey! Here's our pricing 👇" }
  ]
}
```

## Message pipeline (the critical path)

```mermaid
sequenceDiagram
  participant Meta
  participant GW as Webhook Gateway
  participant Q as Queue
  participant E as Engine worker
  participant AI as AI service
  participant PG as Postgres
  Meta->>GW: POST /webhooks/meta (signed)
  GW->>GW: verify X-Hub-Signature-256
  GW->>Q: enqueue raw event (idempotency = platform msg id)
  GW-->>Meta: 200 (immediately, <1s)
  Q->>E: deliver
  E->>PG: upsert contact + conversation, store inbound msg
  E->>E: gates: opt-out? bot paused? human takeover? quiet hours?
  E->>E: match automations by priority
  alt static action
    E->>Meta: send configured reply (via channel adapter)
  else AI action
    E->>AI: context = history window + contact + retrieved chunks
    AI->>AI: Claude reply (cached system prompt)
    AI->>AI: guardrails: confidence gate, price verify, banned topics
    alt passes
      E->>Meta: send AI reply
    else fails
      E->>Meta: send owner fallback message
      E->>PG: flag conversation "needs owner"
    end
  end
  E->>PG: store outbound msg + sources + debit usage_ledger
  E-->>Dashboard: inbox realtime event
```

Rules of the pipeline:
- **Ack fast, work async.** Meta retries on slow/failed webhooks; the gateway only verifies, dedups, enqueues.
- **Idempotency everywhere** — platform message id unique-constraint; retried deliveries are no-ops.
- **24-hour window enforcement lives in the adapter**: WhatsAppAdapter refuses free-form sends outside the customer-service window and requires an approved template instead; InstagramAdapter enforces the same window and **never uses the HUMAN_AGENT tag for automated sends** (humans only — ban risk).
- **Per-tenant rate pacing** (Redis token buckets) under platform caps (IG ≈ 200 automated DMs/h); global circuit breaker per channel if quality rating drops.
- Failures → exponential backoff → DLQ → Sentry alert; conversation flagged in inbox rather than silently dropped.

Widget path: `widget.js` (CDN) → fetch public bot config (edge-cached by `botId`) → anonymous session JWT → `POST /v1/chat` with SSE streaming → same engine, same guardrails, streaming enabled.

## RAG: ingestion & retrieval

**Ingestion** (worker): upload → R2 → parse (pdf-parse / mammoth / readability for HTML) → semantic chunking ~500–800 tokens with overlap → embed in batches (Voyage) → upsert `chunks` (+ tsvector) → status events streamed to the dashboard ("Reading pricing.pdf… 12 things learned").
**Crawler**: sitemap-first, robots-respecting, depth/page caps per tier, scheduled re-crawl diffing content hashes.
**Retrieval**: hybrid — BM25 (`tsvector`) + cosine (pgvector) → merge → rerank (Voyage reranker) → top 4–6 chunks. Filters: workspace + bot's enabled sources.
**Gaps**: every low-confidence or fallback answer logs the question → "Unanswered questions" dashboard → one-click "Teach CLEO" writes a Q&A chunk.

## AI layer

### Model router

| Route | Model | Cost (in/out per MTok) | Used for |
|---|---|---|---|
| Classification: intent, language, handoff detection, comment relevance | `claude-haiku-4-5` | $1 / $5 | Every inbound message (structured outputs via `output_config.format`) |
| Standard AI replies (Free/Starter) | `claude-haiku-4-5` | $1 / $5 | RAG answers with tight prompts |
| Premium replies (Pro+), multilingual, low-confidence retries | `claude-sonnet-4-6` | $3 / $15 | Better reasoning over messy KBs |
| CLEO Copilot (builds bot config from crawled site), weekly KB-gap digests | `claude-opus-4-8` | $5 / $25 | Low volume, quality-critical |
| Analytics/summarization jobs (nightly) | Sonnet via **Batch API** | 50 % off | Non-latency-sensitive |

Model ids verified against Anthropic docs 2026-06. Adaptive thinking off for reply latency (`effort: low`/`medium` on replies); streaming for widget.

### Cost per AI reply (typical: ~400 tok cached system+persona, ~800 tok retrieved, ~300 tok history, ~150 tok out)

| Model | Uncached | With prompt caching (system+persona cached) | 1,000 replies |
|---|---|---|---|
| Haiku 4.5 | ≈ $0.0023 | ≈ $0.0019 | ≈ $2 |
| Sonnet 4.6 | ≈ $0.0068 | ≈ $0.0057 | ≈ $6 |

→ Starter ($29 / 1k replies) ≈ 80–93 % gross margin on AI COGS. Credits ledger meters actual usage.

### Prompt & caching strategy

- Per-bot **frozen system prompt** (identity, guardrails, format rules) + persona block, marked `cache_control: {type: "ephemeral", ttl: "1h"}` for active bots — stable bytes first, volatile content (retrieved chunks, history, message) after the breakpoint.
- No timestamps/UUIDs in the system prompt (silent cache invalidators); business hours state passed in the user turn.
- Multi-turn: conversation prefix breakpoint on the latest turn.
- Verify `usage.cache_read_input_tokens` in metrics; alert if hit-rate drops.

### Guardrails (post-generation, in `packages/core`)

1. **Strict-KB check**: reply must be attributable to retrieved chunks (model returns `sources_used` + `confidence` via structured output); below threshold → fallback message + inbox flag.
2. **Number verifier**: prices/dates/quantities in the reply must appear in retrieved text; mismatch → fallback.
3. **Scope guard**: off-topic/general-assistant requests politely declined (also keeps CLEO inside Meta's scoped-business-AI policy).
4. Banned topics list (per workspace), max length, no links unless from KB, opt-out keywords handled before the model is ever called.

## Meta platform constraints (research pass 2026-07 — re-verify at build)

| Constraint | Consequence for CLEO |
|---|---|
| WhatsApp per-message billing (since Jul 2025); service replies inside 24 h window currently free; **fee on non-template service messages expected Oct 2026** | Bot replies to inbound messages cost $0 from Meta today; roadmap pricing keeps headroom for the Oct 2026 change |
| Embedded Signup v4 + business verification + app review for `whatsapp_business_management` / `whatsapp_business_messaging` | Start business verification week 1; WhatsApp is Phase 3 partly for this reason |
| Quality rating now includes read/response rates; bans for no-opt-in, template misclassification, volume spikes | Rate pacing, opt-in enforcement, template category linting, auto-throttle on rating drop |
| Instagram: professional account **linked to a Facebook Page** still required; `instagram_business_manage_messages` needs App Review past 25 test users | Onboarding wizard must handle the "link a Page" gotcha explicitly; dev-mode testing with test users until review passes |
| 24 h automation window after user interaction; `HUMAN_AGENT` tag (7 d) is human-only — automated use triggers errors/bans | Adapters enforce window; HUMAN_AGENT reserved for the human inbox reply path only |
| ~200 automated DMs/hour/account; no cold outreach | Token-bucket pacing; product never offers cold DM features |
| Third-party AI must be scoped to a business function (no general-purpose assistants) | Scope guard in guardrails; app-review demo shows a scoped business FAQ/booking assistant |
| App review lead time up to ~20 days; rejections reset the clock | Submit with test credentials + screencasts early (roadmap critical path) |

## Security & compliance

- Meta tokens encrypted at rest (KMS envelope), never logged; webhook signature verification mandatory.
- RLS tenant isolation + integration tests that prove cross-tenant reads fail.
- Per-workspace data export & delete (GDPR/DPDP); configurable message retention.
- Widget: anonymous session tokens (signed, short-lived), bot config exposes only public fields, per-IP + per-bot rate limits, prompt-injection hardening (system prompt instructs KB-only; guardrails enforce).
- `audit_log` on all config changes; secrets via Doppler; least-privilege Meta scopes.
- SOC 2 posture deferred; design choices above keep the path open.

## Scaling notes

Stateless API → horizontal; workers scale per queue depth; bot configs hot-cached in Redis with pub/sub invalidation; `messages` partitioned monthly at volume; embeddings per-workspace namespaced by index on `workspace_id`; move vectors to a dedicated store only past ~50 M chunks. Metering is ledger-first (usage_ledger is truth, Stripe follows).

## Local dev

`docker compose up` → postgres+pgvector, redis, minio (R2 stand-in); `ngrok` tunnel for Meta webhooks; seed script creates a demo workspace with a fake salon KB; Meta test numbers + IG test users wired into `.env.example`.
