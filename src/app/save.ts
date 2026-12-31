import { levelOf } from '../levels'
import { bare as closet, COLOURS, newShow, POLES, RACK, SLOTS, STARS, type Closet, type Left, type Star } from '../engine/show'
import { PARTS, QUESTIONS, STEPS, type Grade, type Run } from '../flow/run'
// Everything stays on this device. There is no server and no network call anywhere in the app.
export const VERSION = 3
export const VERSION_NAME = '0.8.0'
export const KEY = 'kislap'
export type PicId = 'gumamela' | 'duck' | 'carabao' | 'bangka'
export const PICS: PicId[] = ['gumamela', 'duck', 'carabao', 'bangka']
export type Costume = 'raincoat' | 'farmer' | 'firefly' | 'frog'
export const COSTUMES: Costume[] = ['raincoat', 'farmer', 'firefly', 'frog']

export interface Idea { level: string; key: string; own: boolean }
export interface Result { level: string; at: number; grade: Grade; first: Record<string, boolean>; story: string; seed?: number }
export interface Reminder { at: number; level: string; right: boolean; story: string }
/** Things she placed on her own lagoon. `c` is the colour step, `place` the shape of screen on which she put it there. */
export interface Sticker { k: string; x: number; y: number; c: number; place?: string }
export interface Hello { audio: string; ms: number }
export interface Player {
  /** Typed by a grown-up or by her. Undefined: nobody asked yet. Empty: they went on without one. It stays on this device, like the photo. */
  name?: string
  costume?: Costume
  /** Small square photo, newest only. Never copied anywhere else. */
  face?: string
  /** A short sound that says her name, chosen by a grown-up. Like the photo, it stays on this device and is never copied anywhere else. */
  hello?: Hello
  lastSeen: number
  plays: number
  /** The play in the place where she was last. */
  run?: Run
  /** Unfinished plays in the other places, by level. */
  parked?: Record<string, Run>
  done: string[]
  ideas: Idea[]
  results: Result[]
  reminders: Reminder[]
  stories: string[]
  stickers: Sticker[]
  /** What the friends wear in the music show. */
  closet?: Closet
  /** Her stage, as she left it. */
  stage?: Left
}
export interface Report { at: number; version: string; level: string; step: string; actions: string[]; message: string; /** The app repaired this by itself. */ fixed?: boolean }
/** The newest ten problems, and the newest ten that the app repaired by itself. */
export const keep = (r: Report[]): Report[] => { const last = (f: boolean) => r.filter((x) => !!x?.fixed === f).slice(-10); return [...last(false), ...last(true)] }
export interface Save { v: number; sound: boolean; players: Partial<Record<PicId, Player>>; reports: Report[] }

export const newPlayer = (now: number): Player => ({ lastSeen: now, plays: 0, done: [], ideas: [], results: [], reminders: [], stories: [], stickers: [] })
export const empty = (): Save => ({ v: VERSION, sound: true, players: {}, reports: [] })

