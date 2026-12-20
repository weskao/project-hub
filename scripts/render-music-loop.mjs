// Renders the "Still Water" background music loop, an original calm ambient piece, to a 16-bit WAV.
// No samples or third-party material: every sound is synthesised here.
//
//   node scripts/render-music-loop.mjs /tmp/still-water.wav
//   ffmpeg -y -i /tmp/still-water.wav -c:a aac -b:a 80k -movflags +faststart public/audio/still-water.m4a
//
// Design: four slow chords (Dmaj9, Bm11, Gmaj9, A6sus2) of 16 s each that crossfade over 8 s,
// a handful of soft high notes with 2 s attacks, and a faint low "air" swell. Nothing has a
// percussive attack, so there are no accents; level changes are slower than one breath.
// Every event is written modulo the loop length and the reverb runs to steady state, so the
// loop is exactly periodic. The file holds 0.5 s of that periodic signal on each side of the
// loop; src/config/audio.ts loops 0.5..(0.5 + LOOP_SECONDS) so AAC edge effects are never heard.

import { writeFileSync } from 'node:fs'

const SR = 44100
const LOOP_SECONDS = 64
const N = SR * LOOP_SECONDS
const PAD = Math.round(SR * 0.5)
const CHORD_SECONDS = 16
const FADE_SECONDS = 8
const TAU = Math.PI * 2

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
const NOTE = { B1: 35, D2: 38, G2: 43, A2: 45, B2: 47, D3: 50, E3: 52, Fs3: 54, A3: 57, B3: 59, Cs4: 61, D4: 62, E4: 64, Fs4: 66, A4: 69, B4: 71, D5: 74, E5: 76, Fs5: 78 }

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

// --- Pad chords ----------------------------------------------------------------------------
const chords = [
  ['D2', 'A3', 'Cs4', 'E4', 'Fs4'], // Dmaj9
  ['B1', 'Fs3', 'A3', 'D4', 'E4'], // Bm11
  ['G2', 'D3', 'B3', 'Fs4', 'A4'], // Gmaj9
  ['A2', 'E3', 'B3', 'E4', 'Fs4'], // A6sus2
]

chords.forEach((chord, index) => {
  const total = CHORD_SECONDS + FADE_SECONDS
  const start = index * CHORD_SECONDS - FADE_SECONDS / 2
  chord.forEach((name, voice) => {
    const f = hz(NOTE[name])
    const isBass = voice === 0
    const gain = isBass ? 0.13 : 0.085 * (f > 300 ? 0.8 : 1)
    const pan = isBass ? 0 : [-0.35, 0.3, -0.15, 0.4][voice - 1]
    const detune = isBass ? 0 : 0.0012 // ~2 cents; the quieter partner keeps beating shallow
    const phase = [random() * TAU, random() * TAU, random() * TAU, random() * TAU]
    const breath = TAU / (LOOP_SECONDS / 8) // slow amplitude breathing, 8 per loop
    const breathPhase = random() * TAU
    addEvent(start, total, (t) => {
      const env = windowGain(t, total, FADE_SECONDS) * gain * (0.9 + 0.1 * Math.sin(breath * (start + t) + breathPhase))
      const main = Math.sin(TAU * f * t + phase[0])
      const a = isBass ? 0 : 0.3 * Math.sin(TAU * f * (1 - detune) * t + phase[1])
      const b = isBass ? 0 : 0.3 * Math.sin(TAU * f * (1 + detune) * t + phase[2])
      const warmth = isBass ? 0 : 0.08 * Math.sin(TAU * 2 * f * t + phase[3])
      return [env * (main + a + warmth) * (1 - pan), env * (main + b + warmth) * (1 + pan)]
    })
  })
})

// --- Soft high notes -----------------------------------------------------------------------
const melody = [
  [2, 'Fs5', -0.3], [9.5, 'E5', 0.25],
  [18, 'D5', 0.2], [25.5, 'B4', -0.25],
  [34, 'D5', -0.2], [41.5, 'Fs5', 0.3],
  [50, 'E5', 0.25], [57.5, 'B4', -0.3],
]
for (const [at, name, pan] of melody) {
  const f = hz(NOTE[name])
  const attack = 2.2
  const hold = 1.2
  const release = 5
  const total = attack + hold + release
  const phase = random() * TAU
  addEvent(at, total, (t) => {
    let env
    if (t < attack) env = 0.5 - 0.5 * Math.cos(Math.PI * t / attack)
    else if (t < attack + hold) env = 1
    else env = 0.5 + 0.5 * Math.cos(Math.PI * (t - attack - hold) / release)
    const s = 0.045 * env * (Math.sin(TAU * f * t + phase) + 0.04 * Math.sin(TAU * 2 * f * t))
    return [s * (1 - pan), s * (1 + pan)]
  })
}

// --- Air: periodic noise, low-passed, swelling twice per loop -----------------------------------
{
  const noise = Float64Array.from({ length: N }, () => random() * 2 - 1)
  let y1 = 0, y2 = 0
  const k = 1 - Math.exp(-TAU * 420 / SR)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) {
      y1 += k * (noise[i] - y1)
      y2 += k * (y1 - y2)
      if (pass === 1) {
        const swell = 0.5 - 0.5 * Math.cos(TAU * i / (N / 2))
        const v = 0.05 * y2 * (0.35 + 0.65 * swell)
        left[i] += v
        right[(i + 331) % N] += v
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
const chain = () => { const a = lowpass(2600), b = lowpass(5200), c = highpass(35); return (x) => c(b(a(x))) }
const masterL = chain()
const masterR = chain()

const outL = new Float64Array(N)
const outR = new Float64Array(N)
for (let pass = 0; pass < 3; pass++) {
  for (let i = 0; i < N; i++) {
    const input = 0.015 * (left[i] + right[i])
    const wl = reverbL(input)
    const wr = reverbR(input)
    const l = masterL(0.78 * left[i] + 0.55 * wl)
    const r = masterR(0.78 * right[i] + 0.55 * wr)
    if (pass === 2) { outL[i] = l; outR[i] = r }
  }
}

// --- Normalise and write [last PAD of loop] + loop + [first PAD of loop] ------------------------
let peak = 0
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]))
const scale = 10 ** (-6 / 20) / peak // -6 dBFS peak; the engine applies the listening volume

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
console.log(`wrote ${target}: ${(frames / SR).toFixed(2)} s, loop ${PAD / SR}..${(PAD + N) / SR} s`)
