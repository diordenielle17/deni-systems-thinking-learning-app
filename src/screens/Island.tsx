// The island map (home), the reminder, the end of a play and her idea book.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { best } from '../art/camera'
import { MAP_PLACES, TALE_PLACES } from '../art/places'
import { kid, kislap } from '../art/friends'
import { at } from '../art/paint'
import { storyScene } from '../art/scenes'
import { ideaPic, mapScene, placePic } from '../art/map'
import { momentPic, RING_PLACES, ringScene, ringWord } from '../art/ring'
import { amount, goesIn, goesOut, pic, shape, svg } from '../art/words'
import { held } from '../app/pause'
import type { Player } from '../app/save'
import { notYet, press, right as rightSound, tune } from '../app/sound'
import { repairs, useRoom, useStuck } from '../app/guard'
import { useBack } from '../app/phoneBack'
import { Art, hearAgain, icon, Kislap, Mark, pokeSound, shape as frame, Stage, Tap, Turn, type Hits } from '../app/ui'
import { hush, say, wait } from '../app/voice'
import { StoryWorld } from '../app/worlds'
import { RingWorld } from '../app/loops'
import { nextPlace, whereIs } from '../flow/back'
import { after, type Next } from '../flow/loop'
import type { Question } from '../flow/plan'
import { stops } from '../flow/run'
import { levels } from '../levels'
import { stories } from '../levels/stories'
import { tales } from '../levels/tales'
import { wayOf, type AnyLevel, type Moment, type Way } from '../levels/types'
import { en, happen, reason } from '../words/en'
import { ALL, avatar, Hear, useLine } from './Start'
import { LevelBar } from './LevelBar'

const bug = (lit: boolean) => svg(`<g transform="translate(50 43) scale(.54)">${lit ? kislap() : ''}</g>`)

export function IslandMap({ level, player, late, night, onPlay, onBook, onClothes, onLeave, onGrown, onJump }: { level: AnyLevel; onJump: (to: number) => void; player: Player; late: boolean; night: number; onPlay: (to: AnyLevel) => void; onBook: () => void; onClothes: () => void; onLeave: () => void; onGrown: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box), place = best(MAP_PLACES, r.w, r.h, r.edge)
  const art = useRef<SVGSVGElement>(null), next = nextPlace(player), home = late ? en.night : !next ? en.mapAll : en.mapTo[next.id] ?? en.map, [line, setLine] = useState(home)
  const costume = player.costume ?? 'raincoat'
  const spots = useMemo(() => place.at.map((_, i) => { const l = levels.find((x) => x.place === i); return l && { kind: l.kind, done: player.done.includes(l.id), glow: l === next } }), [place, player.done, next])
  const scene = useMemo(() => mapScene(spots, place) + at(...place.kid, `<g class="kid">${kid(costume, player.face)}</g>`, 0.9), [spots, costume, player.face, place])
  const hits = useMemo((): Hits => [...place.at.map(([x, y], i): Hits[number] => [`place-${i}`, levels.find((l) => l.place === i)?.name ?? 'Sleeping', x - 115, y - 130, 230, 230]), ['me', 'Change clothes', place.kid[0] - 80, place.kid[1] - 196, 160, 220]], [place])
  useLine(line)
  const hit = (id: string) => {
    const to = levels.find((l) => id === `place-${l.place}`)
    if (to) { hush(); press(); return onPlay(to) }
    if (id === 'me') { press(); return onClothes() }
    const e = art.current?.querySelector(`[data-p="${id}"]`); e?.classList.remove('wiggle'); void e?.getBoundingClientRect(); e?.classList.add('wiggle')
    pokeSound('duck'); if (line === en.sleeping) void say(en.sleeping); else setLine(en.sleeping)
  }
  // After a sleeping place Kislap says again where she can play.
  useEffect(() => { if (line === home) return; const a = new AbortController(); void wait(4500, a.signal).then(() => { if (!a.signal.aborted) setLine(home) }); return () => a.abort() }, [line, home])
  useEffect(() => { if (late || !next) return; const t = setInterval(() => { if (document.hidden || held()) return; const e = art.current?.querySelector(`[data-p="place-${next.place}"]`); e?.classList.remove('hop'); void e?.getBoundingClientRect(); e?.classList.add('hop') }, 8000); return () => clearInterval(t) }, [late, next])
  return <div ref={box} {...frame(r, 'map')} data-step="map" data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} night={night} svgRef={art} hits={hits} onHit={hit as never} />
    <LevelBar level={level} stops={stops(player.done.includes(level.id), player.run)} room={r} onJump={(to) => { hush(); onJump(to) }} out={{ label: 'Change player', art: icon.people, line: en.toPlayers, on: () => { hush(); onLeave() } }} />
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner low"><Tap id="book" label="My ideas" className="round quiet" on={() => { press(); onBook() }}><Art html={icon.book} /></Tap></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
  </div>
}

