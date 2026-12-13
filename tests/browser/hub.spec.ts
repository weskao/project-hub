import { test, expect } from '@playwright/test'

test('shows games first, all four project images and correct destinations without overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '遊戲', exact: false }).first()).toBeVisible()
  await expect(page.locator('main section').first()).toHaveAttribute('id', 'games')
  await expect(page.getByRole('article')).toHaveCount(4)
  const links = page.locator('a.project-primary')
  await expect(links.nth(0)).toHaveAttribute('href', 'https://weskao.github.io/skyline-rush/')
  await expect(links.nth(1)).toHaveAttribute('href', 'https://weskao.github.io/eclipse-survivors/')
  await expect(page.getByRole('link', { name: 'v0.7.1 Release' })).toHaveAttribute('href', 'https://github.com/weskao/personl_profile/releases/tag/v0.7.1')
  for (const image of await page.locator('article img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('search, category filtering and empty reset work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '個人檔案' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Wes Kao', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '全部' }).click()
  await page.getByRole('searchbox').fill('eclipse')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('searchbox').fill('xxxxxxxx')
  await expect(page.getByText('找不到符合的作品')).toBeVisible()
  await page.getByRole('button', { name: '清除搜尋' }).click()
  await expect(page.getByRole('article')).toHaveCount(4)
})

test('every link and button is a touch target of at least 44px', async ({ page }) => {
  await page.goto('/')
  const small = await page.locator('a:not(.skip-link), button, input').evaluateAll((els) =>
    els.filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44) })
      .map((el) => el.textContent?.trim()))
  expect(small).toEqual([])
})

test('a lone card outside games fills its row instead of leaving an empty column', async ({ page }) => {
  await page.goto('/')
  for (const id of ['profile', 'other']) {
    const grid = page.locator(`#${id} .project-grid`)
    const [gridWidth, cardWidth] = await Promise.all([
      grid.evaluate((el) => el.clientWidth),
      grid.locator('article').first().evaluate((el) => el.getBoundingClientRect().width),
    ])
    expect(Math.abs(gridWidth - cardWidth)).toBeLessThanOrEqual(1)
  }
})
