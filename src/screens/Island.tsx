// The island map (home), the reminder, the end of a play and her idea book.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ALL, PLAY } from '../art/camera'
import { kid, kislap } from '../art/friends'
import { at } from '../art/paint'
import { HITS, mapScene, PLACES, storyScene } from '../art/scenes'
import { pic, shape, svg, wayPic } from '../art/words'
import type { Player } from '../app/save'
import { notYet, press, right as rightSound, tune } from '../app/sound'
import { Art, hearAgain, icon, Mark, pokeSound, room, Stage, Tap, useSize } from '../app/ui'
import { hush, say, wait } from '../app/voice'
import { StoryWorld } from '../app/worlds'
import type { Question } from '../flow/plan'
import { stories } from '../levels/stories'
import { wayOf, type Level } from '../levels/types'
import { en, happen, reason } from '../words/en'
import { avatar, Hear, useLine } from './Start'

const bug = (lit: boolean) => svg(`<g transform="translate(50 46) scale(.62)">${lit ? kislap() : ''}</g>`)

const MAP_HITS: [string, string, number, number, number, number][] = PLACES.map((p, i) => [`place-${i}`, i === 2 ? 'Water drum' : 'Sleeping', p.x - 115, p.y - 130, 230, 230])
export function IslandMap({ player, done, late, night, onPlay, onBook, onClothes, onLeave, onGrown }: { player: Player; done: boolean; late: boolean; night: number; onPlay: () => void; onBook: () => void; onClothes: () => void; onLeave: () => void; onGrown: () => void }) {
  const art = useRef<SVGSVGElement>(null), [line, setLine] = useState(late ? en.night : en.map)
  const costume = player.costume ?? 'raincoat'
  const scene = useMemo(() => mapScene(done) + at(1030, 640, `<g class="kid">${kid(costume, player.face)}</g>`, 0.9) + `<g transform="translate(690 420)"><g class="bob">${kislap()}</g></g>`, [done, costume, player.face])
  useLine(line)
  const hit = (id: string) => {
    if (id === 'place-2') { hush(); press(); return onPlay() }
    if (id === 'me') { press(); return onClothes() }
    const e = art.current?.querySelector(`[data-p="${id}"]`); e?.classList.remove('wiggle'); void e?.getBoundingClientRect(); e?.classList.add('wiggle')
    pokeSound('duck'); if (line === en.sleeping) void say(en.sleeping); else setLine(en.sleeping)
  }
  useEffect(() => { if (late) return; const t = setInterval(() => { if (document.hidden) return; const e = art.current?.querySelector('[data-p="place-2"]'); e?.classList.remove('hop'); void e?.getBoundingClientRect(); e?.classList.add('hop') }, 8000); return () => clearInterval(t) }, [late])
  return <div className="app map with-acts" data-step="map">
    <Stage scene={scene} focus={ALL} night={night} svgRef={art} raft={false} hits={[...MAP_HITS, ['me', 'Change clothes', 930, 430, 170, 270]]} onHit={hit as never} />
    <Tap id="leave" label="Change player" className="round quiet leave" on={() => { hush(); onLeave() }}><Art html={icon.people} /></Tap>
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner"><Tap id="book" label="My ideas" className="round quiet" on={() => { press(); onBook() }}><Art html={icon.book} /></Tap></div>
    <div className="corner top"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For grown-ups</Tap></div>
    <Art className="turn" html={icon.phone} />
  </div>
}

