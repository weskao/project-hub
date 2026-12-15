import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const workflow = readFileSync(new URL('../.github/workflows/telegram.yml', import.meta.url), 'utf8')
const script = workflow.split('        run: |\n')[1].replace(/^ {10}/gm, '')
const release = {
  publishedAt: '2026-01-02T01:00:00Z',
  url: 'https://github.com/example/hub/releases/tag/v1.2.0',
  body: '本版簡介。\n\n## 變更內容\n\n- 更新 & 修正\n- English notes\n\n[v1.1.0...v1.2.0](https://github.com/example/hub/compare/v1.1.0...v1.2.0)',
}

function runNotification(
  result: string,
  refType = 'tag',
  releaseJson = JSON.stringify(release),
  sites: { pages?: string; vercel?: string } = result === 'success' ? { pages: 'https://hub.example/' } : {},
) {
  const run = spawnSync('bash', ['-c', `
    gh() {
      [[ -n "$RELEASE_JSON" ]] || return 1
      printf '%s' "$RELEASE_JSON"
    }
    curl() {
      cat >&2
      printf '%s\\n' "$@" >&2
      printf '{"ok":true,"result":{"message_id":42}}'
    }
    ${script}
  `], {
    encoding: 'utf8',
    env: {
      ...process.env,
      RESULT: result,
      PAGE_URL: sites.pages ?? '',
      VERCEL_URL: sites.vercel ?? '',
      GITHUB_WORKFLOW: 'Publish Project Hub',
      GITHUB_REF_TYPE: refType,
      GITHUB_REF_NAME: refType === 'tag' ? 'v1.2.0' : 'main',
      GITHUB_SHA: '0123456789abcdef',
      GITHUB_SERVER_URL: 'https://github.com',
      GITHUB_REPOSITORY: 'example/hub',
      GITHUB_RUN_ID: '123',
      TELEGRAM_BOT_TOKEN: '0:example',
      TELEGRAM_CHAT_ID: '0',
      RELEASE_JSON: releaseJson,
    },
  })
  assert.equal(run.status, 0, run.stderr)
  return run
}

test('a verified release sends the published notes and links in a rich message', () => {
  const run = runNotification('success')
  assert.match(run.stderr, /\/sendRichMessage"/)
  const payload = run.stderr.match(/^rich_message=(.+)$/m)
  assert.ok(payload)
  const { markdown } = JSON.parse(payload[1])
  assert.match(markdown, /^# ✅ Project Hub v1\.2\.0 發佈成功/)
  assert.match(markdown, /版本資訊[\s\S]+v1\.1\.0[\s\S]+2026-01-02[\s\S]+0123456/)
  assert.match(markdown, /更新公告[\s\S]+- 更新 & 修正\n- English notes[\s\S]+Release 簡介\n\n本版簡介。[\s\S]+驗證結果/)
  assert.ok(markdown.includes(`[GitHub Release](${release.url})`))
  assert.match(markdown, /\[CI[^\]]*\]\(https:\/\/github\.com\/example\/hub\/actions\/runs\/123\)/)
  assert.match(markdown, /\[GitHub Pages\]\(https:\/\/hub\.example\/\)/)
  assert.equal(run.stdout.trim(), 'message_id: 42')
})

test('a dual-host release announces both verified sites in one message', () => {
  const vercelUrl = 'https://hub.vercel.app/'
  const run = runNotification('success', 'tag', JSON.stringify(release), {
    pages: 'https://hub.example/', vercel: vercelUrl,
  })
  const payload = run.stderr.match(/^rich_message=(.+)$/m)
  assert.ok(payload)
  const { markdown } = JSON.parse(payload[1])
  assert.ok(markdown.includes('[GitHub Pages](https://hub.example/)'))
  assert.ok(markdown.includes(`[Vercel](${vercelUrl})`))
  assert.equal(run.stdout.trim(), 'message_id: 42')
})

test('a manual Vercel deployment announces only Vercel', () => {
  const run = runNotification('success', 'branch', '', { vercel: 'https://hub.vercel.app/' })
  assert.match(run.stderr, /\[Vercel\]\(https:\/\/hub\.vercel\.app\/\)/)
  assert.doesNotMatch(run.stderr, /\[GitHub Pages\]/)
})

test('manual deployments and missing GitHub Releases still report verified deployment', () => {
  for (const refType of ['branch', 'tag']) {
    const run = runNotification('success', refType, '')
    assert.match(run.stderr, /\/sendRichMessage"/)
    assert.match(run.stderr, /GitHub Pages/)
    assert.doesNotMatch(run.stderr, /\[Vercel\]/)
    assert.doesNotMatch(run.stderr, /\[GitHub Release\]/)
  }
})

test('long release notes are sent in numbered rich messages without dropping paragraphs', () => {
  const paragraphs = Array.from({ length: 30 }, (_, i) => `段落 ${i} ${'測'.repeat(1000)}`)
  const run = runNotification('success', 'tag', JSON.stringify({ ...release, body: paragraphs.join('\n\n') }))
  const messages = [...run.stderr.matchAll(/^rich_message=(.+)$/gm)]
    .map(([, payload]) => JSON.parse(payload).markdown as string)
  assert.equal(messages.length, 2)
  assert.match(messages[0], /^# ✅ Project Hub v1\.2\.0 發佈成功 \(1\/2\)/)
  assert.match(messages[1], /^# ✅ Project Hub v1\.2\.0 發佈成功 \(2\/2\)/)
  for (const paragraph of paragraphs) {
    assert.equal(messages.filter(message => message.includes(paragraph)).length, 1)
  }
  assert.equal(run.stdout.trim(), 'message_id: 42\nmessage_id: 42')
})

test('failure and CI test notifications keep the plain-text transport', () => {
  for (const result of ['failure', 'test']) {
    const run = runNotification(result)
    assert.match(run.stderr, /\/sendMessage"/)
    assert.match(run.stderr, new RegExp(`text=Publish Project Hub · ${result}`))
    assert.equal(run.stdout.trim(), 'message_id: 42')
  }
})

test('a partial release failure includes the verified site in its plain-text alert', () => {
  const run = runNotification('failure', 'tag', '', { vercel: 'https://hub.vercel.app/' })
  assert.match(run.stderr, /\/sendMessage"/)
  assert.match(run.stderr, /text=Publish Project Hub · failure[\s\S]+https:\/\/hub\.vercel\.app\//)
})
