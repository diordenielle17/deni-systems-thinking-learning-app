// The island map (home), the reminder, the end of a play and her idea book.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { best } from '../art/camera'
import { MAP_PLACES, TALE_PLACES } from '../art/places'
import { kid, kislap } from '../art/friends'
import { at } from '../art/paint'
import { mapScene, storyScene } from '../art/scenes'
import { amount, goesIn, goesOut, pic, shape, svg, wayPic } from '../art/words'
import { held } from '../app/pause'
import type { Player } from '../app/save'
import { notYet, press, right as rightSound, tune } from '../app/sound'
import { repairs, useRoom, useStuck } from '../app/guard'
import { useBack } from '../app/phoneBack'
import { Art, hearAgain, icon, Kislap, Mark, pokeSound, shape as frame, Stage, Tap, Turn, type Hits } from '../app/ui'
import { hush, say, wait } from '../app/voice'
import { StoryWorld } from '../app/worlds'
import type { Question } from '../flow/plan'
import { stops } from '../flow/run'
import { stories } from '../levels/stories'
import { wayOf, type Level } from '../levels/types'
import { en, happen, reason } from '../words/en'
import { ALL, avatar, Hear, useLine } from './Start'
import { LevelBar } from './LevelBar'

const bug = (lit: boolean) => svg(`<g transform="translate(50 46) scale(.62)">${lit ? kislap() : ''}</g>`)

export function IslandMap({ player, done, late, night, onPlay, onBook, onClothes, onLeave, onGrown, onJump }: { onJump: (to: number) => void; player: Player; done: boolean; late: boolean; night: number; onPlay: () => void; onBook: () => void; onClothes: () => void; onLeave: () => void; onGrown: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box), place = best(MAP_PLACES, r.w, r.h, r.edge)
  const art = useRef<SVGSVGElement>(null), home = late ? en.night : en.map, [line, setLine] = useState(home)
  const costume = player.costume ?? 'raincoat'
  const scene = useMemo(() => mapScene(done, place) + at(...place.kid, `<g class="kid">${kid(costume, player.face)}</g>`, 0.9), [done, costume, player.face, place])
  const hits = useMemo((): Hits => [...place.at.map(([x, y], i): Hits[number] => [`place-${i}`, i === 2 ? 'Water drum' : 'Sleeping', x - 115, y - 130, 230, 230]), ['me', 'Change clothes', place.kid[0] - 80, place.kid[1] - 196, 160, 220]], [place])
  useLine(line)
  const hit = (id: string) => {
    if (id === 'place-2') { hush(); press(); return onPlay() }
    if (id === 'me') { press(); return onClothes() }
    const e = art.current?.querySelector(`[data-p="${id}"]`); e?.classList.remove('wiggle'); void e?.getBoundingClientRect(); e?.classList.add('wiggle')
    pokeSound('duck'); if (line === en.sleeping) void say(en.sleeping); else setLine(en.sleeping)
  }
  // After a sleeping place Kislap says again where she can play.
  useEffect(() => { if (line === home) return; const a = new AbortController(); void wait(4500, a.signal).then(() => { if (!a.signal.aborted) setLine(home) }); return () => a.abort() }, [line, home])
  useEffect(() => { if (late) return; const t = setInterval(() => { if (document.hidden || held()) return; const e = art.current?.querySelector('[data-p="place-2"]'); e?.classList.remove('hop'); void e?.getBoundingClientRect(); e?.classList.add('hop') }, 8000); return () => clearInterval(t) }, [late])
  return <div ref={box} {...frame(r, 'map')} data-step="map" data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} night={night} svgRef={art} hits={hits} onHit={hit as never} />
    <LevelBar stops={stops(done, player.run)} room={r} onJump={(to) => { hush(); onJump(to) }} out={{ label: 'Change player', art: icon.people, line: en.toPlayers, on: () => { hush(); onLeave() } }} />
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner low"><Tap id="book" label="My ideas" className="round quiet" on={() => { press(); onBook() }}><Art html={icon.book} /></Tap></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
  </div>
}

