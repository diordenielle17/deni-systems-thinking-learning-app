// How the friends dance. Only numbers: the angle of every part at one moment of the music.
// The body moves from who they are, and each thing they wear moves another part. So any clothes go together.
import type { Outfit, Star } from '../engine/show'

/** Angles in degrees, places in the units of the drawing. `air` lifts the feet from the ground. */
export interface Pose { x: number; air: number; rot: number; sx: number; sy: number; armL: number; armR: number; legL: number; legR: number; head: number; body: number; held: number; wave: number }
/** So many times around. From the side a friend is slim, but never as thin as paper. */
const turned = (n: number) => { const c = cos(2 * PI * n); return (c < 0 ? -1 : 1) * max(Math.abs(c), 0.32) }
export const REST: Pose = { x: 0, air: 0, rot: 0, sx: 1, sy: 1, armL: 0, armR: 0, legL: 0, legR: 0, head: 0, body: 0, held: 0, wave: 0 }
const { sin, cos, abs, PI, min, max } = Math
const cl = (v: number) => min(1, max(0, v)), ease = (u: number) => u * u * (3 - 2 * u)
/** Up and down with every beat: 0 on the ground, 1 in the middle of the hop. */
const hop = (b: number) => abs(sin(PI * b))
/** A short bend of the knees when the feet come down. */
const land = (b: number) => { const u = b - Math.floor(b); return max(0, 1 - min(u, 1 - u) * 6) }

