// Runs the music show: one clock for the music, the dancing and the friends who come. It moves the drawings itself, so the
// screen around it only changes when something has really happened.
import { bow, dance, dangle, giggle, REST, trick, TRICKS, waits, type Pose } from '../art/dance'
import { NOTE_COLOURS, notePic } from '../art/show'
import { BOX, JOINT, ribbonPath, type Joint } from '../art/stars'
import { creaks, lit, spotOf, STARS, step, type News, type Show, type Star } from '../engine/show'
import { BEAT, bell, cry, Mixer, playStep, sfx, STEPS, type Sfx } from './band'
import { still } from './pause'
import type { ShowRoom } from './showRoom'
import { audio } from './sound'

/** Feet on x, y, and the pixels for one unit of the drawing. */
interface Spot { x: number; y: number; k: number }
interface Body extends Spot { from: Spot; since: number; long: number; high: number; hops: number; turns: number; trick: { kind: number; since: number } | null; held: Spot | null; swing: number; fell: number; tricks: number; bar: number }
export interface Hooks { change: (s: Show) => void; news: (n: News[]) => void }
const LAUGH = 3.4, TRICK = 0.95, ease = (u: number) => u * u * (3 - 2 * u)

export class Showtime {
  /** Seconds that she could see, and beats of the music. */
  t = 0; beat = 0
  /** Kislap speaks: the music is softer. */
  talking = false
  /** In the dressing room one friend dances alone before the mirror, at this place. */
  mirror: ({ who: Star; since: number } & Spot) | null = null
  /** The curtain is closed: no music, and everybody stands still. */
  closed = false
  private body = new Map<Star, Body>(); private raf = 0; private last = performance.now(); private did = 0; private next = 0; private noted = 0; private tilt = 0
  private mixer: Mixer | null = null; /** The time of beat 0 on the clock of the sound. */ private zero = -1e9; private parts = new Map<string, { all: Element; joint: [Joint, Element][]; ribbon: Element[] }>()
  constructor(private root: HTMLElement, public show: Show, private room: ShowRoom, private on: Hooks, private calm = false) {
    for (const who of STARS) { const at = this.home(who); this.body.set(who, { ...at, from: at, since: -9, long: 0.5, high: 0, hops: 1, turns: 0, trick: null, held: null, swing: 0, fell: -9, tricks: STARS.indexOf(who), bar: -1 }) }
    this.raf = requestAnimationFrame(this.tick)
  }
  destroy() { cancelAnimationFrame(this.raf); this.mixer?.close(); this.mixer = null }
  /** The phone was turned: everybody stands in their new place at once. */
  resize(room: ShowRoom) { this.room = room; for (const who of STARS) { const b = this.body.get(who)!; Object.assign(b, this.home(who)); b.from = this.home(who); b.since = -9; b.held = null } }

  private home(who: Star): Spot {
    const { room: r, show: s } = this, up = s.on.includes(who), at = spotOf(s, who), b = up ? r.stage[at] : r.sand[at]
    return { x: b.x + b.w / 2, y: up ? b.y + b.h + 1 - r.deck : b.y + b.h - Math.max(4, b.h * 0.05), k: up ? r.k : r.low }
  }
  private walk(who: Star, o: Partial<Pick<Body, 'long' | 'high' | 'hops' | 'turns'>> = {}) { const b = this.body.get(who)!; Object.assign(b, { from: { x: b.x, y: b.y, k: b.k }, since: this.t, long: 0.5, high: 70 * this.room.k, hops: 1, turns: 0, ...o }) }
  /** Her touch changed something: the friends go to their new places. */
  set(show: Show) {
    const was = this.show; this.show = show
    const goes = STARS.filter((who) => show.here.includes(who) && !this.body.get(who)!.held && (was.on.includes(who) !== show.on.includes(who) || spotOf(was, who) !== spotOf(show, who)))
    for (const who of goes) { this.walk(who); this.body.get(who)!.fell = -9 }
    if (goes.length) { this.sound('hop'); this.sound('land', 0.45) }
    this.on.change(show)
  }
  /** They come running from the side. */
  private arrive(who: Star) { const b = this.body.get(who)!, h = this.home(who); Object.assign(b, { ...h, x: STARS.indexOf(who) % 2 ? this.room.w + 90 * h.k : -90 * h.k }); if (this.room.up) b.x = this.room.w + 90 * h.k; this.walk(who, { long: 1.5, high: 34 * h.k, hops: 5 }); this.cry(who, 0.9) }

