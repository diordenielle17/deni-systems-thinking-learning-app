import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { camera, DRUM_VIEW, STORY_VIEW, type Edge } from '../art/camera'
import { kislap } from '../art/friends'
import { at } from '../art/paint'
import { drumScene, HITS, STICKERS, storyScene } from '../art/scenes'
import { amount, bathPic, boxPic, countPic, flows, goesIn, goesOut, knowPic, likePic, pairCard, pic, shape, storyPic, svg, waterPic, wayPic, whoPic, whyPic } from '../art/words'
import { DrumWorld, StoryWorld } from '../app/worlds'
import type { HitId } from '../app/hits'
import type { Player, Sticker } from '../app/save'
import { firefly, notYet, right as rightSound, press as pressSound, tune } from '../app/sound'
import { Art, hearAgain, icon, Kislap, Mark, pokeSound, room, Stage, Tap, useSize, wave } from '../app/ui'
import { greet, hush, say, settled, wait } from '../app/voice'
import { stories } from '../levels/stories'
import { wayOf, type Flows, type Level, type Way } from '../levels/types'
import { askWhy, HAVE, WAYS } from '../flow/plan'
import { framesOf, turnsIn, whatMattered, type Frame } from '../flow/replay'
import { answered, move, PARTS, planOf, question, type Move, type Run } from '../flow/run'
import { besideHer, en, happen, reason, want } from '../words/en'

type Phase = 'watch' | 'ask' | 'show' | 'play' | 'tell' | 'done'
/** `key` says which step this belongs to, so a new step never shows one frame of the old one. */
interface Ui { key: string; phase: Phase; line: string; pics?: string; mark?: 'right' | 'notyet' | undefined; shapes: string[]; hint: boolean }
const FRESH: Ui = { key: '', phase: 'watch', line: '', shapes: [], hint: false }
const DRUM_STEPS = new Set(['why', 'look', 'guess0', 'guess1', 'try', 'see', 'tell', 'reason', 'lesson', 'yours'])
const QUIET = new Set(['guess0', 'guess1', 'tell', 'reason', 'happen', 'change'])
const inOut = (f: Flows) => pic('in', f.in) + pic('out', f.out)
export interface LevelProps { level: Level; player: Player; run: Run; night: number; onRun: (r: Run) => void; onIdea: (key: string, own: boolean) => void; onStickers: (s: Sticker[]) => void; onLeave: () => void; log: (s: string) => void }

