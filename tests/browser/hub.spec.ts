import { test, expect, type Locator, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { variantFor } from '../../src/catalog.ts'
import { projects } from '../../src/config/projects.ts'

const en = JSON.parse(readFileSync(new URL('../../src/i18n/locales/en.json', import.meta.url), 'utf8'))
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
const transformOf = (locator: Locator) => locator.evaluate(el => getComputedStyle(el).transform)
const scaleOf = async (locator: Locator) => {
  const transform = await transformOf(locator)
  return transform === 'none' ? 1 : Number(transform.slice(7).split(',')[0])
}
// Entrance animations move elements; measurements wait for every finite animation to end.
const settled = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations()
  .filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
  .map(animation => animation.finished)).then(() => undefined))
const finePointer = (page: Page) => page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)

async function loadedSources(page: Page) {
  const sources: string[] = []
  for (const image of await page.locator('article img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
    sources.push(await image.evaluate((el: HTMLImageElement) => el.currentSrc))
  }
  return sources
}

// Serves an edited src/config module from the dev server, to exercise config-driven states.
const overrideConfig = (page: Page, file: string, body: string) =>
  page.route(`**/src/config/${file}*`, route => route.fulfill({ contentType: 'text/javascript', body }))

test('shows games first, every project and its destinations without overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main section').first()).toHaveAttribute('id', 'games')
  await expect(page.locator('main section')).toHaveCount(3)
  await expect(page.locator('.section__head').getByText(/^\d{2}$/)).toHaveCount(0)
  await expect(page.getByRole('article')).toHaveCount(4)
  await expect(page.getByRole('article').locator('.card__version')).toHaveText(projects.map(project => project.version))
  await expect(page.getByRole('article').getByText(/^(Vue|Three\.js|Canvas|PWA)$/i)).toHaveCount(0)
  const links = page.locator('a.project-cta')
  await expect(links.nth(0)).toHaveAttribute('href', 'https://skyline-rush-prod.vercel.app/')
  await expect(links.nth(1)).toHaveAttribute('href', 'https://eclipse-survivors.vercel.app/')
  await expect(links.nth(2)).toHaveAttribute('href', 'https://weskao-profile.vercel.app/')
  await expect(links.nth(3)).toHaveAttribute('href', 'https://weskao.github.io/taiwan-election-2026-dashboard/')
  await expect(page.getByRole('article').nth(1).getByRole('link')).toHaveCount(1)
  await expect(page.getByRole('article').nth(2).getByRole('link')).toHaveCount(1)
  await expect(page.getByRole('article').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/weskao/taiwan-election-2026-dashboard')
  await expect(page.locator('header').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/weskao')
  await loadedSources(page)
  expect(await noOverflow(page)).toBe(true)
})

