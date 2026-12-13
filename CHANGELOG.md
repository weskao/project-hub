## [0.3.0] - 2026-12-13

### 🚀 Features

- Build responsive personal project hub
- **icons:** Add ice-blue hud artwork
- **audio:** Add config-driven audio core with unit tests
- **audio:** Add useAudio, installSfx and AudioControl component
- **audio:** Add generated ambient music loop
- **core:** Rebuild the hub as the Modern Ice Blue HUD interface
- **scripts:** Add check:links for every enabled external URL
- **audio:** Wire music and sound toggles into the header
- **hub:** Refresh hud controls and ambient audio
- **hub:** Refresh project presentation and versions
- **ui:** Add colorful 3x hub icons
- Add social cards and home screen metadata
- **brand:** Refresh project hub app icon

### 🐛 Bug Fixes

- **ui:** Even two-column tabs on narrow phones, add favicon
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

- Add Makefile command surface over npm scripts
- Infra stream (Makefile, CI, deploy readiness, docs, project skills)
- Icons stream (six HUD UI icons, manifest)
- Audio stream (config-driven music and synthesised UI sounds)
- Core stream (config-driven catalog, i18n, HUD interface, responsive, tests)
- Add make audit-ui ui audit target
- Modern Ice Blue UI overhaul (0.2.0)
- Add make audit-ui ui audit target

### 📚 Documentation

- Add ice-blue responsive art direction, prototype and project assets
- **design:** Refresh Ice Blue concepts with responsive motion and dimensional device showcases
- Rename AGENTS.md to CLAUDE.md
- **todo:** Add Phase 4 implementation checklist
- Rewrite project instructions, add architecture, README and hub skills
- **design:** Document the Ice Blue palette, type, HUD shapes and motion
- **design:** Implementation screenshots, comparison page and capture script
- Tick verified checklist items, note open owner decisions
- **todo:** Record develop merge and the CI billing block
- **todo:** Record verified link and test status
- **hub:** Add project overview and mit license
- **todo:** Record follow-up acceptance results
- **todo:** Record successful github actions checks

### 🧪 Testing

- **audio:** Add Playwright test for AudioControl

### ⚙️ Miscellaneous Tasks

- Run on develop, feature branches and PRs; cancel superseded runs; upload Playwright report on failure
- **deploy:** Add manual-only GitHub Pages workflow, vercel.json and deploy guide
- **infra:** Stream complete
- **icons:** Stream complete
- **audio:** Stream complete
- **core:** Stream complete
- **release:** 0.2.0 with changelog
- Ignore ui-audit screenshots
- Ignore ui-audit screenshots
- **project-hub:** Remove secondary project links
- Verify and publish to pages or vercel
- **pages:** Deploy Project Hub from release tags
# Changelog

## 0.2.0 — 2026-12-13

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
