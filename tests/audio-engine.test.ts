import { test } from 'node:test'
import assert from 'node:assert/strict'
import { audioConfig, sfxNames } from '../src/config/audio.ts'
import type { AudioConfig } from '../src/config/audio.ts'
import { STORAGE_KEYS } from '../src/audio/core.ts'
import { createEngine } from '../src/audio/core.ts'

const flush = () => new Promise<void>(resolve => setTimeout(resolve, 5))

const fakeParam = () => {
  const p = { value: 0, ramps: [] as number[], setValueAtTime(v: number) { p.value = v }, cancelScheduledValues() {},
    linearRampToValueAtTime(v: number) { p.ramps.push(v) }, exponentialRampToValueAtTime(v: number) { p.ramps.push(v) } }
  return p
}

const fakeContext = () => {
  const log = { oscillators: [] as any[], gains: [] as any[], sources: [] as any[], suspends: 0, resumes: 0 }
  const ctx: any = {
    currentTime: 0, state: 'running', destination: {},
    createOscillator() {
      const o: any = { type: '', frequency: fakeParam(), started: false, connect() {}, start() { o.started = true }, stop() {} }
      log.oscillators.push(o); return o
    },
    createGain() {
      const g = { gain: fakeParam(), output: undefined as unknown, connect(dest: unknown) { g.output = dest } }
      log.gains.push(g)
      return g
    },
    createBufferSource() {
      const s: any = { buffer: null, loop: false, loopStart: 0, loopEnd: 0, started: false, startArgs: [] as number[], stopped: false, connect() {}, start(...a: number[]) { s.started = true; s.startArgs = a }, stop() { s.stopped = true } }
      log.sources.push(s); return s
    },
    async decodeAudioData() { return { duration: audioConfig.music.loopEnd + 0.5 } },
    async resume() { log.resumes++; ctx.state = 'running' },
    async suspend() { log.suspends++; ctx.state = 'suspended' },
  }
  return { ctx, log }
}

const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial))
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data }
}

const fakeDoc = () => {
  const listeners = new Map<string, Set<() => void>>()
  const doc = {
    hidden: false,
    addEventListener: (t: string, fn: () => void) => void (listeners.get(t) ?? listeners.set(t, new Set()).get(t)!).add(fn),
    removeEventListener: (t: string, fn: () => void) => void listeners.get(t)?.delete(fn),
    fire: (t: string) => listeners.get(t)?.forEach(fn => fn()),
    count: () => [...listeners.values()].reduce((n, s) => n + s.size, 0),
  }
  return doc
}

const setup = (over: { config?: AudioConfig; storage?: ReturnType<typeof memoryStorage>; active?: boolean; fetchFails?: boolean } = {}) => {
  const { ctx, log } = fakeContext()
  const doc = fakeDoc()
  const fetched: string[] = []
  let created = 0
  const engine = createEngine({
    config: over.config ?? audioConfig,
    storage: over.storage ?? memoryStorage(),
    createContext: () => { created++; return ctx },
    fetchBuffer: async (url: string) => { fetched.push(url); if (over.fetchFails) throw new Error('404'); return new ArrayBuffer(8) },
    musicUrl: './audio/test.m4a',
    doc,
    hasUserActivation: () => over.active ?? true,
  })
  return { engine, ctx, log, doc, fetched, created: () => created }
}

const fastFade = (c: AudioConfig = audioConfig): AudioConfig => ({ ...c, music: { ...c.music, fadeMs: 5 } })

test('play is a no-op before any gesture: no context exists', () => {
  const s = setup()
  s.engine.play('press')
  assert.equal(s.created(), 0)
  assert.equal(s.log.oscillators.length, 0)
})

test('unlock creates the context once and sound then plays', () => {
  const s = setup()
  s.engine.unlock(); s.engine.unlock()
  assert.equal(s.created(), 1)
  s.engine.play('tab')
  assert.equal(s.log.oscillators.length, audioConfig.sfx.sounds.tab.tones.length)
  assert.ok(s.log.oscillators.every(o => o.started))
})

test('music and sound effects share a final output attenuated by 1 dB', async () => {
  const s = setup({ storage: memoryStorage({ [STORAGE_KEYS.music]: '0' }) })
  await s.engine.toggleMusic()
  s.engine.play('press')

  const [output, musicGain, effectGain] = s.log.gains
  assert.equal(s.log.gains.length, 3)
  assert.equal(musicGain.output, output)
  assert.equal(effectGain.output, output)
  assert.equal(output.output, s.ctx.destination)
  assert.ok(Math.abs(20 * Math.log10(output.gain.value) + 1) < 1e-9)
})

