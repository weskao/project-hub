import { expect, test } from '@playwright/test'

test('publishes a social card and the home-screen icons', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Wes Kao/, { timeout: 1000 })
  const socialCard = page.locator('meta[property="og:image"]')
  await expect(socialCard).toHaveCount(1, { timeout: 1000 })
  const socialImage = await socialCard.getAttribute('content')
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href')
  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  const manifestUrl = new URL(manifestHref!, page.url())
  const manifestResponse = await page.request.get(manifestUrl.href)
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(manifest.display).toBe('standalone')
  expect(new URL(manifest.start_url, manifestUrl).href).toBe(page.url())
  expect(manifest.icons.map(({ sizes, purpose }: { sizes: string; purpose?: string }) =>
    [sizes, purpose ?? 'any'])).toEqual([['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']])
  const favicon = page.locator('link[rel="icon"]')
  await expect(favicon).toHaveAttribute('type', manifest.icons[0].type)
  expect(new URL((await favicon.getAttribute('href'))!, page.url()).href)
    .toBe(new URL(manifest.icons[0].src, manifestUrl).href)

  const images = [
    { url: new URL(socialImage!, page.url()).href, width: 1200, height: 630 },
    { url: new URL(appleIcon!, page.url()).href, width: 180, height: 180 },
    ...manifest.icons.map(({ src, sizes }: { src: string; sizes: string }) => {
      const [width, height] = sizes.split('x').map(Number)
      return { url: new URL(src, manifestUrl).href, width, height }
    }),
  ]
  for (const { url, width, height } of images) {
    const dimensions = await page.evaluate(async src => {
      const image = new Image()
      image.src = src
      await image.decode()
      return [image.naturalWidth, image.naturalHeight]
    }, url)
    expect(dimensions, url).toEqual([width, height])
  }
})
