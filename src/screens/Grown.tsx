// A first, small grown-up area: a sum to open it, the last play, and care for the device. Step 4 builds the full one.
import { useRef, useState } from 'react'
import { cleanName, LONGEST_NAME, PICS, type Hello, type PicId, type Save, type Trouble } from '../app/save'
import { openHello } from '../app/hello'
import { useBack } from '../app/phoneBack'
import { wake } from '../app/sound'
import { Art } from '../app/ui'
import { greet } from '../app/voice'
import { PIC_ART } from './Start'
import { ideaPic, placePic } from '../art/map'
import { svg } from '../art/words'
import { whereIs } from '../flow/back'
import { levels } from '../levels'
import type { AnyLevel } from '../levels/types'
import type { Grade, Step } from '../flow/run'

const GRADE: Record<Grade, string> = { alone: 'She got it alone', help: 'She got it with help', notyet: 'Not yet' }
const ASKED: Record<AnyLevel['kind'], [Step, string][]> = {
  drum: [['guess0', 'Drum: first guess'], ['guess1', 'Drum: second guess'], ['reason', 'Drum: which picture shows why'], ['happen', 'New place: what will happen'], ['change', 'New place: what to change']],
  loop: [['guess0', 'Goat hill: first guess'], ['guess1', 'Goat hill: second guess'], ['reason', 'Goat hill: which picture shows why'], ['happen', 'New story: what comes after the end'], ['change', 'New story: what makes it go on']],
  team: [['guess0', 'Bakery: first guess'], ['guess1', 'Bakery: second guess'], ['reason', 'Bakery: which picture shows why'], ['happen', 'New place: what stops too'], ['change', 'New place: what is missing']],
}
/** The place in the middle of a sentence, and what is new there: another place, or another story. */
const CALLED: Record<AnyLevel['kind'], string> = { drum: 'the water drum', loop: 'Goat hill', team: 'the bakery' }
const SAVING: Record<Trouble, string> = { none: 'Her progress is saved on this device.', blocked: 'This browser does not let the app save. She can play, but progress is lost when the page closes. Private tabs do this.', full: 'The device is full, so the last steps are not saved. Free some space, then play one more step.', damaged: 'An old save could not be read. The app kept a copy of it and started a new one.' }
const NAMES: Record<PicId, string> = { gumamela: 'Hibiscus', duck: 'Duck', carabao: 'Carabao', bangka: 'Boat' }

