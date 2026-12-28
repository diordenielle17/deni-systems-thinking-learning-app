import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { camera, NONE, type Edge, type Focus } from '../art/camera'
import { kislap } from '../art/friends'
import { lagoon, leaves } from '../art/scenes'
import { note, wake } from './sound'
import { again } from './voice'
import type { HitId } from './hits'

export const Art = ({ html, className }: { html: string; className?: string }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />

/** Hear it again. The words also jump a little, so she sees that it worked when there is no sound. */
export function hearAgain(line: string, signal?: AbortSignal) {
  wake()
  document.querySelector('.say>div, .title')?.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 700, easing: 'ease-in-out' })
  again(line, signal)
}
const lastPress = new Map<string, number>()
/** Small hands: a finger may slide, press long, touch twice, or rest elsewhere. Each of these counts as one touch. */
export function usePress(id: string, act: () => void) {
  const down = useRef(new Map<number, [number, number]>())
  const go = () => { const n = performance.now(); if (n - (lastPress.get(id) ?? -1e4) < 380) return; lastPress.set(id, n); act() }
  return {
    onPointerDown: (e: React.PointerEvent) => { down.current.set(e.pointerId, [e.clientX, e.clientY]); try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* already gone */ } },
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

export function useSize(ref: RefObject<HTMLElement | null>) {
  const [s, set] = useState({ w: 780, h: 360 })
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return
    const read = () => set((o) => { const w = e.clientWidth || o.w, h = e.clientHeight || o.h; return o.w === w && o.h === h ? o : { w, h } })
    read(); const ro = new ResizeObserver(read); ro.observe(e); return () => ro.disconnect()
  }, [ref])
  return s
}
/** Shares out the screen. Buttons, words and cards get their own strips, so nothing ever lies on the picture.
 *  Lying down: a column on the left, the words below, cards or buttons on the right. Upright: everything above and below. */
export function room(w: number, h: number, wants: boolean, play = false) {
  const tall = h > w * 0.95, low = h < 330, side = wants && !tall ? Math.min(330, Math.max(190, w * 0.27)) : 0, bottom = wants && tall ? Math.min(230, h * 0.26) : 0
  const words = low ? 64 : h < 500 ? 74 : 118
  const edge: Edge = tall ? { l: 0, r: 0, t: play ? 186 : 92, b: bottom + 118 + Math.min(118, h * 0.13) } : { l: low ? 104 : 114, r: side || (low ? 104 : 118), t: 4, b: words }
  return { tall, side, bottom, edge }
}

export function Stage({ scene, focus, edge = NONE, night, hits, onHit, svgRef, raft = true, calm = false }: { scene: string; focus: Focus; edge?: Edge; night: number; hits?: [string, string, number, number, number, number][]; onHit?: (id: HitId) => void; svgRef: RefObject<SVGSVGElement | null>; raft?: boolean; calm?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(box)
  const view = camera(focus, w, h, edge).box
  const back = useMemo(() => ({ __html: lagoon(raft) }), [raft])
  const inner = useMemo(() => ({ __html: scene }), [scene])
  const front = useMemo(() => ({ __html: leaves }), [])
  const hit = useCallback((id: HitId) => onHit?.(id), [onHit])
  return <div ref={box} className={`stage${calm ? ' calm' : ''}`} style={{ '--night': night } as React.CSSProperties}>
    <svg viewBox={view} aria-hidden="true" dangerouslySetInnerHTML={back} />
    <div className="veil" />
    <svg ref={svgRef} viewBox={view} className="play" aria-hidden="true" dangerouslySetInnerHTML={inner} />
    <svg className="leaf l" viewBox="0 0 330 330" aria-hidden="true" dangerouslySetInnerHTML={front} /><svg className="leaf r" viewBox="0 0 330 330" aria-hidden="true" dangerouslySetInnerHTML={front} />
    {hits && <svg viewBox={view} className="hits">{hits.map(([id, label, ...b]) => <Hit key={id} id={id} label={label} box={b} on={hit} />)}</svg>}
  </div>
}
export const pokeNote: Partial<Record<HitId, number>> = { duck: 880, cara: 196, flor: 698, kid: 587 }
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
  phone: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 42A36 36 0 0 1 42 16" fill="none" stroke="#ef3358" stroke-width="6" stroke-linecap="round"/><path d="M8 40H28L17 54Z" fill="#ef3358"/><g class="turning"><rect x="33" y="20" width="34" height="60" rx="7" fill="#35b8c4" stroke="#1d1030" stroke-width="5"/><circle cx="50" cy="72" r="3" fill="#1d1030"/></g></svg>',
}
/** Kislap sits in the corner and says the words. Touch Kislap to hear them again. */
export const Kislap = ({ on }: { on: () => void }) => <Tap id="hear" label="Hear it again" className="round quiet hear" on={on}><Art html={`<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(48 50) scale(.66)">${kislap()}</g></svg>`} /><Art className="ear" html={icon.ear} /></Tap>
/** Kislap waves from the corner: "look here". */
export function wave() { const e = document.querySelector('[data-id=hear]'); e?.classList.remove('call'); void e?.getBoundingClientRect(); e?.classList.add('call') }
export const Mark = ({ kind }: { kind: 'right' | 'notyet' }) => <Art className={`mark ${kind}`} html={kind === 'right' ? icon.check : icon.again} />
