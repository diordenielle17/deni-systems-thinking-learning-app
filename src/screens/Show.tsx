// The music show: a place only to play. She puts friends on the stage, dresses them up, and sees what the music does.
// There are no levels, no cards and no steps. Everything she touches answers.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { beach, beam, booth, burst, curtain, fan, lanterns, loopPic, NOTE_COLOURS, pile, stage, whale } from '../art/show'
import { BOX, dancer, headOf, portrait, wearPic } from '../art/stars'
import { useRoom } from '../app/guard'
import { held } from '../app/pause'
import { useBack } from '../app/phoneBack'
import type { Costume, Player } from '../app/save'
import { showRoom, wearRoom, type Box, type ShowRoom, type WearRoom } from '../app/showRoom'
import { Showtime } from '../app/showtime'
import { press, wake } from '../app/sound'
import { Art, Back, icon, Kislap, shape as frame, Tap } from '../app/ui'
import { hush, say, wait } from '../app/voice'
import { bare, build, creaks, dress, hop, lit, newShow, paint, pole, POLES, STARS, WEAR, wearing, type Closet, type News, type Outfit, type Show, type Star, type Wear } from '../engine/show'
import { besideHer, en, sign } from '../words/en'
import { LevelBar } from './LevelBar'

const at = (b: Box): CSSProperties => ({ left: b.x, top: b.y, width: b.w, height: b.h })
const inside = (b: Box, x: number, y: number) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h
const NAMES: Record<Star, string> = { kid: 'You', duck: 'Duck', cara: 'Carabao', frog: 'Frog', goat: 'Goat' }

/** The last touch that did something. A quick second touch on something else, on the same spot, does nothing: it was meant for the first. */
let last = { id: '', t: -1e4, x: 0, y: 0 }
interface Carry { move: (x: number, y: number) => void; end: (x: number, y: number) => void; cancel: () => void }
/** Something she can touch, and carry when `carry` is there. Two fingers can hold two friends. */
function Grab({ id, label, box, on, carry, className = '', children }: { id: string; label: string; box: Box; on: () => void; carry?: Carry; className?: string; children?: ReactNode }) {
  const fingers = useRef(new Map<number, { x: number; y: number; far: boolean }>()), me = useRef<HTMLButtonElement>(null)
  const spot = (e: React.PointerEvent): [number, number] => { const r = me.current!.offsetParent!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const go = (x: number, y: number) => { const t = performance.now(); if (id !== last.id && t - last.t < 380 && Math.hypot(x - last.x, y - last.y) < 70) return; last = { id, t, x, y }; wake(); on() }
  return <button ref={me} type="button" data-id={id} aria-label={label} className={`tap ${className}`} style={{ position: 'absolute', ...at(box) }}
    onPointerDown={(e) => { const [x, y] = spot(e); fingers.current.set(e.pointerId, { x, y, far: false }); try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* already gone */ } }}
    onPointerMove={(e) => { const f = fingers.current.get(e.pointerId); if (!f || !carry) return; const [x, y] = spot(e); if (!f.far && Math.hypot(x - f.x, y - f.y) > 14 && [...fingers.current.values()].every((o) => !o.far)) { f.far = true; wake() } if (f.far) carry.move(x, y) }}
    onPointerUp={(e) => { const f = fingers.current.get(e.pointerId); if (!fingers.current.delete(e.pointerId) || !f) return; const [x, y] = spot(e); if (f.far) { last = { id, t: performance.now(), x, y }; carry?.end(x, y) } else go(x, y) }}
    onPointerCancel={(e) => { const f = fingers.current.get(e.pointerId); fingers.current.delete(e.pointerId); if (f?.far) carry?.cancel() }}
    onClick={(e) => { if (e.detail === 0) on() }}>{children}</button>
}

const svgOf = (inner: string) => `<svg viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}" aria-hidden="true">${inner}</svg>`
const Dancer = memo(({ who, name = who, o, costume, photo, k }: { who: Star; name?: string; o: Outfit; costume: Costume; photo?: string | undefined; k: number }) => {
  const html = useMemo(() => ({ __html: svgOf(dancer({ star: who, costume, photo }, o)) }), [who, o, costume, photo])
  return <div className="dancer" data-who={name} style={{ width: BOX.w * k, height: BOX.h * k, transformOrigin: `${-BOX.x * k}px ${-BOX.y * k}px` }} dangerouslySetInnerHTML={html} />
})
Dancer.displayName = 'Dancer'

