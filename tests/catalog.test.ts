import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  categoryOf, displayableProjects, groupProjects, pictureSources, resolveTab, searchText, variantFor, visibleTabs,
} from '../src/catalog.ts'
import { categories, type CategoryConfig } from '../src/config/categories.ts'
import { projects, type Project } from '../src/config/projects.ts'
import { messages } from '../src/i18n/messages.ts'

const images = {
  desktop: { src: 'images/test/a-desktop.webp', width: 1280, height: 720 },
  tablet: { src: 'images/test/a-tablet.webp', width: 960, height: 720 },
  mobile: { src: 'images/test/a-mobile.webp', width: 768, height: 960 },
}
const project = (id: string, category?: string, enabled = true): Project =>
  ({ id, enabled, category, url: `https://example.com/${id}`, version: 'v1.0.0', images, tags: [] })
const cats = (off: readonly string[] = []): CategoryConfig[] =>
  categories.map(category => ({ ...category, enabled: !off.includes(category.id) }))
const ids = (groups: ReturnType<typeof groupProjects>) => groups.flatMap(group => group.projects.map(p => p.id))

const sample = [project('o1', 'other'), project('p1', 'profile'), project('g1', 'games'), project('g2', 'games')]

test('sections are always ordered Games, Personal Profile, Other', () => {
  const shuffled = [...cats()].reverse()
  assert.deepEqual(groupProjects(sample, shuffled).map(group => group.id), ['games', 'profile', 'other'])
  assert.deepEqual(visibleTabs(sample, shuffled), ['all', 'games', 'profile', 'other'])
  assert.deepEqual(groupProjects(projects, categories).map(group => group.id), ['games', 'profile', 'other'])
})

test('a project with an unknown or missing category lands in Other', () => {
  assert.equal(categoryOf('experiments'), 'other')
  assert.equal(categoryOf(undefined), 'other')
  assert.equal(categoryOf('games'), 'games')
  const groups = groupProjects([project('x', 'experiments'), project('y')], cats())
  assert.deepEqual(groups.map(group => [group.id, group.projects.map(p => p.id)]), [['other', ['x', 'y']]])
})

test('a disabled project is never shown or counted', () => {
  const items = [project('g1', 'games'), project('g2', 'games', false), project('p1', 'profile', false)]
  assert.deepEqual(displayableProjects(items, cats()).map(p => p.id), ['g1'])
  assert.deepEqual(ids(groupProjects(items, cats())), ['g1'])
  assert.deepEqual(visibleTabs(items, cats()), ['games'])
})

test('a disabled tab hides its section and its projects', () => {
  const off = cats(['profile'])
  assert.deepEqual(visibleTabs(sample, off), ['all', 'games', 'other'])
  assert.deepEqual(ids(groupProjects(sample, off)), ['g1', 'g2', 'o1'])
  assert.deepEqual(groupProjects(sample, off, { selected: 'profile' }), [])
  assert.deepEqual(ids(groupProjects([project('x', 'experiments')], cats(['other']))), [])
})

test('a tab with zero displayable projects is hidden entirely', () => {
  const items = [project('g1', 'games'), project('o1', 'other'), project('p1', 'profile', false)]
  assert.deepEqual(visibleTabs(items, cats()), ['all', 'games', 'other'])
  assert.deepEqual(groupProjects(items, cats()).map(group => group.id), ['games', 'other'])
})

test('the All tab is hidden when fewer than two category tabs remain', () => {
  assert.deepEqual(visibleTabs([project('g1', 'games')], cats()), ['games'])
  assert.deepEqual(visibleTabs(sample, cats(['profile', 'other'])), ['games'])
  assert.deepEqual(visibleTabs([], cats()), [])
})

test('a selected tab that becomes hidden falls back to the first visible one', () => {
  assert.equal(resolveTab('profile', ['all', 'games', 'other']), 'all')
  assert.equal(resolveTab('all', ['games']), 'games')
  assert.equal(resolveTab('games', ['all', 'games']), 'games')
  assert.equal(resolveTab('all', []), undefined)
})

test('the category filter returns only matching projects', () => {
  assert.deepEqual(ids(groupProjects(sample, cats(), { selected: 'games' })), ['g1', 'g2'])
  assert.deepEqual(ids(groupProjects(projects, categories, { selected: 'profile' })), ['personal-profile'])
})

test('search matches title, subtitle, description and tags in the active locale', () => {
  const find = (locale: keyof typeof messages, query: string) =>
    ids(groupProjects(projects, categories, { query, textOf: p => searchText(p, messages[locale]) }))
  assert.deepEqual(find('zh-TW', '  ECLIPSE  '), ['eclipse-survivors'])
  assert.deepEqual(find('zh-TW', '街機'), ['skyline-rush'])
  assert.deepEqual(find('zh-TW', '魔物'), ['eclipse-survivors'])
  assert.deepEqual(find('zh-TW', '資料視覺化'), ['election-watch'])
  assert.deepEqual(find('en', 'racing'), ['skyline-rush'])
  assert.deepEqual(find('en', '街機'), [])
  assert.deepEqual(find('en', 'three.js'), ['skyline-rush'])
})

test('no match produces no group, which is the empty-results state', () => {
  assert.deepEqual(groupProjects(sample, cats(), { query: 'not-a-real-project' }), [])
})

test('picture sources go landscape phone, then mobile, then tablet, with the desktop fallback', () => {
  const picture = pictureSources(images, 'immersive')
  assert.deepEqual(picture.sources.map(source => source.variant), ['desktop', 'mobile', 'tablet'])
  assert.match(picture.sources[0].media, /orientation: landscape/)
  assert.equal(picture.sources[1].srcset, 'images/test/a-mobile.webp 768w')
  assert.deepEqual([picture.sources[1].width, picture.sources[1].height], [768, 960])
  assert.deepEqual(picture.fallback, images.desktop)
  assert.notEqual(pictureSources(images, 'compact').sizes, picture.sizes)
})

test('the image variant chosen for each reference viewport', () => {
  const expected: [number, number, string][] = [
    [1440, 900, 'desktop'], [820, 1180, 'tablet'], [1024, 768, 'tablet'], [390, 844, 'mobile'],
    [844, 390, 'desktop'], [320, 720, 'mobile'], [720, 900, 'tablet'],
  ]
  for (const [width, height, variant] of expected) assert.equal(variantFor(width, height), variant, `${width}x${height}`)
})
