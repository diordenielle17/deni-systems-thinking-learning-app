// Back, the menu and the level bar: where she is, a check for every finished level, and the way to everything else.
// The ways to the island, to another level or to another player ask first. While she looks or decides, the game stands still.
import { gonePic, partPic } from '../art/bakery'
import { crewPic } from '../art/crew'
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { kislap } from '../art/friends'
import { at } from '../art/paint'
import { gatePic, momentPic, thingPic } from '../art/ring'
import { placePic } from '../art/map'
import { boxPic, pic, shape, svg, waterPic } from '../art/words'
import { Go, type Trip } from '../app/nav'
import type { Player } from '../app/save'
import { press } from '../app/sound'
import { useBack } from '../app/phoneBack'
import { Art, hearAgain, icon, Kislap, Nav, pokeSound, Tap } from '../app/ui'
import { leaveBehind, say, stand } from '../app/voice'
import type { Stop } from '../flow/run'
import type { AnyLevel } from '../levels/types'
import { en, sign } from '../words/en'
import { avatar, Called } from './Start'

const bugs = svg([[26, 34], [74, 34], [50, 74]].map(([x, y]) => at(x!, y!, kislap(), 0.36)).join(''))
/** One picture for each level: look, guess, try it with her hands, a new place, three ways. */
const PICTURES: Record<AnyLevel['kind'], string[]> = { drum: [waterPic(0.45), pic('guess'), svg(shape.faucet()), boxPic('eggs'), bugs], loop: [momentPic('hill', 0), pic('guess'), gatePic(true), thingPic('ball'), bugs], team: [partPic('hen'), pic('guess'), gonePic('hen'), crewPic('ride', 'jeepney'), bugs] }
/** After something opens or closes, touches wait a moment: two quick touches count as one, as everywhere in the game. */
const CALM = 400
/** Yes may lie where a level card was. A finger that goes on touching the same spot (px) in this time (ms) does not say yes. */
const SPOT = 60, SAME = 1200
type Shut = { all: boolean; at: Point | null }
type Point = [x: number, y: number]
interface Out { art: string; line: string; on: () => void }
type Open = { list: true } | { menu: true } | { to: number } | { out: Out } | null

/** The dark sheet over the game. The game stands still for as long as it is there. Kislap stays in the usual corner and says it again. */
function Cover({ line, kind, onClose, onTouch, children }: { line: string; kind: string; onClose: () => void; onTouch: (p: Point) => void; children: ReactNode }) {
  useEffect(() => stand(), [])
  useEffect(() => { const a = new AbortController(); void say(line, a.signal, true); return () => a.abort() }, [line])
  return <div className={`cover ${kind}`} data-cover={kind} onPointerUpCapture={(e) => onTouch([e.clientX, e.clientY])} onPointerUp={(e) => { if (e.target === e.currentTarget) onClose() }}>{children}<Kislap on={() => hearAgain(line, undefined, true)} /></div>
}

/** Only the check she has just earned pops up. */
const Sign = ({ s, n, fresh = false }: { s: Stop; n: number; fresh?: boolean }) => <i className={`stop ${fresh ? 'fresh' : ''} ${s.done ? 'done' : ''} ${s.here ? 'here' : ''} ${s.open ? '' : 'later'}`}>{s.done && !s.here ? <Art html={icon.check} /> : n}{s.done && s.here && <Art className="tick" html={icon.check} />}</i>

const NONE: Stop[] = [], nowhere = () => undefined
/** `island` is the way home from a level. On the island itself there is none, and Back goes to the players.
 *  The music show has no levels: there is only Back, which does what `onBack` says, and the menu. */
