// Requests every enabled external URL in the config and fails when one is not 2xx/3xx.
// Run with `npm run check:links` (Node 24 imports the TypeScript config directly).
import { externalLinks } from '../src/catalog.ts'
import { projects } from '../src/config/projects.ts'
import { site } from '../src/config/site.ts'

async function status(url) {
  try {
    const response = await fetch(url, { credentials: 'omit', redirect: 'follow', signal: AbortSignal.timeout(15000) })
    await response.body?.cancel()
    return response.status
  } catch (error) {
    return error.cause?.code ?? error.name
  }
}

const links = externalLinks(site, projects)
const results = await Promise.all(links.map(async link => ({ ...link, status: await status(link.url) })))
const ok = ({ status }) => status >= 200 && status < 400

for (const result of results) console.log(`${ok(result) ? 'ok  ' : 'FAIL'} ${result.status}  ${result.url}  (${result.source})`)
const failed = results.filter(result => !ok(result))
console.log(`${results.length - failed.length} of ${results.length} links ok`)
process.exit(failed.length ? 1 : 0)
