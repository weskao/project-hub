// Captures the Ice Blue visual-verification set: node scripts/capture-implementation.mjs <baseUrl>
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { chromium } from '@playwright/test'

const base = process.argv[2]
if (!base) throw new Error('usage: node scripts/capture-implementation.mjs <baseUrl>')
const out = new URL('../docs/designs/ice-blue/implementation/', import.meta.url).pathname
mkdirSync(out, { recursive: true })

const touch = { hasTouch: true }
const phone = { isMobile: true, hasTouch: true }
// Mirrors playwright.config.ts projects.
const viewports = {
  desktop: { viewport: { width: 1440, height: 900 } },
  'tablet-portrait': { viewport: { width: 820, height: 1180 }, ...touch },
  'tablet-landscape': { viewport: { width: 1024, height: 768 }, ...touch },
  'mobile-portrait': { viewport: { width: 390, height: 844 }, ...phone },
  'mobile-landscape': { viewport: { width: 844, height: 390 }, ...phone },
  'foldable-cover': { viewport: { width: 320, height: 720 }, ...phone },
  'foldable-open': { viewport: { width: 720, height: 900 }, ...touch },
}

const toWebp = (png, name) => {
  execFileSync('/opt/homebrew/bin/cwebp', ['-quiet', '-q', '82', png, '-o', `${out}${name}.webp`])
  rmSync(png)
}

// Fonts, finite animations, lazy images; ends scrolled back to the top.
const settle = async page => {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})))
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise(r => setTimeout(r, 120))
    }
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    await Promise.all([...document.images].map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r })))
    scrollTo({ top: 0, behavior: 'instant' })
    while (scrollY !== 0) await new Promise(r => setTimeout(r, 50))
    await new Promise(r => setTimeout(r, 200))
  })
}

const browser = await chromium.launch()
for (const [name, opts] of Object.entries(viewports)) {
  const context = await browser.newContext({ ...opts, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  await settle(page)
  const png = `${out}${name}.png`
  await page.screenshot({ path: png, fullPage: true })
  toWebp(png, name)
  await context.close()
}

// Hover and press crops at desktop.
{
  const context = await browser.newContext({ ...viewports.desktop, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  await settle(page)
  const card = page.locator('.card').first()
  const frame = async () => {
    const b = await card.boundingBox()
    const m = 24
    return { x: Math.max(0, b.x - m), y: Math.max(0, b.y - 12), width: b.width + 2 * m, height: b.height + m + 12 }
  }
  // Card top sits just below the sticky header so the whole card fits in the viewport (fullPage clip would drop :active).
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), (await card.boundingBox()).y - 110)
  while ((await card.boundingBox()).y > 111) await page.waitForTimeout(50)
  const art = await card.locator('.card__art').boundingBox()
  await page.mouse.move(art.x + art.width / 2, art.y + art.height / 2)
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${out}hover.png`, clip: await frame() })
  toWebp(`${out}hover.png`, 'hover')

  const button = card.locator('.project-cta')
  const bb = await button.boundingBox()
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${out}press.png`, clip: await frame() })
  await page.mouse.up()
  toWebp(`${out}press.png`, 'press')
  await context.close()
}

// Interaction clip.
{
  const dir = `${out}.video/`
  const context = await browser.newContext({ ...viewports.desktop, deviceScaleFactor: 1, recordVideo: { dir, size: { width: 1440, height: 900 } } })
  const page = await context.newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3000)
  const cards = page.locator('.card')
  for (let i = 0; i < Math.min(2, await cards.count()); i++) {
    const b = await cards.nth(i).boundingBox()
    await page.mouse.move(b.x + 40, b.y + b.height / 2, { steps: 10 })
    await page.mouse.move(b.x + b.width - 40, b.y + b.height / 2, { steps: 25 })
  }
  const tabs = page.locator('.hud-tab')
  const tb = await tabs.first().boundingBox()
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 10 })
  await page.mouse.down()
  await page.waitForTimeout(400)
  await page.mouse.up()
  for (let i = 0; i < await tabs.count(); i++) {
    await tabs.nth(i).click()
    await page.waitForTimeout(700)
  }
  await tabs.first().click()
  const search = page.getByRole('searchbox').or(page.locator('input[type=search], input')).first()
  await search.click()
  await search.pressSequentially('skyline', { delay: 120 })
  await page.waitForTimeout(800)
  await search.fill('')
  await page.waitForTimeout(600)
  await page.setViewportSize({ width: 820, height: 1180 })
  await page.waitForTimeout(1200)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(1200)
  const video = page.video()
  await context.close()
  const raw = await video.path()
  const target = `${out}interaction.webm`
  if (statSync(raw).size > 3_000_000) {
    execFileSync('/opt/homebrew/bin/ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-an', target])
    rmSync(raw)
  } else renameSync(raw, target)
  rmSync(dir, { recursive: true, force: true })
}

await browser.close()
