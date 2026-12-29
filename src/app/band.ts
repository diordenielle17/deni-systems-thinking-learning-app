// The music of the show, made in the browser: an original little song of eight bars. Every friend plays one part, and everything
// they wear adds one more. All parts use the notes of the same chords, so any mix sounds good.
import { STARS, wearing, type Show, type Star, type Wear } from '../engine/show'

export const BPM = 116
export const BEAT = 60 / BPM
/** Four steps are one beat, sixteen are one bar. */
export const STEPS = 128
const hz = (n: number) => 261.63 * 2 ** (n / 12)
const CHORDS = [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2], [-7, -3, 0], [-5, -1, 2]] as const
const _ = null
/** The tune, one note for every half beat. */
const TUNE: readonly (readonly (number | null)[])[] = [[4, 7, _, 7, 9, 7, 4, _], [2, _, 2, 4, 2, _, -1, _], [0, 4, _, 4, 7, 4, 0, _], [9, _, 9, 7, 5, _, 7, _], [4, 7, _, 7, 12, 11, 9, 7], [2, _, 7, _, 11, _, 14, _], [12, _, 9, _, 5, _, 9, _], [7, _, _, 2, 7, _, _, _]]

export interface Desk { ctx: BaseAudioContext; out: AudioNode }
interface Tone { f: number; to?: number; d: number; v: number; type?: OscillatorType; pass?: BiquadFilterType; cut?: number; cutTo?: number; q?: number; soft?: number; shake?: number }
/** One note. It can slide, pass a filter, and start softly. */
export function tone({ ctx, out }: Desk, at: number, { f, to, d, v, type = 'sine', pass, cut = 1000, cutTo, q = 1, soft = 0.006, shake }: Tone) {
  // A narrow filter takes most of a sound away, so what is left is made louder.
  if (pass === 'bandpass') v *= 1.6 + q * 0.42
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d)
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + soft); g.gain.exponentialRampToValueAtTime(0.0006, at + Math.max(d, soft + 0.02))
  let last: AudioNode = o
  if (pass) { const b = ctx.createBiquadFilter(); b.type = pass; b.frequency.setValueAtTime(cut, at); if (cutTo) b.frequency.exponentialRampToValueAtTime(cutTo, at + d); b.Q.value = q; last.connect(b); last = b }
  if (shake) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = shake; a.gain.value = f * 0.02; l.connect(a).connect(o.frequency); l.start(at); l.stop(at + d + 0.05) }
  last.connect(g).connect(out); o.start(at); o.stop(at + d + 0.05)
}
const hiss = new WeakMap<BaseAudioContext, AudioBuffer>()
/** Claps, pops, splashes and crashes. */
export function puff({ ctx, out }: Desk, at: number, d: number, v: number, cut: number, q = 0.8, pass: BiquadFilterType = 'bandpass', cutTo?: number) {
  let b = hiss.get(ctx); if (!b) { b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const x = b.getChannelData(0); let s = 1; for (let i = 0; i < x.length; i++) { s = (s * 16807) % 2147483647; x[i] = s / 1073741823 - 1 } hiss.set(ctx, b) }
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = pass; f.frequency.setValueAtTime(cut, at); if (cutTo) f.frequency.exponentialRampToValueAtTime(cutTo, at + d); f.Q.value = q
  g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0006, at + d); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + d + 0.02)
}
const thump = (k: Desk, at: number, v: number, low = 46) => tone(k, at, { f: low * 3, to: low, d: 0.15, v })
/** A singing "aah": two bright spots in a rich sound. */
function sing(k: Desk, at: number, f: number, d: number, v: number) { for (const [cut, q, part] of [[760, 7, 1], [1240, 9, 0.7]] as const) tone(k, at, { f, d, v: v * part * 1.7, type: 'sawtooth', pass: 'bandpass', cut, q, soft: 0.03, shake: 5.5 }) }

