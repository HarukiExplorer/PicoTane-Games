import assert from 'node:assert/strict'
import test from 'node:test'
import { isAudioPlan } from './audio.ts'

const bgm = {
  bpm: 106,
  voice: 'bell',
  chords: 'Dm Bb F C',
  melody: 'D5 - F5 A5 . F5 E5 -',
  beat: 'k.h.s.h.k.h.s.h.',
}
const cue = { name: 'collect', voice: 'pluck', notes: 'D5 F5 A5', stepMs: 70 }
const plan = { version: 1, bgm, sfx: [cue] }

test('accepts loop and cue scores as well as independent music or effects', () => {
  for (const value of [plan, { ...plan, bgm: null }, { ...plan, sfx: [] }])
    assert.equal(isAudioPlan(value), true)
})

test('rejects unbounded, executable and ambiguous audio data', () => {
  for (const value of [
    { ...plan, version: 2 },
    { ...plan, url: 'https://example.org/music.wav' },
    { ...plan, bgm: { ...bgm, bpm: 999 } },
    { ...plan, bgm: { ...bgm, chords: 'C '.repeat(8) + 'D' } },
    { ...plan, bgm: { ...bgm, melody: 'C5 '.repeat(64) + 'C5' } },
    { ...plan, bgm: { ...bgm, beat: 'k' } },
    { ...plan, bgm: { ...bgm, voice: 'custom' } },
    { ...plan, sfx: [cue, cue] },
    { ...plan, sfx: [{ ...cue, notes: 'fetch()' }] },
    { ...plan, sfx: [{ ...cue, stepMs: 0 }] },
    { ...plan, sfx: [{ ...cue, name: '__proto__' }] },
    { ...plan, sfx: [{ ...cue, gain: 90 }] },
  ])
    assert.equal(isAudioPlan(value), false)
})