test('the home link displays a round, loaded avatar', async ({ page }) => {
  await page.goto('/')
  const home = page.getByRole('link', { name: /首頁$/ })
  await expect(home).toHaveAttribute('href', './')
  await expect(page.getByText(/\bWK\b/)).toHaveCount(0)
  const avatar = home.locator('img[alt=""]')
  await expect(avatar).toBeVisible()
  await expect(avatar).toHaveCSS('border-radius', '50%')
  await expect.poll(() => avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
})

test('serves the artwork variant for this viewport, eager only for the first', async ({ page }) => {
  await page.goto('/')
  const { width, height } = page.viewportSize()!
  const variant = variantFor(width, height)
  expect(await loadedSources(page)).toEqual(projects.map(p => expect.stringMatching(new RegExp(p.images[variant].src + '$'))))
  const images = page.locator('article img')
  await expect(images.first()).toHaveAttribute('fetchpriority', 'high')
  await expect(images.first()).toHaveAttribute('loading', 'eager')
  for (const image of (await images.all()).slice(1)) await expect(image).toHaveAttribute('loading', 'lazy')
  for (const image of await images.all()) {
    expect(Number(await image.getAttribute('width'))).toBeGreaterThan(0)
    expect(Number(await image.getAttribute('height'))).toBeGreaterThan(0)
  }
})

test('search, category filtering and empty reset work', async ({ page }) => {
  await page.goto('/')
  const tabs = page.getByRole('navigation', { name: '作品分類' })
  await tabs.getByRole('button', { name: '個人檔案' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Wes Kao', exact: true })).toBeVisible()
  await expect(tabs.getByRole('button', { name: '個人檔案' })).toHaveAttribute('aria-pressed', 'true')
  await tabs.getByRole('button', { name: '全部' }).click()
  await page.getByRole('searchbox').fill('eclipse')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('searchbox').fill('資料視覺化')
  await expect(page.getByRole('heading', { name: '選舉觀測站' })).toBeVisible()
  await page.getByRole('searchbox').fill('xxxxxxxx')
  await expect(page.getByText('找不到符合的作品')).toBeVisible()
  expect(await noOverflow(page)).toBe(true)
  await page.getByRole('button', { name: '清除搜尋' }).click()
  await expect(page.getByRole('article')).toHaveCount(4)
  await expect(page.getByRole('searchbox')).toHaveValue('')
})

test('every link, button and field is a touch target of at least 44px', async ({ page }) => {
  await page.goto('/')
  await settled(page)
  const small = await page.locator('a[href], button, input').evaluateAll(elements => elements
    .filter(el => el.getClientRects().length > 0 && !el.classList.contains('skip-link'))
    .map(el => ({ el: el.className || el.tagName, box: el.getBoundingClientRect() }))
    .filter(({ box }) => box.width < 44 || box.height < 44)
    .map(({ el, box }) => `${el} ${box.width}x${box.height}`))
  expect(small).toEqual([])
})

test('keyboard reaches tabs, search and cards with visible focus cues and no outer outlines', async ({ page, hasTouch }) => {
  await page.goto('/')
  const search = page.getByRole('searchbox')
  const rimColor = () => search.evaluate(el => getComputedStyle(el.closest('label')!, '::before').backgroundColor)
  const idleRim = await rimColor()
  const stops: { kind: string; visible: boolean; outline: string }[] = []
  for (let index = 0; index < 40; index++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const style = getComputedStyle(el)
      const kind = el.matches('.hud-tab') ? 'tab' : el.matches('[type=search]') ? 'search' : el.matches('.project-cta') ? 'cta' : el.matches('.hud-toggle') ? 'toggle' : 'other'
      const focusSurface = el.querySelector(':scope > .hud-control__light') ?? el
      const visible = kind === 'search'
        ? parseFloat(style.getPropertyValue('--edge-width')) >= 2
        : getComputedStyle(focusSurface).backgroundImage !== 'none'
      return { kind, visible, outline: style.outlineStyle }
    })
    if (!stop) break
    stops.push(stop)
  }
  const kinds = stops.map(stop => stop.kind)
  expect(stops.filter(stop => stop.outline !== 'none')).toEqual([])
  expect(stops.every(stop => stop.visible)).toBe(true)
  expect(kinds.indexOf('tab')).toBeGreaterThan(-1)
  expect(kinds.indexOf('toggle')).toBeGreaterThan(-1)
  expect(kinds.indexOf('search')).toBeGreaterThan(kinds.indexOf('tab'))
  expect(kinds.indexOf('cta')).toBeGreaterThan(kinds.indexOf('search'))
  expect(kinds.filter(kind => kind === 'cta')).toHaveLength(4)

  await page.getByRole('button', { name: '遊戲' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('article')).toHaveCount(2)
  await search.focus()
  await page.keyboard.type('skyline')
  await expect(page.getByRole('article')).toHaveCount(1)

  await search.blur()
  expect(await rimColor()).toBe(idleRim)
  if (hasTouch) await search.tap()
  else await search.click()
  await expect(search).toBeFocused()
  await expect(search).toHaveCSS('outline-style', 'none')
  expect(await rimColor()).not.toBe(idleRim)
  const selectedTabRim = await page.locator('.hud-tab[aria-pressed="true"]').evaluate(el =>
    getComputedStyle(el, '::before').backgroundColor)
  expect(await rimColor()).toBe(selectedTabRim)

  const light = page.locator('.search .hud-control__light')
  const lightStyle = (property: string) => light.evaluate((el, name) =>
    getComputedStyle(el, '::after').getPropertyValue(name), property)
  await expect.poll(() => lightStyle('opacity')).toBe('1')
  expect(await lightStyle('transition-property')).toBe('opacity')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await search.blur()
  expect(await lightStyle('transition-duration')).toBe('0s')
  expect(await lightStyle('opacity')).toBe('0')

  await page.emulateMedia({ forcedColors: 'active' })
  const games = page.getByRole('button', { name: '遊戲' })
  await page.getByRole('button', { name: '全部' }).focus()
  await page.keyboard.press('Tab')
  await expect(games).toBeFocused()
  await expect(games).toHaveCSS('outline-style', 'solid')
  await expect(games).toHaveCSS('outline-width', '2px')
})

test('hover scales only the artwork, and only for a fine pointer', async ({ page }) => {
  await page.goto('/')
  const card = page.getByRole('article').first()
  const image = card.locator('img')
  await card.scrollIntoViewIfNeeded()
  await settled(page)
  const before = await card.boundingBox()
  await card.hover()
  if (await finePointer(page)) await expect.poll(() => scaleOf(image)).toBeCloseTo(1.045, 3)
  else {
    await page.waitForTimeout(700)
    expect(await scaleOf(image)).toBe(1)
  }
  expect(await card.boundingBox()).toEqual(before)
  expect(await transformOf(card)).toBe('none')
})

test('pressing a control scales it to 0.96 and releases back', async ({ page }) => {
  await page.goto('/')
  for (const control of [page.getByRole('button', { name: '遊戲' }), page.locator('a.project-cta').first()]) {
    await control.scrollIntoViewIfNeeded()
    await settled(page)
    await control.hover()
    await page.mouse.down()
    await expect.poll(() => scaleOf(control)).toBeCloseTo(0.96, 3)
    await page.mouse.move(2, 2) // leave before releasing, so the link is not followed
    await page.mouse.up()
    await expect.poll(() => scaleOf(control)).toBe(1)
  }
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.hud-tab')!).getPropertyValue('-webkit-tap-highlight-color'))).toBe('rgba(0, 0, 0, 0)')
})

test('background drifts on a 22s cycle and reduced motion stops it and the scaling', async ({ page }) => {
  await page.goto('/')
  const ambient = page.locator('.app-bg__ambient')
  const animation = () => ambient.evaluate(el => [getComputedStyle(el).animationName, getComputedStyle(el).animationDuration])
  expect(await animation()).toEqual(['ambient-drift', '22s'])
  expect(await page.locator('.app-bg').evaluate(el => getComputedStyle(el).position)).toBe('fixed')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect((await animation())[0]).toBe('none')
  const card = page.getByRole('article').first()
  await card.hover()
  await page.waitForTimeout(100)
  expect(await scaleOf(card.locator('img'))).toBe(1)
  const tab = page.getByRole('button', { name: '遊戲' })
  await tab.hover()
  await page.mouse.down()
  await page.waitForTimeout(100)
  expect(await scaleOf(tab)).toBe(1)
  await page.mouse.move(2, 2)
  await page.mouse.up()
})

test('background motion can be switched off in the site config', async ({ page }) => {
  const source = readFileSync(new URL('../../src/config/site.ts', import.meta.url), 'utf8')
  const edited = source.replace('backgroundMotion: true', 'backgroundMotion: false').replace(/\} as const[\s\S]*$/, '}')
  expect(edited).toContain('backgroundMotion: false')
  await overrideConfig(page, 'site.ts', edited)
  await page.goto('/')
  await expect(page.locator('.app-bg')).toBeAttached()
  await expect(page.locator('.app-bg').getByText('Wes', { exact: true })).toBeAttached()
  expect(await page.locator('.app-bg__ambient').evaluate(el => getComputedStyle(el).animationName)).toBe('none')
})

test('safe-area insets pad the header, content and footer', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('meta[name=viewport]')).toHaveAttribute('content', /viewport-fit=cover/)
  const inset = (name: string) => page.evaluate(property => getComputedStyle(document.documentElement).getPropertyValue(property).trim(), name)
  expect(await inset('--safe-left')).toBe('0px') // env(safe-area-inset-left) resolved
  const edges = () => page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const footer = document.querySelector('footer')!
    return {
      brand: rect('.brand').left, title: rect('h1').left, brandTop: rect('.brand').top,
      right: innerWidth - rect('.site-footer a').right, bottom: parseFloat(getComputedStyle(footer).paddingBottom),
    }
  })
  await settled(page)
  const before = await edges()
  // A device insets either the short edges (portrait) or the long ones (landscape), so each pair is checked alone.
  const withInsets = async (insets: Record<string, string>) => {
    await page.evaluate(values => {
      for (const side of ['top', 'right', 'bottom', 'left']) document.documentElement.style.removeProperty(`--safe-${side}`)
      for (const [side, value] of Object.entries(values)) document.documentElement.style.setProperty(`--safe-${side}`, value)
    }, insets)
    return edges()
  }
  const portrait = await withInsets({ top: '24px', bottom: '20px' })
  expect(portrait.brandTop - before.brandTop).toBeCloseTo(24, 0)
  expect(portrait.bottom - before.bottom).toBeCloseTo(20, 0)
  const landscape = await withInsets({ left: '40px', right: '32px' })
  expect(landscape.brand - before.brand).toBeCloseTo(40, 0)
  expect(landscape.title - before.title).toBeCloseTo(40, 0)
  expect(landscape.right - before.right).toBeCloseTo(32, 0)
  expect(await noOverflow(page)).toBe(true)
})