/** Who they are: the duck waddles, the carabao stamps, the frog leaps, the goat shakes its head, she jumps with her arms up. */
const OWN: Record<Star, (b: number) => Partial<Pose>> = {
  kid: (b) => ({ air: 13 * hop(b), rot: 4 * sin(PI * b), armL: 62 + 52 * sin(PI * b), armR: -62 + 52 * sin(PI * b), legL: 12 * max(0, sin(PI * b)), legR: 12 * min(0, sin(PI * b)), head: -4 * sin(PI * b), sy: 1 - 0.05 * land(b) }),
  duck: (b) => ({ air: 7 * hop(b), rot: 10 * sin(PI * b), armL: 34 + 34 * abs(sin(2 * PI * b)), armR: -34 - 34 * abs(sin(2 * PI * b)), legL: 18 * max(0, sin(PI * b)), legR: 18 * min(0, sin(PI * b)), head: -9 * sin(PI * b) }),
  cara: (b) => ({ air: 4 * hop(b), rot: 3 * sin(PI * b), x: 5 * sin(PI * b), armL: 30 + 24 * sin(PI * b), armR: -30 + 24 * sin(PI * b), legL: 26 * max(0, sin(PI * b)), legR: 26 * min(0, sin(PI * b)), head: 6 * sin(2 * PI * b), sy: 1 - 0.09 * land(b), sx: 1 + 0.05 * land(b) }),
  frog: (b) => ({ air: 34 * hop(b), legL: 30 * hop(b), legR: -30 * hop(b), armL: 20 + 100 * hop(b), armR: -20 - 100 * hop(b), sy: 1 + 0.07 * hop(b) - 0.13 * land(b), sx: 1 - 0.04 * hop(b) + 0.08 * land(b) }),
  goat: (b) => ({ air: 9 * hop(b), head: 15 * sin(2 * PI * b), rot: -4 * sin(PI * b), armL: 48 + 20 * sin(2 * PI * b), armR: -48 + 20 * sin(2 * PI * b), legL: 42 * max(0, sin(PI * b)), legR: 42 * min(0, sin(PI * b)) }),
}
/** What they wear changes how they move. `solo` runs from 0 to 1 while it is their turn, and is -1 otherwise. */
function clothes(p: Pose, o: Outfit, b: number, solo: number) {
  if (o.head === 'crown') p.head += 22 * cl(sin((PI * b) / 2 - PI * 0.75)) - 6
  if (o.head === 'flower') { p.x += 9 * sin((PI * b) / 2); p.rot += 6 * sin((PI * b) / 2) }
  if (o.head === 'party') { const u = b % 4; if (u > 3) p.air += 26 * sin(PI * (u - 3)) }
  if (o.body === 'tutu') { p.armL = 104 + 14 * sin(PI * b); p.armR = -104 + 14 * sin(PI * b); if (solo >= 0) { p.sx *= turned(3 * ease(solo)); p.air = 10 * sin(PI * solo); p.legR = -58 * sin(PI * solo); p.legL = 0; p.rot = 0 } }
  if (o.body === 'cape') { p.body = 7 * sin(PI * b); if (solo >= 0) { p.air = 78 * sin(PI * solo); p.rot = 360 * ease(solo); p.armL = 95; p.armR = -95; p.legL = 14; p.legR = -14 } }
  if (o.body === 'vest') { const left = Math.floor(b) % 2 === 0, u = ease(cl((b % 1) * 3)); p.x += (left ? -1 : 1) * 7 * u; p.armL = left ? 40 + 96 * u : 136 - 96 * u; p.armR = left ? -20 - 10 * u : -30 - 0 * u; if (solo >= 0) { p.armL = 140; p.armR = -140; p.rot += 12 * sin(4 * PI * solo) } }
  if (o.hand === 'boots') { p.legL = 34 * max(0, sin(PI * b)); p.legR = 34 * min(0, sin(PI * b)); p.sy -= 0.06 * land(b); p.sx += 0.05 * land(b) }
  if (o.hand === 'ribbon') { p.armR = -72 - 46 * sin(PI * b); p.held = 40 }
  if (o.hand === 'mic') { p.armR = -98 + 5 * sin(PI * b); p.held = 66; p.head += 7 * sin((PI * b) / 2) }
}
/** One moment of the dance. `beat` counts the beats of the music. */
export function dance(who: Star, o: Outfit, beat: number, solo = -1, calm = false): Pose {
  const p: Pose = { ...REST, ...OWN[who](beat), wave: beat / 2 }
  clothes(p, o, beat, calm ? -1 : solo)
  return calm ? { ...REST, air: 4 * hop(beat), armL: p.armL * 0.4, armR: o.hand ? p.armR : p.armR * 0.4, held: p.held, wave: 0 } : p
}
/** In the sand they only bounce a little. Now and then one of them waves: "Take me!" */
export function waits(who: Star, o: Outfit, beat: number, waving: boolean, calm = false): Pose {
  const own = OWN[who](beat), p: Pose = { ...REST, air: calm ? 0 : 4 * hop(beat), rot: calm ? 0 : (own.rot ?? 0) * 0.35, head: calm ? 0 : (own.head ?? 0) * 0.35, wave: beat / 4 }
  if (o.hand === 'mic') { p.armR = -98; p.held = 66 } else if (o.hand === 'ribbon') { p.armR = -50; p.held = 20 }
  if (waving) p.armL = 126 + (calm ? 0 : 22 * sin(2 * PI * beat))
  return p
}
export const TRICKS = 4
/** What a friend does when she touches them: a flip, a spin, a star jump or a cartwheel. `u` runs from 0 to 1. */
export function trick(kind: number, u: number, calm = false): Pose {
  const p: Pose = { ...REST, wave: u }, up = sin(PI * u)
  if (calm) return { ...p, air: 12 * up, armL: 120 * up, armR: -120 * up }
  if (kind === 0) return { ...p, air: 88 * up, rot: 360 * ease(u), armL: 120 * up, armR: -120 * up, legL: 24 * up, legR: -24 * up }
  if (kind === 1) return { ...p, air: 14 * up, sx: turned(2 * ease(u)), armL: 118 * up, armR: -118 * up }
  if (kind === 2) { const low = u < 0.25 ? sin((PI * u) / 0.25) : 0, fly = u < 0.25 ? 0 : sin((PI * (u - 0.25)) / 0.75); return { ...p, air: 74 * fly, sy: 1 - 0.34 * low + 0.1 * fly, sx: 1 + 0.26 * low - 0.05 * fly, armL: 130 * fly, armR: -130 * fly, legL: 46 * fly, legR: -46 * fly } }
  return { ...p, x: 22 * sin(2 * PI * u), air: 20 * up, rot: -360 * ease(u), armL: 128, armR: -128, legL: 32, legR: -32 }
}
/** Hanging from her finger: the legs kick, and they swing the way she moves. */
export const dangle = (t: number, swing: number, calm = false): Pose => ({ ...REST, rot: max(-38, min(38, swing)), armL: 118, armR: -118, legL: calm ? 0 : 26 * sin(t * 17), legR: calm ? 0 : 26 * sin(t * 17 + 1.6), head: -swing * 0.3, wave: t })
/** On the back in the sand, laughing. */
export const giggle = (t: number, side: number, calm = false): Pose => ({ ...REST, air: 14, rot: 84 * side, armL: 60 + (calm ? 0 : 26 * sin(t * 13)), armR: -60 - (calm ? 0 : 26 * sin(t * 13 + 1)), legL: calm ? 10 : 34 * sin(t * 15), legR: calm ? -10 : 34 * sin(t * 15 + 2), head: calm ? 0 : 9 * sin(t * 18) })
/** Everybody bows when the curtain falls. */
export const bow = (u: number): Pose => ({ ...REST, armL: 34 * u, armR: -34 * u, head: 16 * u, sy: 1 - 0.07 * u })
