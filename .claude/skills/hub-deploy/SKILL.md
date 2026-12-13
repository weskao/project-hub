---
name: hub-deploy
description: Publish Project Hub to Vercel or GitHub Pages after the owner confirms. Use only when the owner asks to deploy, publish or roll back the site.
---

# Deploy Project Hub

Deploying makes the site **public**. The repository is private and nothing deploys on its own.
Full steps and rollback: `docs/deploy.md`.

1. **Pre-flight** on the exact commit to publish; both must pass:
   ```bash
   make verify
   make check-links
   ```
2. **Owner confirmation (required).** Ask the owner, naming the route and the branch/commit:
   "Publish <commit> publicly via <Vercel | GitHub Pages>?" Continue only on an explicit yes
   for this release. A previous yes does not carry over. No confirmation → stop.
3. **Deploy** with one route from `docs/deploy.md`:
   - Vercel: `npx vercel --prod` (project linked once with `npx vercel link`).
   - GitHub Pages: Pages enabled with source "GitHub Actions", then
     `gh workflow run deploy-pages.yml --ref <branch>` and `gh run watch`.
4. **Verify**: open the deployed URL; check the page loads, images and links work, and the
   console has no errors. Report the URL and the commit.

Rollback: `npx vercel rollback`, or revert and re-run the Pages workflow (see `docs/deploy.md`).