/** One easy picture question about what she did before. She answers, the scene plays, then the mark appears. */
export function ReminderScreen({ player, q, story, long, onAnswer, onGo, onReplay }: { player: Player; q: Question; story: string; long: boolean; onAnswer: (right: boolean) => void; onGo: () => void; onReplay: () => void }) {
  const box = useRef<HTMLDivElement>(null), art = useRef<SVGSVGElement>(null), world = useRef<StoryWorld | null>(null), ac = useRef<AbortController | null>(null)
  const size = useSize(box), r = room(size.w, size.h, true)
  const [phase, setPhase] = useState<'hello' | 'ask' | 'show' | 'done' | 'offer'>('hello'), [line, setLine] = useState(en.again), [picked, setPicked] = useState<number | null>(null), [mark, setMark] = useState(false)
  const scene = useMemo(() => storyScene(story, player.costume ?? 'raincoat', player.face), [story, player.costume, player.face])
  const tell = (l: string) => { const s = ac.current?.signal; if (!s || s.aborted) return Promise.resolve(); setLine(l); return say(l, s) }
  useLayoutEffect(() => { if (!art.current) return; const w = new StoryWorld(art.current, story); world.current = w; w.fill(stories[story]!.start); w.cue(q.flows); return () => w.destroy() }, [scene, story, q])
  useEffect(() => {
    const a = new AbortController(); ac.current = a
    void (async () => { setLine(en.again); await say(en.again, a.signal); await wait(900, a.signal); if (a.signal.aborted) return; setPhase('ask'); setLine(stories[story]!.line); await say(stories[story]!.line, a.signal); if (a.signal.aborted) return; setLine(happen(stories[story]!.things)); await say(happen(stories[story]!.things), a.signal) })()
    return () => { a.abort(); hush() }
  }, [story])
  const answer = async (i: number) => {
    const sig = ac.current?.signal, w = world.current; if (phase !== 'ask' || !sig || !w) return
    hush(); press(); setPicked(i); setPhase('show'); const good = i === q.right; onAnswer(good)
    w.fill(stories[story]!.start); await w.run(2, sig); if (sig.aborted) return
    if (good) rightSound(); else notYet()
    setMark(true); if (!good) await tell(en.notYet)
    await tell(reason(q.flows, wayOf(q.flows))); if (sig.aborted) return
    if (long || !good) { setPhase('offer'); await tell(en.replay) } else setPhase('done')
  }
  // Two big choices stand alone: the answer cards leave when she can replay or go on.
  const lit = player.ideas.length, side = phase === 'offer' ? 0 : r.side
  return <div ref={box} className={`app level ${r.tall ? 'tall' : ''} ${phase === 'ask' ? 'asking' : ''} ${phase === 'offer' ? 'with-acts2' : phase === 'done' ? 'with-acts' : ''}`} data-step="reminder" data-phase={phase} style={{ '--side': `${side}px`, '--bottom': `${phase === 'offer' ? 0 : r.bottom}px` } as React.CSSProperties}>
    <Stage scene={scene} focus={PLAY} cards={phase !== 'offer'} night={0} svgRef={art} calm={phase === 'ask'} hits={HITS.filter((h) => h[0] === 'kislap')} onHit={() => { hearAgain(line, ac.current?.signal); world.current?.call() }} />
    {phase === 'hello' && <div className="what hello"><div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div>{lit > 0 && <div className="slots still">{Array.from({ length: Math.min(8, lit) }, (_, i) => <Art key={i} className="slot lit" html={bug(true)} />)}</div>}</div></div>}
    <Tap id="hear" label="Hear it again" className="round hear" on={() => hearAgain(line, ac.current?.signal)}><Art html={icon.ear} /></Tap>
    <div className="say"><div>{phase !== 'offer' && phase !== 'hello' && <Art className="pics" html={mark ? pic(wayOf(q.flows)) : pic('guess')} />}<span>{line}</span></div></div>
    {phase !== 'offer' && phase !== 'hello' && <div className="cards">{q.choices.map((c, i) => <Tap key={c} id={`card-${i}`} label={c} disabled={phase !== 'ask'} on={() => void answer(i)} className={`card one ${mark && i !== q.right && i !== picked ? 'off' : ''} ${picked === i && !mark ? 'picked' : ''} ${mark && i === q.right && picked !== i ? 'hint' : ''}`}>
      <Art html={pic(c)} />{mark && i === q.right && <Mark kind="right" />}{mark && picked === i && i !== q.right && <Mark kind="notyet" />}</Tap>)}</div>}
    {phase === 'offer' && <div className="acts"><Tap id="replay" label="Play it again" className="round go" on={() => { press(); onReplay() }}><Art html={icon.again} /></Tap><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
    {phase === 'done' && <div className="acts" style={{ right: r.side + 14 }}><Tap id="go" label="Go on" className="round go" on={() => { press(); onGo() }}><Art html={icon.go} /></Tap></div>}
    <Art className="turn" html={icon.phone} />
  </div>
}

/** After a play: a real cup, away from the screen. After about ten minutes the island also goes to sleep. */
export function EndScreen({ player, late, onHome, onGrown }: { player: Player; late: boolean; onHome: () => void; onGrown: () => void }) {
  const art = useRef<SVGSVGElement>(null), [line, setLine] = useState(late ? en.night : en.home)
  useEffect(() => { const a = new AbortController(); tune(); void (async () => { if (late) { setLine(en.night); await say(en.night, a.signal); await wait(900, a.signal) } if (a.signal.aborted) return; setLine(en.home); await say(en.home, a.signal) })(); return () => a.abort() }, [late])
  return <div className="app with-acts end" data-step="end"><Stage scene={mapScene(true)} focus={ALL} night={late ? 0.72 : 0.5} svgRef={art} raft={false} calm />
    <div className="row"><div className="pick"><Art html={avatar(player.costume ?? 'raincoat', player.face)} /></div><Art className="pick wide" html={svg(shape.cup()) + pic('in', 2) + pic('out', 1)} /></div>
    <Hear line={line} /><div className="say"><div>{line}</div></div>
    <div className="corner top"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For grown-ups</Tap></div>
    <div className="acts"><Tap id="go" label="Back to the island" className="round go" on={() => { press(); onHome() }}><Art html={icon.home} /></Tap></div><Art className="turn" html={icon.phone} /></div>
}

export function IdeaBook({ player, level, onClose }: { player: Player; level: Level; onClose: () => void }) {
  const art = useRef<SVGSVGElement>(null), mine = player.ideas.filter((i) => i.level === level.id), line = mine.length ? en.book : en.noBook, empty = Math.max(0, level.waysToFind - mine.length)
  useLine(line)
  return <div className="app book"><Stage scene="" focus={ALL} night={0.3} svgRef={art} raft={false} calm /><h1 className="title">{line}</h1><div className="sheet"><div className="ideas">
    {mine.map((i) => <div key={i.key} className="idea" data-id={`idea-${i.key}`}><Art className="fly" html={bug(true)} /><Art html={wayPic(i.key)} /></div>)}
    {Array.from({ length: empty }, (_, i) => <div key={i} className="idea none"><Art className="fly" html={bug(true)} /><Art html={pic('guess')} /></div>)}</div></div>
    <Tap id="leave" label="Back to the island" className="round quiet leave" on={() => { hush(); press(); onClose() }}><Art html={icon.home} /></Tap><Hear line={line} /></div>
}