export function LevelBar({ level, stops = NONE, player, island, onJump = nowhere, onBack }: { level?: AnyLevel; stops?: Stop[]; player: Player; island?: () => void; onJump?: (to: number) => void; onBack?: () => void }) {
  const ways = useContext(Go), players: Out = { art: icon.people, line: en.toPlayers, on: ways.players }, home: Out | null = island ? { art: icon.home, line: en.toIsland, on: island } : null, out = home ?? players
  const [open, setOpen] = useState<Open>(null), [shut, setShut] = useState<Shut | null>(null), since = useRef(0), touch = useRef<Point | null>(null), from = useRef<Point | null>(null), [asleep, setAsleep] = useState({ i: -1, n: 0 })
  const pictures = level ? PICTURES[level.kind] : [], place = level ? placePic(level.kind) : ''
  const calm = () => performance.now() - since.current > CALM
  const show = (o: Open) => { since.current = performance.now(); from.current = touch.current; setAsleep({ i: -1, n: 0 }); setOpen(o) }
  const close = () => { if (!calm()) return; press(); const at = touch.current; show(null); touch.current = null; setShut({ all: true, at }) }
  // The second of two touches must not reach the game below the sheet, or it answers a question for her: a quick one nowhere, a slow one not on the same spot. Back, menu and the level bar only ask, so they always answer a slow one.
  useEffect(() => { if (!shut) return; const t = setTimeout(() => setShut(shut.all && shut.at ? { ...shut, all: false } : null), shut.all ? CALM : SAME - CALM); return () => clearTimeout(t) }, [shut])
  const here = stops.findIndex((s) => s.here), label = here < 0 ? sign.all : `${sign.level} ${here + 1}`
  const ask = open && 'to' in open ? { line: en.toLevel[open.to]!, art: pictures[open.to]!, n: open.to + 1, yes: () => onJump(open.to) } : open && 'out' in open ? { line: open.out.line, art: open.out.art, n: 0, yes: open.out.on } : null
  const [where, sure] = ask ? ask.line.split(/(?<=\?) /) : []
  const pick = (i: number) => {
    if (!calm()) return
    if (stops[i]!.open) { press(); return show({ to: i }) }
    pokeSound('duck'); if (asleep.i >= 0) void say(en.sleeping, undefined, true); setAsleep((a) => ({ i, n: a.n + 1 }))
  }
  const leave = (to = out) => { if (open && !calm()) return; press(); show({ out: to }) }
  const go = (to: Trip) => { if (!calm()) return; press(); leaveBehind(); ways.go(to) }
  const menu = !!open && 'menu' in open, costume = player.costume ?? 'raincoat'
  const things: [id: string, word: string, art: ReactNode, on: () => void][] = !menu ? [] : [
    ...(home ? [['island', sign.do.island, <Art html={icon.home} />, () => leave(home)] as [string, string, ReactNode, () => void]] : []),
    ...(level ? [['levels', sign.do.levels, <div className="stops">{stops.map((s, i) => <Sign key={i} s={s} n={i + 1} />)}</div>, () => { if (calm()) { press(); show({ list: true }) } }] as [string, string, ReactNode, () => void]] : []),
    ['book', sign.do.book, <Art html={icon.book} />, () => go('book')],
    ['clothes', sign.do.clothes, <Art html={avatar(costume)} />, () => go('clothes')],
    ['face', sign.do.face, <Art html={player.face ? avatar(costume, player.face) : icon.selfie} />, () => go('face')],
    ['name', sign.do.name, player.name ? <Called name={player.name} /> : <Art html={icon.name} />, () => go('name')],
    ['players', sign.do.players, <Art html={icon.people} />, () => leave(players)],
    ['sound', ways.sound ? sign.do.sound : sign.do.quiet, <Art html={ways.sound ? icon.ear : icon.mute} />, () => { if (calm()) ways.onSound() }],
  ]
  const yes = (go: () => void) => {
    if (!calm()) return
    const a = from.current, b = touch.current
    if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < SPOT && performance.now() - since.current < SAME) { since.current = performance.now(); return }
    press(); leaveBehind(); go()
  }
  const back = () => { if (open || !onBack) return leave(); press(); onBack() }
  useBack(() => (open ? close() : back()))
  const awake = shut && !shut.all && !open ? 'awake' : ''
  return <>
    <Nav id="leave" label={home ? 'Back to the island' : 'Back to the players'} art={icon.back} word={sign.back} className={awake} on={back} />
    <Nav id="menu" label="Menu" art={icon.menu} word={sign.menu} className={`second ${awake}`} on={() => { press(); show({ menu: true }) }} />
    {level && <Tap id="levels" label={`${label}. Pick a level`} className={`way ${awake}`} on={() => { press(); show({ list: true }) }}><div className="bar"><b>{here < 0 && <Art html={place} />}{label}</b><div className="stops">{stops.map((s, i) => <Sign key={i} s={s} n={i + 1} fresh={i === here - 1} />)}</div></div></Tap>}
    {open && <Cover line={ask ? ask.line : menu ? en.menu : asleep.i < 0 ? en.levels : en.sleeping} kind={ask ? 'sure' : menu ? 'menu' : 'list'} onClose={close} onTouch={(p) => { touch.current = p }}>
      {ask ? <div className="paperbox"><div className="whither"><Art html={ask.art} />{ask.n > 0 && <b>{ask.n}</b>}</div><p className="ask"><span>{where}</span><strong>{sure}</strong></p>
        <div className="yesno"><Tap id="no" label={sign.no} className="big" on={close}><Art html={icon.stay} /><b>{sign.no}</b></Tap><Tap id="yes" label={sign.yes} className="big yes" on={() => yes(ask.yes)}><Art html={icon.check} /><b>{sign.yes}</b></Tap></div></div>
        : menu ? <><p className="ask"><strong>{en.menu}</strong></p>
          <div className="picks do">{things.map(([id, word, art, on]) => <Tap key={id} id={`do-${id}`} label={word} className="lv act" on={on}>{art}<span className="txt">{word}</span></Tap>)}
            <div className="back"><Tap id="stay" label="Go on playing" className="round go" on={close}><Art html={icon.go} /></Tap></div></div></>
        : <><p className="ask"><Art className="spot" html={place} /><strong>{asleep.i < 0 ? en.levels : en.sleeping}</strong></p>
          <div className="picks">
            {stops.map((s, i) => <Tap key={asleep.i === i ? `z${asleep.n}` : i} id={`level-${i + 1}`} label={`${sign.level} ${i + 1}: ${sign.names[i]}${s.done ? `. ${sign.done}` : ''}`} className={`lv ${s.done ? 'done' : ''} ${s.here ? 'here' : ''} ${s.open ? '' : 'later'} ${asleep.i === i ? 'wiggle' : ''}`} on={() => pick(i)}>
              <b className="n">{i + 1}</b><Art html={pictures[i]!} /><span className="txt">{sign.names[i]}</span>{s.done && <Art className="tick" html={icon.check} />}</Tap>)}
            <div className="back"><Tap id="stay" label="Go on playing" className="round go" on={close}><Art html={icon.go} /></Tap></div></div>
          <p className="legend"><span><Sign s={{ done: true, here: false, open: true }} n={1} />{sign.done}</span><span><Sign s={{ done: false, here: true, open: true }} n={2} />{sign.here}</span><span><Sign s={{ done: false, here: false, open: false }} n={3} />{sign.later}</span></p></>}
    </Cover>}
    {shut && !open && <div className="shield" style={shut.all || !shut.at ? undefined : { position: 'fixed', inset: 'auto', left: shut.at[0] - SPOT, top: shut.at[1] - SPOT, width: 2 * SPOT, height: 2 * SPOT }} />}
  </>
}
