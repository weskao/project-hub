import { defineConfig } from '@playwright/test'

// E2E_PORT lets parallel checkouts run their own server instead of reusing a neighbour's on 4173.
const origin = `http://127.0.0.1:${process.env.E2E_PORT ?? 4173}`
const touch = { hasTouch: true }
const phone = { isMobile: true, hasTouch: true }

// The specs replace src/config modules over the network, so they need the Vite dev server, not a build.
export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: origin, launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet-portrait', use: { viewport: { width: 820, height: 1180 }, ...touch } },
    { name: 'tablet-landscape', use: { viewport: { width: 1024, height: 768 }, ...touch } },
    { name: 'mobile-portrait', use: { viewport: { width: 390, height: 844 }, ...phone } },
    { name: 'mobile-landscape', use: { viewport: { width: 844, height: 390 }, ...phone } },
    { name: 'foldable-cover', use: { viewport: { width: 320, height: 720 }, ...phone } },
    { name: 'foldable-open', use: { viewport: { width: 720, height: 900 }, ...touch } },
  ],
  webServer: { command: `npm run dev -- --host 127.0.0.1 --port ${new URL(origin).port} --strictPort`, url: origin, reuseExistingServer: !process.env.CI },
})
