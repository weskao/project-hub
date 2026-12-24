import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'

const manifest = new URL('../src/config/project-versions.json', import.meta.url)
const current = JSON.parse(readFileSync(manifest, 'utf8'))
// The release command remains strict. Only the scheduled workflow may retain a
// private version when no credential was supplied.
const scheduled = process.argv.includes('--scheduled')
const publicRepositories = new Set([
  'weskao/skyline-rush',
  'weskao/eclipse-survivors',
  'weskao/taiwan-election-2026-dashboard',
])
const retained = []
const latest = {}
for (const repository of Object.keys(current)) {
  if (scheduled && !publicRepositories.has(repository) && !process.env.GH_TOKEN?.trim()) {
    if (!/^v\d+\.\d+\.\d+$/.test(current[repository])) throw new Error(`No valid cached version for ${repository}.`)
    retained.push(repository)
    latest[repository] = current[repository]
    continue
  }
  let tag
  try {
    if (scheduled && publicRepositories.has(repository)) {
      const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(15_000),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      tag = (await response.json()).tag_name
    } else {
      tag = execFileSync('gh', ['api', `repos/${repository}/releases/latest`, '--jq', '.tag_name'], {
        encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000,
      }).trim()
    }
  } catch {
    throw new Error(`Cannot read the latest release for ${repository}. Check GitHub access.`)
  }
  if (typeof tag !== 'string' || !/^v?\d+\.\d+\.\d+$/.test(tag)) throw new Error(`Unexpected release tag for ${repository}.`)
  latest[repository] = `v${tag.replace(/^v/, '')}`
}

if (JSON.stringify(current) === JSON.stringify(latest)) {
  console.log('Project versions are current.')
} else {
  const pending = new URL(`./project-versions.${process.pid}.tmp`, manifest)
  writeFileSync(pending, JSON.stringify(latest, null, 2) + '\n', { flag: 'wx' })
  try {
    renameSync(pending, manifest)
  } catch (error) {
    unlinkSync(pending)
    throw error
  }
  for (const [repository, tag] of Object.entries(latest)) {
    if (tag !== current[repository]) console.log(`${repository}: ${current[repository]} → ${tag}`)
  }
}

if (scheduled) {
  const summary = retained.length
    ? `Partial version refresh: public releases checked; retained last verified versions for ${retained.join(', ')} (no private credential).`
    : 'Complete version refresh: all releases checked.'
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
}
