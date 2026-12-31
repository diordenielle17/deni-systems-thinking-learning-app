// What every place on the island shares: Kislap's voice, the phases of a step, the cards and their marks, the level bar,
// the go button, the free play screen, and the guard for a moment that does not move on. The game itself is in the file of that place.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { at, query } from '../art/paint'
import type { Focus } from '../art/camera'
import { wayArt } from '../art/map'
import { pic, shape, svg } from '../art/words'
import { STICKERS } from '../art/scenes'
import { repairs, useStuck } from '../app/guard'
import { held } from '../app/pause'
import type { Room } from '../app/room'
import type { Player, Sticker } from '../app/save'
import { press as pressSound, wake } from '../app/sound'
import { Art, hearAgain, icon, Kislap, Mark, shape as frame, Stage, Tap, Turn, useReady, wave, Words, type HitId, type Hits } from '../app/ui'
import { useBack } from '../app/phoneBack'
import { call, hush, say, settled, wait } from '../app/voice'
import type { AnyLevel } from '../levels/types'
import { enough, move, stops, type Move, type Run } from '../flow/run'
import { besideHer, en } from '../words/en'
import { LevelBar } from './LevelBar'

export type Phase = 'watch' | 'ask' | 'show' | 'play' | 'tell' | 'done'
/** `key` says which step this belongs to, so a new step never shows one frame of the old one. */
export interface Ui { key: string; phase: Phase; line: string; pics?: string; mark?: 'right' | 'notyet' | undefined; shapes: string[]; hint: boolean
  /** The answer card that Kislap explains now. */
  told?: number | undefined }
export const FRESH: Ui = { key: '', phase: 'watch', line: '', shapes: [], hint: false }
/** While she thinks, nothing in the picture may answer a touch or move. */
export const QUIET = new Set(['guess0', 'guess1', 'tell', 'reason', 'happen', 'change'])
export interface LevelProps<L extends AnyLevel> { level: L; player: Player; run: Run; night: number; onRun: (r: Run) => void; onIdea: (key: string, own: boolean) => void; onStickers: (s: Sticker[]) => void; onLeave: () => void; onJump: (to: number) => void; log: (s: string) => void }

export function usePlay({ level, player, run, onRun, onLeave, log }: Pick<LevelProps<AnyLevel>, 'level' | 'player' | 'run' | 'onRun' | 'onLeave' | 'log'>) {
  const [turn, setTurn] = useState(0), key = `${run.step}-${turn}`
  const [raw, setUi] = useState<Ui>(FRESH), ui = raw.key === key ? raw : FRESH
  const now = useRef(run), stop = useRef<AbortController | null>(null), chat = useRef<AbortController | null>(null)
  useLayoutEffect(() => { now.current = run }, [run])

  const act = useCallback((m: Move) => { const n = move(level, now.current, m); if (n !== now.current) { now.current = n; onRun(n) } return n }, [level, onRun])
  /** Changes the screen only while this step is still open. */
  const shower = useCallback((sig: AbortSignal) => (p: Partial<Ui>) => { if (!sig.aborted) setUi((u) => ({ ...u, ...p })) }, [])
  const speak = useCallback(async (line: string, sig: AbortSignal, pics = '') => { await settled(); if (sig.aborted) return; shower(sig)({ line, pics }); await say(line, sig) }, [shower])
  /** Her name and then the praise, for the big moments only. Never while a question waits: calling her would break her thinking. */
  const [me] = useState(player)
  const cheer = useCallback(async (line: string, sig: AbortSignal, pics = '') => { await settled(); if (sig.aborted) return; shower(sig)({ line, pics }); await call(me, sig); await speak(line, sig, pics) }, [me, shower, speak])
  /** The question, and then every card she has not tried: it lights up while Kislap says what it shows. All of them get the same, so nothing points at the answer.
   *  She may answer at any time. When only one card is left there is nothing to choose, so it is not read out. */
  const offered = useRef<Card[]>([]), said = useRef(false)
  const ask = useCallback(async (line: string, sig: AbortSignal, pics = '') => {
    said.current = false; await speak(line, sig, pics)
    const left = offered.current.flatMap((_, i) => (now.current.tried.includes(i) ? [] : [i]))
    if (left.length > 1) for (const i of left) { for (const l of offered.current[i]!.say) { await settled(); if (sig.aborted) return; shower(sig)({ told: i }); await speak(l, sig) } await wait(200, sig) }
    if (sig.aborted) return
    shower(sig)({ told: undefined, line, pics }); said.current = true
  }, [shower, speak])
  /** Small talk that anything newer may stop: hints, praise, and then the question or the goal again. */
  const chatter = useCallback((f: (sig: AbortSignal) => Promise<unknown>) => {
    const sig = stop.current?.signal; if (!sig || sig.aborted) return
    chat.current?.abort(); shower(sig)({ told: undefined }); const ac = new AbortController(); chat.current = ac
    sig.addEventListener('abort', () => ac.abort(), { once: true, signal: ac.signal }); void f(ac.signal)
  }, [shower])
  /** Stops the small talk, because something bigger happens now. */
  const quiet = useCallback(() => { chat.current?.abort(); hush(); setUi((u) => (u.told === undefined ? u : { ...u, told: undefined })) }, [])
  /** A new step begins. Leaving it stops everything it started. */
  const begin = useCallback(() => { const ac = new AbortController(); stop.current = ac; setUi({ ...FRESH, key }); return ac }, [key])
  const signal = useCallback(() => stop.current?.signal, [])
  const latest = useCallback(() => now.current, [])
  /** A touch on Kislap: the line once more, or the question with all its cards when that has been said. */
  const repeat = () => { if (ui.phase !== 'ask' || !said.current) return hearAgain(ui.line, signal()); wake(); chatter((s) => ask(ui.line, s, ui.pics)) }
  const next = () => { hush(); pressSound(); log(`next ${run.step}`); act({ do: 'next' }) }
  /** She told why, out loud. The app cannot hear her, so this thanks her for telling and never says that it was right. */
  const thank = async (hop: () => void) => {
    const sig = signal(); if (ui.phase !== 'tell' || !sig || sig.aborted) return
    hush(); pressSound(); log('next tell'); shower(sig)({ phase: 'watch' }); hop()
    await cheer(en.thanks, sig, pic('talk')); if (!sig.aborted) act({ do: 'next' })
  }
  // An invitation after a quiet while. Kislap waves, never nags.
  useEffect(() => { const i = setInterval(() => { if (document.hidden || held()) return; if (['ask', 'done', 'tell'].includes(ui.phase)) wave() }, 12000); return () => clearInterval(i) }, [ui.phase, run.step])
  // She can only watch now. If that never ends, this step starts again. If it happens once more, the map opens, and her place is kept.
  const [stuck, setStuck] = useState(''), anew = () => setTurn(turn + 1)
  useStuck(ui.phase === 'show' || ui.phase === 'watch', `${key}|${ui.line}|${ui.shapes.length}|${ui.mark}`, () => {
    repairs.tell(`nothing moved on (${run.step})`)
    if (stuck === run.step) return onLeave()
    setStuck(run.step); anew()
  })
  return { key, ui, act, shower, speak, ask, offered, repeat, cheer, chatter, quiet, begin, signal, latest, next, thank, anew }
}
export type Talk = ReturnType<typeof usePlay>

