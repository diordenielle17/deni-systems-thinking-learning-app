import { useCallback, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { camera, type Focus } from '../art/camera'
import { kislap } from '../art/friends'
import { lagoon, leaves } from '../art/scenes'
import { note, wake } from './sound'
import { again } from './voice'
import type { Room } from './room'
import { useBack } from './phoneBack'
import { sign } from '../words/en'

/** The name of something in the picture that answers a touch. */
export type HitId = string

export const Art = ({ html, className }: { html: string; className?: string }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />

/** A sentence. "No hen, no eggs, so no cookies" only breaks after a comma, so every step stays in one piece. */
export const Words = ({ line }: { line: string }) => <span>{/^No [^,]+, /.test(line) ? line.split(/(?<=,) /).flatMap((x, i) => [i ? ' ' : '', <i key={i} className="step">{x}</i>]) : line}</span>

/** Hear it again. The words also jump a little, so she sees that it worked when there is no sound. */
export function hearAgain(line: string, signal?: AbortSignal, over = false) {
  wake()
  document.querySelector(over ? '.cover .ask' : '.say>div, .title')?.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 700, easing: 'ease-in-out' })
  again(line, signal, over)
}
/** When she last touched something that worked. */
let touchedAt = -1e4
const CALM = 400
/** The second touch of a quick double touch must do nothing on what the first one has just opened. What appears by itself is ready at once. */
export function useReady(what = ''): () => boolean {
  const born = useRef(0); useLayoutEffect(() => { born.current = performance.now() }, [what])
  return useCallback(() => born.current < touchedAt || performance.now() - touchedAt > CALM, [])
}
const lastPress = new Map<string, number>()
/** Small hands: a finger may slide, press long, touch twice, or rest elsewhere. Each of these counts as one touch. */
export function usePress(id: string, act: () => void) {
  const down = useRef(new Map<number, [number, number]>()), ready = useReady()
  const go = () => { const n = performance.now(); if (n - (lastPress.get(id) ?? -1e4) < 380) return; lastPress.set(id, n); touchedAt = n; act() }
  return {
    onPointerDown: (e: React.PointerEvent) => { if (!ready()) return; down.current.set(e.pointerId, [e.clientX, e.clientY]); try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* already gone */ } },
    onPointerUp: (e: React.PointerEvent) => { const d = down.current.get(e.pointerId); down.current.delete(e.pointerId); if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 90) go() },
    onPointerCancel: (e: React.PointerEvent) => { down.current.delete(e.pointerId) },
    onClick: (e: React.MouseEvent) => { if (e.detail === 0) go() },
  }
}
export function Tap({ id, label, on, className = '', children, disabled = false }: { id: string; label: string; on: () => void; className?: string; children: ReactNode; disabled?: boolean }) {
  const press = usePress(id, () => { if (!disabled) on() })
  return <button type="button" data-id={id} aria-label={label} aria-disabled={disabled} className={`tap ${className}`} {...press}>{children}</button>
}
function Hit({ id, label, box, on }: { id: string; label: string; box: number[]; on: (id: HitId) => void }) {
  const press = usePress(`hit-${id}`, () => on(id as HitId))
  const [x, y, w, h] = box
  return <g className="hit" data-id={id} role="button" tabIndex={0} aria-label={label} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on(id as HitId) } }} {...press}><rect x={x} y={y} width={w} height={h} rx="40" /></g>
}

/** The class and sizes that every screen takes from its room. */
export const shape = (r: Room, extra = '') => ({ className: `app ${r.tall ? 'tall' : 'flat'}${r.low ? ' low' : ''} ${extra}`, style: r.css as CSSProperties })
export type Hits = [string, string, number, number, number, number][]
export function Stage({ scene, view, room, night, rafts, land = '', hits, onHit, svgRef, calm = false }: { scene: string; view: Focus; room: Room; night: number; rafts?: readonly (readonly [number, number, number])[] | undefined; land?: string | undefined; hits?: Hits; onHit?: (id: HitId) => void; svgRef?: RefObject<SVGSVGElement | null>; calm?: boolean }) {
  const { box } = camera(view, room.w, room.h, room.edge)
  const back = useMemo(() => ({ __html: lagoon(rafts, view.x - 60, view.x + view.w + 60, land) }), [rafts, view, land])
  const inner = useMemo(() => ({ __html: scene }), [scene])
  const front = useMemo(() => ({ __html: leaves }), [])
  const hit = useCallback((id: HitId) => onHit?.(id), [onHit])
  return <div className={`stage${calm ? ' calm' : ''}`} style={{ '--night': night } as CSSProperties}>
    <svg viewBox={box} aria-hidden="true" dangerouslySetInnerHTML={back} />
    <div className="veil" />
    <svg ref={svgRef} viewBox={box} className="play" aria-hidden="true" dangerouslySetInnerHTML={inner} />
    <svg className="leaf l" viewBox="0 0 330 330" aria-hidden="true" dangerouslySetInnerHTML={front} /><svg className="leaf r" viewBox="0 0 330 330" aria-hidden="true" dangerouslySetInnerHTML={front} />
    {hits && <svg viewBox={box} className="hits">{hits.map(([id, label, ...b]) => <Hit key={id} id={id} label={label} box={b} on={hit} />)}</svg>}
  </div>
}
const pokeNote: Partial<Record<HitId, number>> = { duck: 880, cara: 196, flor: 698, kid: 587, goat: 330, grass: 740, sun: 988, gate: 262 }
export const pokeSound = (id: HitId) => note(pokeNote[id] ?? 440, 0, 0.18, 0.08)

