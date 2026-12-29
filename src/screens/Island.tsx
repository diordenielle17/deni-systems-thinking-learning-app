// The island map (home), the reminder, the end of a play and her idea book.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
import { notYet, press, right as rightSound, tune, wake } from '../app/sound'
import { repairs, useRoom, useStuck } from '../app/guard'
import { Art, Back, hearAgain, icon, Kislap, Mark, pokeSound, shape as frame, Stage, Tap, Turn, Words, type Hits } from '../app/ui'
import { hush, say, settled, wait } from '../app/voice'
import { StoryWorld } from '../app/worlds'
import { RingWorld } from '../app/loops'
import { CrewWorld } from '../app/teams'
import { partPic, thenPic } from '../art/bakery'
import { crewDark, crewGone, crewPic, CREW_PLACES, crewScene, crewSign, crewStops } from '../art/crew'
import { nextPlace, whereIs } from '../flow/back'
import { after, type Next } from '../flow/loop'
import type { Question } from '../flow/plan'
import type { Stops } from '../flow/team'
import { stops } from '../flow/run'
import { levels } from '../levels'
import { crews } from '../levels/crews'
import { stories } from '../levels/stories'
import { tales } from '../levels/tales'
import { wayOf, type AnyLevel, type Moment } from '../levels/types'
import { en, happen, reason } from '../words/en'
import { ALL, avatar, Hear, useLine } from './Start'
import { LevelBar } from './LevelBar'

const bug = (lit: boolean) => svg(`<g transform="translate(50 43) scale(.54)">${lit ? kislap() : ''}</g>`)

export function IslandMap({ level, player, late, night, onPlay, onShow, onBook, onClothes, onGrown, onJump }: { level: AnyLevel; onJump: (to: number) => void; player: Player; late: boolean; night: number; onPlay: (to: AnyLevel) => void; onShow: () => void; onBook: () => void; onClothes: () => void; onGrown: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box, { levels: true }), place = best(MAP_PLACES, r.w, r.h, r.edge)
  const art = useRef<SVGSVGElement>(null), next = nextPlace(player), home = late ? en.night : !player.closet ? en.mapShow : !next ? en.mapAll : en.mapTo[next.id] ?? en.map, [line, setLine] = useState(home)
  const costume = player.costume ?? 'raincoat'
  const spots = useMemo(() => place.at.map((_, i) => { const l = levels.find((x) => x.place === i); return l && { kind: l.kind, done: player.done.includes(l.id), glow: l === next && !!player.closet } }), [place, player.done, player.closet, next])
  const scene = useMemo(() => mapScene(spots, place, !player.closet) + at(...place.kid, `<g class="kid">${kid(costume, player.face)}</g>`, 0.9), [spots, costume, player.face, player.closet, place])
  const hits = useMemo((): Hits => [...place.at.map(([x, y], i): Hits[number] => [`place-${i}`, levels.find((l) => l.place === i)?.name ?? 'Sleeping', x - 115, y - 130, 230, 230]), ['place-show', 'The music show', place.show[0] - 115 * place.show[2], place.show[1] - 126 * place.show[2], 230 * place.show[2], 212 * place.show[2]], ['me', 'Change clothes', place.kid[0] - 80, place.kid[1] - 196, 160, 220]], [place])
  useLine(line)
  const hit = (id: string) => {
    const to = levels.find((l) => id === `place-${l.place}`)
    if (to) { hush(); press(); return onPlay(to) }
    if (id === 'place-show') { hush(); press(); return onShow() }
    if (id === 'me') { press(); return onClothes() }
    const e = art.current?.querySelector(`[data-p="${id}"]`); e?.classList.remove('wiggle'); void e?.getBoundingClientRect(); e?.classList.add('wiggle')
    pokeSound('duck'); if (line === en.sleeping) void say(en.sleeping); else setLine(en.sleeping)
  }
  // After a sleeping place Kislap says again where she can play.
  useEffect(() => { if (line === home) return; const a = new AbortController(); void wait(4500, a.signal).then(() => { if (!a.signal.aborted) setLine(home) }); return () => a.abort() }, [line, home])
  useEffect(() => { const to = !player.closet ? 'show' : next?.place; if (late || to === undefined) return; const t = setInterval(() => { if (document.hidden || held()) return; const e = art.current?.querySelector(`[data-p="place-${to}"]`); e?.classList.remove('hop'); void e?.getBoundingClientRect(); e?.classList.add('hop') }, 8000); return () => clearInterval(t) }, [late, next, player.closet])
  return <div ref={box} {...frame(r, 'map')} data-step="map" data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} night={night} svgRef={art} hits={hits} onHit={hit as never} />
    <LevelBar level={level} stops={stops(player.done.includes(level.id), player.run)} player={player} onJump={(to) => { hush(); onJump(to) }} />
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner low"><Tap id="book" label="My ideas" className="round quiet" on={() => { press(); onBook() }}><Art html={icon.book} /></Tap></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
  </div>
}

