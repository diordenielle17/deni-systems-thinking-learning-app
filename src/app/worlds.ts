// These move the pictures. They read the simulation and the level; they never decide what is right.
import { begin, step, type State } from '../engine/sim'
import type { Flows, Level } from '../levels/types'
import type { Frame } from '../flow/replay'
import { DRUM, slot, waterY } from '../art/scenes'
import { item } from '../art/friends'
import { cueSign } from '../art/words'
import { at, many } from '../art/paint'
import { flowing, LINK, note, press } from './sound'

export const calmMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
/** Runs f from 0 to 1. Waits politely while the phone is locked, and stops at once when asked. */
export const tween = (ms: number, f: (q: number) => void, signal?: AbortSignal) => new Promise<void>((done) => {
  let past = 0, last: number | null = null
  const go = (t: number) => {
    if (signal?.aborted) return done()
    if (last !== null) past += Math.min(60, t - last)
    last = t
    const q = Math.min(1, past / ms); f(q)
    if (q < 1) requestAnimationFrame(go); else done()
  }
  requestAnimationFrame(go)
})
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)

abstract class World {
  protected parts = new Map<string, SVGElement>()
  constructor(protected el: SVGSVGElement) {
    el.querySelectorAll<SVGElement>('[data-p]').forEach((e) => this.parts.set(e.dataset.p!, e))
  }
  protected p(n: string) { return this.parts.get(n)! }
  on(c: string, v: boolean) { this.el.classList.toggle(c, v) }
  /** Restarts a short movement such as a hop or a wiggle. */
  play(part: string, c: 'hop' | 'wiggle' | 'pulse' | 'wave') { const e = this.parts.get(part); if (!e) return; e.classList.remove('hop', 'wiggle', 'pulse', 'wave'); void e.getBoundingClientRect(); e.classList.add(c) }
  abstract destroy(): void
}

