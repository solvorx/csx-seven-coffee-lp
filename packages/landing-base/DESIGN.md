---
name: Landings Component Foundry
description: Shared Next.js landing-page design system — frozen structure, three swappable finish styles, palette resolved per client
rounded:
  glass: "24px"
  clay: "28px"
  minimal: "6px"
spacing:
  tight: "3rem"
  normal: "5rem"
  airy: "7rem"
---

# Design System: Landings Component Foundry

## Overview

**Creative North Star: "The Component Foundry"**

One mold, many alloys. `landing-base` casts every client landing from the same fixed set of
section components (`components/registry.ts`) and the same nine shared classes (`.card`, `.btn`,
`.icon-badge`, `.section`, …). What changes per client is the alloy poured into that mold: a
five-role color palette, one of ten curated Google Font pairs, a density setting, and — the one
decision with real structural weight — which of three finish styles (`glass`, `clay`, `minimal`)
the whole page is cast in. The AI generating a client site never touches markup or CSS; it only
selects tokens from closed Zod enums, so nothing unrenderable, off-system, or illegibly-contrasted
can reach production.

This is deliberately not a single-brand design system with one fixed palette. It is a system of
three coherent finish languages, each internally consistent, sharing one skeleton. Colors and
typography are described below as the *roles* and *closed option sets* every client resolves, not
as fixed swatches — there is no landing-base-level palette to swatch.

**Key Characteristics:**
- Structure is frozen (15 section components); only tokens vary.
- Three finish styles, each committing to one elevation regime — never mixed within a style.
- Geometry (radius, border, shadow, blur) belongs to the style, never to the AI's choice.
- Contrast is audited by construction (`npm run check`), against the actual composited color, not
  the nominal one.

## Colors

No fixed palette — every client supplies its own five-role palette, validated as 6-digit hex by
`schema/theme.ts` and audited for ≥4.5:1 contrast by `check-contrast.ts` before it ships.

### Roles
- **bg**: page canvas color. Painted on `<html>`, not `<body>`, so it never sits above a
  `z-index: -1` decorative backdrop.
- **surface**: card/panel background. In `glass`, this is the color composited translucently over
  the gradient, not painted solid.
- **primary**: the single brand accent. Drives CTAs, eyebrows, numerals, and (in `minimal` only)
  nothing else — everything not a call to action stays neutral.
- **text** / **muted**: body ink and secondary ink.
- **gradient** (3 stops, glass styles only): the full-bleed animated backdrop `glass` renders
  behind translucent surfaces. Optional in the schema — `clay` and `minimal` have solid surfaces
  and never load it.

### Named Rules
**The Measured-Contrast Rule.** `--c-on-primary` (the text color placed on top of `primary`) is
never assumed white — it's chosen by comparing WCAG contrast of white vs. near-black against the
actual primary hex, so a light brand color still gets legible on-primary text.

**The Worst-Stop Rule.** A `glass` surface's real backdrop is the gradient it's composited over,
which changes across a single card. `auditContrast()` composites `surface` onto *every* gradient
stop and reports the worst-case ratio; grading against the nominal `surface` hex would pass
combinations no pixel on screen actually renders.

## Typography

Ten curated Google Font pairs, selected by a closed `fontPairId` enum — never a literal family
name:

`inter-inter` · `space-inter` (Space Grotesk / Inter) · `fraunces-inter` (Fraunces / Inter) ·
`dm-dm` (DM Serif Display / DM Sans) · `archivo-ibm` (Archivo Black / IBM Plex Sans) ·
`sora-manrope` (Sora / Manrope) · `playfair-source` (Playfair Display / Source Sans 3) ·
`unbounded-inter` (Unbounded / Inter) · `fredoka-nunito` (Fredoka / Nunito) ·
`baloo-dm` (Baloo 2 / DM Sans).

**Character:** the set spans from restrained system-adjacent pairings (`inter-inter`) through
editorial serif display (`playfair-source`, `dm-dm`) to rounded/friendly display faces
(`fredoka-nunito`, `baloo-dm`, `unbounded-inter`) — enough range to match a style + business
without ever risking a family that doesn't exist on Google Fonts.

### Hierarchy
Fluid `clamp()` scale, shared across styles (`base.css`): `--text-sm` 0.875rem through
`--text-4xl` `clamp(2.25rem, 1.6rem + 3.2vw, 4rem)`. Body never drops below 1rem — below 16px iOS
zooms on input focus.

