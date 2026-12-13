// Site-wide settings. Text lives in src/i18n/locales/*.json; this file holds only data and toggles.
export const site = {
  brand: { name: 'Wes Kao', monogram: 'WK' },
  links: {
    github: { url: 'https://github.com/weskao', enabled: true },
  },
  features: {
    search: true,
    localeSwitch: true,
    version: true,
    backgroundMotion: true,
  },
  locales: ['zh-TW', 'en'],
  defaultLocale: 'zh-TW',
  localeStorageKey: 'project-hub:locale',
  // The page watermark reuses this project's artwork, so no extra image is downloaded.
  background: { watermarkProjectId: 'skyline-rush' },
} as const

export type Site = typeof site
export type Locale = Site['locales'][number]