export class DrumWorld extends World {
  state: State
  running = false
  onTick: ((level: number, dt: number) => void) | null = null
  private raf = 0
  private last = 0
  private inked = 0
  private dead = false
  private calm = calmMotion()
  private line: number[] = []
  constructor(el: SVGSVGElement, private level: Level) {
    super(el)
    this.state = begin(level.system, { rain: 1, left: 0, right: 0 })
    this.setLine([this.water]); this.paint()
    const loop = (t: number) => { if (this.dead) return; this.frame(t); this.raf = requestAnimationFrame(loop) }
    this.raf = requestAnimationFrame(loop)
  }
  /** Her own picture line: the way the duck went. */
  setLine(v: number[], spread = 60) {
    this.line = v
    const b = DRUM.board, xy = (y: number, i: number) => [b.x + (i * b.w) / (spread - 1), b.y + b.h * (1 - y)] as const
    this.p('line').setAttribute('d', v.map((y, i) => { const [a, c] = xy(y, i); return `${i ? 'L' : 'M'}${a.toFixed(1)} ${c.toFixed(1)}` }).join(''))
    const [x, y] = xy(v.at(-1) ?? 0.5, Math.max(0, v.length - 1)); this.p('dot').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
  }
  get water() { return this.state.stocks.drum! }
  get flows(): Flows { const c = this.state.controls; return { in: c.rain!, out: c.left! + c.right! } }
  set(c: Partial<Record<'rain' | 'left' | 'right', number>>, water?: number) {
    this.state = { ...this.state, controls: { ...this.state.controls, ...c }, stocks: { drum: water ?? this.water } }
    this.paint()
  }
  /** The drum cannot go further: it spills, or nothing is left. */
  get edge(): 'full' | 'empty' | null { const f = this.flows; return this.water > 0.998 && f.in > f.out ? 'full' : this.water < 0.002 && f.out > f.in ? 'empty' : null }
  setup(f: Flows, water = 0.5) { this.set({ rain: f.in, left: f.out > 0 ? 1 : 0, right: f.out > 1 ? 1 : 0 }, water); this.setLine([water]) }
  private paint() {
    const { rain, left, right } = this.state.controls as { rain: number; left: number; right: number }
    const wet = this.water > 0.002, short = !wet && left + right > rain, any = wet || rain > 0
    this.on('rain1', rain > 0); this.on('rain2', rain > 1); this.on('oL', left > 0); this.on('oR', right > 0)
    this.on('fL', left > 0 && any); this.on('fR', right > 0 && any); this.on('thin', short)
    this.on('hL', left > 0 && !short); this.on('hR', right > 0 && !short); this.on('full', this.water > 0.998 && rain > left + right)
  }
  private frame(t: number) {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0); this.last = t
    if (this.running) {
      const was = this.water
      this.state = step(this.level.system, this.state, dt)
      if ((this.water <= 0.002) !== (was <= 0.002) || (this.water > 0.998) !== (was > 0.998)) this.paint()
      this.onTick?.(this.water, dt)
      if (t - this.inked > 110) { this.inked = t; this.setLine([...this.line, this.water].slice(-60)) }
    }
    flowing(this.running ? this.flows.in + this.flows.out : 0)
    const y = waterY(this.water), sway = this.running && !this.calm
    this.p('water').setAttribute('transform', `translate(0 ${y.toFixed(1)})`)
    this.p('duck').setAttribute('transform', `translate(${DRUM.duckX} ${(y + 4 + (sway ? Math.sin(t / 620) * 3 : 0)).toFixed(1)})`)
  }
  star(v: number | null) { this.on('hasStar', v !== null); if (v !== null) this.p('star').setAttribute('transform', `translate(0 ${(waterY(v) - 22).toFixed(1)})`) }
  hold(q: number) { const r = 2 * Math.PI * 62, e = this.p('hold'); e.style.strokeDasharray = `${r}`; e.style.strokeDashoffset = `${r * (1 - q)}`; e.style.opacity = q > 0.01 ? '1' : '0' }
  point(side: 'left' | 'right' | null) { for (const s of ['left', 'right'] as const) this.p(`point-${s}`).classList.toggle('on', s === side) }
  /** Kislap flies along every link that is working, or only what goes in or out. Each link plays one note. */
  async trail(signal?: AbortSignal, only?: 'in' | 'out') {
    if (only !== 'out') this.clearTrail()
    this.on('show', true)
    const c = this.state.controls, wet = this.water > 0.002 || c.rain! > 0
    const links = ([['t-rain1', c.rain! > 0, 'drum'], ['t-rain2', c.rain! > 1, 'drum'], ['t-left', c.left! > 0 && wet, 'cara'], ['t-right', c.right! > 0 && wet, 'flor']] as const).filter((l) => l[1] && (!only || (only === 'in') === (l[2] === 'drum')))
    let i = only === 'out' ? this.flows.in : 0
    if (links.length) this.on('flying', true)
    for (const [id, , end] of links) {
      if (signal?.aborted) return
      const g = this.p(id), ps = [...g.querySelectorAll<SVGPathElement>('g:first-child>path')], len = ps[0]!.getTotalLength(), k = this.p('kislap')
      k.style.transition = 'none'
      ps.forEach((x) => { x.style.strokeDasharray = `${len}`; x.style.strokeDashoffset = `${len}` }); g.classList.add('on')
      await tween(800, (q) => { const e = ease(q), a = ps[0]!.getPointAtLength(len * e); ps.forEach((x) => { x.style.strokeDashoffset = `${len * (1 - e)}` }); k.style.transform = `translate(${a.x}px,${a.y - 20}px)` }, signal)
      if (signal?.aborted) return
      g.classList.add('there'); note(LINK[i++]!, 0, 1, 0.16); this.play(end, 'pulse')
    }
    this.on('flying', false)
  }
  clearTrail() { this.el.querySelectorAll('.trail').forEach((e) => e.classList.remove('on', 'there')); this.on('show', false); this.on('flying', false) }
  private sixty(f: Frame[]) { return Array.from({ length: 60 }, (_, i) => f[Math.round((i / 59) * (f.length - 1))]!) }
  private frameAt(f: Frame) {
    const c = this.state.controls
    for (const [side, v] of [['left', f.l], ['right', f.r]] as const) if (c[side] !== v) { this.set({ [side]: v }, f.v); this.play('kid', 'hop') }
    this.state = { ...this.state, stocks: { drum: f.v } }
  }
  /** The end of what she did, with the whole picture line. */
  recall(rain: number, f: Frame[]) { const z = f.at(-1)!; this.set({ rain, left: z.l, right: z.r }, z.v); this.setLine(this.sixty(f).map((x) => x.v)) }
  /** Plays back what she did, faster. Every moment shows the faucets as they really were. */
  async replay(f: Frame[], ms: number, signal?: AbortSignal) {
    const at60 = this.sixty(f)
    await tween(ms, (q) => { const i = Math.max(1, Math.round(q * 60)); this.frameAt(at60[i - 1]!); this.setLine(at60.slice(0, i).map((x) => x.v)) }, signal)
    this.paint()
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); flowing(0) }
}

