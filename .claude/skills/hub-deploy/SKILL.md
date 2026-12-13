---
name: hub-deploy
description: Publish Project Hub to Vercel or GitHub Pages after the owner confirms. Use only when the owner asks to deploy, publish or roll back the site.
---

# Deploy Project Hub

The project's `$release` flow publishes version tags from `main` to GitHub Pages by default.
Use the same workflow to publish manually. Select Vercel only when the owner requests it.
Full steps and rollback are in `docs/deploy.md`.

1. **Pre-flight** on the exact commit to publish; both must pass:
   ```bash
   make verify
   make check-links
   ```
2. **Owner confirmation (required).** Ask the owner, naming the route and the branch/commit:
   "Publish <commit> publicly via <Vercel | GitHub Pages>?" Continue only on an explicit yes
   for this release. A previous yes does not carry over. No confirmation → stop.
3. **Deploy** from `main` with `gh workflow run deploy-pages.yml --ref main`. Its default
   is GitHub Pages. Pass `-f platform=vercel` to target the configured Vercel project.
   Follow the run with `gh run watch <run-id> --exit-status`.
4. **Verify**: open the deployed URL; check the page loads, images and links work, and the
   console has no errors. Report the URL and the commit.

Rollback: `npx vercel rollback`, or revert and re-run the Pages workflow (see `docs/deploy.md`).
