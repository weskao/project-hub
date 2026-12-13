// One record per project. To add one: add a record here, its text under `projects.<id>` in every
// src/i18n/locales/*.json file, and its artwork under public/images/.
// `category` is optional: unknown or missing lands in Other. `enabled: false` hides the project.
// Asset paths are relative to the site root, without a leading slash.
import versions from './project-versions.json' with { type: 'json' }

export type ImageVariant = { readonly src: string; readonly width: number; readonly height: number }
export type ProjectImages = { readonly desktop: ImageVariant; readonly tablet: ImageVariant; readonly mobile: ImageVariant }
export type Project = {
  readonly id: string
  readonly enabled: boolean
  readonly category?: string
  readonly url: string
  readonly version: string
  readonly secondary?: { readonly url: string; readonly enabled: boolean }
  readonly images: ProjectImages
  readonly tags: readonly string[]
}

const variant = (name: string, width: number, height: number): ImageVariant =>
  ({ src: `images/ice-blue/${name}.webp`, width, height })

export const projects: readonly Project[] = [
  {
    id: 'skyline-rush', enabled: true, category: 'games',
    url: 'https://weskao.github.io/skyline-rush/',
    version: versions['weskao/skyline-rush'],
    secondary: { url: 'https://github.com/weskao/skyline-rush', enabled: true },
    images: { desktop: variant('skyline-desktop', 1280, 720), tablet: variant('skyline-tablet', 960, 720), mobile: variant('skyline-mobile', 768, 960) },
    tags: ['vue', 'threejs', 'browser-game'],
  },
  {
    id: 'eclipse-survivors', enabled: true, category: 'games',
    url: 'https://eclipse-survivors.vercel.app/',
    version: versions['weskao/eclipse-survivors'],
    secondary: { url: 'https://github.com/weskao/eclipse-survivors', enabled: true },
    images: { desktop: variant('eclipse-desktop', 1280, 720), tablet: variant('eclipse-tablet', 960, 720), mobile: variant('eclipse-mobile', 768, 960) },
    tags: ['vue', 'canvas', 'browser-game'],
  },
  {
    id: 'personal-profile', enabled: true, category: 'profile',
    url: 'https://weskao-profile.vercel.app/',
    version: versions['weskao/personl_profile'],
    secondary: { url: 'https://github.com/weskao/personl_profile/releases/latest', enabled: true },
    images: { desktop: variant('profile-desktop', 960, 720), tablet: variant('profile-tablet', 640, 480), mobile: variant('profile-mobile', 480, 600) },
    tags: ['personal-site', 'portfolio'],
  },
  {
    id: 'election-watch', enabled: true, category: 'other',
    url: 'https://weskao.github.io/taiwan-election-2026-dashboard/',
    version: versions['weskao/taiwan-election-2026-dashboard'],
    secondary: { url: 'https://github.com/weskao/taiwan-election-2026-dashboard', enabled: true },
    images: { desktop: variant('election-desktop', 1280, 720), tablet: variant('election-tablet', 960, 720), mobile: variant('election-mobile', 480, 600) },
    tags: ['data-viz', 'vue', 'pwa'],
  },
]
