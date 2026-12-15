# Deployment

The `$release` flow publishes version tags to GitHub Pages and Vercel. A maintainer can deploy
`main` manually to either host through the same GitHub Actions workflow.

The build is static (`dist/`) with Vite `base: './'`, which works at Vercel's domain root
and under the GitHub Pages subpath.

The build uses the GitHub Pages site URL or Vercel's production domain to generate absolute
URLs for the social card. On another host, set `SITE_URL` to the full public URL, including
any subpath, when running `npm run build`.

## Pre-flight (both routes)

```bash
make verify        # install if needed, unit tests, build, e2e
make check-links   # every external link in src/config/ answers
```

Both must pass on the commit you are about to publish.

## Release to both hosts

The `github-pages` environment allows the `main` branch and `v*` tags. A tag must point to a
commit in `main`. Both hosts run unit tests, build with their own production URL, run Chromium
tests, and check external links before deploying. Each host's live HTML and entry script must
match its verified build.

1. **Start:** merge `develop` into `main` (`--no-ff`, in a checkout that holds `main`), run the
   unit tests on the result, and push `main`.
2. Run `$release <version>` from a clean checkout of `main` with `gh` authenticated to
   read the GitHub Releases for all projects in the catalog. The project release script
   refreshes the version badges from those releases. If the versions change, it runs
   `make verify` and commits the updated catalog before the shared release script pushes
   `main` and the `v<version>` tag and creates the GitHub Release. A failed lookup or
   verification stops the release before tagging.
3. Follow the **Publish Project Hub** run for that tag in Actions. Confirm public verification
   passed for [GitHub Pages](https://weskao.github.io/project-hub/) and
   [Vercel](https://project-hub-wes.vercel.app/).
4. **Finish:** once published, merge `main` into `develop` and push `develop`, so the release
   and changelog commits are not left only on `main`.

## GitHub Pages manual deployment

```bash
gh workflow run deploy-pages.yml --ref main -f platform=github-pages
```

To roll back GitHub Pages, revert the bad commit on `main` and run the workflow again. To take
it down, use Settings → Pages → Unpublish or `gh api -X DELETE 'repos/{owner}/{repo}/pages'`.

## GitHub Release notes

Use the tag as the release title, such as `v0.4.1`. For Project Hub, the `$release` intro,
headings, bullets, and any upgrade instructions are all in English. After publishing,
check the rendered GitHub Release against this format:

1. Open with one short paragraph about the changes users will notice.
2. Use `## What's Changed` and keep relevant subsections in this order.
   `### ⚠️ Breaking Changes`, `### 🚀 Features`, `### 🐛 Bug Fixes`, `### 📚 Documentation`,
   `### 🧪 Testing`, `### ⚙️ Other Changes`, and `### ⚠️ Known Issues`.
3. Leave a blank line after each heading. Use sentence-case bullets with one change per
   bullet and a period at the end. Retain scope labels as `**scope**` when useful, along
   with any commands, issue links, version numbers, and commit references.
4. End with `[Full changelog (vPREVIOUS...vCURRENT)](compare URL)` when there is a previous tag.

## Vercel

Link the intended Vercel project with `npx vercel link`. Set the Actions secrets
`VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The IDs are `orgId` and `projectId`
in `.vercel/project.json`. Set the repository Actions variable `VERCEL_PRODUCTION_URL` to
the project's public HTTPS URL. Keep Git-triggered deployments disabled in Vercel so releases
go through the GitHub Actions checks.

```bash
gh workflow run deploy-pages.yml --ref main -f platform=vercel
```

The workflow deploys the prebuilt static artifact and preserves the cache headers in
`vercel.json`. The live HTML and entry script must match the verified build. Use Instant
Rollback in the Vercel dashboard to restore a previous deployment.

## Telegram notifications

Project Hub CI reports failures from branch pushes, manual runs, and same-repository pull
requests. The publishing workflow reports both deployment failures and verified deployments.

Verified deployments use Telegram Rich Messages. Once both sites pass public verification,
the release notification includes the GitHub Release notes and intro when available, the
workflow run, and both live sites. Long announcements are sent in numbered messages.

In a terminal, set the bot token and the destination chat ID as Actions secrets. Each command
prompts for its value.

```bash
gh secret set TELEGRAM_BOT_TOKEN -R weskao/project-hub
gh secret set TELEGRAM_CHAT_ID -R weskao/project-hub
```

Run CI manually with the test option to verify Telegram delivery without deploying the site.

```bash
gh workflow run ci.yml --ref develop -R weskao/project-hub -f test_telegram=true
```

The notification job logs `message_id` after Telegram accepts the message. GitHub Actions
must be able to start a runner for the notification job to send anything.
