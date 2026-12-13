import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { allTab, categories } from '../src/config/categories.ts'
import { projects } from '../src/config/projects.ts'
import { site } from '../src/config/site.ts'
import { resolveLocale } from '../src/i18n/locale.ts'
import { messages } from '../src/i18n/messages.ts'

type Tree = { [key: string]: string | Tree }
const keys = (tree: Tree, prefix = ''): string[] => Object.entries(tree).flatMap(([key, value]) =>
  typeof value === 'string' ? [prefix + key] : keys(value, prefix + key + '.'))

test('there is one message file per configured locale and they share every key', () => {
  assert.deepEqual(Object.keys(messages).sort(), [...site.locales].sort())
  const reference = keys(messages[site.defaultLocale]).sort()
  for (const locale of site.locales) assert.deepEqual(keys(messages[locale]).sort(), reference, locale)
})

test('every project, category, tab, tag and locale has text in each locale', () => {
  for (const locale of site.locales) {
    const all = new Set(keys(messages[locale]))
    const required = [
      ...projects.flatMap(p => [
        ...['title', 'subtitle', 'description', 'imageAlt'].map(field => `projects.${p.id}.${field}`),
        ...(p.secondary ? [`projects.${p.id}.secondary`] : []),
        ...p.tags.map(tag => `tags.${tag}`),
      ]),
      ...categories.flatMap(c => ['title', 'kicker', 'cta'].map(field => `categories.${c.id}.${field}`)),
      ...[allTab, ...categories].map(tab => `tabs.${tab.id}`),
      ...site.locales.flatMap(code => [`locale.${code}.short`, `locale.${code}.name`]),
    ]
    for (const key of required) assert.ok(all.has(key), `${locale}: ${key}`)
    for (const key of all) assert.notEqual(key.split('.').reduce<string | Tree>((node, part) => (node as Tree)[part], messages[locale]), '', key)
  }
})

test('a stored locale is used only when it is supported', () => {
  assert.equal(resolveLocale('en', site.locales, site.defaultLocale), 'en')
  assert.equal(resolveLocale('fr', site.locales, site.defaultLocale), 'zh-TW')
  assert.equal(resolveLocale(null, site.locales, site.defaultLocale), 'zh-TW')
})

test('the static page shell matches the default locale and covers the safe area', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes(`<title>${messages[site.defaultLocale].meta.title}</title>`))
  assert.ok(html.includes(`<html lang="${site.defaultLocale}">`))
  assert.match(html, /viewport-fit=cover/)
})