test('every configured sound synthesises its tones', () => {
  const s = setup(); s.engine.unlock()
  for (const name of sfxNames) {
    const before = s.log.oscillators.length
    s.engine.play(name)
    assert.equal(s.log.oscillators.length - before, audioConfig.sfx.sounds[name].tones.length, name)
  }
})

test('no context is created without user activation', () => {
  const s = setup({ active: false })
  s.engine.unlock(); s.engine.play('press')
  assert.equal(s.created(), 0)
  assert.equal(s.log.oscillators.length, 0)
})

test('a missing or throwing AudioContext fails silently', () => {
  const none = createEngine({ config: audioConfig, storage: memoryStorage(), createContext: () => null, fetchBuffer: async () => new ArrayBuffer(0), musicUrl: 'x', hasUserActivation: () => true })
  assert.doesNotThrow(() => { none.unlock(); none.play('press') })
  const boom = createEngine({ config: audioConfig, storage: memoryStorage(), createContext: () => { throw new Error('unsupported') }, fetchBuffer: async () => new ArrayBuffer(0), musicUrl: 'x', hasUserActivation: () => true })
  assert.doesNotThrow(() => { boom.unlock(); boom.play('press') })
})

test('play is a no-op when that sound is disabled', () => {
  const cfg: AudioConfig = { ...audioConfig, sfx: { ...audioConfig.sfx, sounds: { ...audioConfig.sfx.sounds, press: { ...audioConfig.sfx.sounds.press, enabled: false } } } }
  const s = setup({ config: cfg }); s.engine.unlock()
  s.engine.play('press')
  assert.equal(s.log.oscillators.length, 0)
  s.engine.play('tab')
  assert.ok(s.log.oscillators.length > 0)
})

test('play is a no-op when the sfx channel is off (config, master or user choice)', () => {
  const channelOff = setup({ config: { ...audioConfig, sfx: { ...audioConfig.sfx, enabled: false } } }); channelOff.engine.unlock(); channelOff.engine.play('press')
  const masterOff = setup({ config: { ...audioConfig, enabled: false } }); masterOff.engine.unlock(); masterOff.engine.play('press')
  const userOff = setup({ storage: memoryStorage({ [STORAGE_KEYS.sfx]: '0' }) }); userOff.engine.unlock(); userOff.engine.play('press')
  assert.equal(channelOff.log.oscillators.length + masterOff.log.oscillators.length + userOff.log.oscillators.length, 0)
  assert.equal(masterOff.created(), 0)
})

test('defaults: both channels on; availability reflects config', () => {
  const s = setup()
  assert.deepEqual(s.engine.state(), { musicOn: true, sfxOn: true, musicAvailable: true, sfxAvailable: true })
  const off = setup({ config: { ...audioConfig, enabled: false } })
  assert.deepEqual(off.engine.state(), { musicOn: false, sfxOn: false, musicAvailable: false, sfxAvailable: false })
})

test('toggles persist to storage and are restored by a new engine', async () => {
  const storage = memoryStorage()
  const a = setup({ storage })
  await a.engine.toggleMusic(); a.engine.toggleSfx()
  assert.equal(storage.data.get(STORAGE_KEYS.music), '0')
  assert.equal(storage.data.get(STORAGE_KEYS.sfx), '0')
  const b = setup({ storage })
  assert.deepEqual([b.engine.state().musicOn, b.engine.state().sfxOn], [false, false])
})

test('toggling an unavailable channel does nothing', async () => {
  const s = setup({ config: { ...audioConfig, music: { ...audioConfig.music, enabled: false } } })
  await s.engine.toggleMusic()
  assert.equal(s.engine.state().musicOn, false)
  assert.equal(s.fetched.length, 0)
})

test('state changes notify the subscriber', async () => {
  const s = setup(); let calls = 0
  s.engine.subscribe(() => calls++)
  s.engine.toggleSfx(); await s.engine.toggleMusic()
  assert.equal(calls, 2)
})

