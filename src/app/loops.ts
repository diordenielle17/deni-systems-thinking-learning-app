// These move Goat hill and the circles. They read the simulation and the level; they never decide what is right.
import type { State } from '../engine/sim'
import type { LoopLevel, Moment } from '../levels/types'
import { hillAt, momentOf, newDay } from '../flow/loop'
import { fallOf, HILL_PLACES, hillSpots, TALL, type HillPlace, type HillWho } from '../art/hill'
import { corner, RING_PLACES, ringLine, ringWay, stopper, type RingPlace } from '../art/ring'
import { at } from '../art/paint'
import { LINK, note, press } from './sound'
import { ease, tween, World } from './worlds'

const lerp = (a: number, b: number, q: number) => a + (b - a) * q
const mid = (q: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (q - a) / (b - a))))
type Spot = readonly [number, number, number]

export class HillWorld extends World {
  state: State
  /** A day is passing. She cannot start another one until it is over. */
  busy = false
  private place: HillPlace = HILL_PLACES[0]!
  /** Where the goat is on its way, from 0 (at the grass) to 2 (on the far hill), and how high the grass is. */
  private way = 0
  private high = 1
  /** Tells where the goat stands now, so its touch area can go along: on the far hill, or at the grass. */
  moved: ((far: boolean) => void) | null = null
  constructor(el: SVGSVGElement, private level: LoopLevel) { super(el); this.state = hillAt(level, 0); this.on('paused', true); this.rest() }
  get moment(): Moment { return momentOf(this.state) }
  get gate() { return this.state.controls.gate! }
  get rain() { return this.state.controls.rain! }
  arrange(p: HillPlace) {
    this.place = p
    for (const [n, t] of Object.entries(hillSpots(p))) this.spot(n, t)
    this.spot('cloud-ring', `translate(${p.cloud[0]} ${p.cloud[1] - 6})`); this.el.style.setProperty('--fall', `${fallOf(p)}px`)
    this.walk(this.way); this.el.dataset.place = p.name
  }
  /** Puts everybody at one moment. */
  setup(m: Moment, c: { gate?: number; rain?: number } = {}) { this.state = hillAt(this.level, m, c); this.rest() }
  set(c: { gate?: number; rain?: number }) { this.state = { ...this.state, controls: { ...this.state.controls, ...c } }; this.paint() }
  private paint() {
    this.on('gateO', !!this.gate); this.on('rain1', this.rain > 0); this.on('rain2', this.rain > 1); this.on('tallG', this.high > 0.5)
  }
  private rest() {
    const m = this.moment
    this.high = m === 0 || m === 3 ? 1 : 0; this.way = m < 2 ? 0 : 2; this.turn(m === 2)
    this.sky(0); this.leaves(this.high); this.nod(0); this.walk(this.way); this.paint(); this.el.dataset.moment = String(m); this.moved?.(m > 1)
  }
  private leaves(h: number) { this.high = h; this.p('blades').setAttribute('transform', `translate(0 ${(TALL * 1.02 * (1 - h)).toFixed(1)})`); this.on('tallG', h > 0.5) }
  private turn(right: boolean) { this.p('goat-turn').setAttribute('transform', right ? 'translate(-38 0) scale(-1 1)' : '') }
  /** From the grass through the gate to the far hill. */
  private walk(w: number, hop = 0) {
    this.way = w; const p = this.place, gate: Spot = [p.gate[0], p.gate[1] + 4, (p.here[2] + p.away[2]) / 2], [a, b, q]: [Spot, Spot, number] = w < 1 ? [p.here, gate, w] : [gate, p.away, w - 1]
    this.p('goat-at').setAttribute('transform', `translate(${lerp(a[0], b[0], q).toFixed(1)} ${(lerp(a[1], b[1], q) - hop).toFixed(1)}) scale(${lerp(a[2], b[2], q).toFixed(3)})`)
  }
  private nod(deg: number) { this.p('goat-head').setAttribute('transform', `translate(${(-76 - deg * 0.7).toFixed(1)} ${(-140 + deg * 1.5).toFixed(1)}) rotate(${(-deg * 0.7).toFixed(1)})`) }
  /** The sun goes down and comes up again. 0 is day, 1 is the darkest moment. */
  private sky(n: number) { this.p('dusk').style.opacity = (n * 0.5).toFixed(3); this.p('sun-way').setAttribute('transform', `translate(0 ${(n * 60).toFixed(1)})`); this.p('sun-way').style.opacity = (1 - n * 0.75).toFixed(3) }
  /** One new day. She sees what happens and why: the goat eats, the rain makes the grass grow, or somebody walks. */
  async day(signal?: AbortSignal, ms = 0) {
    if (this.busy) return
    this.busy = true
    const from = this.moment, next = newDay(this.level, this.state), to = momentOf(next), eats = from < 2 && (from === 0 || !this.gate) && (from === 0 || this.rain > 0), stuck = from === to
    this.on('paused', false); this.p('sun').classList.remove('pulse'); note(392, 0, 0.5, 0.08)
    if (from === 1 && !stuck) this.turn(true)
    if (stuck && !this.gate && (from === 1 || from === 3)) this.play('gate', 'wiggle')
    await tween(ms || (eats || !stuck ? 2300 : 1900), (q) => {
      this.sky(Math.sin(Math.PI * Math.min(1, Math.max(0, q))) ** 2)
      const e = mid(q, 0.2, 0.85), bump = Math.sin(Math.PI * e)
      // How high the grass is.
      if (from === 0) this.leaves(stuck ? 1 - 0.16 * bump : 1 - e)
      else if (from === 1) this.leaves(stuck && this.rain ? 0.24 * bump : 0)
      else if (from === 2) this.leaves(stuck ? 0 : e)
      // Where the goat is. A closed gate stops it on both sides.
      if (eats) this.nod(q > 0.12 && q < 0.92 ? 26 + 10 * Math.sin(q * 38) : 0)
      const hop = 9 * Math.abs(Math.sin(e * 22))
      if (from === 1 && !stuck) this.walk(2 * e, hop)
      else if (from === 3) this.walk(stuck ? 2 - 0.55 * bump : 2 - 2 * e, hop)
    }, signal)
    this.busy = false; if (signal?.aborted) return
    this.state = next; this.on('paused', true); this.rest(); note(523, 0, 0.3, 0.1)
  }
  /** Night comes, and in the new morning everything is as it was at the start: the gate is open, and it rains a little. */
  async anew(signal?: AbortSignal) {
    if (this.busy) return
    this.busy = true; let fresh = false; const start = () => { fresh = true; this.setup(0) }
    await tween(1500, (q) => { if (!fresh && q >= 0.5) start(); this.sky(Math.sin(Math.PI * Math.min(1, Math.max(0, q)))) }, signal)
    this.busy = false; if (!signal?.aborted) { if (!fresh) start(); this.sky(0) }
  }
  /** One thing to touch, or two to choose from. */
  point(...who: (HillWho | null)[]) { this.hint(who[0] ?? null); for (const s of ['sun', 'gate', 'cloud'] as const) this.p(`point-${s}`).classList.toggle('on', who.includes(s)) }
}