const FANS = Array.from({ length: 15 }, (_, i) => fan(i))
/** The small friends. Up to three stand in front of each dancer, and the others wait beside the beach. */
const Fans = memo(({ show, room }: { show: Show; room: ShowRoom }) => {
  const n = show.on.length, any = room.sand.kid, size = Math.min(any.w * 0.38, any.h * 0.52)
  return <div className="fans">{FANS.map((html, i) => {
    const here = i < show.crowd && i < n * 3, b = here ? room.sand[show.on[i % n]!] : null, slot = here ? Math.floor(i / n) : 0
    const x = b ? b.x + b.w * [0.5, 0.17, 0.83][slot]! - size / 2 : i % 2 ? room.w + 30 : -size - 30, y = b ? b.y + b.h - size * 1.12 - [0, 0.3, 0.22][slot]! * size - 3 : room.sand.kid.y + room.sand.kid.h - size * 1.3
    return <i key={i} className={here ? 'here' : ''} style={{ width: size, height: size * 1.12, transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, '--late': `${(i % 4) * -0.13}s` } as CSSProperties} dangerouslySetInnerHTML={{ __html: html }} />
  })}</div>
})
Fans.displayName = 'Fans'
const Layer = memo(({ html, w, h, className = '', name }: { html: string; w: number; h: number; className?: string; name?: string }) => <svg className={`layer ${className}`} data-s={name} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />)
Layer.displayName = 'Layer'

