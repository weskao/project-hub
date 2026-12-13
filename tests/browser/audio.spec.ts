import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { audioConfig } from '../../src/config/audio.ts'

const zh = JSON.parse(readFileSync(new URL('../../src/i18n/locales/zh-TW.json', import.meta.url), 'utf8'))

test('audio toggles sit in the header, music loads only on demand and both choices persist', async ({ page }) => {
  const audioRequests: string[] = []
  page.on('request', request => { if (request.url().includes(audioConfig.music.src)) audioRequests.push(request.url()) })
  await page.goto('/')
  const music = page.locator('.header-tools').getByRole('button', { name: zh.audio.music })
  const sound = page.locator('.header-tools').getByRole('button', { name: zh.audio.sound })
  await expect(music).toHaveAttribute('aria-pressed', String(audioConfig.music.defaultOn))
  await expect(sound).toHaveAttribute('aria-pressed', String(audioConfig.sfx.defaultOn))
  expect(audioRequests).toHaveLength(0)

  await music.click()
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => audioRequests.length).toBeGreaterThan(0)
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')

  await page.reload()
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
