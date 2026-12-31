// The guards. They look for trouble while she plays and repair it, before she notices.
// They only measure boxes on the screen: never her photo, her name or what she answers.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { held, pauses } from './pause'
import { room, type Room, type Want } from './room'

/** Where a repair is written down for the grown-up. The app fills this in. */
export const repairs: { tell: (what: string) => void } = { tell: () => { /* until the app has started */ } }

interface Rect { x: number; y: number; w: number; h: number }
/** Where it stands, without its little movements: a hop is not a mistake. */
function place(e: HTMLElement, root: HTMLElement): Rect {
  let x = 0, y = 0, p: HTMLElement | null = e
  while (p && p !== root) { x += p.offsetLeft + (p === e ? 0 : p.clientLeft); y += p.offsetTop + (p === e ? 0 : p.clientTop); p = p.offsetParent as HTMLElement | null }
  return { x, y, w: e.offsetWidth, h: e.offsetHeight }
}
const over = (a: Rect, b: Rect) => Math.min(Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
const name = (e: HTMLElement) => e.dataset.id ?? (e.className.split(' ')[0] || 'words')

/** Words wider than their box, or more lines than it has room for. */
const cut = (e: HTMLElement) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(), b = e.getBoundingClientRect(), size = parseFloat(getComputedStyle(e).fontSize), spare = size * 0.5; return e.scrollWidth > e.clientWidth + 3 || (b.height > 0 && q.height > b.height + spare) }

/** What is wrong on this screen now: things that leave it, lie on each other, or have cut words. */
export function faults(root: HTMLElement): string[] {
  const out: string[] = [], W = root.clientWidth, H = root.clientHeight; if (!W || !H) return out
  const cover = root.querySelector('.what:not(.hello),.cover'), all = (q: string) => [...root.querySelectorAll<HTMLElement>(q)].filter((e) => !e.closest('.sheet') && !(document.activeElement instanceof HTMLInputElement) && (!cover || cover.contains(e)) && e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden')
  const box = (e: HTMLElement) => ({ e, n: name(e), r: place(e, root) }), taps = all('.tap').map(box), words = all('.say>div,.title,.note,.beside').map(box), signs = all('.word,.slot,.pick:not(.tap),.face').map(box)
  for (const { n, r } of [...taps, ...words, ...signs]) if (r.x < -2 || r.y < -2 || r.x + r.w > W + 2 || r.y + r.h > H + 2) out.push(`${n} left the screen`)
  taps.forEach((a, i) => taps.slice(i + 1).forEach((b) => { if (over(a.r, b.r) > 4) out.push(`${a.n} lay on ${b.n}`) }))
  for (const a of words) { for (const b of taps) if (over(a.r, b.r) > 4) out.push(`${a.n} lay on ${b.n}`); if (cut(a.e)) out.push(`${a.n} was cut`) }
  for (const a of words) for (const b of words) if (a !== b && a.n < b.n && over(a.r, b.r) > 4) out.push(`${a.n} lay on ${b.n}`)
  const say = cover ? null : root.querySelector<HTMLElement>('.say'), bubble = say?.firstElementChild as HTMLElement | null
  if (say && bubble && bubble.offsetHeight > say.offsetHeight + 4) out.push('words were taller than their place')
  return [...new Set(out)]
}

const SMALLEST = 0.5
/** Measures the screen, shares it out, and keeps watching. If something does not fit, everything gets a little smaller until it does. */
export function useRoom(ref: RefObject<HTMLElement | null>, want: Want = {}): Room {
  const [size, setSize] = useState({ w: 780, h: 360 }), [fix, setFix] = useState({ key: '', fit: 1 })
  const key = `${size.w}x${size.h}`, fit = fix.key === key ? fix.fit : 1, told = useRef('')
  const read = useCallback(() => { const e = ref.current; if (e) setSize((o) => { const w = e.clientWidth || o.w, h = e.clientHeight || o.h; if (o.w === w && h < o.h && document.activeElement instanceof HTMLInputElement) return o; return o.w === w && o.h === h ? o : { w, h } }) }, [ref])
  // The keyboard of the phone is not a smaller screen: while somebody types, everything keeps its size.
  // Some phones report a turn late or not at all, so it is also read again every second.
  useLayoutEffect(() => {
    read(); const e = ref.current, ro = new ResizeObserver(read), t = setInterval(read, 1000); if (e) ro.observe(e)
    for (const n of ['resize', 'orientationchange'] as const) addEventListener(n, read)
    return () => { ro.disconnect(); clearInterval(t); for (const n of ['resize', 'orientationchange'] as const) removeEventListener(n, read) }
  }, [read, ref])
  useEffect(() => {
    const e = ref.current; if (!e) return
    let t: ReturnType<typeof setTimeout> | undefined, gone = false
    const check = () => {
      const bad = faults(e); if (!bad.length) return
      const note = `${bad[0]} (${key}, ${e.dataset.step ?? 'start'})`; if (told.current !== note) { told.current = note; repairs.tell(note) }
      if (fit > SMALLEST) setFix({ key, fit: Math.max(SMALLEST, fit * 0.94) })
    }
    const soon = () => { clearTimeout(t); if (!gone) t = setTimeout(check, 90) }
    soon(); const mo = new MutationObserver((list) => { if (list.some((m) => !(m.target instanceof SVGElement) && !(m.target as Element).closest?.('.live'))) soon() }); mo.observe(e, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-phase', 'data-step', 'style'] })
    void document.fonts?.ready.then(soon)
    return () => { gone = true; clearTimeout(t); mo.disconnect() }
  }, [ref, key, fit])
  return room(size.w, size.h, want, fit)
}

/** Inside another page, a part of the app can hang below the edge of the phone. This finds the part she can really see. */
export function watchSeen() {
  if (!('IntersectionObserver' in window)) return
  const root = document.documentElement, set = (o: Record<string, number>) => { for (const [k, v] of Object.entries(o)) root.style.setProperty(`--cut-${k}`, `${Math.max(0, Math.round(v))}px`) }
  const io = new IntersectionObserver((list) => {
    const { boundingClientRect: a, intersectionRect: b } = list.at(-1)!
    // Only a small part is in sight while the page around it is being moved: then nothing changes.
    if (b.width < 280 || b.height < 170 || b.width * b.height < a.width * a.height * 0.4) return
    const cut = { t: b.top - a.top, r: a.right - b.right, b: a.bottom - b.bottom, l: b.left - a.left }
    set(Object.values(cut).some((v) => v > 6) ? cut : { t: 0, r: 0, b: 0, l: 0 })
  }, { threshold: Array.from({ length: 51 }, (_, i) => i / 50) })
  io.observe(root)
}

/** While Kislap shows something, she can only watch. If that never ends, this notices. A locked phone or an open question does not count. */
export function useStuck(busy: boolean, key: string, act: () => void, seconds = 20) {
  const go = useRef(act); useLayoutEffect(() => { go.current = act }, [act])
  useEffect(() => {
    if (!busy) return
    let n = 0, p = pauses(); const t = setInterval(() => { if (p !== pauses()) { p = pauses(); n = 0 } if (document.hidden || held()) return; if (++n >= seconds) { clearInterval(t); go.current() } }, 1000)
    return () => clearInterval(t)
  }, [busy, key, seconds])
}
