// Log in, name, clothes and photo: the quiet screens before she plays.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { flower, duck, carabao, kid } from '../art/friends'
import { at } from '../art/paint'
import { boat } from '../art/friends'
import { svg } from '../art/words'
import { cleanName, COSTUMES, LONGEST_NAME, PICS, type Costume, type PicId, type Player, type Save } from '../app/save'
import { asking, openCamera, openPicture, square, type Placed } from '../app/photo'
import { press } from '../app/sound'
import { useRoom } from '../app/guard'
import { Art, Back, hearAgain, icon, Kislap, shape as frame, Stage, Tap } from '../app/ui'
import { say } from '../app/voice'
import { en, forGrown, sign } from '../words/en'

export const PIC_ART: Record<PicId, () => string> = {
  gumamela: () => at(50, 50, `<g class="always">${flower()}</g>`, 0.42), duck: () => at(46, 66, duck(), 0.82),
  carabao: () => at(50, 56, `<g class="always">${carabao()}</g>`, 0.28), bangka: () => at(50, 82, boat('jade', 'mango'), 0.42),
}
export const avatar = (costume: Costume, face?: string) => svg(at(50, 76, kid(costume, face), 0.42))
const nothing = '<g></g>'
/** Says the line once when the screen opens, and again when she asks. */
export function useLine(line: string, speak = true) {
  useEffect(() => { if (!speak) return; const a = new AbortController(); void say(line, a.signal); return () => a.abort() }, [line, speak])
}
export const Hear = ({ line }: { line: string }) => <Kislap on={() => hearAgain(line)} />
export const ALL = { x: 210, y: 70, w: 1180, h: 745 }
/** Her name on a paper tag. A long name gets smaller letters. */
export const Called = ({ name }: { name: string }) => <b className="called" style={{ '--len': Math.max(5, [...name].length) } as CSSProperties}>{name}</b>
const Quiet = ({ children, calm, name = '' }: { children: React.ReactNode; calm?: boolean; name?: string }) => { const r = useRef<HTMLDivElement>(null), room = useRoom(r, { words: false }); return <div ref={r} {...frame(room, `start ${name}`)}><Stage scene={nothing} view={ALL} room={room} night={0} calm={!!calm} />{children}</div> }

export function Login({ save, voice, greeting, onPick, onGrown }: { save: Save; voice: boolean | null; greeting: PicId | null; onPick: (p: PicId) => void; onGrown: () => void }) {
  const called = greeting && save.players[greeting]?.name
  return <Quiet name="four">
    <h1 className="title">{called ? sign.hi(called) : 'Kislap Island'}</h1>
    <div className="row">{PICS.map((id) => { const p = save.players[id]; return <Tap key={id} id={`pic-${id}`} label={id} className={`pick ${greeting === id ? 'hint' : greeting ? 'dim' : ''}`} on={() => onPick(id)}>
      <Art html={svg(PIC_ART[id]())} />{p?.costume && <Art className="mini" html={p.face ? `<img alt="" src="${p.face}">` : svg(at(50, 146, kid(p.costume), 0.98))} />}{p?.name && <Called name={p.name} />}</Tap> })}</div>
    {voice === false && <p className="note">For grown-ups: this device has no English voice, so Kislap is silent. Please read the words aloud.</p>}
    <Hear line={en.hello} />
    <div className="corner grown"><Tap id="grown" label="For grown-ups" className="gup" on={onGrown}>For <span className="txt">grown-ups</span></Tap></div>
  </Quiet>
}

