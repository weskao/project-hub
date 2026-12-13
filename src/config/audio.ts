// Single place to change audio. Turn any `enabled` off and that sound/channel disappears;
// a channel with nothing enabled is unavailable and its header button is not rendered.
//
// Background music (public/audio/bgm.m4a) was synthesised locally, no third-party material.
// 40 s stereo ambient pad loop: detuned sine voices on A-minor-ish partials, every frequency and
// LFO an exact whole number of cycles in 40 s, so the signal is periodic. Rendered 80 s through a
// light echo reverb and a static low-pass; t = 39.5..80.5 s is kept (reverb tail in steady
// state, plus 0.5 s of periodic padding each side). The engine loops only 0.5..40.5 s
// (loopStart/loopEnd), so AAC encoder delay and edge ramps are never heard. Command (ffmpeg 9):
//
//   L='0.34*sin(2*PI*110*t)+0.2*sin(2*PI*164.8*t)+0.16*sin(2*PI*220*t)+0.1*sin(2*PI*261.6*t)+0.08*sin(2*PI*329.6*t)+0.2*sin(2*PI*55*t)'
//   L="$L+(0.5+0.5*sin(2*PI*0.025*t))*(0.05*sin(2*PI*659.2*t)+0.035*sin(2*PI*784*t))"
//   L="($L)*(0.85+0.15*sin(2*PI*0.05*t))"
//   R='0.34*sin(2*PI*110.2*t)+0.2*sin(2*PI*165*t)+0.16*sin(2*PI*220.2*t)+0.1*sin(2*PI*261.8*t)+0.08*sin(2*PI*329.8*t)+0.2*sin(2*PI*55*t)'
//   R="$R+(0.5+0.5*sin(2*PI*0.025*t+2))*(0.05*sin(2*PI*659.4*t)+0.035*sin(2*PI*784.2*t))"
//   R="($R)*(0.85+0.15*sin(2*PI*0.075*t))"
//   ffmpeg -y -f lavfi -i "aevalsrc=$L|$R:s=44100:d=80" \
//     -af "aecho=0.8:0.6:140|290|530|870:0.35|0.28|0.2|0.12,lowpass=f=3200,atrim=39.5:80.5,asetpts=N/SR/TB,volume=1.3" \
//     -c:a aac -b:a 80k -movflags +faststart public/audio/bgm.m4a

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
  music: {
    enabled: true,
    defaultOn: false,
    volume: 0.3,
    fadeMs: 400,
    src: 'audio/bgm.m4a',
    loopStart: 0.5,
    loopEnd: 40.5,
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
