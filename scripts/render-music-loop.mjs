// Renders the "Morning Rain" background music loop, an original calm piano piece, to a 16-bit WAV.
// No samples or third-party material: every sound is synthesised here.
//
//   node scripts/render-music-loop.mjs /tmp/morning-rain.wav
//   ffmpeg -y -i /tmp/morning-rain.wav -c:a aac -b:a 80k -movflags +faststart public/audio/morning-rain.m4a
//
// Style: the vocal-free "healing piano" of popular relaxation and meditation channels: a soft felt
// piano at 60 BPM in C major, a sparse pentatonic melody over slow rolled arpeggios, a quiet warm
// pad underneath and a faint steady rain bed, all in a long reverb with no percussion.
// Harmony: Fmaj7 - G6 - Em7 - Am7 (IV-V-iii-vi), 8 s per chord, played twice with a varied melody.
// Every event is written modulo the loop length and the reverb runs to steady state, so the
// loop is exactly periodic. The file holds 0.5 s of that periodic signal on each side of the
// loop; src/config/audio.ts loops 0.5..(0.5 + LOOP_SECONDS) so AAC edge effects are never heard.

import { writeFileSync } from 'node:fs'

const SR = 44100
const LOOP_SECONDS = 64 // 64 beats at 60 BPM
const N = SR * LOOP_SECONDS
const PAD = Math.round(SR * 0.5)
const CHORD_SECONDS = 8
const TAU = Math.PI * 2

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const midi = (name) => 12 * (Number(name.slice(-1)) + 1) + NAMES[name[0]] // 'A4' -> 69

// Deterministic PRNG so every render is byte-identical.
let seed = 0x5eed1234
const random = () => {
  seed ^= seed << 13; seed >>>= 0
  seed ^= seed >>> 17
  seed ^= seed << 5; seed >>>= 0
  return seed / 2 ** 32
}

const left = new Float64Array(N)
const right = new Float64Array(N)

// Adds one event that starts at `startSec`, wrapping around the loop seam.
function addEvent(startSec, seconds, render) {
  const start = Math.round(startSec * SR)
  const length = Math.round(seconds * SR)
  for (let i = 0; i < length; i++) {
    const [l, r] = render(i / SR)
    const at = (((start + i) % N) + N) % N
    left[at] += l
    right[at] += r
  }
}

// Equal-power window: rises over `fade`, holds, falls over `fade`. Two unrelated chords that
// overlap keep a steady combined loudness through the crossfade.
const windowGain = (t, total, fade) => {
  if (t < fade) return Math.sin(Math.PI / 2 * t / fade)
  if (t > total - fade) return Math.sin(Math.PI / 2 * (total - t) / fade)
  return 1
}

// --- Felt piano --------------------------------------------------------------------------------
// Slightly inharmonic partials (string stiffness), each decaying faster the higher it is; a quick
// "prompt" sound settles into a long after-sound; a second string a cent sharp gives the slow
// shimmer of a real unison; a 14 ms hammer ramp keeps the attack soft, like felt over the hammers.
function piano(at, name, velocity) {
  const m = midi(name)
  const f = hz(m)
  const tau = Math.min(4.5, Math.max(1.4, 3.4 * (220 / f) ** 0.4))
  const seconds = Math.min(11, tau * 4.6)
  const pan = Math.max(-0.4, Math.min(0.4, (m - 62) / 40))
  const darkness = 1.7 + 1.2 * (1 - velocity) // softer notes have fewer overtones
  const partials = []
  for (let n = 1; n <= 7; n++) {
    const fn = f * n * Math.sqrt(1 + 0.00035 * n * n)
    if (fn > 5000) break
    partials.push({ w: TAU * fn, amp: 1 / n ** darkness, tau: tau / (1 + 0.7 * (n - 1)), phase: random() * TAU })
  }
  const unison = TAU * f * 1.0006
  const unisonPhase = random() * TAU
  const start = at + (random() - 0.5) * 0.03 // a human hand is never exactly on the grid
  addEvent(start, seconds, (t) => {
    const hammer = t < 0.014 ? 0.5 - 0.5 * Math.cos(Math.PI * t / 0.014) : 1
    const damper = t > seconds - 0.4 ? 0.5 + 0.5 * Math.cos(Math.PI * (t - seconds + 0.4) / 0.4) : 1
    let s = 0.4 * Math.exp(-t / tau) * Math.sin(unison * t + unisonPhase)
    for (const p of partials) s += p.amp * Math.exp(-t / p.tau) * Math.sin(p.w * t + p.phase)
    s *= 0.1 * velocity * hammer * damper * (0.45 + 0.55 * Math.exp(-t / 0.5))
    return [s * (1 - pan), s * (1 + pan)]
  })
}