/** Four lanterns. First they hang in a row, like a story. Then the row bends, and the end meets the start. */
export class RingWorld extends World {
  private place: RingPlace = RING_PLACES[0]!
  /** 0: a row. 1: a circle. */
  private bent = 0
  private alone = false
  private waits: { i: number; what: string } | null = null
  constructor(el: SVGSVGElement) { super(el) }
  private spotOf(i: number, q = this.bent): Spot { const p = this.place, [x, y] = corner(p, i); return [lerp(800 + (i - 1.5) * p.row[0], x, q), lerp(480 + p.row[1], y, q), lerp(p.row[2], 1, q)] }
  private put(q: number) {
    this.bent = q; const p = this.place
    for (let i = 0; i < 4; i++) { const [x, y, s] = this.spotOf(i, q); this.p(`l${i}`).setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`) }
    if (this.alone) return this.spot('kid', `translate(${p.know[0]} ${p.know[1]}) scale(${p.know[2]})`)
    this.spot('kid', `translate(${lerp(p.low[0], p.kid[0], q)} ${lerp(p.low[1], p.kid[1], q)}) scale(${lerp(p.low[2], p.kid[2], q)})`)
  }
  arrange(p: RingPlace) {
    this.place = p; for (let i = 0; i < 4; i++) this.bend(`r${i}`, ringWay(p, i))
    this.put(this.bent); if (this.waits) this.stop(this.waits.i, this.waits.what); this.el.dataset.place = p.name
  }
  /** Starts again: a row or a circle, with this many lanterns, open or closed. */
  setup(circle: boolean, lanterns = 4, open = 4) {
    this.alone = false; this.on('bare', false); this.on('spin', false); this.stop(0, null); this.focus(null); this.clear()
    for (let i = 0; i < 4; i++) { const c = this.p(`l${i}`).classList; c.toggle('on', i < lanterns); c.toggle('open', i < open) }
    this.put(circle ? 1 : 0)
  }
  /** Only she is there, beside the pictures of what she knows now. */
  bare() { this.setup(true, 0, 0); this.on('bare', true); this.alone = true; this.put(1) }
  clear() { for (let i = 0; i < 4; i++) this.p(`r${i}`).classList.remove('on', 'there'); this.on('flying', false) }
  open(i: number) { this.p(`l${i}`).classList.add('on', 'open'); this.play(`b${i}`, 'pulse'); press() }
  /** This one is the answer, so it hides until she knows. */
  shut(i: number) { this.p(`l${i}`).classList.remove('open') }
  focus(i: number | null) { for (let j = 0; j < 4; j++) this.p(`l${j}`).classList.toggle('now', i === j) }
  shake(i: number) { this.play(`b${i}`, 'wiggle') }
  /** These arrows are simply there. */
  links(list: number[]) { for (let i = 0; i < 4; i++) { const g = this.p(`r${i}`).classList, v = list.includes(i); g.toggle('on', v); g.toggle('there', v); if (v) this.bend(`r${i}`, ringWay(this.place, i)) } }
  /** Kislap flies from one lantern to the next, and the arrow grows behind her. */
  async link(i: number, signal?: AbortSignal, ms = 800) {
    const g = this.p(`r${i}`), k = this.p('kislap'); k.style.transition = 'none'
    g.classList.remove('there'); this.grow(`r${i}`, 0); g.classList.add('on'); this.on('flying', true)
    await tween(ms, (q) => { const a = this.grow(`r${i}`, ease(q)); k.style.transform = `translate(${a.x}px,${a.y - 20}px)` }, signal)
    if (signal?.aborted) return
    g.classList.add('there'); this.on('flying', false); note(LINK[i]!, 0, 0.8, 0.14); this.play(`b${(i + 1) % 4}`, 'pulse')
  }
  /** Something on an arrow that does not work: the closed gate, an empty place, or the thing that she tries. */
  stop(i: number, what: string | null) {
    const g = this.p('stopper'); this.waits = what ? { i, what } : null; g.classList.toggle('on', !!what); if (!what) return
    const [[a, b], [c, d]] = ringLine(this.place, i); g.innerHTML = at(Math.round((a + c) / 2), Math.round((b + d) / 2), `<g data-now="${what}">${stopper(what)}</g>`)
  }
  /** The row bends into a circle: the end comes next to the start. */
  async curl(signal?: AbortSignal) { this.clear(); await tween(1300, (q) => this.put(ease(q)), signal) }
  /** Kislap goes all the way around, once. */
  async round(signal?: AbortSignal, from = 0) {
    const k = this.p('kislap'); k.style.transition = 'none'; this.on('flying', true)
    for (let j = 0; j < 4 && !signal?.aborted; j++) {
      const i = (from + j) % 4, [[a, b], [c, d]] = ringLine(this.place, i)
      this.focus(i); this.play(`b${i}`, 'pulse'); note(LINK[j]!, 0, 0.7, 0.12)
      await tween(430, (q) => { k.style.transform = `translate(${lerp(a, c, q)}px,${lerp(b, d, q) - 20}px)` }, signal)
    }
    this.on('flying', false); if (!signal?.aborted) { this.focus(from % 4); this.play(`b${from % 4}`, 'pulse') }
  }
}
