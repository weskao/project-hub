import { readonly, ref } from 'vue'
import type { SfxName } from '../config/audio'
import { audioConfig, sfxNames } from '../config/audio'
import { bindSfx, createEngine } from './core'
import type { Engine } from './core'
import type { AudioContextLike } from './types'

const musicOn = ref(false)
const sfxOn = ref(false)
const musicAvailable = ref(false)
const sfxAvailable = ref(false)

let engine: Engine | null = null

function sync(e: Engine) {
  const s = e.state()
  musicOn.value = s.musicOn
  sfxOn.value = s.sfxOn
  musicAvailable.value = s.musicAvailable
  sfxAvailable.value = s.sfxAvailable
}

function getEngine(): Engine {
  if (engine) return engine
  const browser = typeof window !== 'undefined'
  let storage: Storage | null = null
  try { storage = browser ? window.localStorage : null } catch { /* blocked */ }
  const e = createEngine({
    config: audioConfig,
    storage,
    musicUrl: import.meta.env.BASE_URL + audioConfig.music.src,
    doc: browser ? document : null,
    hasUserActivation: () => typeof navigator === 'undefined' || !navigator.userActivation || navigator.userActivation.hasBeenActive,
    createContext: () => {
      const Ctor = browser ? window.AudioContext ?? (window as any).webkitAudioContext : undefined
      return Ctor ? (new Ctor() as unknown as AudioContextLike) : null
    },
    fetchBuffer: async url => {
      const res = await fetch(url)
      if (!res.ok) throw new Error(String(res.status))
      return res.arrayBuffer()
    },
  })
  e.subscribe(() => sync(e))
  sync(e)
  engine = e
  return e
}

export function useAudio() {
  const e = getEngine()
  return {
    musicOn: readonly(musicOn),
    sfxOn: readonly(sfxOn),
    musicAvailable: readonly(musicAvailable),
    sfxAvailable: readonly(sfxAvailable),
    toggleMusic: () => void e.toggleMusic(),
    toggleSfx: () => e.toggleSfx(),
    play: (name: SfxName) => e.play(name),
  }
}

/** Delegated UI sounds: `data-sfx` on pointerdown/keyboard activation, `data-sfx-hover` on hover. Returns cleanup. */
export function installSfx(root: Document | HTMLElement): () => void {
  const e = getEngine()
  const mq = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine)') : null
  const off = bindSfx(root, {
    engine: e,
    canHover: () => mq?.matches === true,
    hoverThrottleMs: audioConfig.sfx.hoverThrottleMs,
    names: sfxNames,
    now: () => performance.now(),
  })
  return () => {
    off()
    if (engine === e) engine = null
  }
}