test('a failed artwork shows a tidy fallback instead of a broken image', async ({ page }) => {
  await page.route('**/images/ice-blue/skyline-*', route => route.abort())
  await page.goto('/')
  const card = page.getByRole('article').first()
  await expect(card.locator('.artwork__fallback')).toBeVisible()
  await expect(card.locator('img')).toHaveCount(0)
  await expect(card.getByRole('heading', { name: 'Skyline Rush' })).toBeVisible()
  await expect(page.getByRole('article').nth(1).locator('img')).toHaveCount(1)
  const box = await card.locator('.artwork').boundingBox()
  const other = await page.getByRole('article').nth(1).locator('.artwork').boundingBox()
  expect(box!.height).toBeCloseTo(other!.height, 0)
  expect(await noOverflow(page)).toBe(true)
})

test('resizing and rotating keeps the layout valid and swaps the artwork variant', async ({ page }) => {
  await page.goto('/')
  const { width, height } = page.viewportSize()!
  for (const [w, h] of [[height, width], [width, height], [Math.max(320, Math.round(width * 0.62)), height]]) {
    await page.setViewportSize({ width: w, height: h })
    const variant = variantFor(w, h)
    const sources = await loadedSources(page)
    expect(sources[0]).toMatch(new RegExp(projects[0].images[variant].src + '$'))
    expect(await noOverflow(page)).toBe(true)
    await expect(page.getByRole('article')).toHaveCount(4)
  }
})