export interface ShowProps { player: Player; /** The show as she left it, when she only looked at something else. */ was: Show | null; onKeep: (s: Show | null) => void; onCloset: (c: Closet) => void; onHome: () => void; log: (s: string) => void }
export function ShowScreen({ player, was, onKeep, onCloset, onHome, log }: ShowProps) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box, { words: false }), room = useMemo(() => showRoom(r.w, r.h, r.fit), [r.w, r.h, r.fit]), wr = useMemo(() => wearRoom(r.w, r.h, r.fit), [r.w, r.h, r.fit])
  const [show, setShow] = useState<Show>(() => was ?? newShow(player.closet ?? bare())), [mode, setMode] = useState<'stage' | 'wear' | 'end'>('stage'), [who, setWho] = useState<Star>('kid')
  const [line, setLine] = useState(''), [hint, setHint] = useState<string | null>(null), [sea, setSea] = useState(0)
  const time = useRef<Showtime | null>(null), touched = useRef(0), best = useRef(0), costume = player.costume ?? 'raincoat', photo = player.face
  const calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  // ---------- Kislap ----------
  const queue = useRef<string[]>([]), talk = useRef<AbortController | null>(null), busy = useRef(false), said = useRef<string>(en.show.start), heard = useRef(new Set<string>())
  const speak = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    while (queue.current.length) {
      const l = queue.current.shift()!, a = new AbortController(); talk.current = a; said.current = l; setLine(l); if (time.current) time.current.talking = true
      await say(l, a.signal); await wait(300, a.signal)
    }
    busy.current = false; if (time.current) time.current.talking = false; setLine('')
  }, [])
  /** `once`: only the first time in this show. `now`: before everything else, because it is happening now. */
  const tell = useCallback((l: string, how: 'once' | 'now' | 'again' = 'once') => {
    if (how === 'once' && heard.current.has(l)) return
    heard.current.add(l); if (how === 'once') { if (queue.current.length < 2) queue.current.push(l) } else { queue.current = [l]; talk.current?.abort() }
    void speak()
  }, [speak])

  const news = useCallback((list: News[]) => {
    for (const n of list) {
      if (n === 'crowd') tell(en.show.more)
      if (n === 'frog') tell(en.show.frog)
      if (n === 'goat') tell(en.show.goat)
      if (n === 'shake') { tell(en.show.shake, 'now'); setHint((time.current?.show.poles ?? 0) < POLES ? 'pile' : null) }
      if (n === 'safe') { tell(en.show.safe, 'now'); setHint(null) }
      if (n === 'fall') { log('fall'); tell(en.show.fall, 'now'); queue.current.push(en.show.build); setHint('stage') }
      if (n === 'whale') { log('whale'); tell(en.show.whale, 'now'); setSea((x) => x + 1) }
    }
  }, [tell, log])
  const kept = useRef(onKeep); useLayoutEffect(() => { kept.current = onKeep }, [onKeep])
  const hooks = useRef<{ change: (s: Show) => void; news: (n: News[]) => void }>({ change: () => undefined, news }); useLayoutEffect(() => { hooks.current = { change: (s) => { setShow(s); kept.current(s); best.current = Math.max(best.current, lit(s)) }, news } }, [news])
  const first = useRef({ show, room })
  useLayoutEffect(() => {
    const t = new Showtime(box.current!, first.current.show, first.current.room, { change: (s) => hooks.current.change(s), news: (n) => hooks.current.news(n) }, calm); time.current = t; touched.current = performance.now()
    return () => { t.destroy(); time.current = null }
  }, [calm])
  useEffect(() => { best.current = Math.max(best.current, lit(first.current.show)); tell(en.show.start); return () => { queue.current = []; talk.current?.abort(); hush() } }, [tell])
  useLayoutEffect(() => { time.current?.resize(room) }, [room])
  // The dressing room and the curtain stop the show, and the one in the mirror dances alone.
  useLayoutEffect(() => { const t = time.current; if (!t) return; t.closed = mode === 'end'; t.mirror = mode === 'wear' ? { who, since: t.t, x: wr.mirror.x + wr.mirror.w / 2, y: wr.mirror.y + wr.mirror.h * 0.955, k: wr.k * 0.9 } : null }, [mode, who, wr])

  // ---------- what she does ----------
  const done = (s: Show) => { time.current?.set(s) }
  const now = () => time.current?.show ?? show
  const touch = (what: string) => { touched.current = performance.now(); setHint(null); log(what) }
  const call = (x: Star) => {
    const t = time.current, s = now(); if (!t) return; touch(x); setWho(x)
    if (s.on.includes(x) || s.down) return t.trick(x)
    done(hop(s, x, true)); t.cry(x, 0.42)
  }
  const down = (x: Star) => { touch(`${x} down`); setWho(x); done(hop(now(), x, false)) }
  const drop = (x: Star, px: number, py: number) => {
    const t = time.current; if (!t) return; touch(`${x} carried`); setWho(x); const s = now()
    if (inside(room.booth, px, py)) { t.letGo(x); return open(x) }
    const high = py < room.floors.at(-1)!.y + room.deck && !inside(room.pile, px, py) && !inside(room.booth, px, py)
    if (high && s.down) { t.letGo(x); t.sound('full'); return setHint('stage') }
    done(hop(s, x, high)); t.letGo(x); if (high && !s.on.includes(x)) t.cry(x, 0.3)
  }
  const carry = (x: Star): Carry => ({ move: (a, b) => time.current?.hold(x, a, b), end: (a, b) => drop(x, a, b), cancel: () => time.current?.letGo(x) })
  const open = (x: Star) => { touch('dress'); press(); setWho(x); setMode('wear'); queue.current = []; tell(en.show.wear, 'now') }
  const bamboo = () => { touch('bamboo'); const t = time.current, s = now(); if (!t) return; if (s.poles >= POLES) { t.sound('full'); return t.bits(room.pile.x + room.pile.w / 2, room.pile.y + room.pile.h * 0.6, 5) } t.sound('pole'); done(pole(s)); tell(en.show.strong) }
  const repair = () => { touch('build'); time.current?.sound('build'); done(build(now())); queue.current = []; talk.current?.abort(); tell(en.show.strong); if (now().poles < POLES) setHint('pile') }
  /** The sky, the sea and the sand answer too. An empty place on the stage calls the friend who dances there. */
  const around = (e: React.PointerEvent) => {
    if (mode !== 'stage' || (e.target as Element).closest('.tap')) return
    wake(); const q = box.current!.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, t = time.current, s = now(); if (!t) return
    const free = STARS.find((z) => s.here.includes(z) && !s.on.includes(z) && inside(room.stage[z], x, y)); if (free && !s.down) return call(free)
    touch('sky'); if (y > room.beach) { t.sound('land'); return t.bits(x, y, 4) }
    const i = Math.max(0, Math.min(4, Math.floor(((x - room.band.x) / room.band.w) * 5))), l = box.current!.querySelector(`[data-l="${i}"]`); t.bell(i); l?.classList.remove('rung'); void l?.getBoundingClientRect(); l?.classList.add('rung')
  }
  const wear = (w: Wear) => { const t = time.current; if (!t) return; touch(w); const s = dress(now(), who, w), on = wearing(s, who).includes(w); t.sound(on ? 'wear' : 'off'); if (on && t.mirror) { t.mirror.since = t.t; t.notes(t.mirror.x, t.mirror.y - 150 * t.mirror.k, 4) } done(s); onCloset(s.wear) }
  const colour = () => { touch('paint'); const s = paint(now(), who); time.current?.sound('paint'); done(s); onCloset(s.wear) }
  const next = () => { touch('next'); press(); const l = now().here; setWho(l[(l.indexOf(who) + 1) % l.length]!) }
  const close = (dance: boolean) => { touch('stage'); press(); setMode('stage'); if (dance && !now().down) { time.current?.cry(who, 0.4); time.current!.mirror = null; done(hop(now(), who, true)) } }
  const leave = () => { log('leave'); if (best.current < 2) return onHome(); queue.current = []; talk.current?.abort(); time.current?.sound('curtain'); setMode('end') }

  // After a while without a touch, something glows. Kislap does not talk about it.
  useEffect(() => {
    if (mode === 'end') return
    const t = setInterval(() => {
      if (document.hidden || held() || performance.now() - touched.current < 9000) return
      const s = time.current?.show; if (!s) return
      const idle = s.here.find((x) => !s.on.includes(x)), naked = STARS.every((x) => !wearing(s, x).length)
      setHint(mode === 'wear' ? (wearing(s, who).length ? 'done' : 'wear-crown') : s.down ? 'stage' : !s.on.length ? 'star-duck' : creaks(s) && s.poles < POLES ? 'pile' : naked ? 'booth' : idle ? `star-${idle}` : 'booth')
    }, 1000)
    return () => clearInterval(t)
  }, [mode, who])

  const lights = lit(show), glow = (id: string) => (hint === id ? 'glow' : '')
  const art = useMemo(() => ({ beach: beach(room), lanterns: lanterns(room), stage: stage(room), booth: `<svg viewBox="0 0 ${room.booth.w} ${room.booth.h}" aria-hidden="true">${booth({ ...room.booth, x: 0, y: 0 })}</svg>` }), [room])
  const bamboos = useMemo(() => `<svg viewBox="0 0 ${room.pile.w} ${room.pile.h}" aria-hidden="true">${pile({ ...room.pile, x: 0, y: 0 }, POLES - show.poles)}</svg>`, [room, show.poles])
  // On a very low screen the words have no room in the dressing room. Kislap still says them.
  const place = mode === 'wear' ? wr.band : room.band, thin = place.h < 36, letters = Math.min(30, thin ? (place.h - 1) / 1.66 : (place.h - 12) / 1.3, (place.w - (thin ? 26 : 42)) / (line.length * 0.54)), lower = room.floors.at(-1)!, broken: Box = { x: lower.x, y: room.stage.kid.y, w: lower.w, h: room.stage.kid.h }, f = frame(r, `show m-${mode}`)
  const style = { ...f.style, '--nav': `${mode === 'wear' ? wr.nav : room.nav}px`, '--kis': `${mode === 'wear' ? wr.kis : room.kis}px`, '--btn': `${room.small}px`, '--nt': '3px', '--ng': '3px' } as CSSProperties
  return <div ref={box} className={f.className} style={style} data-step="show" data-mode={mode} data-on={show.on.join(' ')} data-crowd={show.crowd} data-down={show.down || undefined} onPointerDown={around}>
    <div className="scene" aria-hidden="true">
      <Layer html={art.beach} w={r.w} h={r.h} />
      <Layer html={art.lanterns} w={r.w} h={r.h} className={`ropes loud${lights} ${line ? 'away' : ''}`} />
      {sea > 0 && <div key={sea} className="seashow"><i className="whale" dangerouslySetInnerHTML={{ __html: whale() }} />{[0, 1, 2, 3].map((i) => <i key={i} className="burst" style={{ left: `${[24, 72, 46, 88][i]}%`, animationDelay: `${0.9 + i * 0.5}s` }} dangerouslySetInnerHTML={{ __html: burst(NOTE_COLOURS[i]!) }} />)}</div>}
      <svg className="layer beams" viewBox={`0 0 ${r.w} ${r.h}`}>{STARS.map((x) => <g key={x} className={show.on.includes(x) ? 'on' : ''} dangerouslySetInnerHTML={{ __html: beam(room.stage[x], room.stage[x].y + room.stage[x].h - room.deck) }} />)}</svg>
      <Layer html={art.stage} w={r.w} h={r.h} name="stage" className={`poles${show.poles} ${show.down ? 'down' : ''}`} />
      <Fans show={show} room={room} />
      <div className="live">{STARS.filter((x) => show.here.includes(x)).map((x) => <Dancer key={x} who={x} o={show.wear[x]} costume={costume} photo={photo} k={room.k} />)}{mode === 'stage' && <div className="air" />}</div>
    </div>
    {mode === 'stage' && <>
      {show.down && <Grab id="stage" label="Build the stage again" box={broken} className={`fix ${glow('stage')}`} on={repair}><Art html={HAMMER} /></Grab>}
      {STARS.filter((x) => show.on.includes(x)).map((x) => <Grab key={`d${x}`} id={`down-${x}`} label={`${NAMES[x]}, come down`} box={room.sand[x]} on={() => down(x)} />)}
      {STARS.filter((x) => show.here.includes(x)).map((x) => <Grab key={x} id={`star-${x}`} label={NAMES[x]} box={show.on.includes(x) ? room.stage[x] : room.sand[x]} carry={carry(x)} className={glow(`star-${x}`)} on={() => call(x)} />)}
      <Grab id="booth" label="Dress up" box={room.booth} className={`thing ${glow('booth')}`} on={() => open(who)}><Art html={art.booth} /></Grab>
      <Grab id="pile" label="Bamboo for the stage" box={room.pile} className={`thing ${glow('pile')}`} on={bamboo}><Art html={bamboos} /></Grab>
      <LevelBar player={player} island={onHome} onBack={leave} />
    </>}
    {mode === 'wear' && <Wardrobe room={wr} who={who} o={show.wear[who]} here={show.here} costume={costume} photo={photo} hint={hint} onWear={wear} onColour={colour} onNext={next} onClose={close} onTouch={() => { touch('mirror'); time.current?.trick(who) }} />}
    {mode === 'end' && <Finale show={show} costume={costume} photo={photo} tell={tell} onMore={() => { time.current?.sound('curtain'); touch('more'); setMode('stage') }} onHome={onHome} />}
    {mode !== 'end' && <><Kislap on={() => { wake(); touched.current = performance.now(); tell(said.current, 'again') }} />
      {line && letters >= 11 && <div className={`say band ${thin ? 'thin' : ''}`} style={{ ...at(place), '--sayfont': `${letters}px` } as CSSProperties}><div><span>{line}</span></div></div>}</>}
  </div>
}
const HAMMER = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fffdf2" stroke="#1d1030" stroke-width="5"/><g transform="rotate(-28 50 50)"><path d="M45 40H56V84H45Z" fill="#d9a24a" stroke="#1d1030" stroke-width="4" stroke-linejoin="round"/><path d="M26 20H66Q78 22 80 34H70L66 42H26Z" fill="#ef3358" stroke="#1d1030" stroke-width="5" stroke-linejoin="round"/></g></svg>'
const POT = (c: number) => { const [a, b] = [['#ef3358', '#ffd95e'], ['#a57bff', '#ffc4dc'], ['#35c98d', '#ffe066'], ['#ffa726', '#ff7f96']][c % 4]!; return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 40H80L74 88H26Z" fill="#fff" stroke="#1d1030" stroke-width="5" stroke-linejoin="round"/><path d="M16 36Q50 22 84 36Q84 52 74 50Q72 68 64 66Q58 64 60 50Q50 54 42 50Q42 62 34 60Q28 58 30 48Q16 50 16 36Z" fill="${a}" stroke="#1d1030" stroke-width="5" stroke-linejoin="round"/><path d="M58 34L78 8" stroke="#1d1030" stroke-width="14" stroke-linecap="round"/><path d="M58 34L78 8" stroke="${b}" stroke-width="7" stroke-linecap="round"/></svg>` }

/** The dressing room. One friend before the mirror, big, and nine things to wear. Each thing changes the dance and the music. */
function Wardrobe({ room, who, o, here, costume, photo, hint, onWear, onColour, onNext, onClose, onTouch }: { room: WearRoom; who: Star; o: Outfit; here: Star[]; costume: Costume; photo?: string | undefined; hint: string | null; onWear: (w: Wear) => void; onColour: () => void; onNext: () => void; onClose: (dance: boolean) => void; onTouch: () => void }) {
  const pics = useMemo(() => WEAR.map((w) => wearPic(w, o.c)), [o.c]), next = here[(here.indexOf(who) + 1) % here.length]!, face = useMemo(() => headOf({ star: next, costume, photo }), [next, costume, photo]), full = room.cells.length === 12
  const cell = (i: number, id: string, label: string, on: () => void, html: string, cls = '', more?: ReactNode) => <Grab key={id} id={id} label={label} box={room.cells[i]!} on={on} className={`cell ${cls} ${hint === id ? 'glow' : ''}`}><Art html={html} />{more}</Grab>
  return <div className="wardrobe">
    <div className="mirror" style={at(room.mirror)}><i /></div>
    <div className="live"><Dancer who={who} name="mirror" o={o} costume={costume} photo={photo} k={room.k * 0.9} /><div className="air" /></div>
    <Grab id="mirror" label={NAMES[who]} box={room.mirror} on={onTouch} />
    {WEAR.map((w, i) => cell(i, `wear-${w}`, w, () => onWear(w), pics[i]!, Object.values(o).includes(w) ? 'worn' : ''))}
    {cell(9, 'next', `Dress ${NAMES[next]}`, onNext, face, 'next', <Art className="turnto" html={icon.go} />)}
    {full && cell(10, 'paint', 'Another colour', onColour, POT(o.c + 1), 'pot')}
    {full && cell(11, 'done', 'To the stage', () => onClose(true), icon.go, 'done go')}
    <Back on={() => onClose(false)} />
  </div>
}

/** The curtain falls, everybody bows, and Kislap asks one thing. She tells it to the grown-up. There is no right or wrong. */
function Finale({ show, costume, photo, tell, onMore, onHome }: { show: Show; costume: Costume; photo?: string | undefined; tell: (l: string, how: 'now') => void; onMore: () => void; onHome: () => void }) {
  const [idea, setIdea] = useState(false), team = show.on.length ? show.on : show.here
  useBack(onMore)
  useEffect(() => { const a = new AbortController(); void (async () => { await wait(900, a.signal); if (a.signal.aborted) return; tell(en.show.ask, 'now'); await wait(9000, a.signal); if (a.signal.aborted) return; setIdea(true); tell(en.show.idea, 'now') })(); return () => a.abort() }, [tell])
  return <div className="finale"><Art className="drape l" html={curtain(false)} /><Art className="drape r" html={curtain(true)} />
    <div className="inner"><h1 className="title">{idea ? en.show.idea : en.show.ask}</h1>
      <div className="bows" aria-hidden="true">{team.map((x) => <Art key={x} html={portrait({ star: x, costume, photo }, show.wear[x])} />)}</div>
      <div className={`why ${idea ? 'on' : ''}`} aria-hidden="true"><Art key={String(idea)} html={loopPic(idea)} /></div>
      <div className="lap"><Kislap on={() => { wake(); tell(idea ? en.show.idea : en.show.ask, 'now') }} /><p className="aside"><b>{besideHer.title}</b>{besideHer.show}</p></div>
      <div className="outs"><Tap id="more" label="Play more" className="big" on={() => { press(); onMore() }}><Art html={icon.again} /><b>{sign.more}</b></Tap><Tap id="island" label="Back to the island" className="big yes" on={() => { press(); onHome() }}><Art html={icon.home} /><b>{sign.do.island}</b></Tap></div>
    </div></div>
}
