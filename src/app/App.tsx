import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DEFS } from '../art/paint'
import { FACE_CLIP } from '../art/friends'
import { again, comeBack, finish, goTo, remind, remindLoop, toAsk, visit, whereIs } from '../flow/back'
import { STEPS, storyOf, type Run } from '../flow/run'
import type { AnyLevel } from '../levels/types'
import { EndScreen, IdeaBook, IslandMap, ReminderScreen } from '../screens/Island'
import { Grown } from '../screens/Grown'
import { LevelScreen } from '../screens/Level'
import { LoopScreen } from '../screens/Loop'
import { Clothes, Face, Login } from '../screens/Start'
import { empty, keep, KEY, newPlayer, openStore, VERSION_NAME, type PicId, type Player } from './save'
import { rouse, setSound, sleep, wake } from './sound'
import { offerUpdate } from './update'
import { greet, hush, stand, voiceReady } from './voice'
import { repairs, watchSeen } from './guard'
import { usePhoneBack } from './phoneBack'

type Screen = 'login' | 'clothes' | 'face' | 'remind' | 'map' | 'level' | 'end' | 'book' | 'grown'
const seedNow = () => Math.random()
const LONG = 10 * 60_000, AWAY = 30 * 60_000

class Net extends Component<{ children: ReactNode; onBreak: (e: unknown) => void }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  override componentDidCatch(e: unknown) { this.props.onBreak(e) }
  override render() { return this.state.broken ? null : this.props.children }
}