  private mix() { const c = audio(); if (!c) return null; if (this.mixer?.ctx !== c) { this.mixer?.close(); this.mixer = new Mixer(c) } return this.mixer }
  sound(s: Sfx, after = 0) { try { const m = this.mix(); if (m) sfx(m.fx, s, after) } catch { /* a missing sound must never stop the show */ } }
  cry(who: Star, after = 0) { try { const m = this.mix(); if (m) cry(m.desk, who, after) } catch { /* fine */ } }
  bell(i: number) { try { const m = this.mix(); if (m) bell(m.fx, i) } catch { /* fine */ } }

  /** She touched somebody: a trick and a funny sound. Each touch gives another trick, and then the others on the stage do it too. */
  trick(who: Star) {
    const b = this.body.get(who)!; this.cry(who); if (b.trick && this.t - b.trick.since < TRICK * 0.6 && this.t >= b.trick.since) return
    const kind = b.tricks++ % TRICKS; b.trick = { kind, since: this.t }; this.notes(b.x, b.y - 210 * b.k, 3)
    if (this.mirror || !this.show.on.includes(who)) return
    let n = 0; for (const x of this.show.on) { const o = this.body.get(x)!; if (x === who || o.held || (o.trick && this.t < o.trick.since + TRICK)) continue; o.trick = { kind, since: this.t + 0.55 + 0.13 * n++ } }
    if (n) this.sound('hop', 0.6)
  }
  /** Her finger carries somebody. */
  hold(who: Star, x: number, y: number) { const b = this.body.get(who)!, k = this.room.k * 1.04; if (!b.held) this.sound('swing'); b.swing = b.swing * 0.7 + (b.held ? (x - b.held.x) * 2.4 : 0); b.held = { x, y: y + 118 * k, k }; b.trick = null; b.fell = -9 }
  letGo(who: Star) { const b = this.body.get(who)!; if (!b.held) return; b.held = null; b.swing = 0; this.walk(who, { long: 0.34, high: 14 }); this.sound('land', 0.3) }
  /** Where somebody is now, for sparkles. */
  where(who: Star): Spot { const { x, y, k } = this.body.get(who)!; return { x, y, k } }

  private tick = () => {
    this.raf = requestAnimationFrame(this.tick)
    const now = performance.now(), dt = Math.min(0.25, (now - this.last) / 1000); this.last = now
    if (still()) return
    this.t += dt
    if (!this.closed) {
      this.beat += dt / BEAT; this.music()
      if (!this.mirror && Math.floor(this.beat / 2) > this.did) this.turn()
      this.did = Math.max(this.did, Math.floor(this.beat / 2))
    }
    this.draw()
  }
  /** Two beats have passed: friends come or go, and the stage may shake or fall. */
  private turn() {
    const was = this.show, { show, news } = step(was); this.show = show
    for (const n of news) {
      if (n === 'frog' || n === 'goat') this.arrive(n)
      if (n === 'creak' || n === 'shake') this.sound('creak')
      if (n === 'whale') { this.sound('whale'); this.sound('splash'); this.sound('splash', 2.6); this.sound('cheer', 0.8); for (const i of [0, 1, 2]) this.sound('pop', 1 + i * 0.5) }
      if (n === 'fall') { this.sound('crash'); this.sound('laugh', 0.9); this.sound('laugh', 1.9); for (const who of was.on) { const b = this.body.get(who)!; if (b.held) continue; this.walk(who, { long: 0.75, high: 60 * this.room.k, turns: STARS.indexOf(who) % 2 ? 2 : -2 }); b.fell = this.t; b.trick = null } }
    }
    if (show.shake > 0 && !news.includes('shake')) this.sound('creak')
    if (show !== was) this.on.change(show)
    if (news.length) this.on.news(news)
  }
  /** The next few notes are given to the phone a little early, so the beat stays even when the picture is slow. */
  private music() {
    const m = this.mix(), ahead = this.beat * 4 + 0.22 / (BEAT / 4); if (this.next < this.beat * 4 - 2) this.next = Math.ceil(this.beat * 4)
    if (!m) { this.next = Math.ceil(ahead); return }
    const show = this.mirror ? { ...this.show, on: [this.mirror.who], crowd: 0, down: false } : this.show
    try {
      // The clock of the sound moves in small jumps. The song follows it slowly, so the beat never stumbles.
      const now = m.ctx.currentTime, want = now - this.beat * BEAT; this.zero = Math.abs(want - this.zero) > 0.09 ? want : this.zero + (want - this.zero) * 0.03
      m.set(this.mirror ? 2 : lit(this.show), this.talking)
      while (this.next < ahead) { playStep(m.desk, Math.max(now + 0.005, this.zero + 0.03 + (this.next / 4) * BEAT), this.next % STEPS, show); this.next++ }
    } catch { this.next = Math.ceil(ahead) }
  }