let lost = 0
const list = <T,>(x: unknown, ok: (v: unknown) => boolean = () => true): T[] => { if (!Array.isArray(x)) return []; const good = (x as T[]).filter(ok); lost += x.length - good.length; return good }
/** A copy for repair never holds her photo, her name or the sound of it. */
const bare = (raw: string) => raw.replace(/data:image[^"]*/g, '').replace(/"audio"\s*:\s*"[^"]*"?/g, '"audio":""').replace(/"name"\s*:\s*"(?:[^"\\]|\\.)*"?/g, '"name":""')
// One damaged line in a save must never break the app: it is left out, and everything else stays.
const text = (x: unknown): x is string => typeof x === 'string', num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x), thing = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const flows = (x: unknown): x is Run['did'] => thing(x) && num(x.in) && num(x.out)
function game(x: unknown): Run | undefined {
  if (!thing(x) || !num(x.seed) || !STEPS.includes(x.step as Run['step']) || x.step === 'home') return undefined
  const r = x as unknown as Run, level = text(r.level) ? r.level : '3B'; if (!levelOf(level)) return undefined
  const run: Run = { level, seed: r.seed, step: r.step, used: list(r.used, text), tried: list(r.tried, num), misses: thing(r.misses) ? r.misses : {}, ways: list(r.ways, text) }
  if (num(r.far) && r.far > 0) run.far = Math.min(PARTS.length - 1, Math.floor(r.far))
  if (thing(r.before) && thing(r.before.misses)) {
    const b = r.before, misses = Object.fromEntries(Object.entries(b.misses).filter(([q, n]) => QUESTIONS.includes(q as Run['step']) && num(n)))
    if (Object.keys(misses).length) run.before = { misses, missed: list(b.missed, (q) => QUESTIONS.includes(q as Run['step'])), ...(text(b.story) ? { story: b.story } : {}), ...(num(b.seed) ? { seed: b.seed } : {}) }
  }
  if (flows(r.did)) run.did = r.did!
  if (text(r.took)) run.took = r.took
  if (Array.isArray(r.trace) && r.trace.length && r.trace.every(num)) run.trace = r.trace
  if (Array.isArray(r.open) && r.open.every((o) => Array.isArray(o) && o.length === 2 && o.every(num))) run.open = r.open
  return run
}
/** The clothes of the music show. Something unknown is taken off, and everything else stays. */
function clothes(x: unknown): Closet | undefined {
  if (!thing(x)) return undefined
  const all = closet()
  for (const who of STARS) { const o = x[who]; if (!thing(o)) continue; if (num(o.c)) all[who].c = Math.abs(Math.floor(o.c)) % COLOURS; for (const k of SLOTS) { const w = RACK[k].find((y) => y === o[k]); if (w) all[who][k] = w } }
  return all
}
/** Her stage in the music show. If something is odd, that part starts fresh. */
function stageOf(x: unknown): Left | undefined {
  if (!thing(x)) return undefined
  const some = (l: unknown) => (Array.isArray(l) ? STARS.filter((s) => l.includes(s)) : []), { here } = newShow(), came = STARS.filter((s) => here.includes(s) || some(x.here).includes(s))
  return { here: came, on: some(x.on).filter((s) => came.includes(s)), poles: num(x.poles) ? Math.max(0, Math.min(POLES, Math.floor(x.poles))) : 0, spots: Array.isArray(x.spots) && x.spots.length === STARS.length && some(x.spots).length === STARS.length ? (x.spots as Star[]) : STARS }
}
export const LONGEST_NAME = 14
/** One short line without anything that cannot be seen. */
export const cleanName = (x: string) => [...x.replace(/\p{C}/gu, '').replace(/\s+/g, ' ').trim()].slice(0, LONGEST_NAME).join('').trim()
export const isFace = (x: unknown): x is string => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 200_000

export const isHello = (x: unknown): x is Hello => { const h = x as Hello | null; return !!h && typeof h === 'object' && typeof h.audio === 'string' && h.audio.length < 400_000 && /^[A-Za-z0-9+/=]+$/.test(h.audio) && typeof h.ms === 'number' && h.ms >= 200 && h.ms <= 4000 }

/** Accepts older or damaged saves and fills in what is missing, so an update never loses her progress. */
export function read(raw: string | null): { save: Save; trouble: boolean } {
  if (!raw) return { save: empty(), trouble: false }
  try {
    const d = JSON.parse(raw) as Partial<Save> | null
    if (!d || typeof d !== 'object') throw new Error('shape')
    const save: Save = { ...empty(), sound: d.sound !== false, reports: keep(list<Report>(d.reports, thing)) }
    for (const id of PICS) {
      const p = d.players?.[id] as (Partial<Player> & { ways?: string[] }) | undefined
      if (!p || typeof p !== 'object') continue
      const q = newPlayer(Number(p.lastSeen) || 0)
      if (p.costume && COSTUMES.includes(p.costume)) q.costume = p.costume
      if (isFace(p.face)) q.face = p.face
      if (text(p.name)) q.name = cleanName(p.name)
      if (isHello(p.hello)) q.hello = { audio: p.hello.audio, ms: p.hello.ms }
      const run = game(p.run); if (run) q.run = run
      // Version 3 keeps one unfinished play for each place.
      const parked = Object.fromEntries(Object.entries(thing(p.parked) ? p.parked : {}).flatMap(([id, g]) => { const r = game(g); return r && r.level === id && id !== run?.level ? [[id, r]] : [] }))
      if (Object.keys(parked).length) q.parked = parked
      q.plays = Number(p.plays) || 0
      q.done = list(p.done, text); q.stories = list(p.stories, text); q.reminders = list<Reminder>(p.reminders, thing)
      q.results = list<Result>(p.results, thing).map((r) => ({ ...r, first: thing(r.first) ? r.first : {} })); q.stickers = list<Sticker>(p.stickers, (s) => thing(s) && text(s.k) && num(s.x) && num(s.y)).map((s) => ({ ...s, c: num(s.c) ? s.c : 0 })).slice(0, 8)
      const worn = clothes(p.closet); if (worn) q.closet = worn
      const left = stageOf(p.stage); if (left) q.stage = left
      // Version 1 kept ideas as a plain list of ways.
      q.ideas = Array.isArray(p.ideas) ? list<Idea>(p.ideas, (i) => thing(i) && text(i.level) && text(i.key)) : list<string>(p.ways, text).map((key) => ({ level: '3B', key, own: true }))
      save.players[id] = q
    }
    return { save, trouble: false }
  } catch { return { save: empty(), trouble: true } }
}