test('the locale switch changes text, title and lang, and is remembered', async ({ page, hasTouch }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW')
  await expect(page.getByRole('heading', { level: 1, name: '作品總覽' })).toBeVisible()
  await expect(page).toHaveTitle(/^作品總覽 · /)
  await expect(page.getByText('來玩遊戲、試試工具，順便認識我。')).toBeVisible()
  await expect(page.getByRole('heading', { name: '遊戲' })).toBeVisible()
  const language = page.getByRole('button', { name: '語言' })
  const english = page.getByRole('button', { name: 'English' })
  const chinese = page.getByRole('button', { name: '繁體中文' })
  const chineseRow = chinese.locator('.locale__option-content')
  const englishRow = english.locator('.locale__option-content')
  const chineseMark = chinese.getByText('✓', { exact: true })
  const englishMark = english.getByText('✓', { exact: true })
  await expect(english).toBeHidden()
  await language.press('Enter')
  await expect(language).toHaveAttribute('aria-expanded', 'true')
  await expect(chinese).toHaveAttribute('aria-pressed', 'true')
  await expect(chineseMark).toBeVisible()
  await expect(englishMark).toBeHidden()
  await expect(chinese).toBeFocused()
  await expect(chinese).toHaveCSS('outline-style', 'none')
  await expect(chineseRow).toHaveCSS('text-decoration-line', 'none')
  await page.keyboard.press('Tab')
  await expect(english).toBeFocused()
  await expect(english).toHaveCSS('outline-style', 'none')
  // Items now paint through the same HUD pseudo-elements as the trigger.
  const face = (control: Locator) => control.evaluate(el => getComputedStyle(el, '::after').backgroundImage)
  const rim = (control: Locator) => control.evaluate(el => getComputedStyle(el, '::before').backgroundImage)
  const sheen = (control: Locator) => control.locator('.hud-control__light').evaluate(el => getComputedStyle(el, '::before').opacity)
  const selectedFace = await face(chinese)
  const idleFace = await face(english)
  const selectedRim = await rim(chinese)
  expect(selectedFace).toBe(await face(language))
  expect(selectedFace).not.toBe(idleFace)
  expect(selectedFace).not.toBe('none')
  expect(selectedRim).not.toBe(await rim(english))
  await expect(englishRow).toHaveCSS('outline-style', 'none')
  await expect(chineseRow).toHaveCSS('outline-style', 'none')
  await expect(english.locator('.hud-control__light')).not.toHaveCSS('background-image', 'none')
  await expect(chinese.locator('.hud-control__light')).toHaveCSS('background-image', 'none')
  await page.keyboard.press('Escape')
  await expect(language).toBeFocused()
  await expect(english).toBeHidden()
  await page.getByRole('heading', { name: '遊戲' }).click()
  await language.click()
  await settled(page)
  const languageMenu = page.getByRole('group', { name: '語言' })
  await expect(languageMenu).not.toHaveClass(/\bhud-plate\b/)
  await expect(languageMenu).toHaveCSS('border-top-width', '0px')
  await expect(languageMenu).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(languageMenu).toHaveCSS('box-shadow', 'none')
  // The option list still scrolls when space is short, but draws no scrollbar.
  const optionList = languageMenu.locator('.hud-dropdown-menu__items')
  await expect(optionList).toHaveCSS('overflow-y', 'auto')
  await expect(optionList).toHaveCSS('scrollbar-width', 'none')
  expect(await optionList.evaluate(el => el.offsetWidth - el.clientWidth)).toBe(0)
  expect(await languageMenu.evaluate(el => ['::before', '::after'].map(pseudo => getComputedStyle(el, pseudo).content))).toEqual(['none', 'none'])
  const menu = (await languageMenu.boundingBox())!
  const [triggerBox, englishBox, chineseBox] = await Promise.all([
    language.boundingBox(), english.boundingBox(), chinese.boundingBox(),
  ])
  const gutter = await languageMenu.locator('.hud-dropdown-menu__items').evaluate(el => parseFloat(getComputedStyle(el).paddingLeft))
  expect(gutter).toBeGreaterThanOrEqual(16)
  expect(menu.width).toBe(134 + 2 * gutter)
  // Compare the real selected tab and option: one contour and one shadow owner.
  const selectedTab = page.locator('.hud-tab[aria-pressed="true"]')
  const tabFilter = await selectedTab.evaluate(el => getComputedStyle(el).filter)
  expect(tabFilter).toContain('drop-shadow')
  await expect(chinese).toHaveCSS('filter', tabFilter)
  await expect(languageMenu).toHaveCSS('filter', 'none')
  const clip = (control: Locator) => control.evaluate(el => getComputedStyle(el, '::before').clipPath)
  expect(await clip(chinese)).toContain('polygon(')
  expect(await clip(english)).toBe(await clip(chinese))
  for (const [row, buttonBox] of [[englishRow, englishBox!], [chineseRow, chineseBox!]] as const) {
    await expect(row).toBeVisible()
    await expect(row).toHaveCSS('font-size', '15px')
    expect(buttonBox.height).toBe(44)
    expect(await row.boundingBox()).toEqual(buttonBox)
  }
  expect(menu.height).toBe(92 + 2 * gutter)
  for (const item of [chineseBox!, englishBox!]) {
    expect(item.x - menu.x).toBeGreaterThanOrEqual(gutter - 0.5)
    expect(menu.x + menu.width - item.x - item.width).toBeGreaterThanOrEqual(gutter - 0.5)
  }
  expect(chineseBox!.y - menu.y).toBeGreaterThanOrEqual(gutter - 0.5)
  expect(menu.y + menu.height - englishBox!.y - englishBox!.height).toBeGreaterThanOrEqual(gutter - 0.5)
  expect(await face(chinese)).toBe(selectedFace)
  expect(await face(english)).toBe(idleFace)
  for (const item of [chinese, english]) {
    await expect(item).toHaveClass(/hud-control/)
    await expect(item).toHaveClass(/hud-press/)
    await expect(item).toHaveAttribute('data-sfx', 'press')
    await expect(item).toHaveAttribute('data-sfx-hover', 'hover')
    await expect(item.locator('.hud-control__light')).toHaveCount(1)
  }
  if (await finePointer(page)) {
    await english.hover()
    await expect.poll(() => sheen(english)).toBe('1')
    expect(await rim(english)).toContain('gradient')
    expect(await face(english)).toBe(idleFace)
    await expect(chineseMark).toBeVisible()
    await chinese.hover()
    await expect.poll(() => sheen(chinese)).toBe('1')
    await expect.poll(() => sheen(english)).toBe('0')
    expect(await face(chinese)).toBe(selectedFace)
    expect(await face(english)).toBe(idleFace)
  }
  expect(englishBox!.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height)
  expect(englishBox!.x).toBeGreaterThanOrEqual(0)
  expect(englishBox!.x + englishBox!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  const { width, height } = page.viewportSize()!
  if (width < 600 || (width > height && height <= 600)) {
    expect(menu.x).toBeGreaterThanOrEqual(12)
    expect(width - (menu.x + menu.width)).toBeGreaterThanOrEqual(12)
    expect(menu.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height + 8)
  }
  if (page.viewportSize()!.width < 360) {
    const brand = (await page.locator('.brand').boundingBox())!
    expect(Math.abs(brand.y - triggerBox!.y)).toBeLessThan(1)
  }
  expect(await noOverflow(page)).toBe(true)
  await page.getByRole('heading', { name: '遊戲' }).click()
  await expect(english).toBeHidden()
  await language.click()
  await expect(english).toHaveAttribute('aria-pressed', 'false')
  if (hasTouch) await english.tap()
  else await english.click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1, name: 'Project Hub' })).toBeVisible()
  await expect(page.getByText('Play a game, try a tool, and get to know me.')).toBeVisible()
  await expect(page.getByText('Project index', { exact: true })).toHaveCount(0)
  const languageEn = page.getByRole('button', { name: 'Language' })
  await expect(languageEn).toBeFocused()
  await expect(english).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Games' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Taiwan Election Watch' })).toBeVisible()
  await expect(page).toHaveTitle(en.meta.title)
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', en.meta.description)
  await expect(page.getByRole('searchbox', { name: 'Search projects' })).toHaveAttribute('placeholder', 'Search projects…')
  await expect(page.getByRole('img', { name: /white supercar/ })).toBeVisible()
  await page.getByRole('searchbox').fill('racing')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('searchbox').fill('')
  expect(await noOverflow(page)).toBe(true) // English labels are the longer ones

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Games' })).toBeVisible()
  await languageEn.click()
  await expect(english).toHaveAttribute('aria-pressed', 'true')
  await expect(englishMark).toBeVisible()
  await expect(chineseMark).toBeHidden()
  expect(await face(english)).toBe(selectedFace)
  expect(await face(chinese)).toBe(idleFace)
  await chinese.click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW')
  await expect(page.getByRole('heading', { level: 1, name: '作品總覽' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '遊戲' })).toBeVisible()
})

