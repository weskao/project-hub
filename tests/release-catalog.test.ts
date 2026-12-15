import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import test from 'node:test'

const release = new URL('../scripts/release.sh', import.meta.url)
const sync = new URL('../scripts/sync-project-versions.mjs', import.meta.url)
const manifest = 'src/config/project-versions.json'

test('the release commits and pushes refreshed catalog versions and stops on lookup failure', t => {
  const root = mkdtempSync(join(tmpdir(), 'project-hub-release-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const origin = join(root, 'origin.git')
  const hub = join(root, 'hub')
  const home = join(root, 'home')
  const bin = join(root, 'bin')
  const env = {
    ...process.env,
    HOME: home,
    XDG_CONFIG_HOME: join(home, '.config'),
    PATH: bin + delimiter + process.env.PATH,
  }
  const git = (...args: string[]) => execFileSync('git', args, { cwd: hub, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

  for (const dir of [bin, join(hub, 'scripts'), join(hub, 'src/config'), join(home, '.claude/scripts')]) {
    mkdirSync(dir, { recursive: true })
  }
  // Replace external services while the real Git commits and tags go to a local remote.
  writeFileSync(join(bin, 'gh'), '#!/bin/sh\n[ "$2" = repos/example/game/releases/latest ] || exit 1\n[ "${LOOKUP_FAIL:-}" != yes ] || exit 1\nprintf "v1.2.0\\n"\n', { mode: 0o755 })
  writeFileSync(join(home, '.claude/scripts/release.sh'), '#!/bin/sh\nset -e\ngit tag "v$1"\ngit push origin main "v$1"\n', { mode: 0o755 })
  copyFileSync(sync, join(hub, 'scripts/sync-project-versions.mjs'))
  writeFileSync(join(hub, 'package.json'), '{"scripts":{"versions:sync":"node scripts/sync-project-versions.mjs"}}\n')
  writeFileSync(join(hub, 'Makefile'), 'verify:\n\tgrep -q v1.2.0 src/config/project-versions.json\n')
  writeFileSync(join(hub, manifest), '{"example/game":"v1.1.0"}\n')
  copyFileSync(release, join(hub, 'scripts/release.sh'))
  git('init', '--bare', origin)
  git('init', '-b', 'main')
  git('config', 'user.name', 'Release Test')
  git('config', 'user.email', 'release-test@example.com')
  git('add', '.')
  git('commit', '-m', 'Initial catalog')
  git('remote', 'add', 'origin', origin)
  git('push', 'origin', 'main')

  const run = (version: string, lookupFail = 'no') => spawnSync('./scripts/release.sh', [version], {
    cwd: hub, env: { ...env, LOOKUP_FAIL: lookupFail }, encoding: 'utf8',
  })
  const published = run('2.0.0')
  assert.equal(published.status, 0, published.stderr)
  const remoteGit = (...args: string[]) => git('--git-dir', origin, ...args)
  assert.equal(remoteGit('rev-parse', 'v2.0.0'), remoteGit('rev-parse', 'main'))
  assert.deepEqual(JSON.parse(remoteGit('show', `v2.0.0:${manifest}`)), { 'example/game': 'v1.2.0' })
  assert.equal(remoteGit('diff-tree', '--no-commit-id', '--name-only', '-r', 'v2.0.0'), manifest)
  assert.equal(git('status', '--porcelain'), '')

  const unchanged = run('2.0.1')
  assert.equal(unchanged.status, 0, unchanged.stderr)
  assert.equal(remoteGit('rev-parse', 'v2.0.1'), remoteGit('rev-parse', 'v2.0.0'))

  const failed = run('2.0.2', 'yes')
  assert.notEqual(failed.status, 0)
  assert.match(failed.stderr, /Cannot read the latest release/)
  assert.equal(remoteGit('tag', '--list'), 'v2.0.0\nv2.0.1')
  assert.equal(git('status', '--porcelain'), '')
})