export type Trouble = 'none' | 'blocked' | 'full' | 'damaged'
export class Store {
  data: Save
  trouble: Trouble = 'none'
  /** What this page last saw on the device. If something else stands there now, another page of the app has played on. */
  private known: string | null = null
  constructor(private box: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null) {
    let raw: string | null = null
    try { raw = box ? box.getItem(KEY) : null } catch { this.box = null }
    if (!this.box) this.trouble = 'blocked'
    this.known = raw
    lost = 0
    const r = read(raw)
    // The grown-up is told that something was left out.
    if (lost && !r.trouble) r.save.reports = keep([...r.save.reports, { at: Date.now(), version: VERSION_NAME, level: '', step: 'save', actions: [], message: `${lost} damaged ${lost === 1 ? 'line' : 'lines'} in the save left out`, fixed: true }])
    if (lost && !r.trouble) try { this.box?.setItem(`${KEY}.damaged`, bare(raw!)) } catch { /* keep going */ }
    this.data = r.save
    if (r.trouble) { this.trouble = 'damaged'; try { this.box?.setItem(`${KEY}.damaged`, bare(raw!)) } catch { /* keep going */ } }
    let v = 0
    try { v = raw ? Number((JSON.parse(raw) as Save).v) || 0 : 0 } catch { /* already handled */ }
    if (raw && v > VERSION) try { this.box?.setItem(`${KEY}.newer`, bare(raw)) } catch { /* keep going */ }
  }
  /** Another page of the app saved something newer, or erased a player: this page takes that over. True when it did. */
  catchUp(): boolean {
    try {
      const raw = this.box ? this.box.getItem(KEY) : null
      if (!this.box || raw === this.known) return false
      const r = read(raw); this.known = raw
      if (r.trouble) return false
      this.data = r.save; return true
    } catch { return false }
  }
  /** Called after every step. If the device refuses, the game goes on and only the grown-up is told.
   *  An old page that is still open must never undo newer progress, or bring back a photo that was erased. */
  write(change: (d: Save) => void) {
    this.catchUp(); change(this.data)
    if (!this.box) return
    const text = JSON.stringify(this.data)
    try { this.box.setItem(KEY, text); this.known = text; if (this.trouble !== 'damaged') this.trouble = 'none' } catch { this.trouble = 'full' }
  }
  /** Removes one player, also from the copies kept for repair. A copy that cannot be read is removed whole. */
  forget(id: PicId) {
    this.write((d) => { delete d.players[id] })
    for (const k of [`${KEY}.damaged`, `${KEY}.newer`]) try {
      const raw = this.box?.getItem(k); if (!raw) continue
      let copy: Partial<Save> | null = null; try { copy = JSON.parse(raw) as Partial<Save> } catch { /* it goes */ }
      if (!copy?.players) { this.box!.removeItem(k); continue }
      delete copy.players[id]; if (Object.keys(copy.players).length) this.box!.setItem(k, JSON.stringify(copy)); else this.box!.removeItem(k)
    } catch { /* keep going */ }
  }
  /** Removes everything, also the copies kept for repair, and also when this page plays without the save. */
  erase() {
    let box = this.box; if (!box) try { box = window.localStorage } catch { /* the browser keeps nothing */ }
    this.data = empty(); this.trouble = this.box ? 'none' : 'blocked'; this.known = null
    for (const k of [KEY, `${KEY}.damaged`, `${KEY}.newer`]) try { box?.removeItem(k) } catch { /* keep going */ }
  }
}
/** The very last way out: play without the save. It stays on the device untouched, for the next time the app opens. */
let aside = false
export const setAside = () => { aside = true }
export function openStore(): Store {
  if (aside) return new Store(null)
  let box: Storage | null = null
  try { box = window.localStorage; box.setItem(`${KEY}.test`, '1'); box.removeItem(`${KEY}.test`) } catch { try { box = window.localStorage; box.getItem(KEY) } catch { box = null } }
  try { void navigator.storage?.persist?.().catch(() => false) } catch { /* optional */ }
  return new Store(box)
}
