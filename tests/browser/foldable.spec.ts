import { expect, test, type Page } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

async function emulateHinge(page: Page, orientation: 'vertical' | 'horizontal', offset: number) {
  const cdp = await page.context().newCDPSession(page)
  const viewport = { width: 720, height: 900, deviceScaleFactor: 1, mobile: true }
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    ...viewport,
    displayFeature: { orientation, offset, maskLength: 20 },
  })
  return () => cdp.send('Emulation.setDeviceMetricsOverride', viewport)
}

test('two side-by-side viewport segments keep controls and cards clear of the hinge', async ({ page }) => {
  const unfold = await emulateHinge(page, 'vertical', 330)
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(4)

  const controls = page.locator('.brand, .header-tools :is(a, button), .hud-tab, input[type="search"], article')
  await expect.poll(() => controls.evaluateAll(elements => elements.flatMap(element => {
    const { left, right } = element.getBoundingClientRect()
    return left >= 350 || right <= 330 ? [] : [element.textContent?.trim()]
  }))).toEqual([])

  const locale = page.getByRole('button', { name: '語言' })
  await locale.press('Enter')
  const menu = page.getByRole('group', { name: '語言' })
  const menuBox = (await menu.boundingBox())!
  const triggerBox = (await locale.boundingBox())!
  expect(menuBox.x).toBeGreaterThanOrEqual(350)
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(720)
  expect(menuBox.y - (triggerBox.y + triggerBox.height)).toBeCloseTo(8, 0)
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()

  const gameCards = page.locator('#games article')
  expect((await gameCards.nth(0).boundingBox())!.x).toBeLessThan(330)
  expect((await gameCards.nth(1).boundingBox())!.x).toBeGreaterThan(350)
  await unfold()
  await expect.poll(async () => (await gameCards.nth(0).boundingBox())!.width).toBeCloseTo(
    (await gameCards.nth(1).boundingBox())!.width,
  )
})

test('a horizontal hinge stays outside the scrollable content', async ({ page }) => {
  await emulateHinge(page, 'horizontal', 440)
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(4)

  const hingeHitsContent = () => page.evaluate(() => !!document.elementFromPoint(360, 450)?.closest('#app'))
  expect(await hingeHitsContent()).toBe(false)

  const footerLink = page.locator('.site-footer__link')
  await footerLink.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await footerLink.boundingBox())!
  expect(y + height).toBeLessThanOrEqual(440)
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.site-footer__link'), [x + width / 2, y + height / 2])).toBe(true)
  expect(await hingeHitsContent()).toBe(false)
})