/** What she is asked when she comes back: a new place with things that go in and out, one moment of a circle, or things that need each other. */
export type Asks = { story: string } & ({ kind: 'drum'; q: Question } | { kind: 'loop'; q: Next } | { kind: 'team'; q: Stops })
/** One easy picture question about what she did before. She answers, the scene plays, then the mark appears. */
export function ReminderScreen({ player, asks, long, onAnswer, onGo, onReplay, onBack }: { onBack: () => void; player: Player; asks: Asks; long: boolean; onAnswer: (right: boolean) => void; onGo: () => void; onReplay: () => void }) {
  const box = useRef<HTMLDivElement>(null), art = useRef<SVGSVGElement>(null), world = useRef<StoryWorld | null>(null), ring = useRef<RingWorld | null>(null), crew = useRef<CrewWorld | null>(null), ac = useRef<AbortController | null>(null), chat = useRef<AbortController | null>(null), said = useRef(false)
  const [phase, setPhase] = useState<'hello' | 'ask' | 'show' | 'done' | 'offer'>('hello'), [line, setLine] = useState(en.again), [picked, setPicked] = useState<number | null>(null), [mark, setMark] = useState(false), [told, setTold] = useState<number | null>(null)
  const { story, q } = asks, costume = player.costume ?? 'raincoat', see = (m: Moment) => momentPic(story, m, costume, player.face), show = (id: string, how = crewPic) => how(story, id, costume, player.face)
  const gang = useMemo(() => { const c = crews[story]; return c ? [...c.chain, ...c.free] : [] }, [story])
  /** First what is there now, then the question, then what makes it so. */
  const lines = useMemo(() => (asks.kind === 'loop' ? { now: tales[story]!.moments[asks.q.from], ask: en.loop.next, why: tales[story]!.moments[after(asks.q.from)] } : asks.kind === 'team' ? { now: crews[story]!.away, ask: en.team.stops, why: crews[story]!.so } : { now: stories[story]!.line, ask: happen(stories[story]!.things), why: reason(asks.q.flows, wayOf(asks.q.flows)) }), [asks, story])
  const scene = useMemo(() => (asks.kind === 'loop' ? ringScene(story, asks.q.from, costume, player.face) : asks.kind === 'team' ? crewScene(story, gang.map((m) => m.id), costume, player.face) : storyScene(story, costume, player.face)), [asks, story, gang, costume, player.face])
  const tell = (l: string) => { const s = ac.current?.signal; if (!s || s.aborted) return Promise.resolve(); setLine(l); return say(l, s) }
  useLayoutEffect(() => {
    if (!art.current) return
    world.current = null; ring.current = null; crew.current = null
    if (asks.kind === 'team') { const w = new CrewWorld(art.current, (what) => crewSign(story, what)); crew.current = w; w.setup(5, 'l0'); return () => w.destroy() }
    if (asks.kind === 'loop') { const w = new RingWorld(art.current); ring.current = w; w.setup(true, 4, 1); w.focus(0); return () => w.destroy() }
    const w = new StoryWorld(art.current, story); world.current = w; w.fill(stories[story]!.start); w.cue(asks.q.flows); return () => w.destroy()
  }, [scene, story, asks])
  /** What each card shows, in words. */
  const words = useMemo(() => (asks.kind === 'loop' ? asks.q.choices.map((m) => tales[story]!.moments[m]) : asks.kind === 'team' ? asks.q.choices.map((id) => gang.find((m) => m.id === id)!.name) : asks.q.choices.map((w) => en.option[w])), [asks, story, gang])
  /** The question, and then every card lights up while Kislap says what it shows. Her answer stops it. */
  const ask = useCallback(async (first: string[]) => {
    chat.current?.abort(); const c = new AbortController(), s = c.signal; chat.current = c; said.current = false; ac.current?.signal.addEventListener('abort', () => c.abort(), { once: true, signal: s })
    for (const l of [...first, lines.ask]) { await settled(); if (s.aborted) return; setLine(l); await say(l, s) }
    for (const [i, l] of words.entries()) { await settled(); if (s.aborted) return; setTold(i); setLine(l); await say(l, s); await wait(200, s) }
    if (!s.aborted) { setTold(null); setLine(lines.ask); said.current = true }
  }, [lines, words])
  useEffect(() => {
    const a = new AbortController(); ac.current = a
    void (async () => { setLine(en.again); await say(en.again, a.signal); await wait(900, a.signal); if (a.signal.aborted) return; setPhase('ask'); await ask([lines.now]) })()
    return () => { a.abort(); hush() }
  }, [lines, ask])
  const answer = async (i: number) => {
    const sig = ac.current?.signal, w = world.current, t = ring.current, c = crew.current; if (phase !== 'ask' || !sig) return
    chat.current?.abort(); setTold(null); hush(); press(); setPicked(i); setPhase('show'); setLine(lines.ask); const good = i === q.right; onAnswer(good)
    if (w) { w.fill(stories[story]!.start); await w.run(2, sig) }
    if (t) { await t.link(0, sig, 1100); if (!sig.aborted) { t.open(1); t.focus(1); await wait(700, sig) } }
    if (c) { c.setup(5, 'l0'); await c.take('l0', sig) }
    if (sig.aborted) return
    if (good) rightSound(); else notYet()
    setMark(true); if (!good) await tell(en.notYet)
    await tell(lines.why); if (sig.aborted) return
    if (long || !good) { setPhase('offer'); await tell(en.replay) } else setPhase('done')
  }
  // Two big choices stand alone: the answer cards leave when she can replay or go on.
  const lit = player.ideas.length, r = useRoom(box, { cards: phase !== 'offer' }), box2 = best(TALE_PLACES, r.w, r.h, r.edge), circle = best(RING_PLACES, r.w, r.h, r.edge), hall = best(CREW_PLACES, r.w, r.h, r.edge), place = asks.kind === 'loop' ? circle : asks.kind === 'team' ? hall : box2
  useLayoutEffect(() => { world.current?.arrange(box2); ring.current?.arrange(circle); crew.current?.arrange(hall) }, [box2, circle, hall, scene, story, asks])
  /** What a card shows, and what stands beside the words once she knows. */
  const face = (i: number) => (asks.kind === 'loop' ? see(asks.q.choices[i]!) : asks.kind === 'team' ? show(asks.q.choices[i]!) : amount(asks.q.choices[i]!, story))
  const proof = asks.kind === 'loop' ? see(after(asks.q.from)) : asks.kind === 'team' ? show(asks.q.away, crewGone) + thenPic + show(asks.q.choices[asks.q.right]!, crewDark) : amount(wayOf(asks.q.flows), story)
  useStuck(phase === 'show' || phase === 'hello', `${phase}|${line}|${mark}`, () => { repairs.tell(`nothing moved on (reminder, ${phase})`); onGo() })
  return <div ref={box} {...frame(r, `level ${phase === 'ask' ? 'asking' : phase === 'done' ? 'done' : ''}`)} data-step="reminder" data-phase={phase} data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} rafts={asks.kind === 'drum' ? box2.rafts : undefined} night={0} svgRef={art} calm={phase === 'ask'} />
    {r.tall && <Turn />}
    <Back on={() => { hush(); press(); onBack() }} />
    {phase === 'hello' && <div className="what hello"><div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div>{lit > 0 && <div className="slots still">{Array.from({ length: Math.min(8, lit) }, (_, i) => <Art key={i} className="slot lit" html={bug(true)} />)}</div>}</div></div>}
    <Kislap on={() => { if (phase !== 'ask' || !said.current) return hearAgain(line, ac.current?.signal); wake(); void ask([]) }} />
    <div className="say"><div>{phase !== 'offer' && phase !== 'hello' && <Art className="pics" html={mark ? proof : asks.kind === 'team' && line === lines.now ? show(asks.q.away, crewGone) : pic('guess') + (asks.kind === 'team' ? crewStops : '')} />}<Words line={line} /></div></div>
    {phase !== 'offer' && phase !== 'hello' && <div className="cards">{q.choices.map((c, i) => phase === 'done' && i !== q.right ? null : <Tap key={c} id={`card-${i}`} label={words[i]!} disabled={phase !== 'ask'} on={() => void answer(i)} className={`card ${asks.kind === 'drum' ? 'one' : 'scene'} ${mark && i !== q.right && i !== picked ? 'off' : ''} ${picked === i && !mark ? 'picked' : ''} ${mark && i === q.right && picked !== i ? 'hint' : ''} ${told === i ? 'told' : ''}`}>
      <Art html={asks.kind === 'team' && mark && i === q.right ? show(asks.q.choices[i]!, crewDark) : face(i)} />{mark && i === q.right && <Mark kind="right" />}{mark && picked === i && i !== q.right && <Mark kind="notyet" />}</Tap>)}</div>}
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
    <div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div><Art className="pick wide" html={level.kind === 'team' ? partPic('hen') + thenPic + partPic('eggs') : level.kind === 'loop' ? see(0) + ringWord() + see(2) : svg(shape.cup()) + svg(goesIn()) + svg(goesOut())} /></div>
    <Back on={() => { hush(); press(); onHome() }} /><Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
    <div className="acts"><Tap id="go" label="Back to the island" className="round go" on={() => { press(); onHome() }}><Art html={icon.home} /></Tap></div></div>
}

