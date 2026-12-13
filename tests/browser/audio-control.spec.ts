import { test, expect } from '@playwright/test'
import { audioConfig } from '../../src/config/audio.ts'

const HARNESS = '/tests/browser/audio-harness.html'
const ICONS = '**/images/ui/ui-*.webp'
// 1x1 PNG; the <img> only cares about the bytes, not the .webp extension
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

test.describe('AudioControl', () => {
  test.beforeEach(async ({ page }) => {
    await page.route(`**/${audioConfig.music.src}`, route => route.abort())
  })

  test('renders a music and a sound button with their default pressed state', async ({ page }) => {
    await page.route(ICONS, route => route.abort())
    await page.goto(HARNESS)
    const buttons = page.locator('button.hud-toggle')
    await expect(buttons).toHaveCount(2)
    await expect(page.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true')
    for (const b of await buttons.all()) await expect(b).toHaveAttribute('type', 'button')
  })

  test('clicking toggles aria-pressed and the choice survives a reload', async ({ page }) => {
    await page.route(ICONS, route => route.abort())
    await page.goto(HARNESS)
    const music = page.getByRole('button', { name: 'Music' })
    const sound = page.getByRole('button', { name: 'Sound' })

    await music.click()
    await sound.click()
    await expect(music).toHaveAttribute('aria-pressed', 'false')
    await expect(sound).toHaveAttribute('aria-pressed', 'false')

    await page.reload()
    await expect(page.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'false')

    await page.getByRole('button', { name: 'Music' }).click()
    await page.getByRole('button', { name: 'Sound' }).click()
    await expect(page.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('falls back to the label text when the icons are missing', async ({ page }) => {
    await page.route(ICONS, route => route.abort())
    await page.goto(HARNESS)
    const music = page.locator('button.hud-toggle', { hasText: 'Music' })
    const sound = page.locator('button.hud-toggle', { hasText: 'Sound' })
    await expect(music).toBeVisible()
    await expect(sound).toBeVisible()
    await expect(page.locator('button.hud-toggle img')).toHaveCount(0)
    await expect(music).toHaveAccessibleName('Music')
  })

  test('shows the icons, not the label text, when they load', async ({ page }) => {
    await page.route(ICONS, route => route.fulfill({ contentType: 'image/png', body: PIXEL }))
    await page.goto(HARNESS)
    await expect(page.locator('button.hud-toggle img')).toHaveCount(2)
    await expect(page.locator('button.hud-toggle img').first()).toBeVisible()
    await expect(page.locator('button.hud-toggle', { hasText: 'Music' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Music' })).toBeVisible() // still named via aria-label
  })
})