test('header controls keep breathing room above and below the row', async ({ page }) => {
  await page.goto('/')
  const header = (await page.getByRole('banner').boundingBox())!
  const tools = (await page.locator('.header-tools').boundingBox())!
  expect(tools.y - header.y).toBeGreaterThanOrEqual(8)
  expect(header.y + header.height - (tools.y + tools.height)).toBeGreaterThanOrEqual(8)
})

test('the locale options open left-aligned below their trigger through page scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: '語言' })
  await trigger.press('Enter')
  const geometry = () => trigger.evaluate((button: HTMLButtonElement) => {
    const menu = button.popoverTargetElement!
    const first = menu.querySelector<HTMLElement>('.locale__option')!
    const anchor = button.getBoundingClientRect()
    const outer = menu.getBoundingClientRect()
    const item = first.getBoundingClientRect()
    const style = getComputedStyle(menu)
    const gap = parseFloat(style.getPropertyValue('--space-2')) * parseFloat(getComputedStyle(document.documentElement).fontSize)
    // The menu may not pass the header's right gutter; at that edge it shifts left instead.
    const bar = document.querySelector<HTMLElement>('.site-header__bar')!
    const rightLimit = innerWidth - parseFloat(getComputedStyle(bar).paddingRight)
    return {
      gap: outer.top - anchor.bottom,
      gapToken: gap,
      faceLeft: item.left,
      anchorLeft: anchor.left,
      expectedFaceLeft: Math.min(anchor.left, rightLimit - outer.width + (item.left - outer.left)),
      left: outer.left,
      right: outer.right,
      width: innerWidth,
      scroll: scrollY,
    }
  })
  const before = await geometry()
  expect(before.gap).toBeCloseTo(before.gapToken, 0)
  // Menus drop from the trigger's leading edge, like most site dropdowns.
  expect(before.faceLeft).toBeCloseTo(before.expectedFaceLeft, 0)
  if (before.width >= 390) expect(before.faceLeft).toBeCloseTo(before.anchorLeft, 0)
  expect(before.left).toBeGreaterThanOrEqual(0)
  expect(before.right).toBeLessThanOrEqual(before.width)
  for (const offset of [48, 16, 0]) {
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), offset)
    await expect.poll(async () => {
      const actual = await geometry()
      return [actual.scroll, Math.round(actual.gap), Math.round(actual.faceLeft - actual.expectedFaceLeft)]
    }).toEqual([offset, Math.round(before.gap), 0])
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('#locale-menu')).toBeHidden()
})

