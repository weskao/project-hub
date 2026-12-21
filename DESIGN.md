---
name: Project Hub — Modern Ice Blue
description: A cinematic personal project launcher. Deep navy space, one light ice-blue accent, and a restrained sci-fi HUD shape language.
colors:
  page: "#080e18"
  navy-800: "#0d1826"
  navy-700: "#14243a"
  navy-600: "#1b3350"
  text: "#f2f7fd"
  text-muted: "#afbfcd"
  text-dim: "#96acc0"
  accent: "#9ed7ff"
  accent-strong: "#5eb2ec"
  selected-edge: "#7ce8ff"
  warm-cue: "#ffc47d"
  on-accent: "#06192b"
typography:
  display: "Instrument Serif" (English) · "Noto Serif TC" (Traditional Chinese)
  body: Inter, "PingFang TC", "Noto Sans TC", system-ui, sans-serif
  mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace
---

# Design

Every value below lives in `src/styles/tokens.css`. Components use the custom properties and never
a raw colour, size, duration or easing. Change the look there, not in a component.

## Overview

The hub is a launcher, so the artwork is the hero and the interface stays quiet around it. The page
is a deep navy space with slow light in it. Controls are dark translucent plates with cut corners
and a thin ice-blue rim, like a game HUD drawn by an editorial designer. Glow is an accent that
marks one thing at a time (the selected tab, the hovered card); it is never a fill.

Rules that keep it from looking generated:

- One bright action per card type: the ice plate is for "play", everything else is a dark plate or
  a text link.
- Games get large immersive cards; the profile and other work get compact ones. Sections are not a
  uniform grid.
- Release versions sit on a quiet line of text. Section headers pair the title with a short kicker.

## Colors

| Role | Token | Value |
| --- | --- | --- |
| Page | `--page` | `#080e18` |
| Plate (control surface) | `--plate`, `--plate-hover`, `--plate-selected` | translucent navy, brighter per state |
| Text | `--text` / `--text-muted` / `--text-dim` | `#f2f7fd` / `#afbfcd` / `#96acc0` |
| Accent (ice) | `--accent` | `#9ed7ff` |
| Selected edge and brackets | `--edge-selected`, `--bracket` | `#7ce8ff` |
| Warm cue | `--underline-warm` | `#ffc47d` |
| Text on the ice plate | `--text-on-ice` | `#06192b` |

Ice blue is the only accent. Cyan appears only on the selected control. A thin warm underline
marks the selected tab.
Computed WCAG contrast against the lightest background stop (`#193c59`): text 10.6:1, muted 6.1:1,
dim 4.9:1, accent 7.4:1; text on the ice plate is at least 10:1. The watermark and light layers
stay at or under 10% opacity so those numbers hold.

## Typography

- Display (`--font-display`): Instrument Serif for English and Noto Serif TC for Traditional
  Chinese headings. The local Chinese font covers the current heading glyphs and uses system
  serif fallbacks for other characters.
- Body (`--font-body`): a neutral sans with Traditional Chinese fallbacks.
- Mono (`--font-mono`): small uppercase labels such as kickers and the version.
- Display fonts are served with the site. Body and mono text use system font stacks.
- Sizes are `rem` or `clamp()`; the page title scales from 2.5rem to 4.5rem.
- Labels are never fixed-width: tabs and controls wrap, so text 40% longer still fits.

## Shape language

- **Cut corners.** Every plate is chamfered at the top-left and bottom-right with `clip-path`.
  Sizes: `--cut-xs` (toggles), `--cut-sm` (tabs, buttons, search), `--cut-md`, `--cut-lg` (cards).
- **Edge light.** A 1px rim (`--edge`) drawn as an even-odd ring, with a faint diagonal sheen.
  It brightens on hover and turns cyan when selected.
- **Selected tab.** Brighter plate, cyan rim, two cyan corner brackets on the uncut corners, a
  soft inner glow from below, and the warm underline.
