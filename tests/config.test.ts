import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { externalLinks } from '../src/catalog.ts'
import { allTab, categories } from '../src/config/categories.ts'
import { projects } from '../src/config/projects.ts'
import { site } from '../src/config/site.ts'

const relative = /^(images|audio)\/[\w./-]+$/

test('every enabled project has an https URL, release version and unique id', () => {
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length)
  for (const p of projects.filter(p => p.enabled)) {
    assert.match(p.url, /^https:\/\//, p.id)
    assert.match(p.version, /^v\d+\.\d+\.\d+$/, p.id)
    if (p.secondary?.enabled) assert.match(p.secondary.url, /^https:\/\//, p.id)
  }
})

test('every existing destination is still in the config', () => {
  const urls = externalLinks(site, projects).map(link => link.url)
  for (const url of [
    'https://weskao.github.io/skyline-rush/',
    'https://eclipse-survivors.vercel.app/',
    'https://github.com/weskao/personl_profile/releases/latest',
    'https://weskao-profile.vercel.app/',
    'https://weskao.github.io/taiwan-election-2026-dashboard/',
    'https://github.com/weskao/skyline-rush',
    'https://github.com/weskao/eclipse-survivors',
    'https://github.com/weskao/taiwan-election-2026-dashboard',
    'https://github.com/weskao',
  ]) assert.ok(urls.includes(url), url)
  assert.equal(new Set(urls).size, urls.length)
})

test('disabled projects and disabled links are left out of the external link list', () => {
  const off = projects.map((p, index) => index === 0 ? { ...p, secondary: p.secondary && { ...p.secondary, enabled: false } } : { ...p, enabled: false })
  const github = { ...site, links: { github: { ...site.links.github, enabled: false } } }
  assert.deepEqual(externalLinks(github, off).map(link => link.url), [projects[0].url])
})

test('every toggle is a boolean and the default locale is supported', () => {
  for (const [name, value] of Object.entries(site.features)) assert.equal(typeof value, 'boolean', name)
  for (const item of [...categories, allTab, ...projects, site.links.github]) assert.equal(typeof item.enabled, 'boolean')
  assert.ok(site.locales.includes(site.defaultLocale))
  assert.deepEqual(categories.map(category => category.id), ['games', 'profile', 'other'])
})

test('asset paths are site-relative and project artwork exists with intrinsic sizes', () => {
  for (const tab of [...categories, allTab]) if (tab.icon) assert.match(tab.icon, relative)
  for (const p of projects) {
    for (const variant of [p.images.desktop, p.images.tablet, p.images.mobile]) {
      assert.match(variant.src, relative, p.id)
      assert.ok(existsSync(new URL('../public/' + variant.src, import.meta.url)), variant.src)
      assert.ok(variant.width > 0 && variant.height > 0, variant.src)
    }
  }
  assert.ok(projects.some(p => p.id === site.background.watermarkProjectId))
})
