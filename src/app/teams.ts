// These move the bakery and the other places where things need each other. They read who needs whom; they never decide what is right.
import type { TeamLevel } from '../levels/types'
import { trail } from '../flow/team'
import { ARROWS, arrowWay, BAKERY_PLACES, PARTS, partSpots, type BakeryPlace, type PartId } from '../art/bakery'
import { CREW_PLACES, crewArrow, crewSpots, type CrewPlace } from '../art/crew'
import { LINK, note, press } from './sound'
import { ease, tween, World } from './worlds'

/** Things in a scene that can work, stop, or be away, and the arrows between them. */
abstract class Team extends World {
  /** The arrows are being followed. She cannot take the next one away until it is over. */
  busy = false
  gone: string | null = null
  private dark = new Set<string>()
  protected abstract arrows: readonly (readonly [string, string])[]
  protected abstract ids: readonly string[]
  /** What stops, one after another, when this one is away. */
  protected abstract path(away: string): string[][]
  protected paint() {
    for (const id of this.ids) { const c = this.p(id).classList; c.toggle('gone', id === this.gone); c.toggle('off', this.dark.has(id)) }
    this.el.dataset.gone = this.gone ?? ''; this.el.dataset.dark = [...this.dark].sort().join()
  }
  protected cut(id: string, v: boolean) { this.p(id).classList.toggle('cut', v) }
  /** Puts everything in its place: this one is away, and what it stops has stopped already, or not yet. */
  protected set(away: string | null, done: boolean) {
    this.busy = false; this.gone = away; this.dark = new Set(away && done ? this.path(away).flat() : []); this.on('flying', false)
    for (const [a, b] of this.arrows) this.cut(`${a}-${b}`, this.dark.has(b) && (a === away || this.dark.has(a)))
    this.paint()
  }
  /** Kislap flies along one arrow. */
  private async fly([a, b]: readonly [string, string], ms: number, signal?: AbortSignal) {
    const k = this.p('kislap'), way = this.p(`${a}-${b}`).querySelector<SVGPathElement>('.body')!, n = way.getTotalLength(); k.style.transition = 'none'; this.on('flying', true)
    await tween(ms, (q) => { const e = way.getPointAtLength(n * ease(q)); k.style.transform = `translate(${e.x}px,${e.y - 14}px)` }, signal)
  }
  /** One is taken away. Then whatever needs it stops, step by step, and Kislap follows. */
  async take(id: string, signal?: AbortSignal, ms = 850) {
    if (this.gone && this.gone !== id) this.set(null, false)
    this.busy = true; this.gone = id; this.paint(); note(294, 0, 0.3, 0.12); await tween(500, () => {}, signal)
    for (const [i, wave] of this.path(id).entries()) for (const to of wave) {
      if (signal?.aborted) return
      const from = this.arrows.filter(([a, b]) => b === to && (a === id || this.dark.has(a)))
      await this.fly(from[0]!, ms, signal); if (signal?.aborted) return
      for (const [a, b] of from) this.cut(`${a}-${b}`, true)
      this.dark.add(to); this.paint(); this.play(to, 'wiggle'); note([247, 220, 196, 175][i] ?? 175, 0, 0.5, 0.13); await tween(260, () => {}, signal)
    }
    this.on('flying', false); this.busy = false
  }
  /** It comes back, and the lights go on again in the same order. */
  async back(signal?: AbortSignal, ms = 480) {
    const id = this.gone; if (!id) return
    this.busy = true; this.gone = null; this.paint(); this.play(id, 'hop'); note(392, 0, 0.3, 0.12); await tween(300, () => {}, signal)
    for (const [i, wave] of this.path(id).entries()) for (const to of wave) {
      if (signal?.aborted) return
      if (!this.dark.has(to)) continue
      const from = this.arrows.filter(([a, b]) => b === to && this.p(`${a}-${b}`).classList.contains('cut'))
      if (from[0]) await this.fly(from[0], ms, signal)
      if (signal?.aborted) return
      for (const [a, b] of from) this.cut(`${a}-${b}`, false)
      this.dark.delete(to); this.paint(); this.play(to, 'hop'); note(LINK[i]!, 0, 0.6, 0.13)
    }
    this.on('flying', false); this.busy = false
  }
  /** These still work: they hop, one after the other. */
  async well(ids: readonly string[], signal?: AbortSignal) { for (const id of ids) { if (signal?.aborted) return; this.play(id, 'hop'); note(523, 0, 0.18, 0.08); await tween(240, () => {}, signal) } }
}

