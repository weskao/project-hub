// UI audit of the built site (dist/): page overflow, elements off-viewport, clipped text,
// obscured or overlapping links/buttons, and touch targets under 44px, at each viewport.
// Writes full-page screenshots to ui-audit/ and exits 1 when any issue is found.
// Run through `make audit-ui`, which builds first.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const OUT = 'ui-audit'
const VIEWPORTS = [[320, 640], [360, 740], [390, 844], [600, 900], [720, 900], [721, 900], [768, 1024], [899, 900], [900, 900], [1024, 768], [1440, 900]]

function audit() {
  const out = []
  const de = document.documentElement
  const name = (el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 25)}"`
  if (de.scrollWidth > de.clientWidth) out.push(`page h-overflow ${de.scrollWidth}>${de.clientWidth}`)
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    // Decorative layers (aria-hidden: the oversized, clipped background) are not content.
    if (cs.display === 'none' || el.closest('.sr-only, .skip-link, [aria-hidden="true"]')) continue
    const r = el.getBoundingClientRect()
    if (!r.width) continue
    if (r.right > de.clientWidth + 0.5 || r.left < -0.5) out.push(`off-viewport ${name(el)} [${r.left.toFixed(0)},${r.right.toFixed(0)}]`)
    const clips = cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis'
    if (clips && el.tagName !== 'INPUT' && el.scrollWidth > el.clientWidth + 1) out.push(`clipped-x ${name(el)} ${el.scrollWidth}>${el.clientWidth}`)
    // .project-image hides overflow only for its hover zoom.
    if (clips && !el.matches('.project-image') && el.scrollHeight > el.clientHeight + 1) out.push(`clipped-y ${name(el)} ${el.scrollHeight}>${el.clientHeight}`)
  }
  const targets = [...document.querySelectorAll('a, button, input')].filter((el) => !el.matches('.skip-link') && el.getBoundingClientRect().width)
  for (const el of targets) {
    const r = el.getBoundingClientRect()
    if (r.width < 44 || r.height < 44) out.push(`small-target ${name(el)} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`)
    el.scrollIntoView({ block: 'center' })
    const c = el.getBoundingClientRect()
    const top = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
    if (top && !el.contains(top)) out.push(`obscured ${name(el)} by ${name(top)}`)
  }
  for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) {
    if (targets[i].contains(targets[j]) || targets[j].contains(targets[i])) continue
    const a = targets[i].getBoundingClientRect(), b = targets[j].getBoundingClientRect()
    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`overlap ${name(targets[i])} / ${name(targets[j])}`)
  }
  return [...new Set(out)]
}

await mkdir(OUT, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' })
let browser
let failed = 0
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  for (const [width, height] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    // Entrance animations scale and move elements; measure once every finite one has ended.
    await page.evaluate(() => Promise.all(document.getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
      .map((animation) => animation.finished)).then(() => undefined))
    await page.screenshot({ path: `${OUT}/full-${width}.png`, fullPage: true })
    const issues = await page.evaluate(audit)
    failed += issues.length
    console.log(`${width}x${height}: ${issues.length ? '\n  ' + issues.join('\n  ') : 'ok'}`)
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
console.log(failed ? `\n${failed} issue(s); screenshots in ${OUT}/` : `\nNo issues; screenshots in ${OUT}/`)
process.exitCode = failed ? 1 : 0
