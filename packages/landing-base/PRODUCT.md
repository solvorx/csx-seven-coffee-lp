# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two layers. Primary: the AI agent/session that runs the `crear-landing` skill — it reads a
reference image and a business's raw facts, then only chooses design tokens (style, palette,
typography, density, section order) and writes copy; it never writes HTML or CSS by hand.
Secondary, indirect: the end visitors of each generated `client-*` site — customers of small
local businesses in Paraguay deciding whether to contact, visit, or buy.

## Product Purpose

A shared Next.js component/design-system package that turns a reference image plus a business's
real facts into a complete, accessible, contrast-audited landing page in one AI-driven session —
without hand-written HTML/CSS, without a CLI, and without an API key. Success is a generated
client site that parses `ClientSchema`, passes `npm run check` (shape validation + WCAG 4.5:1
contrast audit), and reads as on-brand for that one business.

## Positioning

Unlike AI page builders that regenerate markup per site, structure here is frozen in tested React
section components (`components/registry.ts`); the model only ever picks tokens and writes copy,
constrained by closed Zod enums (style, density, font pair, icon), so nothing unrenderable or
off-system can ship. Contrast is guaranteed by construction and mechanically re-checked, not by
manual review.

## Operating Context

Consumed by `client-*` Next.js apps via `next-config.ts`'s `withLanding()`
(`transpilePackages`, since Next has no Nuxt-style layer inheritance). `preview/` renders every
section under the currently active style as a design-review bench, with verified `client.json`
presets per style in `preview/presets/`. `scripts/generate-theme.ts` runs in each client's
predev/prebuild to emit `theme.generated.css` and `fonts.generated.ts` (self-hosted
`next/font/google`, CLS 0). `scripts/check-contrast.ts` (`npm run check`) is the CI-shaped gate:
parses the schema, then audits contrast, exiting 1 on any failure.

## Capabilities and Constraints

Three styles today — `glass`, `clay`, `minimal` — defined in `schema/styles.ts` plus a CSS file
per style under `styles/styles/`, each re-skinning nine shared classes (`.card`, `.btn`,
`.icon-badge`, `.section`, …). Twelve section types in the registry (hero, proof, features, steps,
menu, catalog, gallery, testimonials, pricing, faq, cta, footer). No Tailwind (dead config in the
prior Nuxt project, never migrated). No CSS Modules — hashed class names would break the cascade
specificity the style-override system depends on (`[data-style='glass'] .card` must always win
without load-order tricks). `output: 'export'` in every app: static only, no server. Geometry
(radius, shadow, blur) is fixed per style and is never AI-chosen — only palette, gradient (for
glass), font pair, and density are. Zod pinned to `^3.23.8` (not upgraded to 4, to avoid
conflating a framework migration with a validator migration).

## Brand Commitments

None of its own — landing-base is the shared substrate, deliberately unbranded. Per-client brand
marks (e.g., `client-kafea`'s five-stripe menu rule sampled from their printed menu) live in that
client's own scoped CSS layer (`[data-brand='…']`), never here.

## Evidence on Hand

`client-kafea/` is the first real (non-demo) client — real hours, address, PDF-sourced menu (33
items / 6 categories), real photos and logo, and hand-prepared line-art decorations. It is the
reference for what "real client data" and the three levels of per-client customization
(`client.json`, brand CSS sheet, composed children) look like in practice.

## Product Principles

1. Structure is frozen, theme is generated — the model chooses tokens, never markup.
2. Contrast and accessibility are enforced mechanically (`npm run check`), not by taste or review.
3. Every enum is closed (style, density, font pair, icon) so nothing unrenderable ships.
4. Style (geometry, surface, depth) and content (palette, copy, sections) are separate axes —
   adding a style never touches a component.
5. Each client is fully static and independently deployable; nothing at runtime depends on
   another client's build.

## Accessibility & Inclusion

WCAG contrast ≥4.5:1 enforced by `check-contrast.ts`, transparency-aware (for `glass`, composes
the translucent surface over every gradient stop and reports the worst case rather than comparing
against a nominal hex that no pixel actually shows). 44px minimum touch target on everything
tappable. Visible `:focus-visible`. `prefers-reduced-motion` and `prefers-reduced-transparency`
respected, with opaque fallback colors computed from the glass composited over its lightest stop
(not hardcoded). SVG icons only from a closed set (`schema/icons.ts`) — never emoji, which vary by
OS, ignore brand color, and get read aloud by their Unicode name.
