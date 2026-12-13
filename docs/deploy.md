# Deployment

GitHub Pages publishes version tags from the release flow. A maintainer can also deploy the
default branch manually. Vercel remains available for a separate deployment.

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

The public site is [Project Hub](https://weskao.github.io/project-hub/). The `github-pages`
environment allows the `main` branch and `v*` tags. The workflow runs unit tests, builds with
the Pages URL, runs Chromium tests and checks external links before deploying `dist/`.

1. Merge the changes to release into `main`, then run `$release <version>` from a clean
   checkout of `main`. The release pushes a `v<version>` tag and creates the GitHub Release.
2. Follow the Pages run for that tag in Actions and verify the public URL after it succeeds.
   For a manual deployment of `main`, run `gh workflow run deploy-pages.yml --ref main`.

Roll back: revert the bad commit on the deployed branch and run the workflow again. Take the
site down: Settings → Pages → Unpublish, or `gh api -X DELETE 'repos/{owner}/{repo}/pages'`.
