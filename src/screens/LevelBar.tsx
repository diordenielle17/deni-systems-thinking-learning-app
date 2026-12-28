// The level bar: where she is, a check for every finished level, and the way back to one she did not understand.
// Every way out of the place where she is asks first. While she looks or decides, the game stands still.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { kislap } from '../art/friends'
import { at } from '../art/paint'
import { boxPic, pic, shape, svg, waterPic } from '../art/words'
import type { Room } from '../app/room'
import { press } from '../app/sound'
import { useBack } from '../app/phoneBack'
import { Art, icon, pokeSound, Tap } from '../app/ui'
import { say, stand } from '../app/voice'
import type { Stop } from '../flow/run'
import { en, sign } from '../words/en'

const bugs = svg([[26, 34], [74, 34], [50, 74]].map(([x, y]) => at(x!, y!, kislap(), 0.36)).join(''))
/** One picture for each level: look at the water, guess, open the faucets, a new place, three ways. */
const PICTURES = [waterPic(0.45), pic('guess'), svg(shape.faucet()), boxPic('eggs'), bugs]
/** After it opens, the question waits a moment, so a second quick touch can never say yes. */
const CALM = 400
type Open = { list: true } | { to: number } | { out: true } | null
export interface Out { label: string; art: string; line: string; on: () => void }

/** The dark sheet over the game. The game stands still for as long as it is there. */
function Cover({ line, kind, onClose, children }: { line: string; kind: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => stand(), [])
  useEffect(() => { const a = new AbortController(); void say(line, a.signal, true); return () => a.abort() }, [line])
  return <div className={`cover ${kind}`} data-cover={kind} onPointerUp={(e) => { if (e.target === e.currentTarget) onClose() }}>{children}</div>
}

/** Only the check she has just earned pops up. */
const Sign = ({ s, n, fresh = false }: { s: Stop; n: number; fresh?: boolean }) => <i className={`stop ${fresh ? 'fresh' : ''} ${s.done ? 'done' : ''} ${s.here ? 'here' : ''} ${s.open ? '' : 'later'}`}>{s.done && !s.here ? <Art html={icon.check} /> : n}{s.done && s.here && <Art className="tick" html={icon.check} />}</i>

export function LevelBar({ stops, room, out, onJump }: { stops: Stop[]; room: Room; out: Out; onJump: (to: number) => void }) {
  const [open, setOpen] = useState<Open>(null), since = useRef(0), [asleep, setAsleep] = useState({ i: -1, n: 0 })
  const show = useCallback((o: Open) => { since.current = performance.now(); setAsleep({ i: -1, n: 0 }); setOpen(o) }, [])
  const close = useCallback(() => { press(); show(null) }, [show])
  const here = stops.findIndex((s) => s.here), label = here < 0 ? sign.all : `${sign.level} ${here + 1}`
  const ask = open && 'to' in open ? { line: en.toLevel[open.to]!, art: PICTURES[open.to]!, n: open.to + 1, yes: () => onJump(open.to) } : open && 'out' in open ? { line: out.line, art: out.art, n: 0, yes: out.on } : null
  const [where, sure] = ask ? ask.line.split(/(?<=\?) /) : []
  const pick = (i: number) => {
    if (stops[i]!.open) { press(); return show({ to: i }) }
    pokeSound('duck'); if (asleep.i >= 0) void say(en.sleeping, undefined, true); setAsleep((a) => ({ i, n: a.n + 1 }))
  }
  const leave = () => { press(); show({ out: true }) }
  useBack(() => (open ? close() : leave()))
  return <>
    {!room.low && <Tap id="leave" label={out.label} className="round quiet leave" on={leave}><Art html={out.art} /></Tap>}
    <Tap id="levels" label={`${label}. Pick a level`} className="way" on={() => { press(); show({ list: true }) }}><div className="bar"><b>{label}</b><div className="stops">{stops.map((s, i) => <Sign key={i} s={s} n={i + 1} fresh={i === here - 1} />)}</div></div></Tap>
    {open && <Cover line={ask ? ask.line : asleep.i < 0 ? en.levels : en.sleeping} kind={ask ? 'sure' : 'list'} onClose={close}>
      {ask ? <div className="paperbox"><div className="whither"><Art html={ask.art} />{ask.n > 0 && <b>{ask.n}</b>}</div><p className="ask"><span>{where}</span><strong>{sure}</strong></p>
        <div className="yesno"><Tap id="no" label={sign.no} className="big" on={close}><Art html={icon.stay} /><b>{sign.no}</b></Tap><Tap id="yes" label={sign.yes} className="big yes" on={() => { if (performance.now() - since.current > CALM) { press(); ask.yes() } }}><Art html={icon.check} /><b>{sign.yes}</b></Tap></div></div>
        : <><p className="ask"><strong>{asleep.i < 0 ? en.levels : en.sleeping}</strong></p>
          <div className="picks">{room.low && <Tap id="leave" label={out.label} className="lv exit" on={leave}><Art html={out.art} /></Tap>}
            {stops.map((s, i) => <Tap key={asleep.i === i ? `z${asleep.n}` : i} id={`level-${i + 1}`} label={`${sign.level} ${i + 1}: ${sign.names[i]}${s.done ? `. ${sign.done}` : ''}`} className={`lv ${s.done ? 'done' : ''} ${s.here ? 'here' : ''} ${s.open ? '' : 'later'} ${asleep.i === i ? 'wiggle' : ''}`} on={() => pick(i)}>
              <b className="n">{i + 1}</b><Art html={PICTURES[i]!} /><span className="txt">{sign.names[i]}</span>{s.done && <Art className="tick" html={icon.check} />}</Tap>)}
            <div className="back"><Tap id="stay" label="Go on playing" className="round go" on={close}><Art html={icon.go} /></Tap></div></div>
          <p className="legend"><span><Sign s={{ done: true, here: false, open: true }} n={1} />{sign.done}</span><span><Sign s={{ done: false, here: true, open: true }} n={2} />{sign.here}</span><span><Sign s={{ done: false, here: false, open: false }} n={3} />{sign.later}</span></p></>}
    </Cover>}
  </>
}