/** One page for each place she has played. She turns the page with one touch. */
export function IdeaBook({ player, onClose }: { player: Player; onClose: () => void }) {
  const pages = levels.filter((l) => player.ideas.some((i) => i.level === l.id)), last = pages.findIndex((l) => l.id === player.ideas.at(-1)?.level), [at, setAt] = useState(Math.max(0, last)), level = pages[at] ?? whereIs(player)
  const box = useRef<HTMLDivElement>(null), r = useRoom(box, { words: false }), mine = player.ideas.filter((i) => i.level === level.id), line = mine.length ? en.book : en.noBook, empty = Math.max(0, level.waysToFind - mine.length)
  useLine(line)
  const close = () => { hush(); press(); onClose() }
  return <div ref={box} {...frame(r, 'book')} data-step="book"><Stage scene="" view={ALL} room={r} night={0.3} calm /><h1 className="title">{pages.length > 1 && <Art className="spot" html={placePic(level.kind)} />}{line}</h1><div className="sheet"><div className="ideas">
    {mine.map((i) => <div key={i.key} className="idea" data-id={`idea-${i.key}`}><Art className="fly" html={bug(true)} /><Art html={ideaPic(level.kind, i.key)} /></div>)}
    {Array.from({ length: empty }, (_, i) => <div key={i} className="idea none"><Art className="fly" html={bug(true)} /><Art html={pic('guess')} /></div>)}</div></div>
    <Back id="leave" on={close} /><Hear line={line} />
    {pages.length > 1 && <div className="corner low"><Tap id="page" label={`Next page: ${pages[(at + 1) % pages.length]!.name}`} className="round quiet" on={() => { press(); setAt((at + 1) % pages.length) }}><Art html={placePic(pages[(at + 1) % pages.length]!.kind)} /></Tap></div>}</div>
}
