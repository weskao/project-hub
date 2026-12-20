import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { audioConfig, sfxNames } from '../src/config/audio.ts'
import type { AudioConfig } from '../src/config/audio.ts'
import {
  STORAGE_KEYS, clampVolume, createThrottle, readChoice, resolveAvailability, soundEnabled, writeChoice,
} from '../src/audio/core.ts'

const withSounds = (enabled: boolean): AudioConfig => ({
  ...audioConfig,
  sfx: {
    ...audioConfig.sfx,
    sounds: Object.fromEntries(sfxNames.map(n => [n, { ...audioConfig.sfx.sounds[n], enabled }])) as AudioConfig['sfx']['sounds'],
  },
})

const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial))
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data }
}

test('default config: both audio channels are available and enabled', () => {
  assert.deepEqual(resolveAvailability(audioConfig), { music: true, sfx: true })
  assert.equal(audioConfig.music.defaultOn, true)
  assert.equal(audioConfig.sfx.defaultOn, true)
})

test('config uses a relative music path and has all four sounds', () => {
  assert.ok(!audioConfig.music.src.startsWith('/'))
  assert.deepEqual(Object.keys(audioConfig.sfx.sounds).sort(), [...sfxNames].sort())
})

/** Duration in seconds from the MP4 `mvhd` box of a local file under public/. */
const mp4Seconds = (src: string): number => {
  const file = readFileSync(new URL('../public/' + src, import.meta.url))
  const at = file.indexOf('mvhd')
  assert.ok(at > 0, `${src} has an mvhd box`)
  const version = file[at + 4]
  const timescale = version === 1 ? file.readUInt32BE(at + 24) : file.readUInt32BE(at + 16)
  const duration = version === 1 ? Number(file.readBigUInt64BE(at + 28)) : file.readUInt32BE(at + 20)
  return duration / timescale
}

test('music loop file exists, stays small and holds the loop window plus edge padding', () => {
  const { src, loopStart, loopEnd } = audioConfig.music
  assert.ok(readFileSync(new URL('../public/' + src, import.meta.url)).length < 800_000, 'music file under 800 KB')
  assert.ok(Math.abs(mp4Seconds(src) - (loopEnd + loopStart)) < 0.1, 'file = padding + loop + padding')
})

test('music fades in and out gently, never with an abrupt start', () => {
  assert.ok(audioConfig.music.fadeMs >= 1500)
})

test('master switch off makes both channels unavailable', () => {
  assert.deepEqual(resolveAvailability({ ...audioConfig, enabled: false }), { music: false, sfx: false })
})

test('music channel off or without a source is unavailable; sfx stays', () => {
  assert.deepEqual(resolveAvailability({ ...audioConfig, music: { ...audioConfig.music, enabled: false } }), { music: false, sfx: true })
  assert.equal(resolveAvailability({ ...audioConfig, music: { ...audioConfig.music, src: '' } }).music, false)
})

test('sfx channel off, or every sound off, is unavailable; music stays', () => {
  assert.deepEqual(resolveAvailability({ ...audioConfig, sfx: { ...audioConfig.sfx, enabled: false } }), { music: true, sfx: false })
  assert.deepEqual(resolveAvailability(withSounds(false)), { music: true, sfx: false })
})

test('one enabled sound keeps sfx available and only that sound enabled', () => {
  const cfg = withSounds(false)
  const one: AudioConfig = { ...cfg, sfx: { ...cfg.sfx, sounds: { ...cfg.sfx.sounds, tab: { ...cfg.sfx.sounds.tab, enabled: true } } } }
  assert.equal(resolveAvailability(one).sfx, true)
  assert.deepEqual(sfxNames.filter(n => soundEnabled(one, n)), ['tab'])
})

test('soundEnabled is false when master or sfx channel is off', () => {
  assert.equal(soundEnabled({ ...audioConfig, enabled: false }, 'press'), false)
  assert.equal(soundEnabled({ ...audioConfig, sfx: { ...audioConfig.sfx, enabled: false } }, 'press'), false)
  assert.equal(soundEnabled(audioConfig, 'press'), true)
})

test('clampVolume limits to 0..1 and treats non-finite as 0', () => {
  assert.equal(clampVolume(0.4), 0.4)
  assert.equal(clampVolume(-1), 0)
  assert.equal(clampVolume(7), 1)
  assert.equal(clampVolume(NaN), 0)
  assert.equal(clampVolume(Infinity), 0)
})

test('readChoice falls back to the default when storage is empty, missing or throws', () => {
  assert.equal(readChoice(memoryStorage(), 'k', true), true)
  assert.equal(readChoice(memoryStorage(), 'k', false), false)
  assert.equal(readChoice(null, 'k', true), true)
  const throwing = { getItem() { throw new Error('denied') }, setItem() { throw new Error('denied') } }
  assert.equal(readChoice(throwing, 'k', true), true)
  assert.doesNotThrow(() => writeChoice(throwing, 'k', true))
})

test('writeChoice persists and readChoice restores, overriding the default', () => {
  const storage = memoryStorage()
  writeChoice(storage, STORAGE_KEYS.music, true)
  writeChoice(storage, STORAGE_KEYS.sfx, false)
  assert.equal(readChoice(storage, STORAGE_KEYS.music, false), true)
  assert.equal(readChoice(storage, STORAGE_KEYS.sfx, true), false)
  assert.notEqual(STORAGE_KEYS.music, STORAGE_KEYS.sfx)
})

test('readChoice ignores corrupt stored values', () => {
  assert.equal(readChoice(memoryStorage({ k: 'banana' }), 'k', true), true)
})

test('throttle allows the first call, blocks within the interval, allows after', () => {
  let t = 1000
  const allow = createThrottle(100, () => t)
  assert.equal(allow(), true)
  t += 99
  assert.equal(allow(), false)
  t += 1
  assert.equal(allow(), true)
  t += 10
  assert.equal(allow(), false)
})