/** Asked once, and never needed: with an empty box she goes on without a name. */
export function AskName({ player, onBack, onDone }: { player: Player; onBack: () => void; onDone: (name: string) => Promise<void> }) {
  const [typed, setTyped] = useState(player.name ?? ''), [hello, setHello] = useState(''), box = useRef<HTMLInputElement>(null)
  useLine(en.name)
  const done = () => { if (hello) return; const name = cleanName(typed); press(); box.current?.blur(); setHello(name); void onDone(name) }
  return <Quiet calm><h1 className="title">{hello ? sign.hi(hello) : en.name}</h1><Back on={onBack} />
    <form className="namebox" onSubmit={(e) => { e.preventDefault(); done() }}><Art html={icon.name} /><input ref={box} data-id="name-input" aria-label={en.name} value={typed} maxLength={LONGEST_NAME} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" onChange={(e) => setTyped(e.target.value)} />
      <Tap id="name-ok" label="Go on" className="round go" on={done}><Art html={icon.check} /></Tap></form>
    <p className="note">{forGrown.name}</p><Hear line={en.name} /></Quiet>
}

export function Clothes({ player, onBack, onPick }: { player: Player; onBack: () => void; onPick: (c: Costume) => void }) {
  useLine(en.clothes)
  return <Quiet calm name="four"><h1 className="title">{en.clothes}</h1><Back on={onBack} />
    <div className="row">{COSTUMES.map((c) => <Tap key={c} id={`wear-${c}`} label={c} className="pick" on={() => { press(); onPick(c) }}><Art html={avatar(c, player.face)} /></Tap>)}</div><Hear line={en.clothes} /></Quiet>
}

