// Pure audio core: logic + synth + engine + DOM binding. No Vue, no browser globals; the environment is
// injected so `node --test` can import it. Only type-only relative imports here: tsconfig does not allow
// `.ts` value imports, so everything the tests exercise lives in this one file.
import type { AudioConfig, SfxName, Tone } from '../config/audio.ts'
import type { AudioContextLike, GainLike, SourceLike } from './types.ts'


export const STORAGE_KEYS = { music: 'hub.audio.music', sfx: 'hub.audio.sfx' } as const

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const resolveAvailability = (c: AudioConfig) => ({
  music: c.enabled && c.music.enabled && c.music.src.trim() !== '',
  sfx: c.enabled && c.sfx.enabled && Object.values(c.sfx.sounds).some(s => s.enabled),
})

export const soundEnabled = (c: AudioConfig, name: SfxName): boolean =>
  c.enabled && c.sfx.enabled && c.sfx.sounds[name]?.enabled === true

export const clampVolume = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0)

export function readChoice(storage: StorageLike | null | undefined, key: string, fallback: boolean): boolean {
  try {
    const v = storage?.getItem(key)
    return v === '1' ? true : v === '0' ? false : fallback
  } catch {
    return fallback
  }
}

export function writeChoice(storage: StorageLike | null | undefined, key: string, on: boolean): void {
  try {
    storage?.setItem(key, on ? '1' : '0')
  } catch { /* storage blocked: the choice just won't persist */ }
}

/** Returns a gate: true at most once per `intervalMs`. */
export function createThrottle(intervalMs: number, now: () => number): () => boolean {
  let last = -Infinity
  return () => {
    const t = now()
    if (t - last < intervalMs) return false
    last = t
    return true
  }
}


const ATTACK = 0.004
const FLOOR = 0.0001

/** Schedule a sound's tones: oscillator -> gain envelope (fast attack, exponential decay) -> output. */
export function playTones(ctx: AudioContextLike, tones: readonly Tone[], volume: number, output = ctx.destination): void {
  const t0 = ctx.currentTime
  for (const tone of tones) {
    const peak = Math.max(FLOOR, clampVolume(volume) * clampVolume(tone.gain))
    const start = t0 + tone.at
    const end = start + tone.duration
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = tone.type
    osc.frequency.setValueAtTime(tone.freq, start)
    if (tone.endFreq) osc.frequency.exponentialRampToValueAtTime(tone.endFreq, end)
    gain.gain.setValueAtTime(FLOOR, start)
    gain.gain.linearRampToValueAtTime(peak, start + Math.min(ATTACK, tone.duration / 2))
    gain.gain.exponentialRampToValueAtTime(FLOOR, end)
    osc.connect(gain)
    gain.connect(output)
    osc.start(start)
    osc.stop(end + 0.02)
  }
}


export interface DocLike {
  readonly hidden: boolean
  addEventListener(type: 'visibilitychange', fn: () => void): void
  removeEventListener(type: 'visibilitychange', fn: () => void): void
}

export interface EngineDeps {
  config: AudioConfig
  storage?: StorageLike | null
  /** Called lazily, from a user gesture. May return null/throw when unsupported. */
  createContext: () => AudioContextLike | null
  fetchBuffer: (url: string) => Promise<ArrayBuffer>
  /** Final URL of the music file (config path + site base). */
  musicUrl: string
  doc?: DocLike | null
  /** False until the browser reports user activation (autoplay rules). */
  hasUserActivation: () => boolean
}

export interface AudioState {
  musicOn: boolean
  sfxOn: boolean
  musicAvailable: boolean
  sfxAvailable: boolean
}

