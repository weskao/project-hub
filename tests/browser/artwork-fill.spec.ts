import { expect, test } from '@playwright/test'

test('compact artwork fills its frame with edge-matched color without cropping the original', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const cards = page.locator('.card--compact')
  await expect(cards).toHaveCount(2)
  for (const card of await cards.all()) {
    const frame = card.locator('.card__art')
    const image = frame.locator('img')
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true)
    await expect(frame).toHaveCSS('background-color', 'rgb(11, 18, 30)')
    await expect(frame).toHaveCSS('background-image', 'none')
    await expect(image).toHaveCSS('object-fit', 'contain')
    const frameBox = (await frame.boundingBox())!
    const imageBox = (await image.boundingBox())!
    expect(imageBox.width).toBeCloseTo(frameBox.width)
    expect(imageBox.height).toBeCloseTo(frameBox.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
})