test('a saved mute prevents fetching until switched on, then music loops with a fade-in', async () => {
  const s = setup({ storage: memoryStorage({ [STORAGE_KEYS.music]: '0' }) })
  s.engine.unlock(); s.engine.play('press'); await flush()
  assert.equal(s.fetched.length, 0)
  await s.engine.toggleMusic()
  assert.deepEqual(s.fetched, ['./audio/test.m4a'])
  const src = s.log.sources[0]
  assert.equal(src.loop, true); assert.equal(src.started, true)
  assert.equal(src.loopStart, audioConfig.music.loopStart)
  assert.equal(src.loopEnd, audioConfig.music.loopEnd)
  assert.deepEqual(src.startArgs, [0, audioConfig.music.loopStart], 'playback begins inside the loop window, skipping codec padding')
  const fadeGain = s.log.gains.find(g => g.gain.ramps.includes(audioConfig.music.volume))
  assert.ok(fadeGain, 'gain ramps to the configured volume')
  await s.engine.toggleMusic(); await s.engine.toggleMusic()
  assert.equal(s.fetched.length, 1, 'decoded buffer is reused')
})

test('default music-on waits for the first gesture before fetching', async () => {
  const s = setup()
  await flush()
  assert.equal(s.fetched.length, 0)
  s.engine.unlock(); await flush()
  assert.equal(s.fetched.length, 1)
  assert.equal(s.log.sources[0].started, true)
})

test('switching music off fades out then stops the source', async () => {
  const s = setup({ config: fastFade() })
  s.engine.unlock(); await flush()
  await s.engine.toggleMusic()
  const gain = s.log.gains.find(g => g.gain.ramps.includes(0))
  assert.ok(gain, 'fades to 0')
  assert.equal(s.log.sources[0].stopped, false)
  await new Promise(r => setTimeout(r, 80))
  assert.equal(s.log.sources[0].stopped, true)
})

test('music fetch or decode failure is silent', async () => {
  const s = setup({ fetchFails: true, storage: memoryStorage({ [STORAGE_KEYS.music]: '0' }) })
  await assert.doesNotReject(s.engine.toggleMusic())
  assert.equal(s.log.sources.length, 0)
})

test('config loop window is a sane range inside the file', () => {
  assert.ok(audioConfig.music.loopStart >= 0)
  assert.ok(audioConfig.music.loopEnd > audioConfig.music.loopStart)
})

test('music switched off while loading never starts', async () => {
  const s = setup({ config: fastFade() })
  s.engine.unlock()
  await s.engine.toggleMusic(); await flush()
  assert.equal(s.fetched.length, 1)
  assert.equal(s.log.sources.length, 0)
})

test('hiding the page suspends audio, showing it resumes, dispose removes the listener', async () => {
  const s = setup()
  s.engine.unlock()
  assert.equal(s.doc.count(), 1)
  s.doc.hidden = true; s.doc.fire('visibilitychange')
  assert.equal(s.log.suspends, 1)
  s.engine.play('press')
  assert.equal(s.log.oscillators.length, 0, 'no sound while hidden')
  s.doc.hidden = false; s.doc.fire('visibilitychange')
  assert.equal(s.log.resumes >= 1, true)
  s.engine.dispose()
  assert.equal(s.doc.count(), 0)
})

test('returning to the page resumes audio interrupted by the browser', async () => {
  const s = setup()
  s.engine.unlock(); await flush()
  s.ctx.state = 'interrupted'
  s.doc.hidden = true; s.doc.fire('visibilitychange')
  s.doc.hidden = false; s.doc.fire('visibilitychange')
  s.engine.play('press')

  assert.equal(s.ctx.state, 'running')
  assert.ok(s.log.oscillators[0]?.started)
  assert.equal(s.log.sources.length, 1, 'the original music loop is reused')
})

test('the next gesture recovers audio when resuming on return was blocked', async () => {
  const s = setup()
  s.engine.unlock(); await flush()
  const resume = s.ctx.resume
  s.ctx.resume = async () => { throw new Error('gesture required') }
  s.doc.hidden = true; s.doc.fire('visibilitychange')
  s.doc.hidden = false; s.doc.fire('visibilitychange')
  s.ctx.state = 'interrupted'
  s.ctx.resume = resume

  s.engine.unlock()
  s.engine.play('press')
  assert.ok(s.log.oscillators[0]?.started)
  assert.equal(s.log.sources.length, 1)
})

test('dispose cancels the pending music stop timer', async () => {
  const s = setup(); s.engine.unlock(); await flush(); await s.engine.toggleMusic()
  assert.doesNotThrow(() => s.engine.dispose())
})
