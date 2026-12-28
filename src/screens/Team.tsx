// The bakery and every other place where things need each other. She takes one away, and sees what stops, step by step.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { best } from '../art/camera'
import { BAKERY_PLACES, bakeryHits, bakeryLand, bakeryScene, gonePic, partPic, stoppedPic, stopsPic, thenPic } from '../art/bakery'
import { crewDark, crewGap, crewGone, crewHits, crewPic, CREW_PLACES, crewScene, crewSign, crewStops, handsPic } from '../art/crew'
import { foundPic, pic } from '../art/words'
import { useRoom } from '../app/guard'
import { room } from '../app/room'
import { firefly, notYet, right as rightSound, press as pressSound, tune } from '../app/sound'
import { BakeryWorld, CrewWorld } from '../app/teams'
import { pokeSound, wave, type HitId, type Hits } from '../app/ui'
import { hush, wait } from '../app/voice'
import { answered, enough, question, teamPlanOf } from '../flow/run'
import { askGone, solves, stopped } from '../flow/team'
import { crews } from '../levels/crews'
import type { TeamLevel } from '../levels/types'
import { besideHer, en } from '../words/en'
import { leftToFind, Playground, PlayScreen, QUIET, usePlay, type Card, type LevelProps } from './play'

/** Who makes it: what Kislap points at when she touches the thing itself. */
const MAKER: Record<string, string> = { eggs: 'hen', dough: 'baker', cookies: 'oven' }
const CREW_STEPS = new Set(['place', 'happen', 'change', 'know'])