  // ---------- drawing ----------
  private find(name: string) {
    const old = this.parts.get(name); if (old?.all.isConnected) return old
    const box = this.root.querySelector(`[data-who="${name}"]`), all = box?.querySelector('[data-j=all]'); if (!all) return null
    const p = { all, joint: (Object.keys(JOINT) as Joint[]).flatMap((j) => { const e = all.querySelector(`[data-j=${j}]`); return e ? [[j, e] as [Joint, Element]] : [] }), ribbon: [...all.querySelectorAll('[data-r=edge],[data-r=band]')] }
    this.parts.set(name, p); return p
  }
  private put(name: string, at: Spot, p: Pose, base: number, front = false) {
    const parts = this.find(name), box = parts?.all.closest<HTMLElement>('[data-who]'); if (!parts || !box) return
    const k = at.k, mid = 100 * k
    box.style.transform = `translate(${(at.x + p.x * k + BOX.x * base).toFixed(1)}px,${(at.y - p.air * k + BOX.y * base - mid).toFixed(1)}px) rotate(${p.rot.toFixed(1)}deg) translateY(${mid.toFixed(1)}px) scale(${((k / base) * p.sx).toFixed(3)},${((k / base) * p.sy).toFixed(3)})`
    const z = front ? '3' : ''; if (box.style.zIndex !== z) box.style.zIndex = z
    for (const [j, e] of parts.joint) { const [x, y] = JOINT[j]; e.setAttribute('transform', `rotate(${p[j].toFixed(1)} ${x} ${y})`) }
    if (parts.ribbon.length) { const d = ribbonPath(p.wave); for (const e of parts.ribbon) e.setAttribute('d', d) }
  }
  private draw() {
    const { room: r, show: s, t, beat, calm } = this
    if (this.mirror) { const { who, since, ...at } = this.mirror, b = this.body.get(who)!, u = b.trick ? (t - b.trick.since) / TRICK : 2, fresh = (t - since) / 1.25, bar = beat % 4; return this.put('mirror', at, u < 1 ? trick(b.trick!.kind, u, calm) : dance(who, s.wear[who], beat, fresh < 1 ? fresh : bar < 2 ? bar / 2 : -1, calm), at.k) }
    // The stage leans to one side and to the other when it carries too much.
    const want = calm ? 0 : s.shake > 0 ? 1.4 + s.shake * 0.5 : creaks(s) ? 0.6 : 0; this.tilt += (want - this.tilt) * 0.08
    const lean = this.tilt < 0.02 ? 0 : this.tilt * Math.sin(t * (s.shake > 0 ? 9 : 5)), z = r.floors.at(-1)!, cx = z.x + z.w / 2, cy = z.y + r.deck, stage = this.root.querySelector<SVGElement>('[data-s=stage]')
    if (stage) { stage.style.transformOrigin = `${cx}px ${cy}px`; stage.style.transform = lean ? `rotate(${lean.toFixed(2)}deg)` : '' }
    const bar = Math.floor(beat / 4), turn = s.on.length ? s.on[bar % s.on.length] : null, inBar = beat % 4
    for (const who of STARS) {
      if (!s.here.includes(who)) continue
      const b = this.body.get(who)!, o = s.wear[who], up = s.on.includes(who), to = this.home(who); let p: Pose
      if (b.held) { b.x = b.held.x; b.y = b.held.y; b.k = b.held.k; b.swing *= 0.94; this.put(who, b, dangle(t, b.swing, calm), r.k, true); continue }
      const u = Math.min(1, (t - b.since) / b.long), e = b.hops > 1 ? u : ease(u), high = u < 1 ? Math.abs(Math.sin(Math.PI * u * b.hops)) * b.high : 0
      b.x = b.from.x + (to.x - b.from.x) * e; b.y = b.from.y + (to.y - b.from.y) * e; b.k = b.from.k + (to.k - b.from.k) * e
      const at = { x: b.x, y: b.y - high, k: b.k }
      if (this.closed) p = bow(0)
      else if (u < 1) p = { ...REST, armL: 110, armR: -110, legL: 20, legR: -20, rot: calm ? 0 : 360 * b.turns * u, wave: t }
      else if (t - b.fell < LAUGH) p = giggle(t + STARS.indexOf(who), STARS.indexOf(who) % 2 ? 1 : -1, calm)
      else if (b.trick && t >= b.trick.since && t - b.trick.since < TRICK) p = trick(b.trick.kind, (t - b.trick.since) / TRICK, calm)
      else if (up) { if (b.trick && t >= b.trick.since) b.trick = null; p = dance(who, o, beat, who === turn && inBar < 2.4 ? inBar / 2.4 : -1, calm) } else { if (b.trick && t >= b.trick.since) b.trick = null; p = waits(who, o, beat, !s.down && Math.floor(beat / 4) % s.here.length === STARS.indexOf(who), calm) }
      if (up && lean && u >= 1) { const a = (lean * Math.PI) / 180; at.y += (at.x - cx) * Math.sin(a); at.x -= (at.y - cy) * Math.sin(a); p = { ...p, rot: p.rot + lean } }
      this.put(who, at, p, r.k)
      // A party hat pops on the last beat of the bar.
      if (up && o.head === 'party' && inBar >= 3 && b.bar !== bar && !this.closed) { b.bar = bar; this.bits(at.x, at.y - 262 * at.k, 7) }
    }
    if (s.on.length && !this.closed && Math.floor(beat) > this.noted) { const n = Math.min(3, 1 + Math.floor(lit(s) / 2)); for (let i = 0; i < n; i++) { const b = this.body.get(s.on[(Math.floor(beat) + i * 2) % s.on.length]!)!; this.notes(b.x, b.y - 190 * b.k, 1) } }
    this.noted = Math.floor(beat)
  }
  /** Something small that flies up and is gone. */
  private fly(x: number, y: number, name: string, html: string, vars: Record<string, string>, ms: number) {
    const air = this.root.querySelector('.air'); if (!air || air.childElementCount > 46) return
    const e = document.createElement('i'); e.className = name; e.innerHTML = html; e.style.left = `${x.toFixed(0)}px`; e.style.top = `${y.toFixed(0)}px`; for (const [a, b] of Object.entries(vars)) e.style.setProperty(a, b)
    air.append(e); setTimeout(() => e.remove(), ms)
  }
  /** Notes make the sound visible. */
  notes(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.fly(x, y, 'tune', notePic(NOTE_COLOURS[Math.floor(Math.random() * 5)]!, Math.random() < 0.4), { '--dx': `${Math.round((Math.random() - 0.5) * 90)}px`, '--s': `${Math.max(20, 46 * this.room.k).toFixed(0)}px` }, 1700) }
  bits(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.fly(x, y, 'bit', '', { '--dx': `${Math.round((Math.random() - 0.5) * 130)}px`, '--dy': `${-20 - Math.round(Math.random() * 50)}px`, '--c': NOTE_COLOURS[i % 5]! }, 1500) }
}