/** An answer card: its picture, and the words that say what the picture shows. */
export interface Card { html: string; kind: 'one' | 'stack' | 'scene'; say: string[] }
/** The screen around a game: the picture, the level bar, the words, the cards and the go button. `over` lies on the picture, `children` beside it. */
export function PlayScreen({ box, art, room: r, here, scene, land, hits, calm, night, talk, level, player, run, beside, cards, right, onAnswer, onHit, onThank, onJump, onLeave, log, hidden = false, replay, over, children }: Pick<LevelProps<AnyLevel>, 'level' | 'player' | 'run' | 'night' | 'onJump' | 'onLeave' | 'log'> & {
  box: RefObject<HTMLDivElement | null>; art: RefObject<SVGSVGElement | null>; room: Room; here: { name: string; view: Focus; rafts?: readonly (readonly [number, number, number])[] }; scene: string; land?: string; hits: Hits; calm: boolean; talk: Talk
  beside: string; cards: Card[]; right: number | undefined; onAnswer: (i: number) => void; onHit: (id: HitId) => void; onThank: () => void; hidden?: boolean; replay: boolean; over?: ReactNode; children?: ReactNode
}) {
  const { ui, offered } = talk
  useLayoutEffect(() => { offered.current = cards })
  return <div ref={box} {...frame(r, `level ${ui.phase === 'ask' ? 'asking' : ui.phase === 'done' ? 'done' : ''}`)} data-step={run.step} data-phase={ui.phase} data-place={here.name} data-level={level.id}>
    <Stage scene={scene} view={here.view} room={r} rafts={here.rafts} land={land} night={night} svgRef={art} calm={calm} hits={hits} onHit={onHit} />
    {over}
    <LevelBar level={level} stops={stops(player.done.includes(level.id), run)} player={player} onJump={(to) => { hush(); log(`level ${to + 1}`); onJump(to) }} island={() => { hush(); log('leave'); onLeave() }} />
    {r.tall && <Turn />}
    <Kislap on={talk.repeat} />
    {beside && <aside className="beside"><b>{besideHer.title}</b>{beside}</aside>}
    {ui.line && <div className="say" style={hidden ? { visibility: 'hidden' } : undefined}><div>{ui.pics && <Art className="pics" html={ui.pics} />}<Words line={ui.line} /></div></div>}
    {ui.shapes.length > 0 && <div className={`words ${run.step}`}>{ui.shapes.map((s, i) => <Art key={i} className="word" html={s} />)}</div>}
    {cards.length > 0 && <div className="cards">{cards.map((c, i) => {
      // A card looks the same, right or not yet, until the scene has played.
      const now = run.tried.at(-1) === i && ui.phase === 'show', missed = run.tried.includes(i) && i !== right && !(now && !ui.mark), off = missed || (ui.phase === 'done' && i !== right)
      // Only the right card stays, with the go button beside it or below it.
      if (ui.phase === 'done' && i !== right) return null
      return <Tap key={`${run.step}${i}`} id={`card-${i}`} label={c.say.join(' ')} disabled={ui.phase !== 'ask' || missed} on={() => onAnswer(i)}
        className={`card ${c.kind} ${off ? 'off' : ''} ${now ? 'picked' : ''} ${ui.hint && i === right ? 'hint' : ''} ${ui.told === i ? 'told' : ''}`}>
        <Art html={c.html} />{ui.mark === 'right' && i === right && <Mark kind="right" />}{missed && ui.phase !== 'done' && <Mark kind="notyet" />}</Tap>
    })}</div>}
    {children}
    {ui.phase === 'tell' && <div className="acts"><Tap id="go" label="I said it" className="round go" on={onThank}><Art html={svg(shape.talk())} /></Tap></div>}
    {ui.phase === 'done' && run.step !== 'yours' && <div className="acts">
      {replay && <Tap id="again" label="Watch again" className="round quiet" on={talk.anew}><Art html={icon.again} /></Tap>}
      <Tap id="go" label="Go on" className="round go" on={talk.next}><Art html={icon.go} /></Tap></div>}
  </div>
}