### Named Rules
**The No-Free-Text Rule.** The model picks a `fontPairId`, never a family string. An invented
family ("Neue Haas Grotesk") would silently 404 against `next/font/google`, which requires the
loader as a literal import — resolved at build time by `generate-theme.ts` / `fonts.generated.ts`.

## Layout

Container: `max-width: 72rem` (`.container`), or `48rem` narrow (`.container-narrow`), centered.
Section vertical rhythm is one of three density steps, applied as `--space-section`: `tight`
3rem, `normal` 5rem, `airy` 7rem — horizontal padding fixed at `1.5rem`. Mobile CTAs (`.btn`) go
full-width under `30rem` — the easiest touch target to hit on a small screen.

## Elevation & Depth

Hybrid by design: each finish style commits to exactly one elevation regime rather than mixing
regimes within a page.

| Style | Regime | Shadow |
|---|---|---|
| `glass` | Ambient / floating | `0 8px 32px rgb(0 0 0 / 0.18)` — diffuse and low; the glass floats, it never presses down hard. |
| `clay` | Lifted / tactile | Dual shadow derived from `--c-surface` via `color-mix()` (dark bottom-right to lift, light top-left to simulate light) — never a fixed gray, so it reads correctly on any pastel palette. |
| `minimal` | Flat | `none`. Separation comes from the 1px border and whitespace alone — "fewer ornaments" is literal here. |

### Shadow Vocabulary
- **glass — card/section** (`box-shadow: 0 8px 32px rgb(0 0 0 / 0.18)`): the one shared elevation value; blur (`--glass-blur: 18px`) is a separate, opt-in layer (see below), not part of this shadow.
- **clay — card** (`10px 10px 24px color-mix(…, black 16%), -8px -8px 20px color-mix(…, white 50%)`): the base elevated surface.
- **clay — icon-badge / button** add an *inset* pair on top of the outer pair, simulating internal relief ("inflated like clay"); `:active` inverts the inset shadow and nudges `translateY(1px)` — the material visibly depresses.
- **minimal**: none, by rule.

### Named Rules
**The Blur-Is-Rationed Rule.** `backdrop-filter` is opt-in per element (`.glass-blur`), never
implicit on `.card`, and reserved for at most four elements per page (hero, proof bar, featured
plan, closing CTA) — it's the top jank generator on mid-range Android, and a landing page has
10+ repeated cards that must not pay that cost.

**The Degradation-Is-Computed Rule.** Without `backdrop-filter` support, or under
`prefers-reduced-transparency`, glass surfaces switch to `--glass-surface-solid` — a color
*computed* as the glass composited over the gradient's lightest stop (what the glass already
visually reads as), never a guessed flat fallback.

## Shapes

| Style | Radius | Border | Form language |
|---|---|---|---|
| `glass` | 24px | 1px | Soft, floating rectangles; borders are luminous (`color-mix` on `--c-text`), not structural. |
| `clay` | 28px | 0px | Very rounded, borderless — depth comes entirely from the dual shadow; on a 48px icon-badge this nearly reads as a blob. |
| `minimal` | 6px | 1px | Barely-rounded; corners exist but never call attention to themselves. |

## Components

Every component is a Server Component except four. `HeroSplit`, `GalleryGrid` and
`MenuCategories` need `'use client'` for a defensive pattern: hiding a 404'd image without a
broken-icon flash by checking `naturalWidth` on mount instead of trusting `onError` alone.
`SiteHeader` needs it for the mobile nav toggle (below) — a button with real state, not something
CSS alone can do accessibly. `GalleryGrid` carries both reasons at once: the defensive pattern for
its thumbnails, plus its own state for the lightbox (below).

### Buttons
- **Shape:** style radius (24 / 28 / 6px), `min-height: 44px` always (the touch-target floor).
- **Primary (`base.css` shared):** `background: var(--c-primary)`, computed on-primary text,
  `600` weight heading font.
- **Per-style treatment:** `glass` adds a solid colored glow shadow (the CTA stays opaque —
  translucency would undercut the one element that most needs contrast); `clay` adds the dual
  inset relief and a pressed state; `minimal` mutes hover to `opacity: 0.82` with no transform or
  filter — "quieter interaction" is a rule here, not an omission.
- **Outline variant:** transparent/neutral by default; `glass` gives it its own translucent
  surface; `clay` renders it "sunken" (inset shadow only, no outer lift) to visually rank it below
  the primary action; `minimal` keeps it in neutral ink, never brand color.

