import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import test, { type TestContext } from 'node:test'

const sync = new URL('../scripts/sync-project-versions.mjs', import.meta.url)
const current = { 'weskao/skyline-rush': 'v0.34.0', 'weskao/eclipse-survivors': 'v1.5.0', 'weskao/personl_profile': 'v0.10.1', 'weskao/taiwan-election-2026-dashboard': 'v0.12.1' }

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'hub-refresh-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const dir of ['scripts', 'src/config', 'bin']) mkdirSync(join(root, dir), { recursive: true })
  const manifest = join(root, 'src/config/project-versions.json')
  const original = JSON.stringify(current, null, 2) + '\n'
  writeFileSync(manifest, original)
  copyFileSync(sync, join(root, 'scripts/sync-project-versions.mjs'))
  writeFileSync(join(root, 'bin/gh'), '#!/bin/sh\n[ -n "$GH_TOKEN" ] && [ "$2" = repos/weskao/personl_profile/releases/latest ] || exit 1\nprintf "v0.10.2\\n"\n', { mode: 0o755 })
  writeFileSync(join(root, 'fetch.mjs'), `
    globalThis.fetch = async (url, options) => {
      if (options.headers.Authorization) throw new Error('Public request unexpectedly authenticated')
      const tags = {'weskao/skyline-rush':'v0.35.0','weskao/eclipse-survivors':'1.7.0','weskao/taiwan-election-2026-dashboard':'v0.12.1'}
      const repo = String(url).match(/repos\\/(.+)\\/releases\\/latest$/)?.[1]
      if (!(repo in tags)) throw new Error('Unexpected public repository')
      const status = repo === 'weskao/eclipse-survivors' ? Number(process.env.PUBLIC_STATUS || 200) : 200
      return new Response(JSON.stringify({tag_name: process.env.MALFORMED && repo === 'weskao/eclipse-survivors' ? 'junk' : tags[repo]}), {status})
    }
  `)
  const summary = join(root, 'summary')
  return {
    read: () => readFileSync(manifest, 'utf8'), original,
    summary: () => readFileSync(summary, 'utf8'),
    run: (token = '', status = '200', malformed = '') => spawnSync(process.execPath,
      ['--import', './fetch.mjs', 'scripts/sync-project-versions.mjs', '--scheduled'], {
        cwd: root, encoding: 'utf8',
        env: { ...process.env, PATH: join(root, 'bin') + delimiter + process.env.PATH,
          GH_TOKEN: token, PUBLIC_STATUS: status, MALFORMED: malformed, GITHUB_STEP_SUMMARY: summary },
      }),
  }
}

test('scheduled refresh without token updates public versions and reports private retained', t => {
  const f = fixture(t)
  const r = f.run()
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(JSON.parse(f.read()), { ...current, 'weskao/skyline-rush': 'v0.35.0', 'weskao/eclipse-survivors': 'v1.7.0' })
  assert.match(f.summary(), /partial/i)
  assert.match(f.summary(), /personl_profile/)
})

test('scheduled refresh with token also updates private source', t => {
  const f = fixture(t)
  const r = f.run('test-credential')
  assert.equal(r.status, 0, r.stderr)
  assert.equal(JSON.parse(f.read())['weskao/personl_profile'], 'v0.10.2')
  assert.match(f.summary(), /complete/i)
})

for (const status of ['403', '429']) {
  test(`HTTP ${status} aborts without writing any manifest values`, t => {
    const f = fixture(t)
    assert.notEqual(f.run('', status).status, 0)
    assert.equal(f.read(), f.original)
  })
}
test('malformed public release tag aborts without writing any values', t => {
  const f = fixture(t)
  assert.notEqual(f.run('', '200', 'yes').status, 0)
  assert.equal(f.read(), f.original)
})
