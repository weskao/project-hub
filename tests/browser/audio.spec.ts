import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { audioConfig } from '../../src/config/audio.ts'

const zh = JSON.parse(readFileSync(new URL('../../src/i18n/locales/zh-TW.json', import.meta.url), 'utf8'))

test('music starts on the first interaction by default and both mute choices persist', async ({ page }) => {
  const audioRequests: string[] = []
  page.on('request', request => { if (request.url().includes(audioConfig.music.src)) audioRequests.push(request.url()) })
  await page.goto('/')
  const music = page.locator('.header-tools').getByRole('button', { name: zh.audio.music })
  const sound = page.locator('.header-tools').getByRole('button', { name: zh.audio.sound })
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  expect(audioRequests).toHaveLength(0)

  const [track] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith(audioConfig.music.src)),
    page.getByRole('button', { name: zh.tabs.games }).click(),
  ])
  expect(track.ok()).toBe(true)
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')

  await page.reload()
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: zh.tabs.games }).click()
  expect(audioRequests).toHaveLength(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