export function LevelScreen({ level, player, run, night, onRun, onIdea, onStickers, onLeave, log }: LevelProps) {
  const [turn, setTurn] = useState(0), key = `${run.step}-${turn}`
  const [raw, setUi] = useState<Ui>(FRESH), ui = raw.key === key ? raw : FRESH
  const art = useRef<SVGSVGElement>(null), box = useRef<HTMLDivElement>(null)
  const drum = useRef<DrumWorld | null>(null), tale = useRef<StoryWorld | null>(null)
  const now = useRef(run), stop = useRef<AbortController | null>(null), touched = useRef(0), chat = useRef<AbortController | null>(null)
  useLayoutEffect(() => { now.current = run }, [run])
  const plan = useMemo(() => planOf(level, { ...run, step: 'why' }), [level, run.seed, run.used]) // eslint-disable-line react-hooks/exhaustive-deps -- a plan depends only on the seed and used stories
  const isDrum = DRUM_STEPS.has(run.step)
  const costume = player.costume ?? 'raincoat'
  const scene = useMemo(() => (isDrum ? drumScene(costume, player.face) : storyScene(plan.story, costume, player.face)), [isDrum, plan.story, costume, player.face])
  const size = useSize(box)
  const asks = question(level, run) !== null
  const beside = run.step === 'tell' ? besideHer.tell : run.step === 'lesson' ? besideHer.lesson : ''
  const r = room(size.w, size.h, asks || !!beside, run.step === 'yours'), focus = isDrum ? DRUM_VIEW : STORY_VIEW

  useLayoutEffect(() => {
    const e = art.current; if (!e) return
    if (isDrum) { const w = new DrumWorld(e, level); drum.current = w; tale.current = null; return () => w.destroy() }
    const w = new StoryWorld(e, plan.story); tale.current = w; drum.current = null; return () => w.destroy()
  }, [scene, isDrum, level, plan.story])

  const act = useCallback((m: Move) => { const n = move(level, now.current, m); if (n !== now.current) { now.current = n; onRun(n) } return n }, [level, onRun])
  /** Changes the screen only while this step is still open. */
  const shower = useCallback((sig: AbortSignal) => (p: Partial<Ui>) => { if (!sig.aborted) setUi((u) => ({ ...u, ...p })) }, [])
  const speak = useCallback(async (line: string, sig: AbortSignal, pics = '') => { await settled(); if (sig.aborted) return; shower(sig)({ line, pics }); await say(line, sig) }, [shower])
  /** Her name and then the praise, for the big moments only. Never while a question waits: calling her would break her thinking. */
  const [hello] = useState(player.hello)
  const cheer = useCallback(async (line: string, sig: AbortSignal, pics = '') => { await settled(); if (sig.aborted) return; shower(sig)({ line, pics }); if (hello) await greet(hello, sig); await speak(line, sig, pics) }, [hello, shower, speak])
  /** Small talk that anything newer may stop: hints, praise, and then the question or the goal again. */
  const chatter = useCallback((f: (sig: AbortSignal) => Promise<unknown>) => {
    const sig = stop.current?.signal; if (!sig || sig.aborted) return
    chat.current?.abort(); const ac = new AbortController(); chat.current = ac
    sig.addEventListener('abort', () => ac.abort(), { once: true, signal: ac.signal }); void f(ac.signal)
  }, [])
  /** What she is asked to do now. It always comes back after a hint, so the goal never disappears. */
  const [task, taskPics] = useMemo((): [string, string] => {
    switch (run.step) {
      case 'guess0': case 'guess1': return [en.guess, pic('guess')]
      case 'try': return [en.task[plan.mission.way], amount(plan.mission.way)]
      // "What makes this?" The result stands beside the question, so nothing hides the scene.
      case 'tell': return [en.tell[wayOf(run.did ?? { in: 1, out: 1 })], whyPic(wayOf(run.did ?? { in: 1, out: 1 }))]
      case 'reason': return [en.why, whyPic(wayOf(run.did ?? { in: 1, out: 1 }))]
      case 'happen': return [happen(stories[plan.story]!.things), pic('guess')]
      case 'change': return [want(stories[plan.story]!.things, plan.change.goal), amount(plan.change.goal, plan.story)]
      default: return [en.yours, amount('same')]
    }
  }, [run.step, run.did, plan])
  /** Says what she can see: how much rains in, and how much runs out. It never says what the water will do. */
  const around = useCallback(async (d: DrumWorld, f: Flows, s: AbortSignal) => {
    d.play('cloud-1', 'wiggle'); await speak(en.rain[f.in]!, s, pic('in', f.in)); if (s.aborted) return
    d.play('wheel-left', 'wiggle'); if (f.out !== 1) d.play('wheel-right', 'wiggle'); await speak(en.faucets[f.out]!, s, pic('out', f.out))
  }, [speak])
  /** Counts the signs with her: how many in, how many out. */
  const count = useCallback(async (t: StoryWorld, f: Flows, s: AbortSignal) => {
    t.play('cue-in', 'pulse'); await speak(en.countIn[f.in - 1]!, s, countPic(plan.story, f.in, 'in', costume, player.face, `0 0 ${190 + 62 * f.in} 100`)); if (s.aborted) return
    t.play('cue-out', 'pulse'); await speak(en.countOut[f.out - 1]!, s, countPic(plan.story, f.out, 'out', costume, player.face, `0 0 ${190 + 62 * f.out} 100`))
  }, [speak, plan.story, costume, player.face])
  /** Back to the goal, or to what she has reached. */
  const home = useCallback((s: AbortSignal) => (now.current.ways.length < level.waysToFind ? speak(task, s, taskPics) : speak(en.allWays, s)), [level, speak, task, taskPics])

  // Each step has a small script. Leaving the step stops it at once.
  useEffect(() => {
    const ac = new AbortController(), sig = ac.signal, show = shower(sig)
    stop.current = ac
    const d = drum.current, t = tale.current, step = run.step, me = now.current
    setUi({ ...FRESH, key })
    const done = () => show({ phase: 'done' })
    const over = answered(level, me), did = me.did ?? { in: 1, out: 1 }, frames = framesOf(me)
    const go = async () => {
      if (d) { d.clearTrail(); d.star(null); d.hold(0); d.point(null); d.on('hush', false); d.on('lined', step === 'see'); d.on('paused', true); d.running = false }
      if (step === 'why' && d) {
        // No rain and almost no water: this is why they need her.
        d.setup({ in: 0, out: 0 }, 0.08)
        for (const w of level.why) { if (sig.aborted) return; d.play(w.who, 'hop'); await speak(w.line, sig, whoPic(w.who)) }
        done()
      } else if (step === 'look' && d) {
        // Rain fills the drum. Then she opens a faucet herself, and hears what the water is for and what the job is.
        const l = level.look
        d.setup({ in: 1, out: 0 }, 0.3); d.running = true; d.on('paused', false); d.play('cloud-1', 'wiggle')
        await speak(l.rain, sig, pic('in', 1)); d.play('duckIn', 'hop'); await speak(l.duck, sig, amount('up'))
        if (sig.aborted) return
        d.set({ rain: 0 }); d.running = false; d.on('busy', true); touched.current = 0; show({ phase: 'play' })
        let quiet = 0
        const point = () => { d.point('left'); d.play('wheel-left', 'wiggle'); chatter((s) => speak(l.faucet, s, svg(shape.faucet()))) }
        point()
        while (!sig.aborted && !d.flows.out) { await wait(100, sig); if ((quiet += 100) > 9000) { quiet = 0; wave(); point() } }
        if (sig.aborted) return
        chat.current?.abort(); hush(); d.point(null); show({ phase: 'watch' }); d.running = true
        const left = d.state.controls.left! > 0
        await speak(left ? l.bath : l.drink, sig, whoPic(left ? 'cara' : 'flor')); d.play('duckIn', 'hop'); await speak(l.down, sig, amount('down'))
        if (sig.aborted) return
        d.running = false; d.on('paused', true); d.on('busy', false); d.play('drum', 'hop'); done(); await speak(l.job, sig, amount('same'))
      } else if ((step === 'guess0' || step === 'guess1') && d) {
        const q = plan.guesses[step === 'guess0' ? 0 : 1]!
        d.setup(q.flows, 0.5)
        if (over) { show({ line: reason(q.flows, wayOf(q.flows)), pics: inOut(q.flows), mark: 'right' }); return done() }
        // First what is there: the rain, and the faucets. Then the question. She may answer at any time.
        show({ phase: 'ask' }); chatter(async (s) => { await around(d, q.flows, s); await speak(task, s, taskPics) })
      } else if (step === 'try' && d) {
        const m = plan.mission
        d.set({ rain: m.rain, left: m.open > 0 ? 1 : 0, right: m.open > 1 ? 1 : 0 }, m.start); d.setLine([m.start])
        if (m.way !== 'same') d.star(m.star)
        show({ phase: 'play' }); touched.current = 0
        // First why it matters, then how, and last the goal, which stays on the screen. The water waits for her.
        await Promise.race([new Promise<void>((end) => chatter(async (s) => { await speak(en.need[m.way], s, waterPic(m.start)); if (!touched.current) await speak(en.how, s, svg(shape.faucet())); await speak(task, s, taskPics); end() })), (async () => { while (!sig.aborted && !touched.current) await wait(100, sig) })()])
        if (sig.aborted) return
        const c = () => d.state.controls, frame = (v: number): Frame => ({ v, l: c().left!, r: c().right! })
        // Remember every moment, with the faucets as they were, so the replay can tell the truth.
        const trace = [{ v: m.start, l: m.open > 0 ? 1 : 0, r: m.open > 1 ? 1 : 0 }]
        let steady = 0, quiet = 0, beat = 0, seen = touched.current, nudges = 0, finished = false, edge = false, spilling = false
        await new Promise<void>((end) => {
          sig.addEventListener('abort', () => end())
          d.onTick = (v, dt) => {
            if (finished || sig.aborted) return
            const f = d.flows, z = trace.at(-1)!
            if ((beat += dt) > 0.25 || z.l !== c().left || z.r !== c().right) { beat = 0; trace.push(frame(v)); if (trace.length > 400) trace.splice(1, 1) }
            steady = m.way === 'same' && f.in === f.out ? steady + dt : 0
            d.hold(steady / 3.5)
            if (seen !== touched.current) { seen = touched.current; quiet = 0; d.point(null) } else quiet += dt
            const at = d.edge
            if (at && !edge) { quiet = Math.min(quiet, 3); spilling = true; chatter(async (s) => { await speak(at === 'full' ? en.spills : en.empty, s, at === 'full' ? pic('spill') : pic('out', 0)); if (!s.aborted) spilling = false; await speak(task, s, taskPics) }) }
            // As soon as it is no longer true, the goal comes back.
            if (!at && spilling) { spilling = false; chatter((s) => speak(task, s, taskPics)) }
            edge = !!at
            if (quiet > (nudges ? 10 : 7) && wayOf(f) !== m.way) {
              // After a while: first a wiggle, then a clear sign.
              quiet = 0; nudges++
              const open = f.out > f.in || (m.way === 'up' && f.out > 0), side = (['left', 'right'] as const).find((x) => (c()[x]! > 0) === open) ?? 'left'
              d.play(`wheel-${side}`, 'wiggle'); if (nudges > 1) d.point(side)
              chatter(async (s) => { await speak(en.faucet, s, svg(shape.faucet())); await speak(task, s, taskPics) })
            }
            if (m.way === 'up' ? v >= m.star && wayOf(f) === 'up' : m.way === 'down' ? v <= m.star && wayOf(f) === 'down' : steady >= 3.5) { finished = true; trace.push(frame(v)); end() }
          }
          d.running = true; d.on('paused', false); d.on('busy', true)
        })
        d.onTick = null; d.running = false; d.on('busy', false); d.on('paused', true); d.point(null)
        if (sig.aborted) return
        chat.current?.abort(); show({ phase: 'watch' }); rightSound(); d.play('duckIn', 'hop'); d.play('kid', 'hop')
        await cheer(en.didIt, sig)
        const part = whatMattered(m.way, trace)
        if (!sig.aborted) act({ do: 'did', flows: d.flows, trace: part.map((x) => x.v), open: part.map((x) => [x.l, x.r]) })
      } else if (step === 'see' && d) {
        // It shows what she did and where the water went. The reason is still hers to find.
        const a = frames[0]!
        d.set({ rain: did.in, left: a.l, right: a.r }, a.v); d.setLine([a.v])
        await speak(en.look, sig); d.on('paused', false); await d.replay(frames, Math.min(4200, 2200 + 250 * Math.max(0, turnsIn(frames) - 4)), sig); await d.trail(sig)
        if (sig.aborted) return
        done(); d.play('duckIn', 'hop'); await speak(en.went[wayOf(did)], sig, amount(wayOf(did)))
      } else if (step === 'tell' && d) {
        d.recall(did.in, frames); d.on('hush', true)
        await speak(task, sig, taskPics); show({ phase: 'tell' })
      } else if (step === 'reason' && d) {
        d.recall(did.in, frames); d.on('hush', !me.tried.length)
        if (over) { show({ line: en.yes, pics: amount(wayOf(did)), mark: 'right' }); return done() }
        show({ phase: 'ask' }); await speak(task, sig, taskPics)
      } else if (step === 'lesson' && d) {
        // Now the app explains what she did: what went in, what went out, what the water did, and the one idea behind it.
        const w = wayOf(did), z = frames.at(-1)!
        d.set({ rain: did.in, left: z.l, right: z.r }, w === 'up' ? 0.3 : w === 'down' ? 0.8 : 0.5)
        await Promise.all([speak(en.rain[did.in]!, sig, pic('in', did.in)), d.trail(sig, 'in')]); if (sig.aborted) return
        await Promise.all([speak(en.faucets[did.out]!, sig, pic('out', did.out)), d.trail(sig, 'out')]); if (sig.aborted) return
        d.running = true; d.on('paused', false); await Promise.all([speak(level.phrase[w], sig, flows(did.in, z.l, z.r) + amount(w)), wait(2600, sig)]); if (sig.aborted) return
        d.running = false; d.on('paused', true); done(); await speak(en.lesson, sig, svg(goesIn()) + svg(goesOut()))
      } else if (step === 'place' && t) {
        // A new story: what is in it, who brings the things, and who takes them.
        const st = stories[plan.story]!
        t.fill(st.start); t.cue(null); t.play('drum', 'hop'); await speak(st.line, sig, boxPic(plan.story)); if (sig.aborted) return
        await Promise.all([speak(st.goesIn, sig, storyPic(plan.story, 'in')), t.bring(sig, 1100)]); if (sig.aborted) return
        await Promise.all([speak(st.goesOut, sig, storyPic(plan.story, 'out', costume, player.face)), t.take(sig, 1100)]); if (sig.aborted) return
        done()
      } else if (step === 'happen' && t) {
        const q = plan.happen
        t.fill(stories[plan.story]!.start); t.cue(q.flows)
        if (over) { t.fill(stories[plan.story]!.start + 2 * (q.flows.in - q.flows.out)); show({ line: reason(q.flows, wayOf(q.flows)), pics: amount(wayOf(q.flows), plan.story), mark: 'right' }); return done() }
        show({ phase: 'ask' }); chatter(async (s) => { await count(t, q.flows, s); await speak(task, s, taskPics) })
      } else if (step === 'change' && t) {
        const q = plan.change
        t.fill(HAVE[q.goal]); t.cue(null)
        if (over) { t.cue(q.choices[q.right]!); show({ line: reason(q.choices[q.right]!, q.goal), pics: amount(q.goal, plan.story), mark: 'right' }); return done() }
        show({ phase: 'ask' }); await speak(task, sig, taskPics)
      } else if (step === 'know' && t) {
        t.fill(0); t.cue(null); t.on('bare', true)
        show({ shapes: likePic(plan.story, costume, player.face) }); await speak(en.like, sig); await wait(150, sig)
        const got: string[] = []
        for (const w of WAYS) { if (sig.aborted) return; got.push(knowPic[w]); show({ shapes: [...got] }); for (const x of WAYS) t.on(x, x === w); await speak(en.know[w], sig); await wait(200, sig) }
        for (const x of WAYS) t.on(x, false)
        if (!sig.aborted) tune()
        done()
      } else if (step === 'yours' && d) {
        d.set({ rain: 1, left: 0, right: 0 }, 0.5); d.setLine([0.5]); d.running = true; d.on('paused', false); d.on('busy', true)
        show({ phase: 'play' }); d.play('cloud-1', 'wiggle'); chatter(async (s) => { await speak(en.free, s, pic('in', 1)); await home(s) })
      }
    }
    void go()
    return () => { ac.abort(); hush() }
  }, [run.step, key, scene, level, plan, act, shower, speak, cheer, chatter, home, around, count, task, taskPics, costume, player.face])

  /** She told why, out loud. The app cannot hear her, so this thanks her for telling and never says that it was right. */
  const thank = async () => {
    const sig = stop.current?.signal, d = drum.current; if (ui.phase !== 'tell' || !sig || sig.aborted) return
    hush(); pressSound(); log('next tell'); shower(sig)({ phase: 'watch' }); d?.play('duckIn', 'hop'); d?.play('kid', 'hop')
    await cheer(en.thanks, sig, pic('talk')); if (!sig.aborted) act({ do: 'next' })
  }
  const next = () => { hush(); pressSound(); log(`next ${run.step}`); act({ do: 'next' }) }

  const answer = async (card: number) => {
    const sig = stop.current?.signal
    if (ui.phase !== 'ask' || !sig || sig.aborted || now.current.tried.includes(card)) return
    chat.current?.abort(); hush(); pressSound(); log(`answer ${run.step} ${card}`)
    const q = question(level, now.current)!, step = run.step, good = card === q.right, d = drum.current, t = tale.current, show = shower(sig)
    show({ phase: 'show', line: task, pics: taskPics, mark: undefined, hint: false })
    const after = act({ do: 'answer', card }), misses = after.misses[step] ?? 0
    const praise = async (line: string, pics: string, big = false) => { rightSound(); show({ mark: 'right' }); await (big ? cheer : speak)(line, sig, pics) }
    // Show first, mark second: she sees the result with her own eyes before the mark appears.
    if (d && (step === 'guess0' || step === 'guess1')) {
      const g = plan.guesses[step === 'guess0' ? 0 : 1]!
      d.setup(g.flows, 0.5); d.running = true; d.on('paused', false); await wait(3800, sig); d.running = false; d.on('paused', true)
      if (good && !sig.aborted) await praise(reason(g.flows, wayOf(g.flows)), inOut(g.flows))
    } else if (d && step === 'reason') {
      const did = after.did ?? { in: 1, out: 1 }
      d.on('hush', false); d.on('paused', false); await d.trail(sig)
      if (good && !sig.aborted) await praise(en.yes, amount(wayOf(did)), true)
    } else if (t) {
      const f = step === 'happen' ? plan.happen.flows : plan.change.choices[card]!
      t.fill(step === 'happen' ? stories[plan.story]!.start : HAVE[plan.change.goal]); t.cue(f); await t.run(2, sig)
      if (good && !sig.aborted) await praise(reason(f, wayOf(f)), amount(wayOf(f), plan.story), step === 'change')
    }
    if (sig.aborted) return
    if (good) return show({ phase: 'done' })
    notYet(); show({ mark: 'notyet' }); await speak(en.notYet, sig); if (sig.aborted) return
    if (d && step !== 'reason') d.setup(plan.guesses[step === 'guess0' ? 0 : 1]!.flows, 0.5)
    if (t && step === 'change') { t.cue(null); t.fill(HAVE[plan.change.goal]) }
    if (t && step === 'happen') t.fill(stories[plan.story]!.start)
    // Her turn again. The help and the question are said while she can already touch.
    show({ phase: 'ask', hint: misses > 1 })
    chatter(async (s) => { if (misses > 1) await speak(en.count, s, svg(goesIn()) + svg(goesOut())); await speak(task, s, taskPics) })
  }

  // ---------- touching the scene ----------
  const [what, setWhat] = useState(false), [tray, setTray] = useState(false)
  const lock = useRef<{ id: string; until: number } | null>(null), same = useRef({ key: '', time: 0, told: '' })
  const free = run.step === 'try' || run.step === 'yours' || run.step === 'look'
  // Go ends the play only while the words ask for her story. The words on screen decide, so button and words can never disagree.
  const telling = run.step === 'yours' && ui.line === en.story, told = useRef(false)
  const onHit = useCallback((id: HitId) => {
    const d = drum.current, t = tale.current; if (ui.phase === 'show') return
    if (d && free && ui.phase === 'play' && (id === 'left' || id === 'right' || (id === 'rain' && run.step === 'yours'))) {
      touched.current++; log(`touch ${id}`)
      if (run.step === 'look' && d.state.controls[id]) return d.play(`wheel-${id}`, 'wiggle')
      if (lock.current?.id === id && performance.now() < lock.current.until) { d.play(id === 'rain' ? 'cloud-1' : `wheel-${id}`, 'wiggle'); return pokeSound('duck') }
      const v = d.state.controls[id]!; pressSound(); d.set({ [id]: id === 'rain' ? (v + 1) % 3 : v ? 0 : 1 }); if (telling) chatter(home); return d.play('kid', 'hop')
    }
    if (QUIET.has(run.step) && ui.phase === 'ask') return
    pokeSound(id); const part = { duck: 'duckIn', cara: 'cara', flor: 'flor', kid: 'kid', left: 'wheel-left', right: 'wheel-right', rain: 'cloud-1' }[id]
    ;(d ?? t)?.play(part, id === 'left' || id === 'right' ? 'wiggle' : 'hop')
    if (d && free) for (const [who, side] of [['cara', 'left'], ['flor', 'right']] as const) if (id === who && !d.state.controls[side]) d.play(`wheel-${side}`, 'wiggle')
  }, [chatter, free, home, log, run.step, telling, ui.phase])

  // FIND 3 WAYS: a way counts when the water has really stayed the same for a moment.
  const ways = run.ways, away = useRef(false)
  useEffect(() => { away.current = what || tray; told.current = telling; if (now.current.step === 'yours') touched.current++ }, [what, tray, telling])
  useEffect(() => {
    const d = drum.current; if (run.step !== 'yours' || !d) return
    let quiet = 0, seen = touched.current, asked = 0, edge = false, spilling = false
    const lead = (line: string, pics: string) => chatter(async (s) => { await speak(line, s, pics); await home(s) })
    d.onTick = (_, dt) => {
      if (seen !== touched.current || away.current) { seen = touched.current; quiet = 0 } else quiet += dt
      // While she tells about her island, nobody talks. After a quiet while the goal comes back.
      if (told.current) { if (quiet > 18) { quiet = 0; chatter(home) } }
      else if (!away.current) {
        const at = d.edge
        if (at && !edge) { quiet = 0; spilling = true; chatter(async (s) => { await speak(at === 'full' ? en.spills : en.empty, s, at === 'full' ? pic('spill') : pic('out', 0)); if (!s.aborted) spilling = false; await home(s) }) }
        if (!at && spilling) { spilling = false; chatter(home) }
        edge = !!at
      }
      // A quiet while: show her a part she can touch. The first times soon, then rarely.
      if (!told.current && (quiet > [9, 11][asked]! || quiet > 20)) {
        // After three ways she may stop: Kislap only waves, and the go button glows.
        if (now.current.ways.length >= level.waysToFind) { quiet = 0; asked = 2; return wave() }
        const cloudy = asked % 2 === 1; quiet = 0; asked++
        d.play(cloudy ? 'cloud-1' : d.flows.in > d.flows.out && !d.state.controls.right ? 'wheel-right' : 'wheel-left', 'wiggle'); wave()
        lead(cloudy ? en.cloud : en.faucet, svg(cloudy ? shape.cloud() : shape.faucet()))
      }
      const c = d.state.controls, key = `${c.rain}-${c.left}-${c.right}`, s = same.current
      if (d.flows.in !== d.flows.out) { same.current = { key: '', time: 0, told: '' }; return d.hold(0) }
      if (s.key !== key) { same.current = { key, time: 0, told: '' }; return d.hold(0) }
      if (s.told === key) return
      s.time += dt; d.hold(s.time / 2.6)
      if (s.time < 2.6) return
      s.told = key; d.hold(0)
      const sig = stop.current?.signal; if (!sig || sig.aborted) return
      if (now.current.ways.includes(key)) { notYet(); return lead(en.oldWay, amount('same')) }
      const own = !(lock.current && performance.now() < lock.current.until)
      const n = act({ do: 'way', key }); onIdea(key, own); firefly(); d.play('duckIn', 'hop'); d.play('kid', 'hop')
      chatter(async (s) => { await (n.ways.length === level.waysToFind ? cheer : speak)(key === level.secret ? en.secret : en.newWay, s, wayPic(key)); if (n.ways.length === level.waysToFind && !s.aborted) tune(); await home(s) })
    }
    return () => { d.onTick = null }
  }, [run.step, scene, act, onIdea, speak, cheer, chatter, home, level, task, taskPics])
  const whatIf = (w: Level['whatIfs'][number]) => {
    setWhat(false); const d = drum.current; if (!d) return
    pressSound(); log(`what-if ${w.id}`); d.set(w.set, 0.5); d.setLine([0.5]); lock.current = { id: w.lock, until: performance.now() + 14000 }
    chatter(async (s) => { await speak(w.line, s, pic('guess')); await wait(4500, s); await speak(en.happened, s); await home(s) })
  }

  // An invitation after a quiet while. Kislap waves, never nags.
  useEffect(() => { const i = setInterval(() => { if (document.hidden) return; if (['ask', 'done', 'tell'].includes(ui.phase)) wave() }, 12000); return () => clearInterval(i) }, [ui.phase, run.step])

  // The picture of what she did shows the faucets that she really used.
  const mine = framesOf(run).at(-1)!, why = run.step === 'reason' ? askWhy(run.did ?? { in: 1, out: 1 }, run.seed) : null
  const cards: { html: string; kind: 'one' | 'stack'; label: string }[] = !asks ? [] : why ? why.choices.map((f, i) => ({ html: i === why.right ? flows(f.in, mine.l, mine.r) : flows(f.in, f.out > 0 ? 1 : 0, f.out > 1 ? 1 : 0), kind: 'one' as const, label: `${f.in} in, ${f.out} out` }))
    : run.step === 'change' ? plan.change.choices.map((f) => ({ html: pairCard(plan.story, f, costume, player.face), kind: 'stack' as const, label: `${f.in} in, ${f.out} out` }))
      : (run.step === 'happen' ? plan.happen : plan.guesses[run.step === 'guess0' ? 0 : 1]!).choices.map((w: Way) => ({ html: amount(w, isDrum ? 'drum' : plan.story), kind: 'one' as const, label: w }))
  const rightCard = question(level, run)?.right
  const part = PARTS.findIndex((p) => p.includes(run.step)), e = r.edge
  return <div ref={box} className={`app level ${r.tall ? 'tall' : ''} ${ui.phase === 'ask' ? 'asking' : ui.phase === 'done' ? 'done' : ''}`} data-step={run.step} data-phase={ui.phase} style={{ '--side': `${r.side}px`, '--bottom': `${r.bottom}px`, '--l': `${e.l}px`, '--r': `${e.r}px`, '--b': `${e.b}px` } as React.CSSProperties}>
    <Stage scene={scene} focus={focus} edge={e} night={night} svgRef={art} calm={(QUIET.has(run.step) && ui.phase !== 'show') || run.step === 'see'}
      hits={isDrum ? HITS : [['kid', 'You', 1090, 420, 230, 330]]} onHit={onHit} />
    {run.step === 'yours' && <Stickers view={size} edge={e} list={player.stickers} change={onStickers} />}
    <Tap id="leave" label="Back to the island" className="round quiet leave" on={() => { hush(); log('leave'); onLeave() }}><Art html={icon.home} /></Tap>
    {run.step !== 'yours' && <div className="dots" aria-hidden="true">{PARTS.map((p, i) => <i key={p[0]} className={i <= part ? 'on' : ''} />)}</div>}
    <Kislap on={() => hearAgain(ui.line, stop.current?.signal)} />
    {beside && <aside className="beside"><b>{besideHer.title}</b>{beside}</aside>}
    {ui.line && <div className="say" style={tray ? { visibility: 'hidden' } : undefined}><div>{ui.pics && <Art className="pics" html={ui.pics} />}<span>{ui.line}</span></div></div>}
    {ui.shapes.length > 0 && <div className={`words ${run.step}`}>{ui.shapes.map((s, i) => <Art key={i} className="word" html={s} />)}</div>}
    {asks && <div className="cards">{cards.map((c, i) => {
      // A card looks the same, right or not yet, until the scene has played.
      const now = run.tried.at(-1) === i && ui.phase === 'show', missed = run.tried.includes(i) && i !== rightCard && !(now && !ui.mark), off = missed || (ui.phase === 'done' && i !== rightCard)
      // Lying down, only the right card stays, with the go button below it.
      if (!r.tall && ui.phase === 'done' && i !== rightCard) return null
      return <Tap key={`${run.step}${i}`} id={`card-${i}`} label={c.label} disabled={ui.phase !== 'ask' || missed} on={() => void answer(i)}
        className={`card ${c.kind} ${off ? 'off' : ''} ${now ? 'picked' : ''} ${ui.hint && i === rightCard ? 'hint' : ''}`}>
        <Art html={c.html} />{ui.mark === 'right' && i === rightCard && <Mark kind="right" />}{missed && ui.phase !== 'done' && <Mark kind="notyet" />}</Tap>
    })}</div>}
    {run.step === 'yours' && <>
      <div className="slots" aria-hidden="true">{Array.from({ length: Math.max(level.waysToFind, ways.length) }, (_, i) => <Art key={i} className={`slot ${ways[i] ? 'lit' : ''} ${ways[i] === level.secret ? 'secret' : ''}`} html={svg(`<g transform="translate(50 46) scale(.62)">${kislap()}</g>`)} />)}</div>
      <div className="tools"><Tap id="what" label="What if?" className="round quiet" on={() => { setTray(false); setWhat(true) }}><Art html={pic('guess')} /></Tap>
        <Tap id="friends" label="Add friends" className="round quiet" on={() => setTray(!tray)}><Art html={svg(at(50, 56, STICKERS.frog!(), 0.6))} /></Tap>
        <Tap id="go" label="I am done" className="round go" on={() => { setTray(false); if (telling) return next(); chatter((s) => speak(en.story, s, svg(shape.talk()))) }}><Art html={telling ? svg(shape.talk()) : icon.go} /></Tap></div>
      {tray && <div className="tray">{Object.entries(STICKERS).map(([k, f]) => <Tap key={k} id={`add-${k}`} label={`Add ${k}`} on={() => { if (player.stickers.length < 8) { pressSound(); onStickers([...player.stickers, { k, ...freeSpot(box.current!, player.stickers, e), c: 0 }]) } setTray(false) }}><Art html={svg(at(50, 54, f(), 0.52))} /></Tap>)}</div>}
      {what && <div className="what" onPointerUp={(e) => { if (e.target === e.currentTarget) setWhat(false) }}>{level.whatIfs.map((w) => <Tap key={w.id} id={`if-${w.id}`} label={w.line} on={() => whatIf(w)}><Art html={w.id === 'dry' ? pic('in', 0) : w.id === 'wet' ? pic('in', 2) : bathPic()} /><span className="txt">{w.line}</span></Tap>)}</div>}
    </>}
    {ui.phase === 'tell' && <div className="acts"><Tap id="go" label="I said it" className="round go" on={() => void thank()}><Art html={svg(shape.talk())} /></Tap></div>}
    {ui.phase === 'done' && run.step !== 'yours' && <div className="acts">
      {run.step === 'see' && <Tap id="again" label="Watch again" className="round quiet" on={() => setTurn(turn + 1)}><Art html={icon.again} /></Tap>}
      <Tap id="go" label="Go on" className="round go" on={next}><Art html={icon.go} /></Tap></div>}
    <Art className="turn" html={icon.phone} />
  </div>
}

