# Project Hub Implementation Plan

**Goal:** Deliver a responsive, browsable catalog of Wes Kao's projects in a private repository.

**Architecture:** A Vue 3 single-page app renders typed project data in a fixed category order; unknown categories go to Other. Local optimized source images prevent hotlink failure.

**Tech Stack:** Vue 3, TypeScript, Vite, Node test runner, Playwright.

## Requirements
- Games first; profile and miscellaneous projects follow.
- Each card links to its actual project and repository or release.
- Responsive 320px through large desktop; accessible keyboard navigation and reduced motion.
- No backend, analytics, external fonts, or automatic deployment.

## Execution
- Write catalog tests for ordering, unknown categories, filtering and case-insensitive search. Verify red then implement and verify green.
- Write browser tests for initial layout, links, search, responsive overflow and image load. Implement page and run tests.
- Normalize selected project artwork as local WebP; record source paths.
- Build, typecheck, run tests, then commit to main and verify remote.