const I = (d: string, extra = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>${extra}</svg>`
export const icon = {
  go: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 18L82 50L30 82Z" fill="currentColor" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/></svg>',
  again: I('M78 34A34 34 0 1 0 84 56', '<path d="M88 14V42H60Z" fill="currentColor"/>'),
  ear: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 38H32L56 18V82L32 62H14Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M68 34Q80 50 68 66M80 22Q100 50 80 78" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 38H32L56 18V82L32 62H14Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M68 38L92 62M92 38L68 62" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>',
  check: I('M20 54L42 76L82 28'), plus: I('M50 20V80M20 50H80'), minus: I('M20 50H80'),
  home: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 78Q50 58 92 78" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M52 68Q60 44 50 26" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M50 26Q30 10 14 28Q34 26 50 26Q70 6 88 24Q68 24 50 26Q34 34 32 50Q44 40 50 26Q66 34 70 50Q58 42 50 26Z" fill="currentColor"/></svg>',
  camera: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 32H32L40 20H60L68 32H88V80H12Z" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/><circle cx="50" cy="55" r="15" fill="none" stroke="currentColor" stroke-width="9"/></svg>',
  people: '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><circle cx="34" cy="34" r="16"/><path d="M8 84Q8 54 34 54Q60 54 60 84Z"/><circle cx="70" cy="40" r="12"/><path d="M66 84Q66 66 60 58Q92 50 92 84Z"/></g></svg>',
  book: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 28Q32 14 10 20V78Q32 72 50 86Q68 72 90 78V20Q68 14 50 28ZV86" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg>',
  stay: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M31 54V25a6 6 0 0 1 12 0V46V16a6 6 0 0 1 12 0V46V20a6 6 0 0 1 12 0V50V32a6 6 0 0 1 12 0V64Q79 90 55 90Q38 90 29 74L15 55Q12 48 18 46Q23 44 31 54Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M46 14L12 50L46 86V64H88V36H46Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/></svg>',
  menu: I('M16 26H84M16 50H84M16 74H84'),
  selfie: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 32H30L38 19H62L70 32H90V82H10Z" fill="#8fe0e8" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="56" r="21" fill="#ffd9b0" stroke="currentColor" stroke-width="6"/><circle cx="42" cy="53" r="3.4" fill="currentColor"/><circle cx="58" cy="53" r="3.4" fill="currentColor"/><path d="M41 62Q50 71 59 62" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>',
  asleep: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 36H30L38 23H62L70 36H90V86H10Z" fill="#9fb0b5" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="60" r="21" fill="#e6dccb" stroke="currentColor" stroke-width="6"/><path d="M37 58Q42 63 47 58M53 58Q58 63 63 58" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="70" r="3.6" fill="currentColor"/><path d="M68 4H82L68 20H82M88 16H98L88 28H98" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gallery: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 12H92V66" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><rect x="8" y="26" width="70" height="60" rx="7" fill="#8fe0e8" stroke="currentColor" stroke-width="7"/><circle cx="59" cy="43" r="7" fill="#ffb43d"/><path d="M13 78L34 50L50 68L58 59L74 78Z" fill="#1f9a6d" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>',
  name: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 82H92" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M22 64L62 18L78 32L38 76L18 80Z" fill="#ffb43d" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M54 27L70 41" stroke="currentColor" stroke-width="6"/></svg>',
  phone: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 44A38 38 0 0 1 40 12" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M4 40H26L14 56Z" fill="currentColor"/><rect x="36" y="24" width="38" height="64" rx="8" fill="none" stroke="currentColor" stroke-width="8"/></svg>',
}
/** Back and Menu look the same on every screen: a picture and its word. */
export const Nav = ({ id, label, art, word, on, className = '' }: { id: string; label: string; art: string; word: string; on: () => void; className?: string }) => <Tap id={id} label={label} className={`nav ${className}`} on={on}><div className="plate"><Art html={art} /><b>{word}</b></div></Tap>
/** One screen back, with the button or with the phone's own Back. */
export function Back({ on, id = 'back', label = 'Back' }: { on: () => void; id?: string; label?: string }) { useBack(on); return <Nav id={id} label={label} art={icon.back} word={sign.back} className="alone" on={on} /> }
/** A small sign in the top bar of an upright phone: she may turn it if she likes. Both ways work. */
export const Turn = () => <Art className="turn" html={icon.phone} />
/** Kislap sits in the corner and says the words. Touch Kislap to hear them again. */
export const Kislap = ({ on }: { on: () => void }) => <Tap id="hear" label="Hear it again" className="round quiet hear" on={on}><Art html={`<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(48 50) scale(.66)">${kislap()}</g></svg>`} /><Art className="ear" html={icon.ear} /></Tap>
/** Kislap waves from the corner: "look here". */
export function wave() { const e = document.querySelector('[data-id=hear]'); e?.classList.remove('call'); void e?.getBoundingClientRect(); e?.classList.add('call') }
export const Mark = ({ kind }: { kind: 'right' | 'notyet' }) => <Art className={`mark ${kind}`} html={kind === 'right' ? icon.check : icon.again} />