const CUE = { in: [398, 450], out: [1206, 352] } as const, FROM = [430, 560] as const, TO = [1206, 530] as const
export class StoryWorld extends World {
  count = 0
  private flows: Flows = { in: 1, out: 1 }
  constructor(el: SVGSVGElement, private id: string) { super(el) }
  private art() { return item[this.id]!() }
  fill(n: number) { this.count = n; this.redraw() }
  /** Two signs: how many come from the one who brings them, and how many she takes. */
  cue(f: Flows | null) {
    if (f) this.flows = f
    this.p('cue-in').innerHTML = f ? at(...CUE.in, cueSign(this.id, f.in, 'in'), 0.92) : ''
    this.p('cue-out').innerHTML = f ? at(...CUE.out, cueSign(this.id, f.out, 'out'), 0.92) : ''
  }
  private async fly(from: readonly [number, number], to: readonly [number, number], ms: number, signal?: AbortSignal) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = this.art(); this.p('flying').append(g)
    await tween(ms, (q) => { const e = ease(q); g.setAttribute('transform', `translate(${(from[0] + (to[0] - from[0]) * e).toFixed(1)} ${(from[1] + (to[1] - from[1]) * e - Math.sin(e * Math.PI) * 130).toFixed(1)})`) }, signal)
    g.remove()
  }
  /** One thing comes in. */
  async bring(signal?: AbortSignal, ms = 480) { this.play('source', 'hop'); await this.fly(FROM, slot(this.count), ms, signal); if (signal?.aborted) return; press(); this.count++; this.redraw() }
  /** One thing goes out, to her. */
  async take(signal?: AbortSignal, ms = 480) { if (!this.count) return; const s = slot(this.count - 1); this.count--; this.redraw(); await this.fly(s, TO, ms, signal); if (signal?.aborted) return; note(370, 0, 0.2, 0.08); this.play('kid', 'hop') }
  /** Each round, some things go in and then some go out. */
  async run(rounds: number, signal?: AbortSignal) {
    const ms = Math.min(480, 2100 / (this.flows.in + this.flows.out)) // many things move a little faster, so she never waits long
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < this.flows.in && !signal?.aborted; i++) await this.bring(signal, ms)
      for (let i = 0; i < this.flows.out && !signal?.aborted; i++) await this.take(signal, ms)
      if (signal?.aborted) return
      await tween(260, () => { /* a breath between the rounds */ }, signal)
    }
  }
  private redraw() { this.p('things').innerHTML = many(this.count, (i) => at(...slot(i), this.art())) }
  destroy() { /* nothing keeps running */ }
}