export class BakeryWorld extends Team {
  protected arrows = ARROWS
  protected ids = PARTS
  private place: BakeryPlace = BAKERY_PLACES[0]!
  constructor(el: SVGSVGElement, private level: TeamLevel) { super(el); this.setup(); this.wood(false, false) }
  protected path(away: string) { return trail(this.level, away) }
  arrange(p: BakeryPlace) {
    this.place = p
    for (const [n, t] of Object.entries(partSpots(p))) this.spot(n, t)
    for (const [a, b] of ARROWS) this.bend(`${a}-${b}`, arrowWay(p, a, b))
    if (this.pointed) this.point(this.pointed)
    this.el.dataset.place = p.name
  }
  /** `away` is gone. `after`: what needs it has stopped already. */
  setup(away: string | null = null, after = false) { this.on('fresh', false); this.hide(false); this.links(ARROWS.length - 1); this.set(away, after); this.point(null) }
  /** Who is gone is covered, and the arrows are away: only what has stopped can be seen. */
  hide(v: boolean) { for (const id of this.level.parts) this.p(id).classList.toggle('cover', v); this.on('blind', v) }
  /** Before the bakery is explained: only who is there. The arrows and what is made come later. */
  fresh() { this.setup(); this.links(0); this.on('fresh', true); for (const id of this.level.made) this.p(id).classList.add('off') }
  private links(n: number) { ARROWS.forEach(([a, b], i) => { const c = this.p(`${a}-${b}`).classList; c.toggle('on', i < n); c.toggle('there', i < n); if (i < n) this.bend(`${a}-${b}`, arrowWay(this.place, a, b)) }) }
  /** The arrows that end here grow, and then it is there: "Hen gives eggs." */
  async make(to: PartId, signal?: AbortSignal) {
    const mine = ARROWS.filter(([a, b]) => b === to && a !== 'wood')
    for (const [a] of mine) this.play(a, 'hop')
    for (const [a, b] of mine) { this.grow(`${a}-${b}`, 0); this.p(`${a}-${b}`).classList.add('on') }
    await tween(1000, (q) => { for (const [a, b] of mine) this.grow(`${a}-${b}`, ease(q)) }, signal); if (signal?.aborted) return
    for (const [a, b] of mine) this.p(`${a}-${b}`).classList.add('there')
    this.p(to).classList.remove('off'); this.play(to, 'hop'); press(); if (to === 'cookies') this.play('kid', 'hop')
  }
  /** The wood beside the oven. Its arrow is a secret until she takes the wood away. */
  wood(there: boolean, known: boolean) { this.on('wooded', there); const c = this.p('wood-oven').classList; c.toggle('on', known); c.toggle('there', known); if (known) this.bend('wood-oven', arrowWay(this.place, 'wood', 'oven')) }
  override async take(id: string, signal?: AbortSignal, ms?: number) { if (id === 'wood') this.wood(true, true); await super.take(id, signal, ms) }
  private pointed: string | null = null
  point(id: string | null) { this.pointed = id; this.hint(id); if (id) { const [x, y] = this.place.at[id as PartId]; this.spot('point', `translate(${x} ${y})`) } this.p('point').classList.toggle('on', !!id) }
}

/** The same in another place: three lanterns that carry each other, and two that need none of them. */
export class CrewWorld extends Team {
  protected arrows = [['l0', 'l1'], ['l1', 'l2']] as const
  protected ids = ['l0', 'l1', 'l2', 'l3', 'l4']
  private place: CrewPlace = CREW_PLACES[0]!
  private sign: string | null = null
  private alone = false
  /** `draw`: the sign that stands between two lanterns. */
  constructor(el: SVGSVGElement, private draw: (what: string) => string) { super(el); this.setup() }
  protected path(away: string) { return away === 'l0' ? [['l1'], ['l2']] : [] }
  arrange(p: CrewPlace) {
    this.place = p; const s = crewSpots(p)
    for (const [n, t] of Object.entries(s)) if (n !== 'know') this.spot(n, n === 'kid' && this.alone ? s.know! : t)
    for (const [a, b] of this.arrows) this.bend(`${a}-${b}`, crewArrow(p, a === 'l0' ? 0 : 1))
    this.stop(this.sign); this.el.dataset.place = p.name
  }
  /** `open`: how many lanterns she has opened. The arrows between them are there too. */
  setup(open = 5, away: string | null = null, after = false) {
    this.alone = false; this.on('bare', false); this.on('spin', false); this.p('l1').classList.remove('wants'); this.on('alone', false); this.stop(null); this.focus(null); this.set(away, after)
    this.ids.forEach((id, i) => { const c = this.p(id).classList; c.add('on'); c.toggle('open', i < open) })
    this.arrows.forEach(([a, b], i) => { const c = this.p(`${a}-${b}`).classList, v = i + 1 < open; c.toggle('on', v); c.toggle('there', v); if (v) this.bend(`${a}-${b}`, crewArrow(this.place, i)) })
    this.spot('kid', crewSpots(this.place).kid!)
  }
  /** Only she is there, beside the pictures of what she knows now. */
  bare() { this.setup(0); this.on('bare', true); this.alone = true; this.spot('kid', crewSpots(this.place).know!) }
  open(i: number) { this.p(`l${i}`).classList.add('open'); this.play(`l${i}`, 'pulse'); press() }
  focus(i: number | null) { this.ids.forEach((id, j) => this.p(id).classList.toggle('now', i === j)) }
  shake(i: number) { this.play(`l${i}`, 'wiggle') }
  /** The arrow from one lantern to the next grows. */
  async link(i: 0 | 1, signal?: AbortSignal, ms = 700) {
    const id = `l${i}-l${i + 1}`, g = this.p(id).classList; this.cut(id, false); g.remove('there'); this.grow(id, 0); g.add('on')
    await tween(ms, (q) => { this.grow(id, ease(q)) }, signal); if (signal?.aborted) return
    g.add('there'); note(LINK[i]!, 0, 0.6, 0.13)
  }
  /** Something is missing between the first and the second: an empty place, or the thing that she tries there. */
  stop(what: string | null) {
    this.sign = what; const g = this.p('stopper'); g.classList.toggle('on', !!what); this.p('l0-l1').classList.toggle('under', !!what); if (!what) return
    const { gap: [x, y], sign } = this.place; g.innerHTML = `<g transform="translate(${x} ${y}) scale(${sign})"><g data-now="${what}">${this.draw(what)}</g></g>`
  }
  /** What was missing is there: the lights go on again. */
  async go(signal?: AbortSignal) { this.on('alone', false); this.gone = 'l0'; await this.back(signal, 650) }
  /** The first one is back, but the second still waits for something. `she`: she is what is missing, so she is not there. */
  wait(she = false) { this.setup(5, 'l0', true); this.gone = null; this.p('l1').classList.add('wants'); this.on('alone', she); this.paint() }
}