export function TeamScreen(props: LevelProps<TeamLevel>) {
  const { level, player, run, night, onIdea, onLeave, onJump, log } = props, talk = usePlay(props)
  const { key, ui, act, shower, speak, ask, cheer, chatter, quiet, begin, signal, latest } = talk
  const art = useRef<SVGSVGElement>(null), box = useRef<HTMLDivElement>(null)
  const bakery = useRef<BakeryWorld | null>(null), crew = useRef<CrewWorld | null>(null)
  const plan = useMemo(() => teamPlanOf(level, { ...run, step: 'why' }), [level, run.seed, run.used]) // eslint-disable-line react-hooks/exhaustive-deps -- a plan depends only on the seed and used stories
  const isBakery = !CREW_STEPS.has(run.step), costume = player.costume ?? 'raincoat', face = player.face
  const tale = crews[plan.story]!, all = useMemo(() => [...tale.chain, ...tale.free], [tale])
  const scene = useMemo(() => (isBakery ? bakeryScene(costume, face) : crewScene(tale.id, all.map((m) => m.id), costume, face)), [isBakery, tale, all, costume, face])
  /** The part she took away in level 3. An older save may not know it: then the first one that does what was asked. */
  const took = run.took && solves(level, plan.mission).includes(run.took) ? run.took : solves(level, plan.mission)[0]!
  const why = useMemo(() => askGone(level, plan.mission, took, run.seed), [level, plan.mission, took, run.seed])
  const asks = question(level, run) !== null, free = run.step === 'yours'
  const beside = run.step === 'tell' ? besideHer.team.tell : run.step === 'lesson' ? besideHer.team.lesson : ''
  const r = useRoom(box, { cards: asks || !!beside, tools: free, levels: true })
  // Everybody keeps the same place in every step, with cards on the screen or without. Alone at the end, she stands beside the pictures.
  const { stall, hall } = useMemo(() => { const e = room(r.w, r.h, { cards: true, levels: true }).edge; return { stall: best(BAKERY_PLACES, r.w, r.h, e), hall: run.step === 'know' ? CREW_PLACES[r.tall ? 1 : 0]! : best(CREW_PLACES, r.w, r.h, e) } }, [r, run.step])
  const here = useMemo(() => {
    if (!isBakery) return hall
    if (!free) return { name: stall.name, view: stall.view }
    // Upright, four lanterns stand beside each other. They get air at both sides, as far as a finger can spare it.
    const v = stall.wide, more = r.tall ? Math.min(100, Math.max(0, r.w / 0.331 - v.w)) : 0; return { name: stall.name, view: { ...v, x: v.x - more / 2, w: v.w + more } }
  }, [isBakery, stall, hall, free, r])
  const land = useMemo(() => (isBakery ? bakeryLand(here) : ''), [isBakery, here])

  useLayoutEffect(() => {
    const e = art.current; if (!e) return
    if (isBakery) { const w = new BakeryWorld(e, level); bakery.current = w; crew.current = null; return () => w.destroy() }
    const w = new CrewWorld(e, (what) => crewSign(tale.id, what, costume, face)); crew.current = w; bakery.current = null; return () => w.destroy()
  }, [scene, isBakery, level, tale, costume, face])
  // The phone turned: everybody goes to their new place, and the game goes on.
  useLayoutEffect(() => { bakery.current?.arrange(stall); crew.current?.arrange(hall) }, [scene, isBakery, level, tale, costume, face, stall, hall])

  const see = useCallback((id: string, how: 'works' | 'off' | 'gone' | 'lacks' = 'works') => (how === 'lacks' ? crewDark(tale.id, id, costume, face, true) : { works: crewPic, off: crewDark, gone: crewGone }[how](tale.id, id, costume, face)), [tale, costume, face])
  /** What must go on while she stops the rest: the last thing that is made before it. */
  const keep = level.made.filter((id) => !plan.mission.stop.includes(id)).at(-1)
  /** The whole goal as pictures: what stops is dark, and what must stay is lit. */
  const goal = keep ? stoppedPic(plan.mission.stop[0]!) + partPic(keep) : plan.mission.stop.map(stoppedPic).join('')
  /** What she is asked to do now. It always comes back after a hint, so the goal never disappears. */
  const [task, taskPics] = useMemo((): [string, string] => {
    switch (run.step) {
      case 'guess0': case 'guess1': return [en.team.stops, pic('guess') + stopsPic]
      case 'happen': return [en.team.stops, pic('guess') + crewStops]
      case 'try': return [plan.mission.task, goal]
      case 'tell': return [plan.mission.tell, pic('guess') + thenPic + stoppedPic(plan.mission.stop[0]!)]
      case 'reason': return [en.why, pic('guess') + thenPic + stoppedPic(plan.mission.stop[0]!)]
      case 'change': return [en.team.missing, pic('guess') + crewGap]
      default: return [en.team.yours, stoppedPic('cookies')]
    }
  }, [run.step, plan.mission, goal])
  /** "No driver, no ride, so no beach." */
  const tail = see(tale.chain[0].id, 'gone') + see(tale.chain[1].id, 'off') + thenPic + see(tale.chain[2].id, 'off')
  const home = useCallback((s: AbortSignal) => speak(leftToFind(level, latest().ways, task), s, enough(level, latest()) ? foundPic(latest().ways.length) : taskPics), [level, latest, speak, task, taskPics])
  /** The same three steps as the words: "No hen, no eggs, so no cookies." */
  const chain = useCallback((id: string) => { const path = stopped(level, id); return gonePic(id) + (path.length > 1 ? stoppedPic(path[0]!) : '') + thenPic + stoppedPic(path.at(-1)!) }, [level])

  // ---------- what her hands do ----------
  /** Counts every touch that did something, so a hint waits until she has been still for a while. */
  const touched = useRef(0), live = useRef(new Set<string>()), away = useRef(false)
  /** What she touched, in order, or the "What if" card she picked. */
  const taps = useRef<{ id: string; line?: string }[]>([])
  /** Waits for her. After a quiet while it shows what she can do, again and again, but never does it for her. */
  const until = useCallback(async (there: () => boolean, nudge: () => void, sig: AbortSignal) => {
    let idle = 0, n = touched.current
    while (!sig.aborted && !there()) { await wait(100, sig); idle = n !== touched.current || away.current ? 0 : idle + 100; n = touched.current; if (idle > 9000 && !sig.aborted) { idle = 0; wave(); nudge() } }
  }, [])

  // Each step has a small script. Leaving the step stops it at once.
  useEffect(() => {
    const ac = begin(), sig = ac.signal, show = shower(sig), b = bakery.current, t = crew.current, step = run.step, me = latest()
    const done = () => show({ phase: 'done' }), over = answered(level, me), m = plan.mission, w = level.look
    live.current = new Set(); taps.current = []
    /** The next thing she touches. */
    const next = async (nudge: () => void) => { await until(() => taps.current.length > 0, nudge, sig); return taps.current.shift() ?? { id: '' } }
    const go = async () => {
      b?.point(null)
      if (step === 'why' && b) {
        // The bakery is built up in front of her: who is there, and what each one makes.
        const [name, eggs, dough, cookies, what] = level.why.map((x) => x.line) as [string, string, string, string, string]
        b.fresh(); await speak(name, sig, partPic('cookies')); if (sig.aborted) return
        await Promise.all([speak(eggs, sig, partPic('hen') + thenPic + partPic('eggs')), b.make('eggs', sig)]); if (sig.aborted) return
        await Promise.all([speak(dough, sig, partPic('eggs') + partPic('water') + partPic('baker') + thenPic + partPic('dough')), b.make('dough', sig)]); if (sig.aborted) return
        await Promise.all([speak(cookies, sig, partPic('oven') + thenPic + partPic('cookies')), b.make('cookies', sig)]); if (sig.aborted) return
        done(); await speak(what, sig, pic('guess'))
      } else if (step === 'look' && b) {
        // She takes something away herself. Nothing needs it, so nothing stops. And it comes back.
        const lamp = level.extra; b.setup(); live.current = new Set([lamp]); show({ phase: 'play' })
        const point = (line: string, pics: string) => () => { b.point(lamp); chatter((s) => speak(line, s, pics)) }
        point(w.lamp, partPic(lamp))(); await next(point(w.lamp, partPic(lamp))); if (sig.aborted) return
        live.current = new Set(); quiet(); b.point(null); show({ phase: 'watch' }); await b.take(lamp, sig)
        await Promise.all([speak(w.still, sig, gonePic(lamp) + partPic('cookies')), b.well(level.made, sig)]); if (sig.aborted) return
        live.current = new Set([lamp]); show({ phase: 'play' }); point(w.back, gonePic(lamp))(); await next(point(w.back, gonePic(lamp))); if (sig.aborted) return
        live.current = new Set(); quiet(); b.point(null); await b.back(sig); if (sig.aborted) return
        done(); await speak(w.job, sig, pic('guess'))
      } else if ((step === 'guess0' || step === 'guess1') && b) {
        const q = plan.guesses[step === 'guess0' ? 0 : 1]
        b.setup(q.away, over)
        if (over) { show({ line: level.so[q.away]!, pics: chain(q.away), mark: 'right' }); return done() }
        // First what is gone, then the question. She may answer at any time.
        show({ phase: 'ask' }); chatter(async (s) => { await speak(level.away[q.away]!, s, gonePic(q.away)); await ask(task, s, taskPics) })
      } else if (step === 'try' && b) {
        b.setup(); live.current = new Set(level.parts); show({ phase: 'play' })
        // Kislap shows how to take one away, first with those that do not do what was asked, so this never gives it away.
        const good = solves(level, m), order = [...level.parts.filter((id) => !good.includes(id)), ...good]
        let hint = 0
        const nudge = () => { const id = order[hint++ % order.length]!; b.point(id); chatter(async (s) => { await speak(en.team.take, s, partPic(id)); await speak(task, s, taskPics) }) }
        chatter(async (s) => { await speak(m.need, s, m.stop.length > 1 ? stoppedPic(m.stop[0]!) : partPic('cookies')); await speak(task, s, taskPics); await speak(en.team.take, s, partPic(order[0]!)) })
        let mine = ''
        for (;;) {
          const { id } = await next(nudge); if (sig.aborted) return
          quiet(); b.point(null)
          if (id === b.gone) { await b.back(sig); if (sig.aborted) return; chatter((s) => speak(task, s, taskPics)); continue }
          await b.take(id, sig); if (sig.aborted) return
          if (good.includes(id)) { mine = id; break }
          // Not what was asked: she sees and hears what this one does stop. Then Kislap points at the thing that is not as it should be.
          const off = stopped(level, id), wrong = keep && off.includes(keep) ? keep : m.stop.find((x) => !off.includes(x))!
          chatter(async (s) => { await speak(level.so[id]!, s, chain(id)); if (s.aborted) return; b.point(wrong); b.play(wrong, 'wiggle'); await speak(task, s, taskPics) })
        }
        live.current = new Set(); show({ phase: 'watch' }); rightSound(); b.play('kid', 'hop'); await cheer(m.got, sig, goal); if (sig.aborted) return
        // And she makes it whole again.
        live.current = new Set([mine]); show({ phase: 'play' }); const point = () => { b.point(mine); chatter((s) => speak(w.back, s, gonePic(mine))) }
        point(); await next(point); if (sig.aborted) return
        live.current = new Set(); quiet(); b.point(null); show({ phase: 'watch' }); await b.back(sig); if (sig.aborted) return
        await speak(en.team.works, sig, partPic('cookies')); if (!sig.aborted) act({ do: 'did', took: mine })
      } else if (step === 'see' && b) {
        b.setup(); await speak(en.look, sig, partPic(took)); if (sig.aborted) return
        await Promise.all([b.take(took, sig, 1150), speak(level.away[took]!, sig, gonePic(took))]); if (sig.aborted) return
        done(); await speak(level.so[took]!, sig, chain(took))
      } else if (step === 'tell' && b) {
        b.setup(took, true); await speak(task, sig, taskPics); show({ phase: 'tell' })
      } else if (step === 'reason' && b) {
        // She sees only what stopped. Who is gone is covered, so she must think back.
        b.setup(took, true); b.hide(!over)
        if (over) { show({ line: en.yes, pics: chain(took), mark: 'right' }); return done() }
        show({ phase: 'ask' }); chatter((s) => ask(task, s, taskPics))
      } else if (step === 'lesson' && b) {
        // Now the app explains what she did: what was gone, and who needed it. Then the one idea behind it.
        b.setup(took, true); await speak(level.was[took]!, sig, chain(took)); if (sig.aborted) return
        await Promise.all([b.back(sig, 600), speak(en.team.works, sig, partPic(took) + thenPic + partPic('cookies'))]); if (sig.aborted) return
        await Promise.all([speak(en.team.all, sig, level.parts.slice(0, 3).map(partPic).join('')), b.well(level.parts, sig)]); if (sig.aborted) return
        done(); await Promise.all([b.take(level.first, sig, 700), speak(level.phrase, sig, chain(level.first))])
      } else if (step === 'place' && t) {
        // Another place with the same shape. She opens the lanterns one by one, and the arrows say who carries whom.
        t.setup(0); t.play('kid', 'hop'); await speak(tale.line, sig, see(tale.chain[1].id)); if (sig.aborted) return
        show({ phase: 'play' })
        for (const i of [0, 1, 2] as const) {
          const invite = () => { t.shake(i); chatter((s) => speak(en.loop.lantern, s, pic('guess'))) }
          live.current = new Set([`l${i}`]); t.focus(i); if (!i) invite()
          await next(invite); if (sig.aborted) return
          quiet(); live.current = new Set(); if (i) await t.link(i === 1 ? 0 : 1, sig, 500); if (sig.aborted) return
          t.open(i); if (i < 2) chatter((s) => speak(tale.chain[i]!.line, s, see(tale.chain[i]!.id)))
        }
        show({ phase: 'watch' }); await speak(tale.chain[2].line, sig, see(tale.chain[2].id))
        // The last two open by themselves: no arrow goes to them.
        for (const i of [0, 1] as const) { if (sig.aborted) return; t.focus(3 + i); t.open(3 + i); await speak(tale.free[i].line, sig, see(tale.free[i].id)) }
        if (sig.aborted) return
        t.focus(null); done()
      } else if (step === 'happen' && t) {
        const first = tale.chain[0].id
        t.setup(5, 'l0', over)
        if (over) { show({ line: tale.so, pics: tail, mark: 'right' }); return done() }
        show({ phase: 'ask' }); chatter(async (s) => { await speak(tale.away, s, see(first, 'gone')); await ask(task, s, taskPics) })
      } else if (step === 'change' && t) {
        if (over) { t.setup(5); show({ line: en.team.works, pics: see(tale.chain[1].id), mark: 'right' }); return done() }
        t.wait(tale.help === 'gymnast'); t.stop('gap'); show({ phase: 'ask' }); chatter(async (s) => { await speak(tale.back, s, see(tale.chain[0].id) + see(tale.chain[1].id, 'lacks')); await ask(task, s, taskPics) })
      } else if (step === 'know' && t) {
        t.bare(); show({ shapes: [partPic('hen') + thenPic + partPic('eggs'), see(tale.chain[0].id) + thenPic + see(tale.chain[1].id)] }); await speak(en.team.like, sig)
        const got: string[] = [], what = [gonePic('hen') + thenPic + stoppedPic('eggs'), see(tale.chain[0].id, 'gone') + thenPic + see(tale.chain[1].id, 'off'), handsPic(costume, face) + thenPic + handsPic(costume, face, false)]
        for (const [i, l] of en.team.know.entries()) { if (sig.aborted) return; got.push(what[i]!); show({ shapes: [...got] })
          // The last line is something to do, so she may go on whenever she likes.
          if (i === 2) { t.play('kid', 'hop'); done() }
          await speak(l, sig) }
        if (!sig.aborted) tune()
      } else if (step === 'yours' && b) {
        // Everything is hers now. A way counts when the cookies have really stopped.
        b.setup(); b.wood(true, me.ways.includes('wood')); const ids = [...level.parts, 'wood', level.extra]; live.current = new Set(ids); show({ phase: 'play' })
        /** What a "What if" card has shown her. She still does it herself, but the idea was the card's. */
        const shown = new Set<string>()
        let asked = 0
        /** Something whose turn has not come yet. */
        const lead = async (s: AbortSignal) => { const { ways } = latest(), left = level.help.filter((id) => !ways.includes(id)); if (enough(level, latest()) || !left.length || s.aborted) return; const id = left[asked++ % left.length]!; b.point(id); b.play(id, 'wiggle'); await speak(en.team.take, s, partPic(id)) }
        const nudge = () => { if (!enough(level, latest())) chatter(async (s) => { await lead(s); await home(s) }) }
        // First what they do together, then what she can do.
        chatter(async (s) => { if (!me.ways.length) await speak(en.team.all, s, partPic('hen') + partPic('water') + partPic('oven') + partPic('cookies')); await home(s); await lead(s) })
        while (!sig.aborted) {
          const { id, line } = await next(nudge); if (sig.aborted) return
          quiet(); b.point(null)
          if (line) {
            shown.add(id); if (b.gone) await b.back(sig); if (sig.aborted) return
            b.point(id); b.play(id, 'wiggle'); chatter(async (s) => { await speak(line, s, partPic(id) + pic('guess')); await speak(en.team.take, s, partPic(id)); await home(s) }); continue
          }
          if (id === b.gone) { await b.back(sig); if (sig.aborted) return; chatter(home); continue }
          await b.take(id, sig); if (sig.aborted) return
          if (id === level.extra) { chatter(async (s) => { await speak(w.still, s, gonePic(id) + partPic('cookies')); await home(s) }); continue }
          const so = level.so[id]!, pics = chain(id)
          if (latest().ways.includes(id)) { notYet(); chatter(async (s) => { await speak(so, s, pics); await speak(en.oldWay, s, pics); await home(s) }); continue }
          const whole = act({ do: 'way', key: id }).ways.length === level.waysToFind
          onIdea(id, !shown.has(id)); firefly(); b.play('kid', 'hop')
          chatter(async (s) => { await speak(so, s, pics); await (whole ? cheer : speak)(id === level.secret ? en.team.secret : en.newWay, s, gonePic(id)); if (whole && !s.aborted) { tune(); await speak(en.team.know[0]!, s, pics) } await home(s) })
        }
      }
    }
    void go()
    return () => { ac.abort(); hush() }
  }, [run.step, key, scene, level, plan, tale, took, goal, act, shower, speak, ask, cheer, chatter, quiet, begin, latest, home, until, see, chain, tail, keep, task, taskPics, onIdea, costume, face])

  const thank = () => void talk.thank(() => { bakery.current?.play('kid', 'hop') })

  const answer = async (card: number) => {
    const sig = signal(), b = bakery.current, t = crew.current
    if (ui.phase !== 'ask' || !sig || sig.aborted || latest().tried.includes(card)) return
    quiet(); pressSound(); log(`answer ${run.step} ${card}`)
    const q = question(level, latest())!, step = run.step, good = card === q.right, show = shower(sig)
    show({ phase: 'show', line: task, pics: taskPics, mark: undefined, hint: false })
    const misses = act({ do: 'answer', card }).tried.filter((c) => c !== q.right).length
    const praise = async (line: string, pics: string, big = false) => { rightSound(); show({ mark: 'right' }); await (big ? cheer : speak)(line, sig, pics) }
    // Show first, mark second: she sees with her own eyes what stops, before the mark appears.
    let back = () => { /* the picture as it was before her answer */ }, hint = en.team.follow
    if (b && (step === 'guess0' || step === 'guess1')) {
      const { away: gone, choices } = plan.guesses[step === 'guess0' ? 0 : 1]; back = () => b.setup(gone)
      await b.take(gone, sig); if (sig.aborted) return
      if (good) await praise(level.so[gone]!, chain(gone)); else { b.play(choices[card]!, 'hop'); await wait(700, sig) }
    } else if (b && step === 'reason') {
      // Her picture comes to life: does this one stop the same things?
      back = () => { b.setup(took, true); b.hide(true) }; hint = level.away[took]!
      b.setup(); await b.take(why.choices[card]!, sig); await wait(300, sig)
      if (good && !sig.aborted) await praise(en.yes, chain(took), true)
    } else if (t && step === 'happen') {
      back = () => t.setup(5, 'l0'); await t.take('l0', sig); if (sig.aborted) return
      if (good) await praise(tale.so, tail); else { t.shake(all.findIndex((x) => x.id === plan.happen.choices[card])); await wait(700, sig) }
    } else if (t) {
      back = () => { t.wait(tale.help === 'gymnast'); t.stop('gap') }; hint = tale.back
      t.stop(plan.change.choices[card]!); await wait(1100, sig)
      if (good && !sig.aborted) { t.stop(null); await t.go(sig); if (!sig.aborted) await praise(en.team.works, see(tale.chain[1].id), true) } else { t.shake(1); await wait(700, sig) }
    }
    if (sig.aborted) return
    if (good) return show({ phase: 'done' })
    notYet(); show({ mark: 'notyet' }); await speak(en.notYet, sig); if (sig.aborted) return
    back()
    // Her turn again. The help and the question are said while she can already touch.
    show({ phase: 'ask', hint: misses > 1 }); chatter(async (s) => { if (misses > 1) await speak(hint, s, pic('guess')); await ask(task, s, taskPics) })
  }

  // ---------- touching the scene ----------
  const [what, setWhat] = useState(false)
  const telling = free && ui.line === en.story
  useEffect(() => { away.current = what || telling; touched.current++ }, [what, telling])
  const onHit = useCallback((id: HitId) => {
    const b = bakery.current, t = crew.current; if (ui.phase === 'show') return
    if (ui.phase === 'play' && live.current.has(id)) {
      // The arrows are still being followed, or she has already touched one: this one waits for her next touch.
      if (b?.busy || taps.current.length) { b?.play(id, 'wiggle'); return pokeSound('duck') }
      touched.current++; log(`touch ${id}`); pressSound(); if (telling) chatter(home)
      taps.current.push({ id }); return
    }
    if (QUIET.has(run.step) && ui.phase === 'ask') return
    pokeSound(id); if (t) return t.shake(Number(id.slice(1)))
    if (id !== b?.gone) b?.play(id, 'hop')
    // She cannot take away what is made, only what makes it. So a touch on the cookies gets an answer, and not only a hop.
    const maker = MAKER[id]; if (run.step === 'yours' && ui.phase === 'play' && b && maker && !b.busy && !b.gone) { touched.current++; chatter(async (s) => { b.point(maker); b.play(maker, 'wiggle'); await speak(en.team.from[id]!, s, partPic(maker) + thenPic + partPic(id)); await home(s) }) }
  }, [chatter, home, log, run.step, speak, telling, ui.phase])
  const whatIf = async (w: TeamLevel['whatIfs'][number]) => {
    setWhat(false); const b = bakery.current, sig = signal(); if (!b || !sig) return
    pressSound(); log(`what-if ${w.id}`)
    // The arrows may still be followed. That ends first, and then her card counts.
    while (b.busy && !sig.aborted) await wait(100, sig)
    if (!sig.aborted) taps.current.push({ id: w.lock, line: w.line })
  }

  /** A right answer to "What will stop too?" is shown as it is now: dark and empty, never as if it still went on. */
  const over = asks && run.step !== 'reason' && run.step !== 'change' && (ui.mark === 'right' || (ui.phase === 'done' && answered(level, run))) ? question(level, run)!.right : -1
  const cards: Card[] = !asks ? [] : run.step === 'reason' ? why.choices.map((id) => ({ html: gonePic(id), kind: 'one' as const, say: [en.team.none[id]!] }))
    : run.step === 'happen' ? plan.happen.choices.map((id, i) => ({ html: see(id, i === over ? 'off' : 'works'), kind: 'scene' as const, say: [all.find((x) => x.id === id)!.name] }))
      : run.step === 'change' ? plan.change.choices.map((id) => ({ html: see(id), kind: 'scene' as const, say: [id === tale.chain[0].id ? tale.chain[0].name : en.team.things[id]!] }))
        : plan.guesses[run.step === 'guess0' ? 0 : 1].choices.map((id, i) => ({ html: (i === over ? stoppedPic : partPic)(id), kind: 'one' as const, say: [en.team.things[id]!] }))
  const hits = useMemo((): Hits => (isBakery ? bakeryHits(stall, free) : run.step === 'place' ? crewHits(hall) : []), [isBakery, stall, hall, free, run.step])
  return <PlayScreen {...{ box, art, room: r, here, scene, land, hits, night, talk, level, player, run, beside, cards, onHit, onJump, onLeave, log }} calm={QUIET.has(run.step) && ui.phase !== 'show'} right={question(level, run)?.right} onAnswer={(i) => void answer(i)} onThank={thank} replay={run.step === 'see'}>
    {free && <Playground {...{ level, talk, run, telling }} note={besideHer.team.yours} whatIf={(w) => void whatIf(w)} open={what} setOpen={setWhat} picture={(id) => gonePic(id)} />}
  </PlayScreen>
}
