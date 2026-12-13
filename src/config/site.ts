// Site-wide settings. Text lives in src/i18n/locales/*.json; this file holds only data and toggles.
export const site = {
  brand: { name: 'Wes Kao', avatar: 'images/ui/avatar.webp' },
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
  cursors: {
    arrow: 'images/ui/cursor-arrow.svg',
    hover: 'images/ui/cursor-hover.svg',
    link: 'images/ui/cursor-link.svg',
    press: 'images/ui/cursor-press.svg',
    text: 'images/ui/cursor-text.svg',
  },
  // The page watermark reuses this project's artwork, so no extra image is downloaded.
  background: { watermarkProjectId: 'skyline-rush', watermarkText: 'Wes' },
} as const

export type Site = typeof site
export type Locale = Site['locales'][number]
