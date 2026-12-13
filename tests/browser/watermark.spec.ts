import { expect, test } from '@playwright/test'

test('watermark text stays inside the viewport with room at the edges', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  const watermark = page.locator('.app-bg__watermark-text')
  await expect(watermark).toBeVisible()
  const { width, height } = page.viewportSize()!
  const box = (await watermark.boundingBox())!

  expect.soft(box.x).toBeGreaterThanOrEqual(0)
  expect.soft(width - box.x - box.width).toBeGreaterThanOrEqual(8)
  expect.soft(height - box.y - box.height).toBeGreaterThanOrEqual(8)
})