// Chord: left-hand arpeggio notes (low to high) and pad voicing.
const chords = [
  { arp: ['F2', 'C3', 'A3', 'E4'], pad: ['F2', 'C3', 'E3', 'A3'] }, // Fmaj7
  { arp: ['G2', 'D3', 'B3', 'E4'], pad: ['G2', 'D3', 'E3', 'B3'] }, // G6
  { arp: ['E2', 'B2', 'G3', 'D4'], pad: ['E2', 'B2', 'D3', 'G3'] }, // Em7
  { arp: ['A2', 'E3', 'G3', 'C4'], pad: ['A2', 'E3', 'G3', 'C4'] }, // Am7
]
const progression = [...chords, ...chords]

// Left hand: a slow roll up the chord on beats 1-3, a softer echo on beats 5-7.
const ROLL = [[0, 0, 0.5], [1, 1, 0.32], [2, 2, 0.34], [4, 3, 0.3], [5, 1, 0.26], [6, 2, 0.28]]
progression.forEach((chord, index) => {
  for (const [beat, note, velocity] of ROLL) piano(index * CHORD_SECONDS + beat, chord.arp[note], velocity)
})

// Right hand: sparse C-major pentatonic phrases (plus chord-tone B); the second pass answers the
// first a little higher and comes to rest on C before the loop returns to Fmaj7.
const melody = [
  [0, 'E5'], [2, 'G5'], [3, 'A5'], [5, 'G5'],
  [8, 'D5'], [10, 'B4'], [12, 'D5'],
  [16, 'G5'], [18, 'E5'], [19, 'D5'], [20, 'E5'],
  [24, 'C5'], [26, 'E5'], [28, 'A4'],
  [32, 'A5'], [34, 'G5'], [35, 'E5'], [37, 'G5'],
  [40, 'D5'], [42, 'G5'], [44, 'E5'],
  [48, 'E5'], [50, 'D5'], [52, 'B4'],
  [56, 'C5'], [58, 'E5'], [59, 'D5'], [60, 'C5'],
]
for (const [beat, name] of melody) piano(beat, name, 0.52 + 0.08 * random())

// --- Warm pad: two detuned sines per voice, chords crossfading over 4 s -------------------------
progression.forEach((chord, index) => {
  const fade = 4
  const total = CHORD_SECONDS + fade
  const start = index * CHORD_SECONDS - fade / 2
  chord.pad.forEach((name, voice) => {
    const f = hz(midi(name))
    const gain = voice === 0 ? 0.035 : 0.022
    const pan = [0, -0.3, 0.3, -0.1][voice]
    const p1 = random() * TAU, p2 = random() * TAU
    addEvent(start, total, (t) => {
      const env = windowGain(t, total, fade) * gain
      const l = env * Math.sin(TAU * f * 0.999 * t + p1)
      const r = env * Math.sin(TAU * f * 1.001 * t + p2)
      return [l * (1 - pan), r * (1 + pan)]
    })
  })
})

