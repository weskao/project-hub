// Single place to change audio. Turn any `enabled` off and that sound/channel disappears;
// a channel with nothing enabled is unavailable and its header button is not rendered.
//
// Morning Rain: original 64-second healing-piano loop, rendered by scripts/render-music-loop.mjs.
// Soft felt piano at 60 BPM over Fmaj7-G6-Em7-Am7 with a warm pad, a faint rain bed and a long
// reverb; no percussion or vocals. Half a second of periodic padding on each side keeps AAC
// edges outside the loop.

export type ToneType = 'sine' | 'triangle' | 'square' | 'sawtooth'

/** One synthesised note: oscillator + gain envelope. Times in seconds, gain 0..1 relative to sfx volume. */
export interface Tone {
  readonly type: ToneType
  readonly freq: number
  readonly endFreq?: number
  readonly at: number
  readonly duration: number
  readonly gain: number
}

export interface SoundConfig {
  readonly enabled: boolean
  readonly tones: readonly Tone[]
}

export const sfxNames = ['hover', 'press', 'tab', 'open'] as const
export type SfxName = typeof sfxNames[number]

export interface AudioConfig {
  readonly enabled: boolean
  readonly outputGain: number
  readonly music: {
    readonly enabled: boolean
    readonly defaultOn: boolean
    readonly volume: number
    readonly fadeMs: number
    /** relative to the site root, no leading slash */
    readonly src: string
    /** Loop window in seconds inside the file; the padding outside it absorbs AAC encoder delay/ramps. */
    readonly loopStart: number
    readonly loopEnd: number
    readonly icon: string
  }
  readonly sfx: {
    readonly enabled: boolean
    readonly defaultOn: boolean
    readonly volume: number
    readonly hoverThrottleMs: number
    readonly icon: string
    readonly sounds: Readonly<Record<SfxName, SoundConfig>>
  }
}

export const audioConfig: AudioConfig = {
  enabled: true,
  outputGain: 10 ** (-1 / 20),
  music: {
    enabled: true,
    defaultOn: true,
    volume: 0.24,
    fadeMs: 1800,
    src: 'audio/morning-rain.m4a',
    loopStart: 0.5,
    loopEnd: 64.5,
    icon: 'images/ui/ui-music.webp',
  },
  sfx: {
    enabled: true,
    defaultOn: true,
    volume: 0.5,
    hoverThrottleMs: 90,
    icon: 'images/ui/ui-sound.webp',
    sounds: {
      // faint tick
      hover: { enabled: true, tones: [{ type: 'sine', freq: 2400, at: 0, duration: 0.025, gain: 0.12 }] },
      // muted click
      press: { enabled: true, tones: [{ type: 'triangle', freq: 520, endFreq: 300, at: 0, duration: 0.05, gain: 0.3 }] },
      // slightly brighter two-note blip
      tab: {
        enabled: true,
        tones: [
          { type: 'sine', freq: 880, at: 0, duration: 0.05, gain: 0.22 },
          { type: 'sine', freq: 1320, at: 0.055, duration: 0.07, gain: 0.22 },
        ],
      },
      // gentle rise
      open: { enabled: true, tones: [{ type: 'sine', freq: 440, endFreq: 990, at: 0, duration: 0.18, gain: 0.25 }] },
    },
  },
}