type Box = [number, number, number, number]
/** Places a new friend must never hide: the faucets, the cloud, the drum, her, and the two faces. */
const KEEP: Box[] = [[500, 400, 220, 190], [880, 400, 220, 190], [540, 70, 340, 210], [640, 250, 320, 400], [865, 70, 140, 260], [250, 470, 360, 330], [1040, 370, 215, 220],
  // The water that runs out of each faucet, with room for half a friend beside it.
  [560, 590, 80, 170], [964, 590, 150, 170]]
const inside = (x: number, y: number, [bx, by, w, h]: Box, m = 0) => x > bx - m && x < bx + w + m && y > by - m && y < by + h + m
const seenBox = (W: number, H: number, e: Edge): Box => { const { box, scale: k } = camera(DRUM_VIEW, W, H, e), [x, y, w, h] = box.split(' ').map(Number) as Box; return [x + e.l / k + 40, y + e.t / k + 40, w - (e.l + e.r) / k - 80, h - (e.t + e.b) / k - 60] }
const hold = (p: { x: number; y: number }, [x, y, w, h]: Box) => ({ x: Math.min(x + w, Math.max(x, p.x)), y: Math.min(y + h, Math.max(y, p.y)) })
/** Buttons, words and firefly slots: a friend must never hide under one of these. */
const wallsOf = (root: Element) => [...root.querySelectorAll('.tap,.say,.slots')].filter((e) => !e.closest('.tray')).map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height] as Box })
/** The nearest place to a finger that is not under a button. */
function clear(root: Element, x: number, y: number): [number, number] {
  const walls = wallsOf(root), W = root.clientWidth, H = root.clientHeight, free = (a: number, b: number) => a > 30 && b > 30 && a < W - 30 && b < H - 30 && !walls.some((w) => inside(a, b, w, 20))
  for (let r = 0; r < Math.max(W, H); r += 8) for (let i = 0; i < (r ? 24 : 1); i++) { const a = x + r * Math.cos((i * Math.PI) / 12), b = y + r * Math.sin((i * Math.PI) / 12); if (free(a, b)) return [a, b] }
  return [x, y]
}
/** Where a new friend appears: in sight, never under a button or the words, near the water, and apart from the others. */
function freeSpot(root: HTMLElement, list: Sticker[], edge: Edge) {
  const m = root.querySelector<SVGSVGElement>('svg.play')?.getScreenCTM()?.inverse(), W = root.clientWidth, H = root.clientHeight, view = seenBox(W, H, edge)
  const walls = wallsOf(root), others = list.map((s) => hold(s, view))
  let best = { x: 800, y: 690 }, top = -Infinity
  // First with room for its whole body, and only if there is none, for its middle.
  if (m) for (const gap of [72 / m.a, 20]) { if (top > -Infinity) break; for (let y = 34; y < H - 30; y += 12) for (let x = 34; x < W - 30; x += 12) {
    if (walls.some((b) => inside(x, y, b, gap))) continue
    const p = new DOMPoint(x, y).matrixTransform(m); if (!inside(p.x, p.y, view) || KEEP.some((b) => inside(p.x, p.y, b, 20))) continue
    const room = Math.min(150, ...others.map((o) => Math.hypot(o.x - p.x, o.y - p.y))), score = room * 10 - Math.abs(p.x - 800) * 0.2 - Math.abs(p.y - 700)
    if (score > top) { top = score; best = { x: Math.round(p.x), y: Math.round(p.y) } }
  } }
  return best
}
/** Friends she places on her lagoon. Drag one, or touch it and then touch where it should go. Each touch changes its colour. */
function Stickers({ view, edge, list, change }: { view: { w: number; h: number }; edge: Edge; list: Sticker[]; change: (s: Sticker[]) => void }) {
  const ref = useRef<SVGSVGElement>(null), grab = useRef<{ i: number; id: number; moved: boolean; sx: number; sy: number } | null>(null)
  const [live, setLive] = useState<{ i: number; x: number; y: number } | null>(null), [sel, setSel] = useState<number | null>(null)
  const { box } = camera(DRUM_VIEW, view.w, view.h, edge), sight = seenBox(view.w, view.h, edge)
  const spot = (e: React.PointerEvent, drop = false) => { const m = ref.current?.getScreenCTM(), root = ref.current?.closest('.level'); if (!m || !root) return { x: 800, y: 700 }; const [x, y] = drop ? clear(root, e.clientX, e.clientY) : [e.clientX, e.clientY], q = new DOMPoint(x, y).matrixTransform(m.inverse()); return hold(q, sight) }
  return <svg ref={ref} viewBox={box} className="hits stickers" style={{ pointerEvents: 'none' }}>
    {sel !== null && <rect x="-500" y="560" width="2700" height="600" fill="#fff" fillOpacity="0" style={{ pointerEvents: 'all' }} onPointerUp={(e) => { const q = spot(e, true), i = sel; setSel(null); change(list.map((s, j) => (j === i ? { ...s, ...q } : s))) }} />}
    {list.map((s, i) => { const p = live?.i === i ? live : hold(s, sight); return <g key={i} data-id={`sticker-${i}`} className="sticker" transform={`translate(${p.x} ${p.y})`} style={{ pointerEvents: 'all', filter: s.c ? `hue-rotate(${s.c * 60}deg)` : undefined }}
      onPointerDown={(e) => { if (grab.current) return; grab.current = { i, id: e.pointerId, moved: false, sx: e.clientX, sy: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { const g = grab.current; if (!g || g.id !== e.pointerId) return; if (g.moved || Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 14) { g.moved = true; setLive({ i, ...spot(e) }) } }}
      onPointerUp={(e) => { const g = grab.current; if (!g || g.id !== e.pointerId) return; grab.current = null; if (g.moved) { const q = spot(e, true); setLive(null); change(list.map((x, j) => (j === i ? { ...x, ...q } : x))) } else { pressSound(); setSel(i); change(list.map((x, j) => (j === i ? { ...x, c: (x.c + 1) % 6 } : x))) } }}
      onPointerCancel={() => { grab.current = null; setLive(null) }}>
      {sel === i && <circle r="86" fill="none" stroke="#fff6c2" strokeWidth="8" strokeDasharray="16 12" />}<circle r="96" fill="#fff" fillOpacity="0" /><g className="always" dangerouslySetInnerHTML={{ __html: STICKERS[s.k]?.() ?? '' }} /></g> })}
  </svg>
}