test('a locale trigger at the header edge shifts its menu back inside the viewport', async ({ page }) => {
  const source = readFileSync(new URL('../../src/config/site.ts', import.meta.url), 'utf8')
  const edited = source.replace("url: 'https://github.com/weskao', enabled: true", "url: 'https://github.com/weskao', enabled: false")
    .replace(/\} as const[\s\S]*$/, '}')
  expect(edited).toContain('enabled: false')
  await overrideConfig(page, 'site.ts', edited)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: '語言' })
  await trigger.press('Enter')
  const menu = page.locator('#locale-menu')
  await expect(menu).toBeVisible()
  const [triggerBox, menuBox, faceBox, width] = await Promise.all([
    trigger.boundingBox(), menu.boundingBox(), menu.locator('.locale__option').first().boundingBox(),
    page.evaluate(() => innerWidth),
  ])
  expect(menuBox!.x).toBeGreaterThanOrEqual(0)
  expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(width)
  // Never past the trigger's leading edge, and never overhanging the viewport.
  expect(faceBox!.x).toBeLessThanOrEqual(triggerBox!.x + 0.5)
  expect(await noOverflow(page)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('the locale dropdown animates both ways and respects reduced motion', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: '語言' })
  const transitions = () => trigger.evaluate((button: HTMLButtonElement) => {
    button.click()
    const menu = button.popoverTargetElement!
    const items = menu.querySelector<HTMLElement>('.hud-dropdown-menu__items')!
    // Inspect the actual CSS transitions on both the stationary viewport and moving items.
    const animations = menu.getAnimations({ subtree: true })
      .filter((animation): animation is CSSTransition => animation instanceof CSSTransition)
    const slide = animations.find(animation =>
      animation.transitionProperty === 'transform' &&
      (animation.effect as KeyframeEffect).target === items)
    let direction = 0
    let scaleUnchanged = true
    if (slide) {
      const previousTime = slide.currentTime
      slide.pause()
      const duration = Number(slide.effect!.getComputedTiming().duration)
      slide.currentTime = duration * 0.1
      const start = new DOMMatrixReadOnly(getComputedStyle(items).transform)
      slide.currentTime = duration * 0.9
      const end = new DOMMatrixReadOnly(getComputedStyle(items).transform)
      direction = Math.sign(end.m42 - start.m42)
      scaleUnchanged = [start, end].every(matrix => matrix.m11 === 1 && matrix.m22 === 1)
      slide.currentTime = previousTime
      slide.play()
    }
    return {
      properties: animations.map(animation => animation.transitionProperty),
      direction,
      scaleUnchanged,
    }
  })
  const menu = page.locator('#locale-menu')

  const opening = await transitions()
  expect(opening.properties).toEqual(expect.arrayContaining(['opacity', 'transform']))
  expect(opening.direction).toBe(1)
  expect(opening.scaleUnchanged).toBe(true)
  await settled(page)
  const closing = await transitions()
  expect(closing.properties).toEqual(expect.arrayContaining(['opacity', 'transform']))
  expect(closing.direction).toBe(-1)
  expect(closing.scaleUnchanged).toBe(true)
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(menu).toHaveCSS('pointer-events', 'none')
  await expect(menu).toBeHidden()

  // Reversing the transition must not leave a stuck or duplicate popover.
  await trigger.evaluate((button: HTMLButtonElement) => {
    button.click()
    button.click()
    button.click()
  })
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(menu).toBeVisible()
  await expect(menu).toHaveCSS('pointer-events', 'auto')
  await trigger.press('Escape')
  await expect(menu).toBeHidden()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect((await transitions()).properties).toEqual([])
  await expect(menu).toBeVisible()
  expect((await transitions()).properties).toEqual([])
  await expect(menu).toBeHidden()
})

