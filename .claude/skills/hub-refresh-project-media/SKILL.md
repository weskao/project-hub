---
name: hub-refresh-project-media
description: Keep Project Hub card artwork, README previews and the site's Open Graph image in sync when a listed project's cover, source artwork or featured screenshot changes.
---

# Refresh Project Hub project media

Carry a project artwork change through its responsive card, both README locales and the site share preview in the same change.

1. **Responsive card.** Locate the project under `src/config/projects.ts` and follow the artwork conventions in [hub-add-project](../hub-add-project/SKILL.md). Review the desktop, tablet and mobile variants against the project's source. Verify the title and main subjects in the actual card frame, including landscape tablets and short phones, tall portrait phones, and the cover and unfolded widths of foldables. Keep authentic photos and screenshots from their original source. Update both locale files if the existing image descriptions no longer fit.
2. **README previews.** Refresh the four desktop and mobile WebP files in `docs/screenshots/` from a built Project Hub preview. Capture zh-TW and English with Playwright. Keep the full catalog visible on desktop and use the actual search box to show the affected card on mobile. Update the README image versions and descriptions as needed.
3. **Site share preview.** Refresh the project's panel in `public/images/meta/project-hub-og.jpg` if it appears in the composite. Preserve the overall Project Hub branding and the other projects' panels. Keep the JPEG at 1200×630. Update the image revision in `vite.config.ts` and the README's share-preview image together. If the project is absent from the composite, confirm that in the result.
4. **Verification.** Inspect the rendered card, README captures and share JPEG. Check the built page's `og:image` resolves to the JPEG and its dimensions match the declared metadata. Run `make verify` before committing.