export function App() {
  const [store] = useState(openStore)
  const [, redraw] = useState(0)
  const [screen, setScreen] = useState<Screen>('login'), [who, setWho] = useState<PicId | null>(null), [voice, setVoice] = useState<boolean | null>(null)
  const [breaks, setBreaks] = useState(0), [ask, setAsk] = useState<{ seed: number; long: boolean } | null>(null), [late, setLate] = useState(false)
  const from = useRef<Screen>('login'), began = useRef(0), actions = useRef<string[]>([])
  const player = who ? store.data.players[who] : undefined, level = whereIs(player)

  /** For the problem reports: the place where it happened. */
  const place = useRef(level.id); useEffect(() => { place.current = level.id }, [level.id])

  // The very first screen breaks again and again: then the rescue around the app takes over.
  const stops = useRef(0), [fatal, setFatal] = useState<Error | null>(null); if (fatal) throw fatal

  const log = useCallback((s: string) => { actions.current = [...actions.current, s].slice(-20) }, [])
  /** `playing` means that she has really played. Logging in or a visit by the grown-up does not count, or she would miss her reminder. */
  const change = useCallback((id: PicId, f: (p: Player) => Player, playing = true) => {
    store.write((d) => { const p = d.players[id] ?? newPlayer(Date.now()); d.players[id] = { ...f(p), lastSeen: playing ? Date.now() : p.lastSeen } }); redraw((n) => n + 1)
  }, [store])
  const edit = useCallback((f: (p: Player) => Player, playing = true) => { if (who) change(who, f, playing) }, [who, change])

  useEffect(() => { setSound(store.data.sound); void voiceReady().then(setVoice) }, [store])
  const [greeting, setGreeting] = useState<PicId | null>(null)
  useEffect(() => offerUpdate(() => screen === 'login' && !greeting), [screen, greeting])
  // The phone locks, a call comes in, or she looks at another app: the game stands still, and then the line she missed is said again.
  useEffect(() => {
    let go: (() => void) | null = null
    let since = 0
    const f = () => {
      if (document.hidden) { since = Date.now(); go ??= stand(); return sleep() }
      // Away for long: she starts at her picture, so the reminder and the time of day are right. Time away is never play time.
      const away = since ? Math.max(0, Date.now() - since) : 0; since = 0; began.current += away
      if (away > AWAY) { hush(); setWho(null); setScreen('login') }
      rouse(); go?.(); go = null
    }
    const no = (e: Event) => e.preventDefault()
    document.addEventListener('visibilitychange', f); document.addEventListener('contextmenu', no); document.addEventListener('dragstart', no)
    return () => { document.removeEventListener('visibilitychange', f); document.removeEventListener('contextmenu', no); document.removeEventListener('dragstart', no); go?.() }
  }, [])

  // The app is open twice and she played on the other page: this page starts again at her picture, with the newest game.
  useEffect(() => {
    const look = () => { if (!store.catchUp()) return; hush(); setWho(null); setScreen('login'); redraw((n) => n + 1) }
    const f = () => { if (!document.hidden) look() }, g = (e: StorageEvent) => { if (e.key === KEY || e.key === null) look() }
    document.addEventListener('visibilitychange', f); addEventListener('storage', g)
    return () => { document.removeEventListener('visibilitychange', f); removeEventListener('storage', g) }
  }, [store])

  usePhoneBack(who !== null || screen === 'grown')
  // What the guards repaired by themselves, for the grown-up's page. The newest ten.
  useEffect(() => {
    watchSeen()
    repairs.tell = (message) => store.write((d) => { d.reports = keep([...d.reports, { at: Date.now(), version: VERSION_NAME, level: place.current, step: 'guard', actions: [], message, fixed: true }]) })
  }, [store])

  // If something breaks, Kislap takes her back to the island. She never sees an error.
  const broke = useCallback((e: unknown) => {
    const step = (who && store.data.players[who]?.run?.step) || screen
    const message = String(e instanceof Error ? e.message : e).replace(/data:[^\s"')]+/g, '[picture]').slice(0, 200)
    const twice = store.data.reports.filter((r) => !r.fixed && r.step === step && Date.now() - r.at < 10 * 60_000).length > 0
    store.write((d) => {
      d.reports = keep([...d.reports, { at: Date.now(), version: VERSION_NAME, level: place.current, step, actions: actions.current, message }])
      // The same place broke twice: start fresh so she is never stuck. Her green checks, ideas and results stay.
      const p = who && d.players[who]; if (twice && p && p.run) d.players[who] = again(whereIs(p), p, seedNow)
    })
    if (!who && ++stops.current > 2) return setFatal(e instanceof Error ? e : new Error(message))
    hush(); if (screen === 'map') setWho(null); setScreen(who && screen !== 'map' ? 'map' : 'login'); setBreaks((n) => n + 1)
  }, [screen, store, who])
  useEffect(() => {
    const f = (e: ErrorEvent) => { if (e.message?.includes('ResizeObserver')) return; broke(e.error ?? e.message) }, g = (e: PromiseRejectionEvent) => broke(e.reason)
    addEventListener('error', f); addEventListener('unhandledrejection', g); return () => { removeEventListener('error', f); removeEventListener('unhandledrejection', g) }
  }, [broke])

  // Her own picture glows while Kislap says her name. Then the next screen comes by itself.
  const pick = async (id: PicId) => {
    if (greeting) return
    wake(); const hello = store.data.players[id]?.hello
    if (hello) { setGreeting(id); await greet(hello); setGreeting(null) }
    log(`login ${id}`); stops.current = 0; began.current = Date.now(); setLate(false); setWho(id)
    const p = store.data.players[id] ?? newPlayer(Date.now()), b = comeBack(p, Date.now())
    setAsk(b.kind === 'ask' ? { seed: Math.floor(seedNow() * 2 ** 31), long: b.long } : null)
    change(id, (x) => (b.kind === 'restart' ? again(whereIs(x), x, seedNow) : x), false)
    setScreen(b.kind === 'new' ? 'clothes' : b.kind === 'resume' ? 'level' : 'face')
  }
  const afterFace = (face: string | undefined) => { edit((p) => { const rest = { ...p }; delete rest.face; return face ? { ...rest, face } : rest }, false); setScreen(ask ? 'remind' : 'map') }
  /** Into a place. Her unfinished play there goes on, and the one she leaves is kept. */
  const play = (to: AnyLevel, fresh = false) => { edit((was) => { const p = visit(to, was); return fresh || !p.run ? again(to, p, seedNow) : p }); setScreen('level') }
  /** She picked a level on the bar and said yes. */
  const jump = (to: number) => { edit((p) => goTo(whereIs(p), p, to, seedNow)); setScreen('level') }
  const onRun = useCallback((run: Run) => {
    if (run.step !== 'home') return edit((p) => ({ ...p, run }))
    edit((p) => finish(p, run, storyOf(whereIs({ ...p, run }), run), Date.now())); setLate(Date.now() - began.current > LONG); setScreen('end')
  }, [edit])
  const onIdea = useCallback((key: string, own: boolean) => edit((p) => { const { id } = whereIs(p); return p.ideas.some((i) => i.level === id && i.key === key) ? p : { ...p, ideas: [...p.ideas, { level: id, key, own }] } }), [edit])
  const onStickers = useCallback((stickers: Player['stickers']) => edit((p) => ({ ...p, stickers })), [edit])
  const grown = () => { hush(); from.current = screen; setScreen('grown') }
  const question = useMemo(() => { const to = ask && player && toAsk(player, ask.seed); return !to ? null : to.kind === 'loop' ? { level: to, kind: to.kind, ...remindLoop(to, player, ask.seed) } : { level: to, kind: to.kind, ...remind(to, player, ask.seed) } }, [ask, who]) // eslint-disable-line react-hooks/exhaustive-deps -- the question must not change while she answers it

  const night = player?.run ? Math.min(0.42, (STEPS.indexOf(player.run.step) / 13) * 0.42) : 0
  const view = () => {
    if (screen === 'grown') return <Grown save={store.data} trouble={store.trouble} voice={voice} version={VERSION_NAME} current={who} onClose={() => setScreen(player || from.current === 'login' ? from.current : 'login')}
      onSound={(v) => { setSound(v); store.write((d) => { d.sound = v }); redraw((n) => n + 1) }} onHello={(id, hello) => change(id, (p) => { const rest = { ...p }; delete rest.hello; return hello ? { ...rest, hello } : rest }, false)} onErase={(id) => { store.forget(id); if (id === who) { setWho(null); from.current = 'login' } redraw((n) => n + 1) }}
      onEraseAll={() => { store.erase(); setSound(empty().sound); setWho(null); from.current = 'login'; redraw((n) => n + 1) }} />
    if (!player || screen === 'login') return <Login save={store.data} voice={voice} greeting={greeting} onPick={(id) => void pick(id)} onGrown={grown} />
    if (screen === 'clothes') return <Clothes player={player} onPick={(costume) => { const first = !player.costume; edit((p) => ({ ...p, costume })); setScreen(first ? 'face' : 'map') }} />
    if (screen === 'face') return <Face player={player} onDone={afterFace} />
    if (screen === 'remind' && question) return <ReminderScreen player={player} asks={question} long={!!ask?.long} onAnswer={(right) => edit((p) => ({ ...p, reminders: [...p.reminders, { at: Date.now(), level: question.level.id, right, story: question.story }].slice(-50), stories: [...p.stories, question.story].slice(-20) }))} onGo={() => setScreen(player.run ? 'level' : 'map')} onReplay={() => play(question.level, true)} />
    if (screen === 'level' && player.run) {
      const all = { player, run: player.run, night, onJump: jump, onRun, onIdea, onStickers, onLeave: () => setScreen('map'), log }
      return level.kind === 'loop' ? <LoopScreen key={player.run.seed} level={level} {...all} /> : <LevelScreen key={player.run.seed} level={level} {...all} />
    }
    if (screen === 'end') return <EndScreen level={level} player={player} late={late} onHome={() => setScreen('map')} onGrown={grown} />
    if (screen === 'book') return <IdeaBook player={player} onClose={() => setScreen('map')} />
    return <IslandMap level={level} onJump={jump} player={player} late={late} night={late ? 0.6 : night} onPlay={(to) => play(to)} onBook={() => setScreen('book')} onClothes={() => setScreen('clothes')} onLeave={() => { setWho(null); setScreen('login') }} onGrown={grown} />
  }
  return <><svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: DEFS + FACE_CLIP }} /><Net key={`${breaks}-${screen}`} onBreak={broke}>{view()}</Net></>
}