test('fine pointers get distinct cursors for the page, buttons, links, text and press', async ({ page }) => {
  await page.goto('/')
  if (!await finePointer(page)) {
    await expect(page.getByRole('searchbox')).not.toHaveCSS('cursor', /cursor-.*\.svg/)
    return
  }
  const tab = page.getByRole('button', { name: '遊戲' })
  const arrow = new URL('images/ui/cursor-arrow.svg', page.url())
  await expect(page.locator('html')).toHaveCSS('--cursor-arrow', `url("${arrow.href}")`)
  await expect(page.locator('body')).toHaveCSS('cursor', /cursor-arrow\.svg.*default/)
  await expect(page.getByRole('searchbox')).toHaveCSS('cursor', /cursor-text\.svg.*text/)
  await expect(page.locator('a.project-cta').first()).toHaveCSS('cursor', /cursor-link\.svg.*pointer/)
  await tab.hover()
  await expect(tab).toHaveCSS('cursor', /cursor-hover\.svg.*pointer/)
  await page.mouse.down()
  await expect(tab).toHaveCSS('cursor', /cursor-press\.svg.*pointer/)
  await page.mouse.up()
})

test('every project uses the same illuminated HUD action', async ({ page }) => {
  await page.goto('/')
  const actions = page.locator('.project-cta')
  await expect(actions).toHaveCount(4)
  const treatments = await actions.evaluateAll(links => links.map(link => {
    const edge = getComputedStyle(link, '::before')
    return [edge.clipPath, edge.backgroundColor]
  }))
  expect(treatments[0][0]).toContain('polygon(')
  expect(new Set(treatments.map(treatment => treatment.join('|'))).size).toBe(1)
})

