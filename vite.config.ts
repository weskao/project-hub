import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const publicUrl = process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : undefined)
const canonical = publicUrl ? new URL(publicUrl) : undefined
if (canonical) {
  if (!['http:', 'https:'].includes(canonical.protocol) || canonical.username || canonical.password || canonical.search || canonical.hash) {
    throw new Error('SITE_URL must be an HTTP(S) site URL without credentials, a query, or a fragment.')
  }
  if (!canonical.pathname.endsWith('/')) canonical.pathname += '/'
}

export default defineConfig({
  plugins: [vue(), {
    name: 'project-hub-social-card',
    transformIndexHtml() {
      const image = './images/meta/project-hub-og.jpg?v=3'
      return Object.entries({
        ...(canonical ? { 'og:url': canonical.href } : {}),
        'og:image': canonical ? new URL(image, canonical).href : image,
        'og:image:type': 'image/jpeg',
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'Wes Kao’s Project Hub with Skyline Rush, Eclipse Survivors, Taiwan Election Watch (選舉觀測站), and his personal profile',
      }).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } }))
    },
  }],
  base: './',
  // Composition API only: drop vue-i18n's legacy API and devtools from the bundle.
  define: { __VUE_I18N_FULL_INSTALL__: false, __VUE_I18N_LEGACY_API__: false, __INTLIFY_PROD_DEVTOOLS__: false },
})
