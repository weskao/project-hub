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
