## [0.7.1] - 2026-12-21

### 🐛 Bug Fixes

- Keep the locale dropdown anchored while scrolling
- **ui:** Left-align the locale dropdown with its trigger
- **ui:** Hide the dropdown scrollbar

### 🧪 Testing

- **ui:** Allow the locale menu to shift inside narrow viewports

### ⚙️ Miscellaneous Tasks

- **catalog:** Refresh project release versions
## [0.7.0] - 2026-12-20

### 🚀 Features

- **catalog:** Refresh eclipse survivors artwork
- **media:** Refresh share art and add update skill
- **audio:** Replace background music with a calmer Still Water loop
- **audio:** Swap bgm for morning rain piano loop

### 🐛 Bug Fixes

- **media:** Make the wes watermark readable
- **media:** Balance original watermark and tablet
- **ui:** Blend compact artwork across responsive frames
- **ui:** Fill compact artwork with blurred edges
- **ui:** Remove hard edges from compact artwork

### 📚 Documentation

- Document project card artwork rules

### 🎨 Styling

- Reduce card image overlay opacity

### ⚙️ Miscellaneous Tasks

- **release:** Publish to pages and vercel
- **catalog:** Refresh project release versions
## [0.6.0] - 2026-12-15

### 🚀 Features

- **release:** Refresh catalog versions before tagging

### 🎨 Styling

- **ui:** Refine the language dropdown

### ⚙️ Miscellaneous Tasks

- Ignore local environment files
- **make:** Bootstrap vite in dev target
## [0.5.1] - 2026-12-14

### 🐛 Bug Fixes

- Include owner name in share title
- **ui:** Compact language dropdown options
- **ui:** Use color-only language selection
- **ui:** Balance language dropdown proportions
- **ui:** Replace outer keyboard focus outlines
## [0.5.0] - 2026-12-14

### 🐛 Bug Fixes

- Update project hub and skyline rush links

### 📚 Documentation

- **release:** Standardize english release notes
## [0.4.1] - 2026-12-14

### 🐛 Bug Fixes

- **ui:** Improve mobile language menu and spacing
- **release:** Format telegram success messages
- **audio:** Recover playback on mobile

### 📚 Documentation

- **readme:** Add public vercel site link
- **readme:** Show the social preview image

### ⚙️ Miscellaneous Tasks

- **projects:** Update skyline rush links
## [0.4.0] - 2026-12-13

### 🐛 Bug Fixes

- **meta:** Refresh og card image and alt text
- **meta:** Update project hub social preview

### 📚 Documentation

- **release:** Merge develop into main first, main back into develop last
- **changelog:** Add 0.1.0, scope 0.3.0 to its own changes
- **changelog:** Write release intros in english

### ⚙️ Miscellaneous Tasks

- **git:** Ignore local deployment files
# Changelog

## [0.3.0] - 2026-12-13

Project Hub 0.3.0 refreshes the interface with colorful 3x icons, updated HUD controls and ambient audio, and adds social share cards and home screen metadata. It also fixes foldable hinge overlap and the language switch and watermark display, and now publishes to GitHub Pages from release tags.

### 🚀 Features

- **hub:** Refresh hud controls and ambient audio
- **hub:** Refresh project presentation and versions
- **ui:** Add colorful 3x hub icons
- Add social cards and home screen metadata
- **brand:** Refresh project hub app icon

### 🐛 Bug Fixes

- **ui:** Reserve tab icon space while loading, keep search beside tabs on foldables
- **audit:** Skip decorative layers and wait for entrance animations
- **ui:** 44px touch targets and full-width lone cards
- **ui:** Match search focus to the hud
- **ui:** Keep the watermark inside the viewport
- **ui:** Polish the language switch
- **ui:** Keep content clear of foldable hinges
- **audio:** Lower the mixed output by 1 db
- **pages:** Resolve cursor assets from the page URL
- **brand:** Show rounded icon on github
- **pages:** Use a Playwright-compatible Ubuntu runner

### 💼 Other

- Add make audit-ui ui audit target
- Modern Ice Blue UI overhaul (0.2.0)
- Add make audit-ui ui audit target

### 📚 Documentation

- **design:** Implementation screenshots, comparison page and capture script
- Tick verified checklist items, note open owner decisions
- **todo:** Record develop merge and the CI billing block
- **todo:** Record verified link and test status
- **hub:** Add project overview and mit license
- **todo:** Record follow-up acceptance results
- **todo:** Record successful github actions checks
- Release 0.3.0

### 🧪 Testing

- **audio:** Add Playwright test for AudioControl

### ⚙️ Miscellaneous Tasks

- Ignore ui-audit screenshots
- Ignore ui-audit screenshots
- **project-hub:** Remove secondary project links
- Verify and publish to pages or vercel
- **pages:** Deploy Project Hub from release tags

## [0.2.0] - 2026-12-13

Modern Ice Blue UI/UX overhaul.

### Added
- Config-first catalog: every link, toggle, tab, project and audio setting lives in
  `src/config/*.ts`. Each tab, project, secondary link and feature has an `enabled` switch;
  a tab with no visible projects disappears.
- Sci-fi HUD interface: chamfered plates for tabs, buttons, search and cards, with raster
  tab and audio icons that fall back to text.
- Animated background: layered gradients, drifting ambient light, skyline and WK watermarks,
  light traces (CSS transform/opacity only; off under reduced motion or by config).
- Locales zh-TW (default) and en with a header switch; version label in the footer.
- Background music (off by default, fetched on first use, paused when the page is hidden)
  and synthesised interface sounds, both switchable from the header and from config.
- Responsive artwork with `picture`/`srcset` for seven reference viewports, safe-area and
  hinge-aware layout.
- `Makefile` command surface (`make dev`, `make verify`, `make audit-ui`, `make check-links`, …), Vercel
  config, a manual-only GitHub Pages workflow and `docs/deploy.md`. Nothing is deployed.
- `CLAUDE.md`, `ARCHITECTURE.md`, `DESIGN.md` and project skills under `.claude/skills/`.
- Implementation screenshots, interaction clip and `comparison.html` under
  `docs/designs/ice-blue/implementation/`.
- Tests: `node --test` for catalog, config, i18n and audio logic; Playwright across seven
  viewports.

### Changed
- CI runs on pushes to `develop` and `feature/**` and on pull requests.
- `AGENTS.md` became `CLAUDE.md`.

### Known issues
- `make check-links` reports three links that return 404 without credentials: the Eclipse
  Survivors site and repository, and the Personal Profile v0.7.1 release. Their repositories
  are private.

## [0.1.0] - 2026-12-13

Project Hub 0.1.0 is the first release: a responsive personal project hub built with Vue 3 and Vite that showcases projects as cards.

### 🚀 Features

- Build responsive personal project hub