/** Level 5 always tells what is left: the goal, one or two more ways, or how many she has. */
export const leftToFind = (level: AnyLevel, ways: string[], goal: string) => { const n = ways.length - level.waysToFind; return n >= 0 ? (en.allWays[n] ?? goal) : ways.length ? en.more[-n - 1]! : goal }

const ASK = svg(at(50, 50, query(1.9, '#ffe9a8')))
/** Level 5. Every way has its own place: an empty one asks, a full one shows what she did. The go button, the "What if" cards and the friends
 *  come when she has found them all. Until then the grown-up can read there what the goal is. */
export function Playground({ level, talk, run, note, telling, hidden = false, picture, whatIf, open, setOpen, friends, onGo, children }: { level: AnyLevel; talk: Talk; run: Run; note: string; telling: boolean; hidden?: boolean; picture: (id: string) => string; whatIf: (w: AnyLevel['whatIfs'][number]) => void; open: boolean; setOpen: (v: boolean) => void; friends?: () => void; onGo?: () => void; children?: ReactNode }) {
  const { ways } = run, all = enough(level, run)
  return <>
    <div className="slots" aria-hidden="true" style={hidden ? { visibility: 'hidden' } : undefined}>{Array.from({ length: Math.max(level.waysToFind, ways.length) }, (_, i) => <Art key={i} className={`slot ${ways[i] ? 'lit' : ''} ${ways[i] === level.secret ? 'secret' : ''}`} html={ways[i] ? wayArt(level.kind, ways[i]) + `<i class="tick">${icon.check}</i>` : ASK} />)}</div>
    {!all && <aside className={`beside aim ${level.kind}`}><b>{besideHer.title}</b>{note}</aside>}
    {all && talk.ui.phase === 'play' && <div className="tools"><Tap id="what" label="What if?" className="round quiet" on={() => { onGo?.(); setOpen(true) }}><Art html={pic('guess')} /></Tap>
      {friends && <Tap id="friends" label="Add friends" className="round quiet" on={friends}><Art html={svg(at(50, 56, STICKERS.frog!(), 0.6))} /></Tap>}
      <Tap id="go" label="I am done" className="round go" on={() => { onGo?.(); if (telling) return talk.next(); talk.chatter((s) => talk.speak(en.story, s, svg(shape.talk()))) }}><Art html={telling ? svg(shape.talk()) : icon.go} /></Tap></div>}
    {children}
    {open && <Sheet onClose={() => setOpen(false)}>{level.whatIfs.map((w) => <Tap key={w.id} id={`if-${w.id}`} label={w.line} on={() => whatIf(w)}><Art html={picture(w.id)} /><span className="txt">{w.line}</span></Tap>)}</Sheet>}
  </>
}

/** The what-if cards. A touch beside them closes them, but not the second touch of the one that opened them. */
function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const ready = useReady(); useBack(onClose); return <div className="what" onPointerUp={(e) => { if (e.target === e.currentTarget && ready()) onClose() }}>{children}</div>
}