type Part = (k: Desk, at: number, s: number, bar: number, side: number) => void
/** What each friend plays without any clothes: the tune, quacks, deep steps, ribbits, and strings. */
const FRIEND: Record<Star, Part> = {
  kid: (k, at, s, bar) => { const n = s % 2 ? null : TUNE[bar]![s / 2]; if (n == null) return; tone(k, at, { f: hz(n + 12), d: 0.36, v: 0.17 }); tone(k, at, { f: hz(n + 36), d: 0.07, v: 0.05 }) },
  duck: (k, at, s, bar) => { if (s % 4 === 2) tone(k, at, { f: hz(CHORDS[bar]![s % 8 === 2 ? 1 : 2]), to: hz(CHORDS[bar]![0]) * 0.8, d: 0.15, v: 0.42, type: 'sawtooth', pass: 'bandpass', cut: 1100, cutTo: 700, q: 3 }) },
  cara: (k, at, s, bar) => { const n = ({ 0: 0, 6: 0, 8: 2, 14: 0 } as Record<number, number>)[s]; if (n !== undefined) tone(k, at, { f: hz(CHORDS[bar]![n]! - 24), d: 0.3, v: 0.34, type: 'triangle', pass: 'lowpass', cut: 700 }); if (s % 8 === 0) thump(k, at, 0.3) },
  frog: (k, at, s) => { const up = ({ 0: 0, 3: 1, 6: 0, 10: 0, 12: 1 } as Record<number, number>)[s]; if (up !== undefined) tone(k, at, { f: up ? 260 : 150, to: up ? 390 : 205, d: 0.1, v: 0.36, type: 'square', pass: 'bandpass', cut: up ? 1300 : 760, q: 3 }) },
  goat: (k, at, s, bar) => { if ([0, 3, 6, 8, 11, 14].includes(s)) CHORDS[bar]!.forEach((n, i) => tone(k, at + i * 0.013, { f: hz(n + 12), d: s % 8 ? 0.18 : 0.34, v: 0.075, type: 'triangle' })) },
}
/** What each thing plays: trumpet, soft choir, popper, music box, harp, funky guitar, gliding flute, singer, big drum. */
const CLOTHES: Record<Wear, Part> = {
  crown: (k, at, s, bar, side) => { if (bar % 2 !== side || s < 8 || s % 2 || s > 12) return; tone(k, at, { f: hz(CHORDS[bar]![(s - 8) / 2]! + 12), d: s === 12 ? 0.55 : 0.24, v: 0.17, type: 'sawtooth', pass: 'lowpass', cut: 900, cutTo: 2200, soft: 0.02 }) },
  flower: (k, at, s, bar) => { if (!s) for (const n of CHORDS[bar]!) tone(k, at, { f: hz(n + 12), d: BEAT * 4, v: 0.036, soft: 0.3, shake: 4.5 }) },
  party: (k, at, s) => { if (s === 12) { puff(k, at, 0.06, 0.24, 2400); tone(k, at, { f: 1100, to: 300, d: 0.09, v: 0.16 }) } if (s === 14) tone(k, at, { f: 880, to: 1760, d: 0.17, v: 0.055 }) },
  tutu: (k, at, s, bar) => { if (s % 2) return; const n = CHORDS[bar]![[0, 1, 2, 1][(s / 2) % 4]!]! + 24; tone(k, at, { f: hz(n), d: 0.34, v: 0.06 }); tone(k, at, { f: hz(n) * 3, d: 0.1, v: 0.014 }) },
  cape: (k, at, s, bar, side) => { if (bar % 2 === side && s < 8) tone(k, at, { f: hz(CHORDS[bar]![s % 3]! + 12 * Math.floor(s / 3) + 12), d: 0.36, v: 0.12, type: 'triangle' }) },
  vest: (k, at, s, bar) => { if ([2, 3, 7, 10, 11, 15].includes(s)) for (const i of [0, 2]) tone(k, at, { f: hz(CHORDS[bar]![i]!), d: 0.1, v: 0.12, type: 'sawtooth', pass: 'bandpass', cut: s % 8 === 3 ? 2100 : 800, cutTo: s % 8 === 3 ? 900 : 1900, q: 5 }) },
  ribbon: (k, at, s, bar) => { if (s % 8) return; const c = CHORDS[bar]!, [a, b] = s ? [c[2], c[0]] : [c[0], c[2]]; tone(k, at, { f: hz(a + 12), to: hz(b + 12), d: BEAT * 1.8, v: 0.075, soft: 0.05, shake: 5 }) },
  mic: (k, at, s, bar) => { const n = s % 2 ? null : TUNE[bar]![s / 2]; if (n != null) sing(k, at, hz(n), 0.32, 0.17) },
  boots: (k, at, s) => { if (s % 4 === 0) thump(k, at, 0.34); if (s % 8 === 4) puff(k, at, 0.1, 0.24, 520, 0.7) },
}
/** Plays one step of the song for everybody on the stage and in the sand. */
export function playStep(k: Desk, at: number, i: number, show: Show) {
  const s = i % 16, bar = Math.floor(i / 16) % 8, c = show.crowd
  for (const who of show.on) { const side = STARS.indexOf(who) % 2; FRIEND[who](k, at, s, bar, side); for (const w of wearing(show, who)) CLOTHES[w](k, at, s, bar, side) }
  if (!show.on.length) { if (!show.down && s % 4 === 0) tone(k, at, { f: s ? 620 : 830, d: 0.05, v: 0.035 }); return }
  // The friends in the sand clap. When there are many of them, they shake shells and shout.
  if (c && s % 8 === 4) for (let j = 0; j < Math.min(3, Math.ceil(c / 4)); j++) puff(k, at + j * 0.011, 0.07, 0.05 + 0.011 * c, 1350 + j * 260, 1.4)
  if (c >= 4 && s % 2 === 0) puff(k, at, 0.035, 0.012 + 0.003 * c, 6200, 1, 'highpass')
  if (c >= 7 && bar % 2 && s === 12) for (const n of [0, 4, 7]) sing(k, at, hz(n) * 1.02, 0.2, 0.05 + 0.004 * c)
  if (c >= 11 && s % 4 === 0) thump(k, at, 0.16, 52)
}

