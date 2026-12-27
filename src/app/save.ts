import { STEPS, type Grade, type Run } from '../flow/run'
// Everything stays on this device. There is no server and no network call anywhere in the app.
export const VERSION = 2
export const KEY = 'kislap'
export type PicId = 'gumamela' | 'duck' | 'carabao' | 'bangka'
export const PICS: PicId[] = ['gumamela', 'duck', 'carabao', 'bangka']
export type Costume = 'raincoat' | 'farmer' | 'firefly' | 'frog'
export const COSTUMES: Costume[] = ['raincoat', 'farmer', 'firefly', 'frog']

export interface Idea { level: string; key: string; own: boolean }
export interface Result { level: string; at: number; grade: Grade; first: Record<string, boolean>; story: string; seed?: number }
export interface Reminder { at: number; level: string; right: boolean; story: string }
/** Things she placed on her own lagoon. `c` is the colour step. */
export interface Sticker { k: string; x: number; y: number; c: number }
export interface Hello { audio: string; ms: number }
export interface Player {
  costume?: Costume
  /** Small square photo, newest only. Never copied anywhere else. */
  face?: string
  /** A short sound that says her name, chosen by a grown-up. Like the photo, it stays on this device and is never copied anywhere else. */
  hello?: Hello
  lastSeen: number
  plays: number
  run?: Run
  done: string[]
  ideas: Idea[]
  results: Result[]
  reminders: Reminder[]
  stories: string[]
  stickers: Sticker[]
}
export interface Report { at: number; version: string; level: string; step: string; actions: string[]; message: string }
export interface Save { v: number; sound: boolean; players: Partial<Record<PicId, Player>>; reports: Report[] }

export const newPlayer = (now: number): Player => ({ lastSeen: now, plays: 0, done: [], ideas: [], results: [], reminders: [], stories: [], stickers: [] })
export const empty = (): Save => ({ v: VERSION, sound: true, players: {}, reports: [] })

const list = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : [])
export const isFace = (x: unknown): x is string => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 200_000

export const isHello = (x: unknown): x is Hello => { const h = x as Hello | null; return !!h && typeof h === 'object' && typeof h.audio === 'string' && h.audio.length < 400_000 && /^[A-Za-z0-9+/=]+$/.test(h.audio) && typeof h.ms === 'number' && h.ms >= 200 && h.ms <= 4000 }

/** Accepts older or damaged saves and fills in what is missing, so an update never loses her progress. */
export function read(raw: string | null): { save: Save; trouble: boolean } {
  if (!raw) return { save: empty(), trouble: false }
  try {
    const d = JSON.parse(raw) as Partial<Save> | null
    if (!d || typeof d !== 'object') throw new Error('shape')
    const save: Save = { ...empty(), sound: d.sound !== false, reports: list<Report>(d.reports).slice(-10) }
    for (const id of PICS) {
      const p = d.players?.[id] as (Partial<Player> & { ways?: string[] }) | undefined
      if (!p || typeof p !== 'object') continue
      const q = newPlayer(Number(p.lastSeen) || 0)
      if (p.costume && COSTUMES.includes(p.costume)) q.costume = p.costume
      if (isFace(p.face)) q.face = p.face
      if (isHello(p.hello)) q.hello = { audio: p.hello.audio, ms: p.hello.ms }
      if (p.run && typeof p.run === 'object' && typeof p.run.seed === 'number' && STEPS.includes(p.run.step) && p.run.step !== 'home') q.run = { ...p.run, used: list(p.run.used), tried: list(p.run.tried), misses: p.run.misses ?? {}, ways: list(p.run.ways) }
      q.plays = Number(p.plays) || 0
      q.done = list(p.done); q.results = list(p.results); q.reminders = list(p.reminders); q.stories = list(p.stories); q.stickers = list<Sticker>(p.stickers).slice(0, 8)
      // Version 1 kept ideas as a plain list of ways.
      q.ideas = Array.isArray(p.ideas) ? p.ideas : list<string>(p.ways).map((key) => ({ level: '3B', key, own: true }))
      save.players[id] = q
    }
    return { save, trouble: false }
  } catch { return { save: empty(), trouble: true } }
}

export type Trouble = 'none' | 'blocked' | 'full' | 'damaged'
export class Store {
  data: Save
  trouble: Trouble = 'none'
  constructor(private box: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null) {
    let raw: string | null = null
    try { raw = box ? box.getItem(KEY) : null } catch { this.box = null }
    if (!this.box) this.trouble = 'blocked'
    const r = read(raw)
    this.data = r.save
    if (r.trouble) { this.trouble = 'damaged'; try { this.box?.setItem(`${KEY}.damaged`, raw!) } catch { /* keep going */ } }
    let v = 0
    try { v = raw ? Number((JSON.parse(raw) as Save).v) || 0 : 0 } catch { /* already handled */ }
    if (raw && v > VERSION) try { this.box?.setItem(`${KEY}.newer`, raw) } catch { /* keep going */ }
  }
  /** Called after every step. If the device refuses, the game goes on and only the grown-up is told. */
  write(change: (d: Save) => void) {
    change(this.data)
    if (!this.box) return
    try { this.box.setItem(KEY, JSON.stringify(this.data)); if (this.trouble !== 'damaged') this.trouble = 'none' } catch { this.trouble = 'full' }
  }
  /** Removes everything, also the copies kept for repair. */
  erase() {
    this.data = empty(); this.trouble = this.box ? 'none' : 'blocked'
    for (const k of [KEY, `${KEY}.damaged`, `${KEY}.newer`]) try { this.box?.removeItem(k) } catch { /* keep going */ }
  }
}
export function openStore(): Store {
  let box: Storage | null = null
  try { box = window.localStorage; box.setItem(`${KEY}.test`, '1'); box.removeItem(`${KEY}.test`) } catch { try { box = window.localStorage; box.getItem(KEY) } catch { box = null } }
  try { void navigator.storage?.persist?.().catch(() => false) } catch { /* optional */ }
  return new Store(box)
}
