---
name: hub-add-project
description: Add, edit, hide or re-categorise a Project Hub project or tab. Use when a project, its artwork, link or text changes, or a tab is added, renamed or hidden.
---

# Add, edit, hide or re-categorise a project or tab

All data is in `src/config/`; components never need editing for content changes.

## Project

1. **Artwork** (new or changed): from the project's own authentic source image, make three WebP
   variants matching the existing files in `public/images/ice-blue/`: desktop 1280×720 (16:9),
   tablet 960×720 (4:3), mobile 768×960 (4:5). Keep visible identity (title text, characters);
   never use SVG, hotlinks, or regenerated photos/screenshots.
   ```bash
   cwebp -q 82 -resize 1280 720 src.png -o public/images/ice-blue/<id>-desktop.webp
   ```
   Crop to the target ratio first so `-resize` does not distort.
   Use [hub-refresh-project-media](../hub-refresh-project-media/SKILL.md) to carry the artwork
   change through the README and site share preview.
2. **Record**: in `src/config/projects.ts`, copy an existing record and keep its shape: unique
   `id`, category, URLs, image paths relative without a leading slash (`images/ice-blue/<id>-desktop.webp`),
   `enabled: true`.
3. **Text**: add every text key the record references to **each** file in
   `src/i18n/locales/*.json`.

- **Hide**: set `enabled: false` (keep the record and assets).
- **Re-categorise**: change the category to an id from `src/config/categories.ts`; an unknown
  category lands in Other.

## Tab

Edit `src/config/categories.ts` (and its label keys in every locale file). `enabled: false`
hides a tab; a tab with zero visible projects disappears on its own.

## Verify

```bash
make test         # config and catalog rules
make check-links  # every external URL answers
make verify       # before committing: tests, build, e2e
```
