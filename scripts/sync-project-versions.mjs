import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'

const manifest = new URL('../src/config/project-versions.json', import.meta.url)
const current = JSON.parse(readFileSync(manifest, 'utf8'))
const latest = Object.fromEntries(Object.keys(current).map(repository => {
  let tag
  try {
    tag = execFileSync('gh', ['api', `repos/${repository}/releases/latest`, '--jq', '.tag_name'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000,
    }).trim()
  } catch {
    throw new Error(`Cannot read the latest release for ${repository}. Check GitHub access.`)
  }
  if (!/^v?\d+\.\d+\.\d+$/.test(tag)) throw new Error(`Unexpected release tag for ${repository}.`)
  return [repository, `v${tag.replace(/^v/, '')}`]
}))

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
