import { expect, test } from '@playwright/test'

test('compact artwork fills its frame with the responsive image behind the uncropped original', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const cards = page.locator('.card--compact')
  await expect(cards).toHaveCount(2)
  for (const card of await cards.all()) {
    const frame = card.locator('.card__art')
    const image = frame.locator('img')
    const backdrop = frame.locator('.artwork__backdrop')
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true)
    await expect(frame).toHaveCSS('background-color', 'rgb(11, 18, 30)')
    const source = await image.evaluate(el => el.currentSrc)
    await expect(backdrop).toHaveCSS('background-image', `url("${source}")`)
    await expect(backdrop).toHaveCSS('background-size', 'cover')
    await expect(image).toHaveCSS('object-fit', 'contain')
    const frameBox = (await frame.boundingBox())!
    const imageBox = (await image.boundingBox())!
    expect(imageBox.width).toBeCloseTo(frameBox.width)
    expect(imageBox.height).toBeCloseTo(frameBox.height)
    const backdropBox = (await backdrop.boundingBox())!
    expect(backdropBox.x).toBeLessThanOrEqual(frameBox.x)
    expect(backdropBox.y).toBeLessThanOrEqual(frameBox.y)
    expect(backdropBox.x + backdropBox.width).toBeGreaterThanOrEqual(frameBox.x + frameBox.width)
    expect(backdropBox.y + backdropBox.height).toBeGreaterThanOrEqual(frameBox.y + frameBox.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
})
