---
name: hub-deploy
description: Publish Project Hub to Vercel or GitHub Pages after the owner confirms. Use only when the owner asks to deploy, publish or roll back the site.
---

# Deploy Project Hub

GitHub Pages publishes the `v*` tags pushed by `$release` on `main`. Follow the steps below
for a manual deployment. See `docs/deploy.md` for release and rollback steps.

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
   - GitHub Pages: `gh workflow run deploy-pages.yml --ref main`, then `gh run watch`.
4. **Verify**: open the deployed URL; check the page loads, images and links work, and the
   console has no errors. Report the URL and the commit.

Rollback: `npx vercel rollback`, or revert and re-run the Pages workflow (see `docs/deploy.md`).