// ---------- short sounds ----------
export type Sfx = 'hop' | 'land' | 'swing' | 'paint' | 'wear' | 'off' | 'creak' | 'crash' | 'build' | 'pole' | 'full' | 'whale' | 'splash' | 'pop' | 'curtain' | 'laugh' | 'cheer' | 'squeak'
const SOUND: Record<Sfx, (k: Desk, t: number) => void> = {
  hop: (k, t) => tone(k, t, { f: 300, to: 760, d: 0.19, v: 0.5, type: 'triangle' }),
  land: (k, t) => { thump(k, t, 0.6, 80); tone(k, t, { f: 260, to: 150, d: 0.1, v: 0.3, type: 'triangle' }) },
  squeak: (k, t) => { for (const i of [0, 1, 2]) tone(k, t + i * 0.09, { f: 760 + i * 170, to: 1180 + i * 170, d: 0.09, v: 0.24, type: 'triangle' }) },
  swing: (k, t) => tone(k, t, { f: 520, to: 940, d: 0.24, v: 0.38 }),
  paint: (k, t) => { puff(k, t, 0.24, 0.16, 700, 1.5, 'bandpass', 2600); [0, 4, 7].forEach((n, i) => tone(k, t + 0.08 + i * 0.05, { f: hz(n + 12), d: 0.2, v: 0.08 })) },
  wear: (k, t) => [0, 4, 7, 12, 16].forEach((n, i) => tone(k, t + i * 0.045, { f: hz(n + 24), d: 0.26, v: 0.06 })),
  off: (k, t) => [12, 7, 4].forEach((n, i) => tone(k, t + i * 0.05, { f: hz(n + 12), d: 0.16, v: 0.07 })),
  creak: (k, t) => tone(k, t, { f: 92, to: 128, d: 0.42, v: 0.4, type: 'sawtooth', pass: 'bandpass', cut: 640, cutTo: 980, q: 6, shake: 13 }),
  crash: (k, t) => { puff(k, t, 0.7, 0.42, 900, 0.5, 'lowpass', 160); thump(k, t, 0.5, 40); for (let i = 0; i < 7; i++) tone(k, t + 0.07 + i * 0.075, { f: 900 - i * 70 + (i % 2) * 260, to: 420, d: 0.06, v: 0.13, type: 'triangle' }) },
  build: (k, t) => { for (let i = 0; i < 3; i++) { tone(k, t + i * 0.19, { f: 700 + i * 90, to: 330, d: 0.07, v: 0.24, type: 'triangle' }); puff(k, t + i * 0.19, 0.03, 0.18, 2100) } [0, 4, 7, 12].forEach((n, i) => tone(k, t + 0.62 + i * 0.07, { f: hz(n + 12), d: 0.4, v: 0.1 })) },
  pole: (k, t) => { tone(k, t, { f: 410, to: 280, d: 0.13, v: 0.26, type: 'triangle' }); tone(k, t + 0.15, { f: 540, to: 370, d: 0.13, v: 0.26, type: 'triangle' }) },
  full: (k, t) => { tone(k, t, { f: 260, to: 180, d: 0.18, v: 0.2, type: 'triangle' }); tone(k, t + 0.14, { f: 220, to: 150, d: 0.22, v: 0.2, type: 'triangle' }) },
  whale: (k, t) => { tone(k, t, { f: 130, to: 330, d: 1, v: 0.24, soft: 0.2, shake: 4 }); tone(k, t + 0.9, { f: 330, to: 170, d: 0.9, v: 0.2, soft: 0.1, shake: 4 }) },
  splash: (k, t) => puff(k, t, 0.55, 0.4, 2600, 0.6, 'bandpass', 500),
  pop: (k, t) => { tone(k, t, { f: 320, to: 1300, d: 0.32, v: 0.05 }); puff(k, t + 0.34, 0.42, 0.18, 3200, 0.5, 'bandpass', 900); thump(k, t + 0.34, 0.2, 70) },
  curtain: (k, t) => { puff(k, t, 0.8, 0.12, 500, 0.8, 'bandpass', 1700); [7, 4, 0].forEach((n, i) => tone(k, t + 0.5 + i * 0.14, { f: hz(n + 12), d: 0.5, v: 0.09 })) },
  laugh: (k, t) => { for (let v = 0; v < 3; v++) for (let i = 0; i < 6; i++) sing(k, t + 0.12 * i + v * 0.05, [330, 470, 240][v]! * (1 - i * 0.035), 0.09, 0.11) },
  cheer: (k, t) => { puff(k, t, 0.9, 0.13, 1500, 0.5, 'bandpass', 2300); for (const f of [330, 415, 494]) tone(k, t, { f, to: f * 1.5, d: 0.5, v: 0.12, type: 'sawtooth', pass: 'bandpass', cut: 1000, q: 4, soft: 0.05 }) },
}
/** What a friend says when she touches them. */
const CRY: Record<Star, (k: Desk, t: number) => void> = {
  kid: (k, t) => { sing(k, t, 440, 0.12, 0.22); tone(k, t + 0.1, { f: 520, to: 1250, d: 0.3, v: 0.2, type: 'sawtooth', pass: 'bandpass', cut: 900, cutTo: 1500, q: 5 }) },
  duck: (k, t) => { for (const i of [0, 1]) tone(k, t + i * 0.17, { f: 430, to: 290, d: 0.15, v: 0.62, type: 'sawtooth', pass: 'bandpass', cut: 1250, cutTo: 850, q: 5 }) },
  cara: (k, t) => { tone(k, t, { f: 118, to: 158, d: 0.35, v: 0.34, type: 'sawtooth', pass: 'lowpass', cut: 420, cutTo: 900, soft: 0.06 }); tone(k, t + 0.3, { f: 158, to: 104, d: 0.55, v: 0.34, type: 'sawtooth', pass: 'lowpass', cut: 900, cutTo: 380, soft: 0.02 }) },
  frog: (k, t) => { for (let i = 0; i < 8; i++) tone(k, t + i * 0.034 + (i > 3 ? 0.07 : 0), { f: i > 3 ? 330 : 210, d: 0.032, v: 0.4, type: 'square', pass: 'bandpass', cut: i > 3 ? 1500 : 900, q: 3 }) },
  goat: (k, t) => { for (let i = 0; i < 7; i++) tone(k, t + i * 0.075, { f: 415 - i * 9, d: 0.07, v: 0.4, type: 'sawtooth', pass: 'bandpass', cut: 1450, q: 4 }) },
}
export const sfx = (k: Desk, s: Sfx, after = 0) => SOUND[s](k, k.ctx.currentTime + 0.01 + after)
export const cry = (k: Desk, who: Star, after = 0) => CRY[who](k, k.ctx.currentTime + 0.01 + after)
/** The lanterns in the sky are bells, from low to high. */
export const bell = (k: Desk, i: number) => { const n = [0, 4, 7, 9, 12][i % 5]! + 24; tone(k, k.ctx.currentTime + 0.01, { f: hz(n), d: 0.8, v: 0.12 }); tone(k, k.ctx.currentTime + 0.01, { f: hz(n) * 2.7, d: 0.25, v: 0.025 }) }