test('a tab with zero projects is absent, and so is All when one tab remains', async ({ page }) => {
  const without = (...ids: string[]) => 'export const projects = ' + JSON.stringify(projects.map(p => ({ ...p, enabled: !ids.includes(p.id) })))
  const tabs = page.getByRole('navigation', { name: '作品分類' }).getByRole('button')

  await overrideConfig(page, 'projects.ts', without('election-watch'))
  await page.goto('/')
  await expect(tabs).toHaveText(['全部', '遊戲', '個人檔案'])
  await expect(page.locator('main section')).toHaveCount(2)
  await expect(page.locator('#other')).toHaveCount(0)
  await expect(page.getByRole('article')).toHaveCount(3)

  await page.unrouteAll()
  await overrideConfig(page, 'projects.ts', without('election-watch', 'personal-profile'))
  await page.goto('/')
  await expect(tabs).toHaveText(['遊戲'])
  await expect(tabs).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('article')).toHaveCount(2)
})

test('tab icons render when they load and leave no trace when they fail', async ({ page }) => {
  const iconFiles = '**/images/ui/tab-*.webp'
  await page.route(iconFiles, route => route.abort())
  await page.goto('/')
  const tab = page.getByRole('button', { name: '遊戲' })
  const icons = page.locator('.hud-tab img')
  await expect(icons.locator('visible=true')).toHaveCount(0)
  const textOnly = (await tab.boundingBox())!.width

  await page.unroute(iconFiles)
  await page.reload()
  await expect(tab.locator('img')).toBeVisible()
  await expect(tab.locator('img')).toHaveAttribute('alt', '')
  expect((await tab.locator('img').boundingBox())!.width).toBeLessThanOrEqual(24)
  expect((await tab.boundingBox())!.width).toBeGreaterThanOrEqual(textOnly)
  expect(await noOverflow(page)).toBe(true)
})

test('the footer shows the package version once', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('footer').getByText('v' + version, { exact: true })).toHaveCount(1)
})

test('category tabs wrap into even rows, never leaving one tab alone', async ({ page }) => {
  await page.goto('/')
  await settled(page)
  const tops = await page.locator('.hud-tab').evaluateAll(tabs => tabs.map(tab => Math.round(tab.getBoundingClientRect().top)))
  const rows = [...new Set(tops)].map(top => tops.filter(value => value === top).length)
  expect(new Set(rows).size, `tabs per row: ${rows.join('+')}`).toBe(1)
})

test('category and audio icons ship at three times their displayed size', async ({ page }) => {
  await page.goto('/')
  const tabs = page.locator('.hud-tab img')
  const audio = page.locator('button.hud-toggle img')
  await expect(tabs).toHaveCount(4)
  await expect(audio).toHaveCount(2)
  for (const icon of [...await tabs.all(), ...await audio.all()]) {
    await expect(icon).toBeVisible()
    await expect.poll(() => icon.evaluate((image: HTMLImageElement) => {
      const { width, height } = image.getBoundingClientRect()
      return [image.naturalWidth / width, image.naturalHeight / height]
    }), { message: await icon.getAttribute('src') ?? 'HUD icon' }).toEqual([3, 3])
  }
})

test('tab icons reserve their space while loading, so the row never reflows', async ({ page }) => {
  let release = () => {}
  const held = new Promise<void>(resolve => { release = resolve })
  await page.route('**/images/ui/tab-*.webp', async route => { await held; await route.continue() })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const tabs = page.locator('.hud-tab')
  await expect(tabs.first()).toBeVisible()
  const widths = () => tabs.evaluateAll(all => all.map(tab => tab.getBoundingClientRect().width))
  const before = await widths()
  release()
  await expect(tabs.first().locator('.hud-icon')).toBeVisible()
  expect(await widths()).toEqual(before)
})

test('a lone card outside games fills its row instead of leaving an empty column', async ({ page }) => {
  await page.goto('/')
  await settled(page)
  for (const id of ['profile', 'other']) {
    const grid = page.locator(`#${id} .cards`)
    const card = grid.getByRole('article')
    await expect(card).toHaveCount(1)
    const [gridWidth, cardWidth] = await Promise.all([
      grid.evaluate(el => el.clientWidth),
      card.evaluate(el => el.getBoundingClientRect().width),
    ])
    expect(Math.abs(gridWidth - cardWidth)).toBeLessThanOrEqual(1)
  }
})
