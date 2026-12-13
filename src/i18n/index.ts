import { createI18n } from 'vue-i18n'
import { site, type Locale } from '../config/site.ts'
import { resolveLocale } from './locale.ts'
import { messages } from './messages.ts'

// Storage can be blocked (private mode, embedded views); the hub then just starts in the default locale.
function stored() {
  try { return localStorage.getItem(site.localeStorageKey) } catch { return null }
}

export const i18n = createI18n({
  legacy: false,
  locale: resolveLocale(stored(), site.locales, site.defaultLocale),
  fallbackLocale: site.defaultLocale,
  messages,
})

export function setLocale(locale: Locale) {
  i18n.global.locale.value = locale
  try { localStorage.setItem(site.localeStorageKey, locale) } catch { /* not remembered, still switched */ }
}