- **The kit** is in `src/styles/hud.css`: `.hud-plate`, `.hud-button`, `.hud-tab`, `.hud-toggle`,
  `.hud-link`, `.hud-press`, `.hud-dropdown-menu`, `.hud-dropdown-item`. A plate is tuned with `--cut`, `--plate-fill`, `--plate-image` and
  `--plate-edge`. New controls reuse these classes; they do not draw their own corners.
- **Dropdowns.** Each option is a shared HUD button with the trigger's slanted geometry, metallic
  gradient, edge light and press/hover feedback. The selected option uses the cyan rim and glow
  plus a checkmark. The menu container is transparent and frameless; only the individual HUD
  buttons draw their own rims and contour-following glow. The reveal scrollport reserves the
  shared glow gutter so the settled shadow is not visibly cut off by a rectangular clip. A fixed clipping viewport reveals the full-size items by sliding
  them downward from the top on opening and retracting them upward on closing, without scaling
  or shifting the trigger. Use the shared state/press durations and honor reduced motion.
  The menu opens below its trigger with the option faces aligned to the trigger's left edge;
  near the viewport edge it shifts back inside rather than overflowing. When space is short the
  option list scrolls without drawing a scrollbar.
- **Icons** are optional raster files named in the config. A missing icon leaves text only.
  Small glyphs (search, outbound arrow) are drawn in CSS or text. No SVG assets, no icon package.

## Motion

Personality: **Premium** — slow, controlled, no overshoot.

| Use | Token | Value |
| --- | --- | --- |
| Signature easing | `--ease-out` | `cubic-bezier(0.2, 0.75, 0.25, 1)` |
| Press | `--dur-press`, `--press-scale` | 160ms, scale 0.96 |
| State change (tab, edge, glow) | `--dur-state` | 240ms |
| Artwork on card hover | `--dur-art`, `--hover-scale` | 600ms, scale 1.045 |
| Entrance | `--dur-enter`, `--stagger` | 520ms, 70ms apart |
| Ambient light | `--dur-ambient` | 22s, alternate |
| Light traces | `--dur-traces` | 44s, alternate |

- Only `transform` and `opacity` animate. Colour changes are short transitions on pseudo-elements.
- Hover scales the artwork inside its frame; the card never moves, so nothing shifts.
- Hover effects apply only under `(hover: hover) and (pointer: fine)`.
- One entrance: the hero, the controls and each section rise in order. A section that appears
  after a filter change rises the same way.
- The background is a set of `position: fixed` layers: a static gradient, a drifting ambient light,
  a low-opacity skyline watermark (the same file the first card uses), two curved light traces and
  the Wes text watermark. Two layers animate. Browsers suspend the CSS animations while the page
  is hidden.
- `prefers-reduced-motion` stops every animation, transition and scale.
  `site.features.backgroundMotion = false` stops the background alone.

## Layout

| Class | Width | Form |
| --- | --- | --- |
| Foldable cover | ≤ 359px | single column, avatar-only brand, tighter gutter |
| Mobile | ≤ 599px | single column, search under the tabs, tall artwork |
| Tablet / unfolded foldable | 600–1099px | two columns, 4:3 game artwork, compact cards stacked |
| Desktop | ≥ 1100px | 1200px column, 16:9 game artwork, compact cards side by side |
| Phone on its side | landscape, height ≤ 600px | two columns, small non-sticky header, side safe-area padding |

- Compact cards switch between stacked and side-by-side by the width of their list (a container
  query at 30rem), so they are right in any column.
- Safe areas come through `--safe-top/right/bottom/left`; the shell, header and footer add them.
- Touch targets are at least `--target` (44px).
- With a vertical hinge the column gap covers it; with a horizontal fold the layout is one column.

## Focus

Keyboard focus adds a short line inside links and buttons. The search field lights up its rim,
and a focused dropdown option uses the same clipped inner focus line as a tab, not a rectangular outline. Forced-colors mode uses system focus colors.