/** All parts meet here. The more there is, the louder it gets, but never too loud for small ears. */
export class Mixer {
  /** The song, and the short sounds on top of it. */
  readonly desk: Desk; readonly fx: Desk
  private gain: GainNode; private low: GainNode; private top: AudioNode
  constructor(readonly ctx: BaseAudioContext, to: AudioNode = ctx.destination) {
    this.gain = ctx.createGain(); this.low = ctx.createGain(); this.gain.gain.value = 0.42
    const c = ctx.createDynamicsCompressor(); c.threshold.value = -20; c.knee.value = 18; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.16
    const top = ctx.createDynamicsCompressor(); top.threshold.value = -7; top.knee.value = 3; top.ratio.value = 20; top.attack.value = 0.001; top.release.value = 0.08
    this.gain.connect(c).connect(this.low).connect(top).connect(to); this.desk = { ctx, out: this.gain }; this.top = top
    const near = ctx.createGain(); near.gain.value = 1.5; near.connect(c); this.fx = { ctx, out: near }
  }
  /** `lit`: how many lanterns are lit. `quiet`: Kislap speaks, so the music steps back. */
  set(lit: number, quiet: boolean) { const t = this.ctx.currentTime; this.gain.gain.setTargetAtTime(0.36 + lit * 0.085, t, 0.3); this.low.gain.setTargetAtTime(quiet ? 0.26 : 1, t, 0.09) }
  close() { try { this.low.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05); const l = this.top; setTimeout(() => { try { l.disconnect() } catch { /* gone */ } }, 600) } catch { /* the sound is gone already */ } }
}
