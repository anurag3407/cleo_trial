# CLEO — Marketing Site Design Direction & Frontend Spec

Goal: a site that reads as a **$1M agency build** — not through decoration volume, but through one unforgettable narrative device executed with discipline.

## Concept: **NIGHT SHIFT**

CLEO's entire value proposition is a time of day: *the messages that arrive when you can't answer.* So the page **is** a night. It opens at 3:07 AM in deep ink-blue darkness — a phone glows, a customer asks about pricing, CLEO answers. As the visitor scrolls, the sky behind the page moves through pre-dawn violet to daybreak, and the story moves with it: more messages handled, a booking taken, a lead captured. The final section is full morning light: *"9:02 AM — you pick up your phone. Everything's already done."* Sign-up CTA sits in the daylight.

The scroll journey **encodes the product truth** (24/7 coverage) instead of decorating it — structure as information. It also gives the site a premium property no template has: a continuous, orchestrated background world rather than stacked gray sections.

### Design decisions & self-critique (what was rejected)
- **Rejected: obsidian + gold "Egyptian luxe."** Cleopatra-kitsch risk, and near-black + single metallic accent is the stock "premium AI dark mode." 
- **Rejected: cream + high-contrast serif + terracotta.** The current default AI-generated look.
- **Kept the pun where it's smart, not literal:** the display face is a **slab serif — the type classification literally called "Egyptian."** CLEO's Egyptian-ness lives in typography trivia, not in gold ornament.
- **Night Shift survives the critique** because the darkness is *narrative* (it's 3 AM, and it doesn't stay dark), the palette is a multi-tone sky gradient rather than black + one accent, and the signature moment is unreproducible by a template.

## Design tokens

### Color — "sky clock" palette
| Token | Hex | Role |
|---|---|---|
| `night` | `#101423` | 3 AM base — deep ink-indigo (never pure black) |
| `night-2` | `#1A2138` | Elevated surfaces at night |
| `dusk` | `#7C6BA8` | Pre-dawn violet — section transitions, secondary accents |
| `dawn` | `#F2A25C` | Sunrise apricot — primary accent, CTAs, the sun itself |
| `dawn-deep` | `#E0704A` | Hover/active on dawn, small highlights |
| `day` | `#FBF7EF` | Morning-light background (final sections, dashboard base) |
| `ink` | `#1E1B16` | Text on day |
| `moon` | `#E8ECF7` | Text on night; also the moon disc |
| `signal` | `#8FD6B4` | Chat "delivered/online" semantics only — never decorative |

Gradients are staged per scroll act (night → dusk → dawn → day) via CSS custom properties scrubbed by GSAP — the page background is one continuous animated sky.

### Type
| Role | Face | Notes |
|---|---|---|
| Display | **Besley** (slab/Clarendon revival; alternates: Bespoke Slab, Roslindale if budget) | The "Egyptian" — used huge and sparingly; tight leading, -2% tracking; italic for time stamps in headlines |
| Body / UI | **Switzer** (Fontshare) | Neutral-warm grotesk that isn't Inter; 16/24 base |
| Data / timestamps / code | **Spline Sans Mono** | Chat metadata, snippet blocks, the persistent clock |

Scale: 12 / 14 / 16 / 20 / 28 / 40 / 64 / 96 / 144 (display only). Fluid via `clamp()`.

### Space & shape
4-px grid; section rhythm 160 px desktop / 96 px mobile. Radius: 20 px on chat bubbles and cards (message-bubble DNA), 8 px on controls, **0 on the sky** — the world isn't a card. 12-col grid, max-w 1280, generous 96-px outer gutters on desktop. Subtle film grain (3% opacity) over night sections only.

### Signature element
**The Clock.** A small fixed mono timestamp (top-right, e.g. `03:07`) ticks forward as you scroll — it *is* the scroll progress indicator. Section headlines reference it ("03:41 — a customer in a different timezone"). At the final CTA it reads `09:02`. Cheap to build, impossible to forget, and it makes the scrollbar itself narrative.

## Site blueprint (single landing page + support pages)

| # | Act / section | Content & copy (draft) | Background state |
|---|---|---|---|
| 1 | **Hero — 3:07 AM** | Giant display: "While you were sleeping." Sub: "CLEO answers your WhatsApp, Instagram and website — trained on your business, live in five minutes." Phone frame center-stage: a real message thread types itself ("hi, do you have anything for tomorrow 10am?" → CLEO books it). CTAs: `Hire CLEO — free` / `Watch the night ▷` (45-s film). Moon high in the sky, stars drift (parallax). | `night` |
| 2 | **Logos / proof strip** | "Answering for 400+ businesses" + monochrome logos, slow marquee. | `night` |
| 3 | **The night, in messages** | 3 pinned vignettes as you scroll: 03:41 IG comment "PRICE?" → public reply + DM fires; 05:12 WhatsApp voice note → transcribed → answered; 06:30 website visitor → lead captured. Each is a device frame with real UI, timestamped. | `night → dusk` |
| 4 | **How you hire her — 3 steps** | Horizontal-scroll pinned sequence: 1 "Show CLEO your business" (drop a URL — crawl animation), 2 "Choose her channels" (three toggles flip on), 3 "Watch her work" (inbox fills). Step numbers justified: it *is* a sequence. | `dusk` |
| 5 | **Live playground** | "Try her on *your* business right now." Input: website URL → real crawl → embedded CLEO answers questions about *the visitor's own site*. (Rate-limited, cached, degraded gracefully to a demo salon.) This section converts. | `dusk → dawn` |
| 6 | **Channels triptych** | Three tall cards (WhatsApp / Instagram / Website), device UI in each, hover tilts + channel-specific micro-demo. Feature bullets in plain language. | `dawn` |
| 7 | **Trust** | "She never guesses." Strict-mode explainer with an interactive toggle: ask an off-KB question, watch CLEO hand off instead of hallucinating. Sources-shown screenshot. | `dawn` |
| 8 | **Pricing** | 4 tiers, annual toggle, "replies" meter explained in one sentence. Free tier headlined: "Instagram auto-replies. Free forever." | `day` |
| 9 | **FAQ — answered by CLEO** | The FAQ *is* a CLEO widget preloaded with CLEO's own KB. Static crawlable transcript beneath for SEO. | `day` |
| 10 | **Finale — 9:02 AM** | Morning light, sun fully risen. "You slept. CLEO didn't." Recap numbers from the night (14 conversations · 3 bookings · $412). CTA `Hire CLEO — free`. Footer: massive Besley wordmark, sitemap, socials. | `day` |