export function createEngine(deps: EngineDeps) {
  const { config, storage, doc } = deps
  const avail = resolveAvailability(config)
  let musicOn = avail.music && readChoice(storage, STORAGE_KEYS.music, config.music.defaultOn)
  let sfxOn = avail.sfx && readChoice(storage, STORAGE_KEYS.sfx, config.sfx.defaultOn)

  let ctx: AudioContextLike | null = null
  let output: GainLike | null = null
  let suspendedByUs = false
  let disposed = false
  let buffer: unknown = null
  let loading = false
  let source: SourceLike | null = null
  let musicGain: GainLike | null = null
  let stopTimer: ReturnType<typeof setTimeout> | undefined
  const listeners = new Set<() => void>()

  const emit = () => listeners.forEach(fn => fn())
  const quiet = (p: Promise<unknown> | undefined) => void p?.catch(() => {})

  function fadeTo(target: number) {
    if (!ctx || !musicGain) return
    const g = musicGain.gain
    const now = ctx.currentTime
    g.cancelScheduledValues(now)
    g.setValueAtTime(g.value, now)
    g.linearRampToValueAtTime(clampVolume(target), now + config.music.fadeMs / 1000)
  }

  function killSource() {
    clearTimeout(stopTimer)
    stopTimer = undefined
    try { source?.stop() } catch { /* already stopped */ }
    source = null
    musicGain = null
  }

  async function startMusic(): Promise<void> {
    if (!ctx || loading || source || disposed) return
    loading = true
    try {
      buffer ??= await ctx.decodeAudioData(await deps.fetchBuffer(deps.musicUrl))
      if (!musicOn || disposed || !ctx || !output || source) return
      const src = ctx.createBufferSource()
      const gain = ctx.createGain()
      src.buffer = buffer
      src.loop = true
      src.loopStart = config.music.loopStart
      src.loopEnd = config.music.loopEnd
      gain.gain.setValueAtTime(0, ctx.currentTime)
      src.connect(gain)
      gain.connect(output)
      source = src
      musicGain = gain
      src.start(0, config.music.loopStart)
      fadeTo(config.music.volume)
    } catch { /* blocked, offline or undecodable: stay silent */ } finally {
      loading = false
    }
  }

  function onVisibility() {
    if (!ctx) return
    if (doc?.hidden) {
      if (ctx.state === 'running') { suspendedByUs = true; quiet(ctx.suspend()) }
    } else {
      unlock()
    }
  }

  function unlock(): Promise<void> | void {
    if (disposed || doc?.hidden || (!avail.music && !avail.sfx)) return
    if (!ctx) {
      if (!deps.hasUserActivation()) return
      try {
        const context = deps.createContext()
        if (!context) return
        const gain = context.createGain()
        gain.gain.value = clampVolume(config.outputGain)
        gain.connect(context.destination)
        output = gain
        ctx = context
      } catch { return }
      doc?.addEventListener('visibilitychange', onVisibility)
      if (musicOn) void startMusic()
    }
    if (!suspendedByUs && ctx.state !== 'suspended' && ctx.state !== 'interrupted') return
    suspendedByUs = false
    const resumed = ctx.resume()
    quiet(resumed)
    return resumed
  }

  function play(name: SfxName): void {
    if (!ctx || !output || doc?.hidden || !sfxOn || ctx.state !== 'running' || !soundEnabled(config, name)) return
    try { playTones(ctx, config.sfx.sounds[name].tones, config.sfx.volume, output) } catch { /* silent */ }
  }

  async function toggleMusic(): Promise<void> {
    if (!avail.music || disposed) return
    unlock()
    musicOn = !musicOn
    writeChoice(storage, STORAGE_KEYS.music, musicOn)
    emit()
    if (!ctx) return // starts on the first accepted gesture
    if (musicOn) {
      if (source) { clearTimeout(stopTimer); stopTimer = undefined; fadeTo(config.music.volume) } else await startMusic()
    } else if (source) {
      fadeTo(0)
      clearTimeout(stopTimer)
      stopTimer = setTimeout(killSource, config.music.fadeMs + 50)
    }
  }

  function toggleSfx(): void {
    if (!avail.sfx || disposed) return
    unlock()
    sfxOn = !sfxOn
    writeChoice(storage, STORAGE_KEYS.sfx, sfxOn)
    emit()
  }

  function dispose(): void {
    disposed = true
    doc?.removeEventListener('visibilitychange', onVisibility)
    killSource()
    listeners.clear()
    if (ctx && 'close' in ctx) quiet((ctx as unknown as { close(): Promise<void> }).close())
    ctx = null
    output = null
  }

  return {
    state: (): AudioState => ({ musicOn, sfxOn, musicAvailable: avail.music, sfxAvailable: avail.sfx }),
    subscribe: (fn: () => void) => { listeners.add(fn); return () => void listeners.delete(fn) },
    unlock, play, toggleMusic, toggleSfx, dispose,
  }
}

export type Engine = ReturnType<typeof createEngine>


export interface ListenerRoot {
  addEventListener(type: string, fn: (e: any) => void, opts?: unknown): void
  removeEventListener(type: string, fn: (e: any) => void, opts?: unknown): void
}

export interface BindDeps {
  engine: Pick<Engine, 'play' | 'unlock' | 'dispose'>
  canHover: () => boolean
  hoverThrottleMs: number
  /** Valid sound names (the config keys); anything else in a data attribute is ignored. */
  names: readonly string[]
  now: () => number
}

const nameOf = (names: readonly string[], el: any, attr: string): SfxName | null => {
  const hit = el?.closest?.(`[${attr}]`)
  const v = hit?.getAttribute?.(attr)
  return names.includes(v) ? v : null
}

export function bindSfx(root: ListenerRoot, deps: BindDeps): () => void {
  const { engine } = deps
  const hoverGate = createThrottle(deps.hoverThrottleMs, deps.now)

  const onPress = (e: any) => {
    const resumed = engine.unlock()
    if (e.button > 0) return
    const name = nameOf(deps.names, e.target, 'data-sfx')
    if (!name) return
    if (resumed) void resumed.then(() => engine.play(name), () => {})
    else engine.play(name)
  }
  // Touch and pen grant user activation on release.
  const onPointerDown = (e: any) => {
    if (!e.pointerType || e.pointerType === 'mouse') onPress(e)
  }
  const onPointerUp = (e: any) => {
    if (e.pointerType && e.pointerType !== 'mouse') onPress(e)
  }
  // Keyboard and assistive activation arrive as a click with detail 0.
  const onClick = (e: any) => {
    if (e.detail === 0) onPress(e)
    else engine.unlock()
  }
  const onPointerOver = (e: any) => {
    if (!deps.canHover()) return
    const name = nameOf(deps.names, e.target, 'data-sfx-hover')
    if (!name) return
    const from = e.relatedTarget?.closest?.('[data-sfx-hover]')
    if (from && from === e.target.closest('[data-sfx-hover]')) return
    if (hoverGate()) engine.play(name)
  }

  const handlers: Array<[string, (e: any) => void]> = [
    ['pointerdown', onPointerDown], ['pointerup', onPointerUp], ['click', onClick], ['pointerover', onPointerOver],
  ]
  for (const [type, fn] of handlers) root.addEventListener(type, fn)
  return () => {
    for (const [type, fn] of handlers) root.removeEventListener(type, fn)
    engine.dispose()
  }
}