// --- Rain: periodic noise band-passed to a soft hiss, breathing gently twice per loop ------------
{
  const noise = Float64Array.from({ length: N }, () => random() * 2 - 1)
  let y1 = 0, y2 = 0, h = 0
  const k = 1 - Math.exp(-TAU * 1800 / SR)
  const kh = 1 - Math.exp(-TAU * 350 / SR)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) {
      y1 += k * (noise[i] - y1)
      y2 += k * (y1 - y2)
      h += kh * (y2 - h)
      if (pass === 1) {
        const v = 0.03 * (y2 - h) * (0.85 + 0.15 * Math.cos(TAU * i / (N / 2)))
        left[i] += v
        right[(i + 12347) % N] += v
      }
    }
  }
}

// --- Reverb (Freeverb topology) and master filters, run to steady state -------------------------
function makeComb(size, feedback, damp) {
  const buf = new Float64Array(size)
  let i = 0, store = 0
  return (x) => {
    const out = buf[i]
    store = out * (1 - damp) + store * damp
    buf[i] = x + store * feedback
    i = (i + 1) % size
    return out
  }
}
function makeAllpass(size) {
  const buf = new Float64Array(size)
  let i = 0
  return (x) => {
    const b = buf[i]
    buf[i] = x + b * 0.5
    i = (i + 1) % size
    return b - x
  }
}
const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]
const ALLPASSES = [556, 441, 341, 225]
function makeReverb(spread) {
  const combs = COMBS.map((s) => makeComb(s + spread, 0.88 * 0.28 + 0.7, 0.45))
  const allpasses = ALLPASSES.map((s) => makeAllpass(s + spread))
  return (x) => {
    let y = 0
    for (const c of combs) y += c(x)
    for (const a of allpasses) y = a(y)
    return y
  }
}
const reverbL = makeReverb(0)
const reverbR = makeReverb(23)
const lowpass = (cutoff) => {
  const k = 1 - Math.exp(-TAU * cutoff / SR)
  let y = 0
  return (x) => (y += k * (x - y))
}
const highpass = (cutoff) => {
  const lp = lowpass(cutoff)
  return (x) => x - lp(x)
}
const chain = () => { const a = lowpass(3200), b = lowpass(6400), c = highpass(35); return (x) => c(b(a(x))) }
const masterL = chain()
const masterR = chain()

const outL = new Float64Array(N)
const outR = new Float64Array(N)
for (let pass = 0; pass < 3; pass++) {
  for (let i = 0; i < N; i++) {
    const input = 0.015 * (left[i] + right[i])
    const wl = reverbL(input)
    const wr = reverbR(input)
    const l = masterL(0.72 * left[i] + 0.62 * wl)
    const r = masterR(0.72 * right[i] + 0.62 * wr)
    if (pass === 2) { outL[i] = l; outR[i] = r }
  }
}

// --- Normalise and write [last PAD of loop] + loop + [first PAD of loop] ------------------------
// Level is set by RMS so the loop sits near the previous loop's loudness, with a -1 dBFS peak cap.
let peak = 0, power = 0
for (let i = 0; i < N; i++) {
  peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]))
  power += outL[i] ** 2 + outR[i] ** 2
}
const rms = Math.sqrt(power / (2 * N))
const scale = Math.min(10 ** (-20 / 20) / rms, 10 ** (-1 / 20) / peak)

const frames = N + 2 * PAD
const data = Buffer.alloc(frames * 4)
for (let f = 0; f < frames; f++) {
  const i = (((f - PAD) % N) + N) % N
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outL[i] * scale)) * 32767), f * 4)
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outR[i] * scale)) * 32767), f * 4 + 2)
}
const header = Buffer.alloc(44)
header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8)
header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22)
header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34)
header.write('data', 36); header.writeUInt32LE(data.length, 40)

const target = process.argv[2]
if (!target) { console.error('usage: node scripts/render-music-loop.mjs <out.wav>'); process.exit(1) }
writeFileSync(target, Buffer.concat([header, data]))
console.log(`wrote ${target}: ${(frames / SR).toFixed(2)} s, loop ${PAD / SR}..${(PAD + N) / SR} s, peak ${(20 * Math.log10(peak * scale)).toFixed(1)} dBFS`)