Support pages: /pricing, /channels/[whatsapp|instagram|website] (SEO), /templates (recipe gallery), /blog, /legal.

## Motion spec

Stack: **Lenis** (smooth scroll) + **GSAP ScrollTrigger** (sky scrub, pinned acts, clock) + **Framer Motion** (component micro) + **SplitType** (headline masks). No Three.js by default — the sky is layered CSS gradients + SVG moon/sun + canvas stars (2D, cheap); revisit R3F only if the team wants a 3D moon.

| Element | Animation | Trigger | Duration / ease |
|---|---|---|---|
| Sky background | CSS var gradient scrub night→day | ScrollTrigger scrub (whole page) | scrub 1.2 |
| Clock `03:07 → 09:02` | Mono digits roll (odometer) | Scroll progress | continuous |
| Moon → Sun | Arc across viewport, swap at dawn with soft bloom | Scrub | continuous |
| Hero headline | Line-mask rise, 60 ms stagger | Load | 900 ms, `expo.out` |
| Hero chat thread | Bubbles spring in sequence, typing indicator first | Load +1 s, loops every 14 s | spring(1, 80, 12) |
| Vignette frames | Pin + parallax content, timestamp counts up | Enter viewport | scrub |
| 3-step act | Horizontal pin, steps slide, progress line draws | Pin 300vh | scrub 0.8 |
| Cards (channels) | Hover: 3° tilt + shadow lift + inner demo plays | Hover / focus | 250 ms `power2.out` |
| CTAs | Magnetic (±8 px) + dawn-gradient sheen sweep | Hover | 400 ms |
| Numbers (finale) | Count-up once | Enter 60 % | 1.2 s `expo.out` |
| Section copy | Fade-rise 24 px, 80 ms stagger | Enter 70 % | 600 ms |

Rules: transforms + opacity only (compositor-safe); pinned sections ≤ 300 vh; **`prefers-reduced-motion`: sky becomes static dawn, all scrub/pin disabled, content fully readable**; mobile: no pinning, sky still transitions per-section (cheap), chat animations kept (they're the product).

Performance budget: LCP < 2.0 s (hero headline is text — animates after paint), CLS 0, JS < 180 KB gz on landing (GSAP+Lenis ≈ 60 KB), fonts preloaded + `font-display: swap` with metric-matched fallbacks, stars canvas idle-until-visible. Lighthouse ≥ 95 across the board.

## Copy voice

Second person, present tense, concrete ("3 bookings taken", never "boost engagement"). CLEO is "she" and acts ("CLEO answers", "CLEO learned this"). No AI-industry vocabulary on the landing page — the word "RAG" never appears. Buttons say what happens: `Hire CLEO — free`, `Watch the night`, `Try it on your site`.

## Dashboard design system (apps/app + packages/ui)

Daylight counterpart of the site — the dashboard lives at `day`/`ink` (calm, readable workspace), with `dawn` as the single action color and `night` reserved for the inbox's "CLEO is answering" states and phone-frame previews.

- Base: Tailwind v4 + shadcn-derived components restyled with the tokens above; Switzer UI, Besley only for page titles and empty-state headlines; Spline Sans Mono for numbers/timestamps.
- Chat/preview components share one `<PhoneFrame channel>` primitive (used in wizards, automations, marketing site — build once).
- Celebration moments (first install ping, first automated reply, review passed): confetti in `dawn`/`dusk`/`signal`, 1.5 s, once per event.
- Empty states illustrated with the night-sky motif (moon + single message bubble) — brand carries through.
- Density: comfortable default; inbox has a compact toggle. Focus rings `dawn`, 2 px. Dark mode: reuse `night` tokens (already designed).

## Widget theming (apps/widget)

Shadow-DOM styles from CSS vars: `--cleo-accent` (auto-picked from customer's site at onboarding), `--cleo-radius`, `--cleo-font` (system stack default — never load fonts into someone's site), position, launcher (bubble / bar / custom icon). "Powered by CLEO ⚡" footer on free/starter — links with UTM (growth loop). Bundle < 45 KB gz, zero dependencies leaked to host page.

## Build stack (apps/web)

Next.js 15 App Router · Tailwind v4 · GSAP + ScrollTrigger + Lenis · Framer Motion · SplitType · MDX blog · OG images generated per page (satori) with the clock motif · Vercel. Analytics: PostHog + scroll-depth on the acts (does anyone reach dawn? — tune pacing from data).
