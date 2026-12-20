import { expect, test } from '@playwright/test'

test('compact covers blend the portrait edges and frame the wide dashboard at every size', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const covers = page.locator('.card--compact .card__art')
  await expect(covers).toHaveCount(2)
  for (const cover of await covers.all()) {
    const image = cover.locator('img')
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true)
    await expect(cover).toHaveCSS('background-image', /radial-gradient/)
    await expect(cover.locator('.artwork__backdrop')).toHaveCount(0)
    await expect(cover).toHaveCSS('overflow', 'hidden')
  }

  const portrait = page.locator('#profile .card__art img')
  await expect(portrait).toHaveCSS('mask-image', /radial-gradient/)
  await expect(portrait).toHaveCSS('object-fit', 'contain')

  const dashboard = page.locator('#other .card__art')
  const screen = dashboard.locator('img')
  expect(await screen.evaluate(el => el.naturalWidth / el.naturalHeight)).toBeGreaterThan(1)
  const frame = (await dashboard.boundingBox())!
  const box = (await screen.boundingBox())!
  expect(box.width).toBeGreaterThan(frame.width * 0.65)
  expect(box.x).toBeGreaterThan(frame.x)
  expect(box.y).toBeGreaterThan(frame.y)
  expect(box.x + box.width).toBeLessThan(frame.x + frame.width)
  expect(box.y + box.height).toBeLessThan(frame.y + frame.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})
