# Project Hub

One-page personal project launcher: Vue 3 + TypeScript + Vite, npm, Node 24. Styling is plain
CSS; text goes through `vue-i18n`. No UI library, router or store. Do not add dependencies
without a clear need.

## Config first

Everything a maintainer might change lives in `src/config/*.ts` as typed readonly data:
`site.ts`, `categories.ts`, `projects.ts`, `audio.ts`. Every external URL, toggle and asset path
is there and nowhere else, and every tab, project, link and feature has an `enabled` flag.
A tab with zero visible projects disappears. Games always come first; unknown categories go to
Other. Pure rules live in `src/catalog.ts`.

- Add, edit, hide or re-categorise a project or tab → skill `hub-add-project`.
- Refresh a listed project's artwork across the site, README and share preview → skill `hub-refresh-project-media`.
- Change or switch off music and sound effects → skill `hub-audio`.
- Publish → skill `hub-deploy`.

## Assets

- Local, optimised WebP only, in three variants (desktop, tablet, mobile) under `public/images/`.
  No SVG, no remote image/audio/font hotlinks.
- Config paths are relative to the site root without a leading slash (`images/...`,
  `audio/...`); components prefix `import.meta.env.BASE_URL`. Never write `/images/...`.
- Never regenerate or replace authentic photos or screenshots (profile photo, dashboards).
- Optional UI icons (`public/images/ui/*.webp`) must degrade to text when missing.

### Project card artwork

Apply these rules whenever adding, editing or re-categorising a project, and when changing
its artwork or the shared card layout. Use `ProjectArtwork.vue` and shared design tokens.

- Fill the frame to all four edges with the image or a continuous background. Check both
  the source WebP and CSS for stray bars, seams or visible padding. Preserve proportions
  and keep the main subject clear. Avoid stacking a hard-edged image over a blurred copy.
- For immersive cards, compose each crop around the subject and any title. For compact
  cards, use the shared full-frame gradient. Choose `framing` in `src/config/projects.ts`
  to suit the asset. Use `portrait` for a centred portrait with feathered edges and
  `screen` for a wide dashboard with a device rim. Check that the crop removes only
  padding and keeps key content visible. Match the source to the rendered frame. A wide
  mobile card can reuse the tablet WebP when that preserves more detail.
- Inspect the rendered card in the full catalog and filtered to a single result on desktop,
  tablet, phone and foldable layouts, including both orientations and 320px width. Check
  the resting and hover states for clipping. When artwork changes, follow
  `hub-refresh-project-media` for alt text, README screenshots and the share preview.

## UI rules

- 320px and up, no horizontal scroll, ≥ 44px touch targets, semantic links, visible focus.
- Animate only `transform`/`opacity`; honour `prefers-reduced-motion`; hover effects only under
  `(hover: hover) and (pointer: fine)`.
- All dropdown menus, popovers, trigger buttons and individual dropdown items must share a
  consistent visual design language: backgrounds, gradients, borders, corner geometry, shadows,
  interactive animations, hover/pressed/selected/focus states and sound effects. Reuse
  `HudButton.vue`, the shared HUD styles in `src/styles/hud.css` and design tokens; do not
  duplicate markup, CSS, motion or audio logic. Items must retain the trigger's material and
  dimensional quality while keeping the selected state clear. A dropdown composed of framed HUD
  buttons must use a transparent, frameless container; do not draw a second outer rim or panel
  shadow around those buttons. Keep each option's glow on its own slanted HUD silhouette,
  using the same drop shadow and clipped focus light as tabs; reserve sufficient glow clearance
  inside the animated scrollport so its rectangular bounds cannot visibly crop the settled glow.
  Reveal dropdown items downward and retract them upward within a
  stationary clipping viewport; never scale the item geometry or text. Animate from
  the trigger edge, disable interaction during dismissal, honor reduced motion, preserve keyboard
  focus and native dismissal, and verify desktop, phone, tablet and foldable layouts. Apply this
  rule project-wide, not only to the language menu.
- No canvas, particle systems or per-frame JS; clean up every listener, timer and observer;
  pause background work when the page is hidden.

## Workflow

- TDD: failing test first. Pure logic and config import nothing from Vue and never read
  `import.meta.env`, so `node --test` can load them; DOM behaviour goes in Playwright
  (`tests/browser/`). Never weaken or skip a test.
- Gate before every commit: `make verify` (unit tests, build, e2e); `make check-links` after
  touching URLs. `make help` lists all targets.

## Publishing

Publish the site through the release workflow. Manual production deployments and linking a
Vercel project require the owner's direction.

Follow the [Project Hub release notes format](docs/deploy.md#github-release-notes) when using
`$release`.

Release flow: first merge `develop` into `main`; after it is published, merge `main` back into
`develop` (steps in `docs/deploy.md`).

## More

`ARCHITECTURE.md` (structure and boundaries) · `DESIGN.md` (visual system) · `docs/deploy.md`.