/** What she is asked when she comes back: a new place with things that go in and out, or one moment of a circle. */
export type Asks = { story: string } & ({ kind: 'drum'; q: Question } | { kind: 'loop'; q: Next })
/** One easy picture question about what she did before. She answers, the scene plays, then the mark appears. */
export function ReminderScreen({ player, asks, long, onAnswer, onGo, onReplay }: { player: Player; asks: Asks; long: boolean; onAnswer: (right: boolean) => void; onGo: () => void; onReplay: () => void }) {
  const box = useRef<HTMLDivElement>(null), art = useRef<SVGSVGElement>(null), world = useRef<StoryWorld | null>(null), ring = useRef<RingWorld | null>(null), ac = useRef<AbortController | null>(null), told = useRef(false)
  const [phase, setPhase] = useState<'hello' | 'ask' | 'show' | 'done' | 'offer'>('hello'), [line, setLine] = useState(en.again), [picked, setPicked] = useState<number | null>(null), [mark, setMark] = useState(false)
  const { story, q } = asks, costume = player.costume ?? 'raincoat', see = (m: Moment) => momentPic(story, m, costume, player.face)
  /** First what is there now, then the question, then what makes it so. */
  const lines = useMemo(() => (asks.kind === 'loop' ? { now: tales[story]!.moments[asks.q.from], ask: en.loop.next, why: tales[story]!.moments[after(asks.q.from)] } : { now: stories[story]!.line, ask: happen(stories[story]!.things), why: reason(asks.q.flows, wayOf(asks.q.flows)) }), [asks, story])
  const scene = useMemo(() => (asks.kind === 'loop' ? ringScene(story, asks.q.from, costume, player.face) : storyScene(story, costume, player.face)), [asks, story, costume, player.face])
  const tell = (l: string) => { const s = ac.current?.signal; if (!s || s.aborted) return Promise.resolve(); setLine(l); return say(l, s) }
  useLayoutEffect(() => {
    if (!art.current) return
    if (asks.kind === 'loop') { const w = new RingWorld(art.current); ring.current = w; world.current = null; w.setup(true, 4, 1); w.focus(0); return () => w.destroy() }
    const w = new StoryWorld(art.current, story); world.current = w; ring.current = null; w.fill(stories[story]!.start); w.cue(asks.q.flows); return () => w.destroy()
  }, [scene, story, asks])
  useEffect(() => {
    const a = new AbortController(); ac.current = a; told.current = false
    void (async () => { setLine(en.again); await say(en.again, a.signal); await wait(900, a.signal); if (a.signal.aborted) return; setPhase('ask'); setLine(lines.now); await say(lines.now, a.signal); if (a.signal.aborted || told.current) return; setLine(lines.ask); await say(lines.ask, a.signal) })()
    return () => { a.abort(); hush() }
  }, [lines])
  const answer = async (i: number) => {
    const sig = ac.current?.signal, w = world.current, t = ring.current; if (phase !== 'ask' || !sig) return
    told.current = true; hush(); press(); setPicked(i); setPhase('show'); setLine(lines.ask); const good = i === q.right; onAnswer(good)
    if (w) { w.fill(stories[story]!.start); await w.run(2, sig) }
    if (t) { await t.link(0, sig, 1100); if (!sig.aborted) { t.open(1); t.focus(1); await wait(700, sig) } }
    if (sig.aborted) return
    if (good) rightSound(); else notYet()
    setMark(true); if (!good) await tell(en.notYet)
    await tell(lines.why); if (sig.aborted) return
    if (long || !good) { setPhase('offer'); await tell(en.replay) } else setPhase('done')
  }
  // Two big choices stand alone: the answer cards leave when she can replay or go on.
  const lit = player.ideas.length, r = useRoom(box, { cards: phase !== 'offer' }), box2 = best(TALE_PLACES, r.w, r.h, r.edge), circle = best(RING_PLACES, r.w, r.h, r.edge), place = asks.kind === 'loop' ? circle : box2
  useLayoutEffect(() => { world.current?.arrange(box2); ring.current?.arrange(circle) }, [box2, circle, scene, story, asks])
  useStuck(phase === 'show' || phase === 'hello', `${phase}|${line}|${mark}`, () => { repairs.tell(`nothing moved on (reminder, ${phase})`); onGo() })
  return <div ref={box} {...frame(r, `level ${phase === 'ask' ? 'asking' : phase === 'done' ? 'done' : ''}`)} data-step="reminder" data-phase={phase} data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} rafts={asks.kind === 'loop' ? undefined : box2.rafts} night={0} svgRef={art} calm={phase === 'ask'} />
    {r.tall && <Turn />}
    {phase === 'hello' && <div className="what hello"><div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div>{lit > 0 && <div className="slots still">{Array.from({ length: Math.min(8, lit) }, (_, i) => <Art key={i} className="slot lit" html={bug(true)} />)}</div>}</div></div>}
    <Kislap on={() => hearAgain(line, ac.current?.signal)} />
    <div className="say"><div>{phase !== 'offer' && phase !== 'hello' && <Art className="pics" html={!mark ? pic('guess') : asks.kind === 'loop' ? see(after(asks.q.from)) : amount(wayOf(asks.q.flows), story)} />}<span>{line}</span></div></div>
    {phase !== 'offer' && phase !== 'hello' && <div className="cards">{q.choices.map((c, i) => phase === 'done' && i !== q.right ? null : <Tap key={c} id={`card-${i}`} label={asks.kind === 'loop' ? tales[story]!.moments[c as Moment] : String(c)} disabled={phase !== 'ask'} on={() => void answer(i)} className={`card ${asks.kind === 'loop' ? 'scene' : 'one'} ${mark && i !== q.right && i !== picked ? 'off' : ''} ${picked === i && !mark ? 'picked' : ''} ${mark && i === q.right && picked !== i ? 'hint' : ''}`}>
      <Art html={asks.kind === 'loop' ? see(c as Moment) : amount(c as Way, story)} />{mark && i === q.right && <Mark kind="right" />}{mark && picked === i && i !== q.right && <Mark kind="notyet" />}</Tap>)}</div>}
    {phase === 'offer' && <div className="acts"><Tap id="replay" label="Play it again" className="round go" on={() => { press(); onReplay() }}><Art html={icon.again} /></Tap><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
    {phase === 'done' && <div className="acts"><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
  </div>
}

/** After a play: a real cup, away from the screen. After about ten minutes the island also goes to sleep. */
export function EndScreen({ level, player, late, onHome, onGrown }: { level: AnyLevel; player: Player; late: boolean; onHome: () => void; onGrown: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box), home = en.homeTo[level.id] ?? en.home, [line, setLine] = useState(late ? en.night : home)
  useEffect(() => { const a = new AbortController(); tune(); void (async () => { if (late) { setLine(en.night); await say(en.night, a.signal); await wait(900, a.signal) } if (a.signal.aborted) return; setLine(home); await say(home, a.signal) })(); return () => a.abort() }, [late, home])
  const see = (m: Moment) => momentPic('drink', m, player.costume, player.face)
  return <div ref={box} {...frame(r, 'end')} data-step="end"><Stage scene="" view={ALL} room={r} night={late ? 0.72 : 0.4} calm />
    <div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div><Art className="pick wide" html={level.kind === 'loop' ? see(0) + ringWord() + see(2) : svg(shape.cup()) + svg(goesIn()) + svg(goesOut())} /></div>
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
    <div className="acts"><Tap id="go" label="Back to the island" className="round go" on={() => { press(); onHome() }}><Art html={icon.home} /></Tap></div></div>
}

/** One page for each place she has played. She turns the page with one touch. */
export function IdeaBook({ player, onClose }: { player: Player; onClose: () => void }) {
  const pages = levels.filter((l) => player.ideas.some((i) => i.level === l.id)), last = pages.findIndex((l) => l.id === player.ideas.at(-1)?.level), [at, setAt] = useState(Math.max(0, last)), level = pages[at] ?? whereIs(player)
  const box = useRef<HTMLDivElement>(null), r = useRoom(box, { words: false }), mine = player.ideas.filter((i) => i.level === level.id), line = mine.length ? en.book : en.noBook, empty = Math.max(0, level.waysToFind - mine.length)
  useLine(line)
  const close = () => { hush(); press(); onClose() }
  useBack(close)
  return <div ref={box} {...frame(r, 'book')} data-step="book"><Stage scene="" view={ALL} room={r} night={0.3} calm /><h1 className="title">{pages.length > 1 && <Art className="spot" html={placePic(level.kind)} />}{line}</h1><div className="sheet"><div className="ideas">
    {mine.map((i) => <div key={i.key} className="idea" data-id={`idea-${i.key}`}><Art className="fly" html={bug(true)} /><Art html={ideaPic(level.kind, i.key)} /></div>)}
    {Array.from({ length: empty }, (_, i) => <div key={i} className="idea none"><Art className="fly" html={bug(true)} /><Art html={pic('guess')} /></div>)}</div></div>
    <Tap id="leave" label="Back to the island" className="round quiet leave" on={close}><Art html={icon.home} /></Tap><Hear line={line} />
    {pages.length > 1 && <div className="corner low"><Tap id="page" label={`Next page: ${pages[(at + 1) % pages.length]!.name}`} className="round quiet" on={() => { press(); setAt((at + 1) % pages.length) }}><Art html={placePic(pages[(at + 1) % pages.length]!.kind)} /></Tap></div>}</div>
}
