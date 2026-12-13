# Architecture

**Component-Based + Composition API.** Project Hub is one static page with no server state, no
routes and no shared mutable data, so a router, a store or a layered framework would add weight
without solving anything. Plain Vue single-file components with `<script setup>` and small
composables are enough.

## Modules

| Path | Role |
|---|---|
| `src/config/` | Typed readonly data: site, categories (tabs), projects, audio. Every URL, toggle and asset path. |
| `src/catalog.ts` | Pure rules over the config: ordering, visibility, category fallback, search. |
| `src/components/` | Rendering and interaction. |
| `src/i18n/` | `vue-i18n` setup and `locales/*.json` text. |
| `src/audio/` | Music and sound effects (`useAudio()`, `installSfx()`). |

## Dependency direction

```
components ──▶ catalog ──▶ config
     │
     ├──▶ i18n
     └──▶ audio ──▶ config
```

Components may import catalog, config, i18n and audio. `src/config/` and `src/catalog.ts` import
nothing from Vue and do not read `import.meta.env`; asset paths stay relative and components
resolve them with `import.meta.env.BASE_URL`.

## State

- Selected tab and search query: local refs in the component that owns them.
- Locale: composable state, persisted in `localStorage`.
- Music and sound-effect on/off: owned by `useAudio()`, persisted in `localStorage`.

## Testing

- `node --test` (`tests/*.test.ts`, `make test`): pure logic and config, imported directly.
- Playwright (`tests/browser/`, `make e2e`): DOM behaviour, responsive layouts, keyboard,
  images and audio controls.
- `make verify` runs both plus the production build.