const newSum = (): readonly [number, number] => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]
export function Grown({ save, trouble, voice, version, current, onSound, onName, onHello, onErase, onEraseAll, onClose }: { save: Save; trouble: Trouble; voice: boolean | null; version: string; current: PicId | null; onSound: (v: boolean) => void; onName: (p: PicId, name: string) => void; onHello: (p: PicId, h: Hello | null) => void; onErase: (p: PicId) => void; onEraseAll: () => void; onClose: () => void }) {
  const [sum, setSum] = useState(newSum), [open, setOpen] = useState(false), [wrong, setWrong] = useState(0)
  const [typed, setTyped] = useState(''), [sure, setSure] = useState<PicId | 'all' | null>(null), [report, setReport] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null), [said, setSaid] = useState('')
  const [draft, setDraft] = useState<{ who: PicId; name: string } | null>(null), [named, setNamed] = useState<PicId | null>(null), called = (x: PicId) => save.players[x]?.name || NAMES[x]
  const played = PICS.filter((p) => save.players[p]), [who, setWho] = useState<PicId | null>(current ?? played[0] ?? null), [picked, setPicked] = useState('')
  useBack(onClose)
  // Three wrong answers close the page, so a child pressing buttons does not get in by luck.
  const digit = (d: string) => {
    const t = typed + d
    if (t.length < 2) return setTyped(t)
    setTyped('')
    if (t === String(sum[0] * sum[1])) return setOpen(true)
    if (wrong > 1) return onClose()
    setWrong(wrong + 1); setSum(newSum())
  }
  if (!open) return <div className="app"><div className="sheet paper"><h1>For grown-ups</h1><p data-id="sum">To open this page, answer: {sum[0]} times {sum[1]}.</p><p aria-live="polite">Your answer: <b>{typed || 'none yet'}</b>{!typed && wrong > 0 ? '. That was not it. Here is a new one.' : ''}</p>
    <div className="pad">{[...'1234567890'].map((d) => <button key={d} type="button" data-id={`digit-${d}`} onClick={() => digit(d)}>{d}</button>)}</div><p style={{ marginTop: 14 }}><button type="button" data-id="close" onClick={onClose}>Back to the app</button></p></div></div>
  const p = who ? save.players[who] : undefined
  // One place at a time: the one she played last, or the one that the grown-up picks.
  const met = levels.filter((l) => p && (p.done.includes(l.id) || p.run?.level === l.id || p.parked?.[l.id] || p.results.some((r) => r.level === l.id))), level = met.find((l) => l.id === picked) ?? whereIs(p)
  const results = p?.results.filter((r) => r.level === level.id) ?? [], last = results.at(-1), alone = results.filter((r) => r.grade === 'alone').length, ideas = p?.ideas.filter((i) => i.level === level.id) ?? []
  const choose = async (f: File | undefined) => {
    if (!f || !who) return
    const h = await openHello(f)
    if (h === 'long') return setSaid('That sound is too long. Please choose one of 4 seconds or less.')
    if (h === 'bad') return setSaid('This file could not be played. Please choose another sound file.')
    onHello(who, h); setSaid(save.sound ? 'Saved on this device. Touch "Play it" to hear it.' : 'Saved on this device. The sound is off now. Turn it on below to hear it.')
  }
  const fixed = save.reports.filter((r) => r.fixed)
  const copy = async () => {
    const text = JSON.stringify({ app: version, reports: save.reports }, null, 1)
    try { await navigator.clipboard.writeText(text); setReport('Copied. Paste it to me in our chat.') } catch { setReport(text) }
  }
  const fresh = level.kind === 'loop' ? 'story' : 'place'
  return <div className="app"><div className="sheet paper">
    <h1>For grown-ups</h1>
    <p><button type="button" className="main" data-id="close" onClick={onClose}>Back to the app</button>{played.length > 1 && played.map((x) => <button key={x} type="button" aria-pressed={x === who} onClick={() => setWho(x)}>{called(x)}</button>)}</p>
    {who && p && <><p style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Art html={svg(PIC_ART[who]()).replace('<svg', '<svg width="54" height="54"')} /> <b>{called(who)}</b></p>
      <h2>Her name</h2><form className="line" onSubmit={(e) => { e.preventDefault(); if (draft?.who === who) { onName(who, cleanName(draft.name)); setDraft(null); setNamed(who) } }}><input data-id="grown-name" aria-label="Her name" value={draft?.who === who ? draft.name : p.name ?? ''} maxLength={LONGEST_NAME} autoComplete="off" onChange={(e) => { setNamed(null); setDraft({ who, name: e.target.value }) }} /><button type="submit" data-id="grown-name-save">Save</button><span role="status">{named === who ? 'Saved on this device.' : ''}</span></form>
      <p>It stands under her picture, and Kislap greets her with it. It stays on this device.</p>
      <h2>Say her name</h2><p>Kislap says her name when she logs in and with the big praise, never while a question waits. The voice of this phone does that, if the phone has an English voice of its own. For a nicer voice, choose a short sound file with only her name: one that was made for you, or one that you recorded yourself. It stays on this device.</p>
      <p><button type="button" data-id="hello-choose" onClick={() => file.current?.click()}>{p.hello ? 'Choose another sound' : 'Choose a sound'}</button>{p.hello && <><button type="button" data-id="hello-play" onClick={() => { if (!save.sound) return setSaid('The sound is off. Turn it on below first.'); wake(); void greet(p.hello!) }}>Play it</button><button type="button" data-id="hello-remove" onClick={() => { onHello(who, null); setSaid('Removed.') }}>Remove it</button></>}
        <input ref={file} type="file" accept="audio/*" hidden data-id="hello-file" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = '' }} /></p><p aria-live="polite" data-id="hello-said">{said}</p>
      <h2>What she practised</h2>{met.length > 1 && <p className="places">{met.map((l) => <button key={l.id} type="button" data-id={`about-${l.id}`} aria-pressed={l === level} onClick={() => setPicked(l.id)}><Art html={placePic(l.kind)} />{l.name}</button>)}</p>}<p>{last ? level.practised : `She has not finished ${CALLED[level.kind]} yet.`}</p>
      <h2>One thing to ask her</h2><p>{level.dinner}</p>
      {last && <><h2>{`Same place: ${CALLED[level.kind]}, and a new ${fresh}`}</h2><p>From {new Date(last.at).toLocaleDateString()}.</p><table><tbody>{ASKED[level.kind].map(([k, n]) => <tr key={k}><td>{n}</td><td>{last.first[k] === undefined ? 'Not this time' : last.first[k] ? 'First try' : 'With help'}</td></tr>)}</tbody></table>
        <p style={{ marginTop: 8 }}>New {fresh} result: <b>{GRADE[last.grade]}</b>. "Alone" means both new-{fresh} answers were right on the first try. Pure luck does that about 1 time in 9, so look for it on more than one day. So far: alone in {alone} of the {results.length} plays with both new-{fresh} questions.</p></>}
      {p.reminders.length > 0 && <p>Remembered when she came back: {p.reminders.filter((r) => r.right).length} of {p.reminders.length}.</p>}
      <h2>Real life: only this shows the big goal</h2><p>{level.home.listen}</p>
      <h2>{level.home.title}: 5 minutes, together</h2><ol>{level.home.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <h2>Ways she found</h2>{ideas.length ? <div className="ideas" style={{ padding: 0, justifyContent: 'flex-start' }}>{ideas.map((i) => <div key={i.level + i.key} className="idea"><Art html={ideaPic(level.kind, i.key)} />{i.key === level.secret && <span>Secret way</span>}{!i.own && <span>From a "What if" card</span>}</div>)}</div> : <p>None yet.</p>}</>}
    <h2>This device</h2><p>{SAVING[trouble]}</p><p>{voice === false ? 'There is no English voice on this device. Please read the words aloud for her.' : 'Kislap can speak on this device.'}</p>
    <p><button type="button" onClick={() => onSound(!save.sound)}>{save.sound ? 'Turn sound off' : 'Turn sound on'}</button><button type="button" onClick={() => void copy()}>Copy problem report ({save.reports.length})</button></p>
    <p data-id="repairs">{fixed.length ? `The app repaired itself ${fixed.length === 1 ? 'once' : `${fixed.length} times`}. The last time: ${fixed.at(-1)!.message}. Nothing was lost. If you see this often, please copy the problem report and paste it in our chat.` : 'The app checks itself while she plays. It has not had to repair anything.'}</p>{report && <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{report}</p>}
    <h2>Erase</h2><p>Erasing a player also deletes their photo, their name and the sound of it. This cannot be undone.</p>
    <p>{played.map((x) => <button key={x} type="button" className="risk" data-id={sure === x ? 'keep' : `erase-${x}`} onClick={() => setSure(sure === x ? null : x)}>{sure === x ? `Keep ${called(x)}` : `Erase ${called(x)}`}</button>)}
      <button type="button" className="risk" data-id={sure === 'all' ? 'keep' : 'erase-all'} onClick={() => setSure(sure === 'all' ? null : 'all')}>{sure === 'all' ? 'Keep everything' : 'Erase everything'}</button></p>
    {/* The yes stands on its own line, so a fast second touch meets "Keep", never "Yes". */}
    {sure && <p role="status">{sure === 'all' ? 'Erase everything' : `Erase ${called(sure)}`} for good? <button type="button" className="risk" data-id={`erase-${sure}`} onClick={() => { if (sure === 'all') { onEraseAll(); setWho(null) } else { onErase(sure); setWho(PICS.find((y) => y !== sure && save.players[y]) ?? null) } setSure(null) }}>{sure === 'all' ? 'Yes, erase everything' : `Yes, erase ${called(sure)}`}</button></p>}
    <h2>What this app is based on</h2><p>System dynamics: amounts, what flows in and what flows out. The order of the ideas follows a model made with older students. Using it at age 6 is our adaptation, not a proven program.</p>
    <p>Everything stays on this device: progress, photo, name, the sound of her name and settings. Please do not share screenshots that show her face.</p><p>App version {version}</p>
  </div></div>
}
