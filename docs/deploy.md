# Deployment

Nothing in this repository deploys by itself. The repository is private; **either route below
makes the site public**. Run one only after the owner has said so for this release.

The build is static (`dist/`) with Vite `base: './'`, so the same build works at a domain root
(Vercel) and under a sub-path (GitHub Pages).

The build uses the GitHub Pages site URL or Vercel's production domain to generate absolute
URLs for the social card. On another host, set `SITE_URL` to the full public URL, including
any subpath, when running `npm run build`.

## Pre-flight (both routes)

```bash
make verify        # install if needed, unit tests, build, e2e
make check-links   # every external link in src/config/ answers
```

Both must pass on the commit you are about to publish.

## Route A: Vercel

Settings come from `vercel.json` (`npm ci`, `npm run build`, output `dist`, cache headers).

- **CLI, one-off:** `npx vercel link` (once, creates `.vercel/`, which is ignored), then
  `npx vercel --prod`. Only this command publishes; nothing redeploys automatically.
- **Git import:** vercel.com → Add New → Project → import this repository, keep the detected
  settings. From then on every push to the production branch deploys to production and every
  other pushed branch gets a preview URL. Choose this only if the owner wants continuous deploys.

Public: the production URL (`<project>.vercel.app` and any domain you add) is reachable by
anyone. Preview URLs follow the project's Deployment Protection setting.

Roll back: `npx vercel rollback` (or Instant Rollback in the dashboard) restores the previous
production deployment. Take the site down: `npx vercel remove <project>` or delete the project.

## Route B: GitHub Pages

Workflow: `.github/workflows/deploy-pages.yml`, manual (`workflow_dispatch`) only. It runs the
unit tests, builds, uploads `dist/` and deploys.

1. Enable Pages with GitHub Actions as the source (once): repository Settings → Pages →
   Source: GitHub Actions, or `gh api -X POST 'repos/{owner}/{repo}/pages' -f build_type=workflow`.
   Pages for a private repository needs a paid GitHub plan.
2. Run the workflow from the branch to publish (normally `main`):
   `gh workflow run deploy-pages.yml --ref main`, then `gh run watch`.

Public: unless the account is on Enterprise Cloud with access control, a Pages site is public
even though the repository stays private.

Roll back: revert the bad commit on the deployed branch and run the workflow again. Take the
site down: Settings → Pages → Unpublish, or `gh api -X DELETE 'repos/{owner}/{repo}/pages'`.
