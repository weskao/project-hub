import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bindSfx } from '../src/audio/core.ts'
import { sfxNames } from '../src/config/audio.ts'

type Fn = (e: any) => void
const fakeRoot = () => {
  const added: Array<[string, Fn]> = []
  const live = new Map<string, Set<Fn>>()
  const root = {
    addEventListener(t: string, fn: Fn) { added.push([t, fn]); (live.get(t) ?? live.set(t, new Set()).get(t)!).add(fn) },
    removeEventListener(t: string, fn: Fn) { live.get(t)?.delete(fn) },
    fire(t: string, e: any) { live.get(t)?.forEach(fn => fn(e)) },
    added, liveCount: () => [...live.values()].reduce((n, s) => n + s.size, 0),
  }
  return root
}

// minimal element: closest('[data-x]') walks the chain checking the attribute
const el = (attrs: Record<string, string>, parent: any = null): any => {
  const node: any = {
    closest(sel: string) {
      const name = sel.slice(1, -1)
      for (let n = node; n; n = n.parent) if (name in n.attrs) return n
      return null
    },
    getAttribute: (n: string) => attrs[n] ?? null, attrs, parent,
  }
  return node
}

const setup = (over: { hover?: boolean; interval?: number; resume?: Promise<void> } = {}) => {
  const root = fakeRoot()
  const played: string[] = []
  let unlocks = 0, disposes = 0, t = 1000
  const cleanup = bindSfx(root, {
    engine: { play: (n: string) => void played.push(n), unlock: () => { unlocks++; return over.resume }, dispose: () => void disposes++ },
    canHover: () => over.hover ?? true,
    hoverThrottleMs: over.interval ?? 100,
    names: sfxNames,
    now: () => t,
  })
  return { root, played, cleanup, unlocks: () => unlocks, disposes: () => disposes, advance: (ms: number) => void (t += ms) }
}

test('pointerdown on a data-sfx element plays that sound and unlocks audio', () => {
  const s = setup()
  s.root.fire('pointerdown', { target: el({ 'data-sfx': 'press' }), button: 0 })
  assert.deepEqual(s.played, ['press'])
  assert.equal(s.unlocks(), 1)
})

test('pointerdown anywhere still unlocks audio, but plays nothing without data-sfx', () => {
  const s = setup()
  s.root.fire('pointerdown', { target: el({}), button: 0 })
  assert.deepEqual(s.played, [])
  assert.equal(s.unlocks(), 1)
})

test('descendants resolve to the nearest data-sfx ancestor; unknown names and secondary buttons are ignored', () => {
  const s = setup()
  const tab = el({ 'data-sfx': 'tab' })
  s.root.fire('pointerdown', { target: el({}, tab), button: 0 })
  s.root.fire('pointerdown', { target: el({ 'data-sfx': 'boom' }), button: 0 })
  s.root.fire('pointerdown', { target: el({ 'data-sfx': 'press' }), button: 2 })
  assert.deepEqual(s.played, ['tab'])
})

test('keyboard activation (click with detail 0) plays; a mouse click (detail 1) does not double-play', () => {
  const s = setup()
  const target = el({ 'data-sfx': 'open' })
  s.root.fire('click', { target, detail: 0 })
  s.root.fire('click', { target, detail: 1 })
  assert.deepEqual(s.played, ['open'])
})

test('a touch release unlocks audio and plays once after an asynchronous resume', async () => {
  const { promise, resolve } = Promise.withResolvers<void>()
  const s = setup({ resume: promise })
  const touch = { target: el({ 'data-sfx': 'tab' }), button: 0, pointerType: 'touch' }

  s.root.fire('pointerdown', touch)
  assert.equal(s.unlocks(), 0)
  s.root.fire('pointerup', touch)
  assert.equal(s.unlocks(), 1)
  assert.deepEqual(s.played, [])

  resolve()
  await promise
  s.root.fire('click', { ...touch, detail: 1 })
  assert.deepEqual(s.played, ['tab'])
})

test('hover plays data-sfx-hover only when hover is supported', () => {
  const no = setup({ hover: false })
  no.root.fire('pointerover', { target: el({ 'data-sfx-hover': 'hover' }), relatedTarget: null })
  assert.deepEqual(no.played, [])
  const yes = setup()
  yes.root.fire('pointerover', { target: el({ 'data-sfx-hover': 'hover' }), relatedTarget: null })
  assert.deepEqual(yes.played, ['hover'])
})

test('hover is throttled and moving inside the same card does not retrigger', () => {
  const s = setup({ interval: 100 })
  const a = el({ 'data-sfx-hover': 'hover' }), b = el({ 'data-sfx-hover': 'hover' })
  s.root.fire('pointerover', { target: a, relatedTarget: null })
  s.root.fire('pointerover', { target: b, relatedTarget: null })
  assert.deepEqual(s.played, ['hover'], 'second card within the interval is throttled')
  s.advance(100)
  s.root.fire('pointerover', { target: el({}, b), relatedTarget: b })
  assert.deepEqual(s.played, ['hover'], 'child of the same card is not a new hover')
  s.root.fire('pointerover', { target: b, relatedTarget: null })
  assert.deepEqual(s.played, ['hover', 'hover'])
})

test('cleanup removes every listener it added and disposes the engine', () => {
  const s = setup()
  assert.ok(s.root.added.length >= 3)
  assert.equal(s.root.liveCount(), s.root.added.length)
  s.cleanup()
  assert.equal(s.root.liveCount(), 0)
  assert.equal(s.disposes(), 1)
})