### Cards
- **Corner style:** matches the style's radius token.
- **Background:** `var(--c-surface)` solid in `clay`/`minimal`; `var(--glass-surface)`
  (surface color-mixed to 14% alpha) in `glass`, with a 1px luminous top edge (`::before`
  gradient) simulating light catching the edge of the glass.
- **Shadow strategy:** see Elevation & Depth.
- **Border:** `clay` has none (`--border-w: 0`); the other two use `--border-w: 1px` in
  `var(--c-border)` (glass: `var(--glass-border)`).

### Icon badges
48px circle. `glass`: translucent surface + luminous border, same recipe as cards. `clay`: tinted
fill (`primary` mixed 22% into surface) plus the same inset/outset dual-shadow relief as buttons.
`minimal`: outline-only, no fill — the icon carries the color, not a badge behind it.

### The accent hook (`.menu-rule`)
A signature, brand-scoped component: the short colored bar under a menu category heading. It
defaults to a plain bar in `--c-primary`, but is the one place a client is expected to override
with a real graphic identity — e.g. a five-stripe rule sampled from a client's printed menu — via
that client's own `[data-brand='…']` CSS layer, never by editing the shared component.

### Mobile nav
Below 48rem, `SiteHeader`'s nav collapses behind a 44px icon button (hamburger / `x`, swapped by
state) instead of wrapping section links onto a second line — on a phone, four or five links plus
a social link never fit in one row, and a wrapped row was adding 3rem+ of header height before any
page content appeared. The panel opens as a second row of the same flex header (`flex-basis:
100%`), not a portal or an overlay — no `position: fixed`, no scroll lock needed, since it pushes
content down rather than covering it. Escape closes it, and so does tapping any link inside; focus
never gets stranded because nothing here uses a portal.

### Gallery lightbox
Every tile in `gallery.grid` is a button, not a bare `<img>` — click or tap opens that photo full
size over a solid dark scrim (`rgb(0 0 0 / 0.88)`), with Anterior/Siguiente arrows when the gallery
has more than one image. Deliberately *not* `.glass-blur` or any `--c-*` token: a lightbox's job is
maximum legibility for the one photo on screen, not matching the host page's palette, and it has to
look and behave identically in `glass`, `clay` and `minimal`. Escape, a click on the scrim, or the
close button dismiss it; arrow keys step between photos; Tab cycles only the lightbox's own 2–3
buttons while it's open (a hand-rolled trap — not worth a dependency for that few focusable
elements); closing returns focus to the tile that opened it, and body scroll locks while it's open
so a mobile swipe doesn't move the page underneath. The fade-in respects `prefers-reduced-motion`
via the same blanket rule as everything else (`base.css`), no separate override needed.

This exists because a 3:4 grid tile is sized to browse a photo, not to read one — a menu-page scan
or a dense flyer (see `client-vincent-cafe`'s "Nuestra Shop") needs to open large to actually be
useful, and the same click-to-enlarge is free for every other gallery too.

## Do's and Don'ts

### Do:
- **Do** compute `--c-on-primary` by measured contrast — never assume white text on a light primary.
- **Do** audit `glass` surfaces against every gradient stop, not the nominal surface hex.
- **Do** ration `backdrop-filter` to at most four elements per page.
- **Do** keep every tap target ≥44px and every interactive element's `:focus-visible` outline
  visible (`3px solid var(--c-primary)`, `3px` offset).
- **Do** respect `prefers-reduced-motion` and `prefers-reduced-transparency` with *computed*
  opaque fallbacks, not guessed ones.
- **Do** use only the closed SVG icon set (`schema/icons.ts`) — never emoji, which vary by OS,
  ignore brand color, and get read aloud by their Unicode name.

### Don't:
- **Don't** let the AI choose radius, border width, shadow, or blur — those are locked to the
  style definition (`schema/styles.ts`), never exposed as a client-facing token.
- **Don't** use CSS Modules or `<style scoped>` for shared classes — hashed or scoped selectors
  match the specificity of a `[data-style='…'] .card` override, and the tiebreak falls to load
  order instead of a reasoned rule. Shared defaults live in global `base.css` at one-class
  specificity precisely so a style override always wins deterministically.
- **Don't** invent a font family string — `fontPairId` is a closed enum resolved at build time.
- **Don't** add a fourth `backdrop-filter` element to a `glass` page without removing one first.