/** One easy picture question about what she did before. She answers, the scene plays, then the mark appears. */
export function ReminderScreen({ player, q, story, long, onAnswer, onGo, onReplay }: { player: Player; q: Question; story: string; long: boolean; onAnswer: (right: boolean) => void; onGo: () => void; onReplay: () => void }) {
  const box = useRef<HTMLDivElement>(null), art = useRef<SVGSVGElement>(null), world = useRef<StoryWorld | null>(null), ac = useRef<AbortController | null>(null), told = useRef(false)
  const [phase, setPhase] = useState<'hello' | 'ask' | 'show' | 'done' | 'offer'>('hello'), [line, setLine] = useState(en.again), [picked, setPicked] = useState<number | null>(null), [mark, setMark] = useState(false)
  const scene = useMemo(() => storyScene(story, player.costume ?? 'raincoat', player.face), [story, player.costume, player.face])
  const tell = (l: string) => { const s = ac.current?.signal; if (!s || s.aborted) return Promise.resolve(); setLine(l); return say(l, s) }
  useLayoutEffect(() => { if (!art.current) return; const w = new StoryWorld(art.current, story); world.current = w; w.fill(stories[story]!.start); w.cue(q.flows); return () => w.destroy() }, [scene, story, q])
  useEffect(() => {
    const a = new AbortController(); ac.current = a; told.current = false
    void (async () => { setLine(en.again); await say(en.again, a.signal); await wait(900, a.signal); if (a.signal.aborted) return; setPhase('ask'); setLine(stories[story]!.line); await say(stories[story]!.line, a.signal); if (a.signal.aborted || told.current) return; setLine(happen(stories[story]!.things)); await say(happen(stories[story]!.things), a.signal) })()
    return () => { a.abort(); hush() }
  }, [story])
  const answer = async (i: number) => {
    const sig = ac.current?.signal, w = world.current; if (phase !== 'ask' || !sig || !w) return
    told.current = true; hush(); press(); setPicked(i); setPhase('show'); setLine(happen(stories[story]!.things)); const good = i === q.right; onAnswer(good)
    w.fill(stories[story]!.start); await w.run(2, sig); if (sig.aborted) return
    if (good) rightSound(); else notYet()
    setMark(true); if (!good) await tell(en.notYet)
    await tell(reason(q.flows, wayOf(q.flows))); if (sig.aborted) return
    if (long || !good) { setPhase('offer'); await tell(en.replay) } else setPhase('done')
  }
  // Two big choices stand alone: the answer cards leave when she can replay or go on.
  const lit = player.ideas.length, r = useRoom(box, { cards: phase !== 'offer' }), place = best(TALE_PLACES, r.w, r.h, r.edge)
  useLayoutEffect(() => { world.current?.arrange(place) }, [place, scene, story, q])
  useStuck(phase === 'show' || phase === 'hello', `${phase}|${line}|${mark}`, () => { repairs.tell(`nothing moved on (reminder, ${phase})`); onGo() })
  return <div ref={box} {...frame(r, `level ${phase === 'ask' ? 'asking' : phase === 'done' ? 'done' : ''}`)} data-step="reminder" data-phase={phase} data-place={place.name}>
    <Stage scene={scene} view={place.view} room={r} rafts={place.rafts} night={0} svgRef={art} calm={phase === 'ask'} />
    {r.tall && <Turn />}
    {phase === 'hello' && <div className="what hello"><div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div>{lit > 0 && <div className="slots still">{Array.from({ length: Math.min(8, lit) }, (_, i) => <Art key={i} className="slot lit" html={bug(true)} />)}</div>}</div></div>}
    <Kislap on={() => hearAgain(line, ac.current?.signal)} />
    <div className="say"><div>{phase !== 'offer' && phase !== 'hello' && <Art className="pics" html={mark ? amount(wayOf(q.flows), story) : pic('guess')} />}<span>{line}</span></div></div>
    {phase !== 'offer' && phase !== 'hello' && <div className="cards">{q.choices.map((c, i) => phase === 'done' && i !== q.right ? null : <Tap key={c} id={`card-${i}`} label={c} disabled={phase !== 'ask'} on={() => void answer(i)} className={`card one ${mark && i !== q.right && i !== picked ? 'off' : ''} ${picked === i && !mark ? 'picked' : ''} ${mark && i === q.right && picked !== i ? 'hint' : ''}`}>
      <Art html={amount(c, story)} />{mark && i === q.right && <Mark kind="right" />}{mark && picked === i && i !== q.right && <Mark kind="notyet" />}</Tap>)}</div>}
    {phase === 'offer' && <div className="acts"><Tap id="replay" label="Play it again" className="round go" on={() => { press(); onReplay() }}><Art html={icon.again} /></Tap><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
    {phase === 'done' && <div className="acts"><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
  </div>
}

/** After a play: a real cup, away from the screen. After about ten minutes the island also goes to sleep. */
export function EndScreen({ player, late, onHome, onGrown }: { player: Player; late: boolean; onHome: () => void; onGrown: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box), [line, setLine] = useState(late ? en.night : en.home)
  useEffect(() => { const a = new AbortController(); tune(); void (async () => { if (late) { setLine(en.night); await say(en.night, a.signal); await wait(900, a.signal) } if (a.signal.aborted) return; setLine(en.home); await say(en.home, a.signal) })(); return () => a.abort() }, [late])
  return <div ref={box} {...frame(r, 'end')} data-step="end"><Stage scene="" view={ALL} room={r} night={late ? 0.72 : 0.4} calm />
    <div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div><Art className="pick wide" html={svg(shape.cup()) + svg(goesIn()) + svg(goesOut())} /></div>
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
    <div className="acts"><Tap id="go" label="Back to the island" className="round go" on={() => { press(); onHome() }}><Art html={icon.home} /></Tap></div></div>
}

export function IdeaBook({ player, level, onClose }: { player: Player; level: Level; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), r = useRoom(box, { words: false }), mine = player.ideas.filter((i) => i.level === level.id), line = mine.length ? en.book : en.noBook, empty = Math.max(0, level.waysToFind - mine.length)
  useLine(line)
  const close = () => { hush(); press(); onClose() }
  useBack(close)
  return <div ref={box} {...frame(r, 'book')} data-step="book"><Stage scene="" view={ALL} room={r} night={0.3} calm /><h1 className="title">{line}</h1><div className="sheet"><div className="ideas">
    {mine.map((i) => <div key={i.key} className="idea" data-id={`idea-${i.key}`}><Art className="fly" html={bug(true)} /><Art html={wayPic(i.key)} /></div>)}
    {Array.from({ length: empty }, (_, i) => <div key={i} className="idea none"><Art className="fly" html={bug(true)} /><Art html={pic('guess')} /></div>)}</div></div>
    <Tap id="leave" label="Back to the island" className="round quiet leave" on={close}><Art html={icon.home} /></Tap><Hear line={line} /></div>
}