type Shot = { pic: CanvasImageSource; w: number; h: number; flip: boolean }
/** Undefined keeps the drawn face. The camera can be refused, missing or broken: she can always go on. */
export function Face({ player, onAsk, onBack, onDone }: { player: Player; onAsk: () => void; onBack: () => void; onDone: (face: string | undefined) => void }) {
  const [mode, setMode] = useState<'choose' | 'live' | 'place'>('choose'), [blocked, setBlocked] = useState(false), [odd, setOdd] = useState(0)
  const [shot, setShot] = useState<Shot | null>(null), [p, setP] = useState<Placed>({ x: 0, y: 0, zoom: 1.2 })
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), file = useRef<HTMLInputElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; from: Placed } | null>(null), alive = useRef(true), busy = useRef(false)
  const off = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => { alive.current = true; return () => { alive.current = false; off(); asking.end() } }, [])
  const line = mode === 'place' ? en.move : mode === 'choose' && blocked ? en.noCamera : en.face
  useLine(line)
  useEffect(() => {
    if (mode !== 'live' || !video.current) return
    video.current.srcObject = stream.current; void video.current.play().catch(() => { /* the shutter still works */ })
  }, [mode])
  // The camera is only on while she takes her photo: not on a locked phone, and not for longer than a minute.
  useEffect(() => {
    if (mode !== 'live') return
    const end = () => { off(); setMode('choose') }, f = () => { if (document.hidden) end() }, t = setTimeout(end, 60_000)
    document.addEventListener('visibilitychange', f); return () => { clearTimeout(t); document.removeEventListener('visibilitychange', f) }
  }, [mode])
  useEffect(() => {
    const c = canvas.current; if (mode !== 'place' || !c || !shot) return
    const g = c.getContext('2d'); if (!g) return
    const n = (c.width = c.height = 380), k = (n / Math.min(shot.w, shot.h)) * p.zoom
    g.fillStyle = '#f4dcae'; g.fillRect(0, 0, n, n); g.translate(n / 2 + p.x * n, n / 2 + p.y * n); g.scale(shot.flip ? -k : k, k)
    try { g.drawImage(shot.pic, -shot.w / 2, -shot.h / 2) } catch { /* a broken picture stays blank */ }
  }, [mode, shot, p])

  const open = async () => {
    press()
    // A second touch while the phone still asks would open a second camera, and that one would stay on.
    if (busy.current) return
    busy.current = true; setOdd(0); onAsk()
    const s = await openCamera(); busy.current = false
    if (!alive.current || document.hidden) return s?.getTracks().forEach((t) => t.stop())
    if (s) { stream.current = s; setBlocked(false); setMode('live') } else setBlocked(true)
  }
  const snap = () => {
    const v = video.current; press()
    if (!v?.videoWidth) { off(); return setMode('choose') }
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d')?.drawImage(v, 0, 0); off()
    setShot({ pic: c, w: c.width, h: c.height, flip: true }); setP({ x: 0, y: 0, zoom: 1.2 }); setMode('place')
  }
  const chosen = async (f: File | undefined) => {
    if (!f) return
    const b = await openPicture(f); if (!alive.current) return
    if (!b) return setOdd((n) => n + 1)
    setOdd(0)
    setShot({ pic: b, w: b.width, h: b.height, flip: false }); setP({ x: 0, y: 0, zoom: 1.2 }); setMode('place')
  }
  const lim = (v: number, z: number) => Math.max(-z / 2, Math.min(z / 2, v))
  const zoom = (d: number) => { press(); setP((q) => { const z = Math.max(1, Math.min(3.4, q.zoom + d)); return { x: lim(q.x, z), y: lim(q.y, z), zoom: z } }) }
  const keep = () => { press(); const s = shot && square(shot.pic, shot.w, shot.h, p, shot.flip); onDone(s ?? player.face) }
  const costume = player.costume ?? 'raincoat'
  const back = () => { press(); if (mode === 'choose') return onBack(); off(); setMode('choose') }
  return <Quiet calm name={mode === 'choose' ? 'four' : ''}>
    <h1 className={`title ${line.length > 30 ? 'long' : ''}`}>{line}</h1><Back on={back} />
    <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void chosen(e.target.files?.[0]); e.target.value = '' }} />
    {mode === 'choose' && <div className="row">
      <Tap id="camera" label="Take a photo" className={`pick said ${blocked ? 'asleep' : 'go'}`} on={() => void open()}><Art html={blocked ? icon.asleep : icon.selfie} /><span className="txt">{sign.selfie}</span></Tap>
      <Tap key={`g${odd}`} id="gallery" label="Pick a picture from the gallery" className={`pick said ${blocked ? 'go' : ''} ${odd ? 'wiggle' : ''}`} on={() => { press(); file.current?.click() }}><Art html={icon.gallery} /><span className="txt">{sign.gallery}</span></Tap>
      {player.face && <Tap id="last-face" label="Use my last face" className="pick said" on={() => { press(); onDone(player.face) }}><Art html={avatar(costume, player.face)} /><span className="txt">{sign.last}</span></Tap>}
      <Tap id="no-photo" label="No photo" className="pick said" on={() => { press(); onDone(undefined) }}><Art html={avatar(costume)} /><span className="txt">{sign.drawn}</span></Tap></div>}
    {mode === 'choose' && (odd > 0 || blocked) && <p className="note">{odd ? forGrown.file : forGrown.camera}</p>}
    {mode === 'live' && <div className="row photo"><div className="face"><video ref={video} muted playsInline /></div><div className="col">
      <Tap id="snap" label="Take the photo" className="round go" on={snap}><Art html={icon.camera} /></Tap><Tap id="cancel" label="No photo" className="round quiet" on={() => { off(); setMode('choose') }}><Art html={icon.again} /></Tap></div></div>}
    {mode === 'place' && <div className="row photo"><div className="col first"><Tap id="plus" label="Bigger" className="round quiet" on={() => zoom(0.25)}><Art html={icon.plus} /></Tap><Tap id="minus" label="Smaller" className="round quiet" on={() => zoom(-0.25)}><Art html={icon.minus} /></Tap></div>
      <div className="face" data-id="face" onPointerDown={(e) => { if (drag.current) return; drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: p }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== e.pointerId) return; const n = e.currentTarget.clientWidth; setP({ ...d.from, x: lim(d.from.x + (e.clientX - d.x) / n, d.from.zoom), y: lim(d.from.y + (e.clientY - d.y) / n, d.from.zoom) }) }}
        onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}><canvas ref={canvas} /></div>
      <div className="col"><Tap id="keep" label="This is me" className="round go" on={keep}><Art html={icon.check} /></Tap><Tap id="cancel" label="Take another" className="round quiet" on={() => setMode('choose')}><Art html={icon.again} /></Tap></div></div>}
    <Hear line={line} />
  </Quiet>
}
