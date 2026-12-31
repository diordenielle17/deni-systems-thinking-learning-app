// Goat hill and every other circle: each moment makes the next one, and the last one makes the first one again.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { best, camera } from '../art/camera'
import { HILL_PLACES, hillHits, hillLand, hillScene, type HillWho } from '../art/hill'
import { corner, gatePic, LANTERN, momentPic, RING_PLACES, ringHits, ringLine, ringScene, ringWord, sunPic, thingPic, type RingPlace } from '../art/ring'
import { foundPic, pic, svg } from '../art/words'
import { useRoom } from '../app/guard'
import { HillWorld, RingWorld } from '../app/loops'
import type { Room } from '../app/room'
import { firefly, notYet, right as rightSound, press as pressSound, tune } from '../app/sound'
import { pokeSound, wave, type HitId, type Hits } from '../app/ui'
import { hush, wait } from '../app/voice'
import { after, askCause, causeOf, helpHill, keyOf, still } from '../flow/loop'
import { answered, enough, loopPlanOf, question } from '../flow/run'
import { tales } from '../levels/tales'
import type { LoopLevel, Moment } from '../levels/types'
import { besideHer, en } from '../words/en'
import { leftToFind, Playground, PlayScreen, QUIET, usePlay, type Card, type LevelProps } from './play'

const HILL_STEPS = new Set(['why', 'look', 'guess0', 'guess1', 'try', 'tell', 'reason', 'yours'])
const link = svg('<path d="M12 41H44V24L74 50L44 76V59H12Z" fill="#ffd23f" stroke="#0f2f38" stroke-width="6" stroke-linejoin="round"/>', '0 0 86 100').replace('<svg', '<svg class="chain"')
const same = svg('<path d="M14 38H54M14 62H54" fill="none" stroke="#0f2f38" stroke-width="9" stroke-linecap="round"/>', '0 0 68 100')

export function LoopScreen(props: LevelProps<LoopLevel>) {
  const { level, player, run, night, onIdea, onLeave, onJump, log } = props, talk = usePlay(props)
  const { key, ui, act, shower, speak, ask, cheer, chatter, quiet, begin, signal, latest } = talk
  const art = useRef<SVGSVGElement>(null), box = useRef<HTMLDivElement>(null)
  const [far, setFar] = useState(false), hill = useRef<HillWorld | null>(null), rings = useRef<RingWorld | null>(null)
  const plan = useMemo(() => loopPlanOf(level, { ...run, step: 'why' }), [level, run.seed, run.used]) // eslint-disable-line react-hooks/exhaustive-deps -- a plan depends only on the seed and used stories
  const isHill = HILL_STEPS.has(run.step), costume = player.costume ?? 'raincoat', face = player.face
  // The circle of the hill itself, or of the new story.
  const story = run.step === 'see' || run.step === 'lesson' ? 'hill' : plan.story, first: Moment = story === 'hill' ? 0 : plan.start
  const scene = useMemo(() => (isHill ? hillScene(costume, face) : ringScene(story, first, costume, face)), [isHill, story, first, costume, face])
  /** The moment at which level 1 begins. */
  const opening = after(after(plan.guesses[0].from))
  const why = useMemo(() => askCause(plan.mission, run.seed), [plan.mission, run.seed])
  const asks = question(level, run) !== null
  const beside = run.step === 'tell' ? besideHer.loop.tell : run.step === 'lesson' ? besideHer.loop.lesson : ''
  const r = useRoom(box, { cards: asks || !!beside, tools: run.step === 'yours', levels: true })
  const meadow = best(HILL_PLACES, r.w, r.h, r.edge), circle = best(RING_PLACES, r.w, r.h, r.edge), here = isHill ? meadow : circle
  const land = useMemo(() => (isHill ? hillLand(meadow) : ''), [isHill, meadow])

  useLayoutEffect(() => {
    const e = art.current; if (!e) return
    if (isHill) { const w = new HillWorld(e, level); hill.current = w; rings.current = null; w.moved = setFar; setFar(w.moment > 1); return () => w.destroy() }
    const w = new RingWorld(e); rings.current = w; hill.current = null; return () => w.destroy()
  }, [scene, isHill, level])
  // The phone turned: everyone walks to their new place, and the day goes on.
  useLayoutEffect(() => { hill.current?.arrange(meadow); rings.current?.arrange(circle) }, [scene, isHill, level, meadow, circle])

  const see = useCallback((m: Moment, shut = false) => momentPic('hill', m, costume, face, shut), [costume, face])
  const seen = useCallback((m: Moment) => momentPic(plan.story, m, costume, face), [plan.story, costume, face])
  /** What she is asked to do now. It always comes back after a hint, so the goal never disappears. */
  const [task, taskPics] = useMemo((): [string, string] => {
    switch (run.step) {
      case 'guess0': case 'guess1': case 'happen': return [en.loop.next, pic('guess')]
      case 'try': return [plan.mission.task, see(plan.mission.goal)]
      case 'see': return [en.loop.join, ringWord()]
      case 'tell': return [plan.mission.tell, pic('guess') + link + see(plan.mission.goal)]
      case 'reason': return [en.why, pic('guess') + link + see(plan.mission.goal)]
      case 'change': return [en.loop.stuck, ringWord(true)]
      default: return [en.loop.yours, ringWord(true)]
    }
  }, [run.step, plan.mission, see])
  const home = useCallback((s: AbortSignal) => { const { ways } = latest(); return speak(leftToFind(level, ways, task), s, ways.length < level.waysToFind ? taskPics : foundPic(ways.length)) }, [level, latest, speak, task, taskPics])

  // ---------- what her hands do ----------
  /** Counts every touch that did something, so a hint waits until she has been still for a while. */
  const touched = useRef(0), suns = useRef(0), changes = useRef<HillWho[]>([]), opened = useRef(0), joined = useRef(false), live = useRef(new Set<string>()), away = useRef(false)
  /** What a "What if" card has set: it holds for a while. The idea is the card's until she changes that thing herself. */
  const lock = useRef<{ id: string; until: number; hers: boolean } | null>(null)
  /** Waits for her. After a quiet while it shows what she can do, again and again, but never does it for her. */
  const until = useCallback(async (there: () => boolean, nudge: () => void, sig: AbortSignal) => {
    let idle = 0, n = touched.current
    while (!sig.aborted && !there()) { await wait(100, sig); idle = n !== touched.current || away.current ? 0 : idle + 100; n = touched.current; if (idle > 9000 && !sig.aborted) { idle = 0; wave(); nudge() } }
  }, [])

  // Each step has a small script. Leaving the step stops it at once.
  useEffect(() => {
    const ac = begin(), sig = ac.signal, show = shower(sig), d = hill.current, t = rings.current, step = run.step, me = latest()
    const done = () => show({ phase: 'done' }), over = answered(level, me), m = plan.mission, w = level.look
    live.current = new Set(); joined.current = false; opened.current = 0
    const go = async () => {
      d?.point(null)
      if (step === 'why' && d) {
        // The goat eats, and the grass is gone. It looks like the end.
        // In a later play it starts somewhere else: always two moments before the first question, so nothing that she has to find out is shown.
        const s = opening, n = after(s), [a, b, c, e] = level.why.map((x) => x.line) as [string, string, string, string]
        d.setup(s); d.play('goat', 'hop'); await speak(a, sig, see(s)); if (sig.aborted) return
        await Promise.all([s ? speak(level.links[s], sig, see(n)) : speak(b, sig, see(0)), d.day(sig)]); if (sig.aborted) return
        d.play(s % 2 ? 'goat' : 'grass', 'hop'); await speak(s ? level.moments[n] : c, sig, see(n)); if (sig.aborted) return
        d.play('kid', 'hop'); done(); await speak(e, sig, pic('guess'))
      } else if (step === 'look' && d) {
        // She makes the next day come herself.
        const s = after(opening); d.setup(s); live.current = new Set(['sun']); show({ phase: 'play' })
        const point = () => { d.point('sun'); chatter((s) => speak(w.sun, s, sunPic)) }, n = suns.current
        point(); await until(() => suns.current > n, point, sig); if (sig.aborted) return
        live.current = new Set(); quiet(); d.point(null); show({ phase: 'watch' })
        await Promise.all([d.day(sig), speak(level.links[s], sig, see(after(s)))]); if (sig.aborted) return
        done(); await speak(w.job, sig, pic('guess'))
      } else if ((step === 'guess0' || step === 'guess1') && d) {
        const q = plan.guesses[step === 'guess0' ? 0 : 1]!, to = after(q.from)
        d.setup(over ? to : q.from)
        if (over) { show({ line: level.links[q.from], pics: see(to), mark: 'right' }); return done() }
        // First what is there now, then the question. She may answer at any time.
        show({ phase: 'ask' }); chatter(async (s) => { await speak(level.moments[q.from], s, see(q.from)); await ask(task, s, taskPics) })
      } else if (step === 'try' && d) {
        d.setup(m.start); show({ phase: 'play' })
        const sunny = async () => { const n = suns.current; await until(() => suns.current > n, () => { d.point(d.gate || !live.current.has('gate') ? 'sun' : 'gate'); chatter(async (s) => { await speak(d.gate || !live.current.has('gate') ? en.loop.sunAgain : en.loop.gate, s, d.gate || !live.current.has('gate') ? sunPic : gatePic(true)); if (live.current.has('gate')) await speak(task, s, taskPics) }) }, sig); quiet(); d.point(null) }
        // One: she closes the gate, and hears why.
        live.current = new Set(['gate']); d.point('gate')
        const need = () => { d.point('gate'); d.play('gate', 'wiggle'); chatter((s) => speak(m.need, s, gatePic(true))) }
        need(); await until(() => !d.gate, need, sig); if (sig.aborted) return
        // Two: the days go on, and at last nothing changes any more.
        live.current = new Set(['sun']); quiet(); d.point('sun'); chatter((s) => speak(w.sun, s, sunPic))
        for (;;) {
          await sunny(); if (sig.aborted) return
          const was = d.moment; await d.day(sig); if (sig.aborted) return
          if (d.moment === was) break
          chatter(async (s) => { await speak(level.links[was], s, see(d.moment)); if (s.aborted) return; d.point('sun'); await speak(en.loop.sunAgain, s, sunPic) })
        }
        live.current = new Set(); show({ phase: 'watch' }); await speak(m.stopped, sig, see(d.moment, true)); if (sig.aborted) return
        // Three: she repairs the circle.
        live.current = new Set(['gate', 'sun']); show({ phase: 'play' }); chatter((s) => speak(task, s, taskPics))
        while (d.moment !== m.goal) {
          await sunny(); if (sig.aborted) return
          const was = d.moment; await d.day(sig); if (sig.aborted) return
          if (d.moment === m.goal) break
          const stuck = d.moment === was
          chatter(async (s) => { if (stuck) d.point('gate'); await speak(stuck ? m.stopped : level.links[was], s, see(d.moment, !d.gate)); await speak(task, s, taskPics) })
        }
        live.current = new Set(); quiet(); show({ phase: 'watch' }); rightSound(); d.play('goat', 'hop'); d.play('kid', 'hop')
        await cheer(m.got, sig, see(m.goal)); if (!sig.aborted) act({ do: 'did' })
      } else if (step === 'see' && t) {
        // The four moments, one after the other. The last arrow is missing: she draws it with her finger.
        t.setup(true, 1, 1)
        for (const i of [0, 1, 2] as const) { t.focus(i); await Promise.all([i ? speak(level.links[i], sig, see((i + 1) as Moment)) : speak(en.loop.each, sig, ringWord()), t.link(i, sig, 1100).then(() => { if (!sig.aborted) t.open(i + 1) })]); if (sig.aborted) return }
        t.focus(3); show({ phase: 'play' }); const invite = () => { t.shake(3); chatter((s) => speak(task, s, taskPics)) }
        invite(); await until(() => joined.current, invite, sig); if (sig.aborted) return
        quiet(); show({ phase: 'watch' }); rightSound(); t.play('kid', 'hop')
        await Promise.all([t.link(3, sig), speak(level.links[3], sig, see(0))]); if (sig.aborted) return
        await t.round(sig); if (!sig.aborted) done()
      } else if (step === 'tell' && d) {
        d.setup(m.goal); await speak(task, sig, taskPics); show({ phase: 'tell' })
      } else if (step === 'reason' && d) {
        d.setup(m.goal)
        if (over) { show({ line: en.yes, pics: see(m.goal), mark: 'right' }); return done() }
        show({ phase: 'ask' }); chatter((s) => ask(task, s, taskPics))
      } else if (step === 'lesson' && t) {
        // Now the app explains what she did: the closed gate broke the circle, and she repaired it. Then the one idea behind it.
        const at = Number(after(after(m.goal))) === 1 ? 1 : 3, all = [0, 1, 2, 3]
        t.setup(true); t.links(all.filter((i) => i !== at)); t.stop(at, 'gate'); t.focus(at)
        await speak(en.loop.broke, sig, gatePic(true)); if (sig.aborted) return
        t.stop(at, null); await Promise.all([speak(en.loop.fixed, sig, gatePic(false)), t.link(at, sig).then(() => t.round(sig, (at + 1) % 4))]); if (sig.aborted) return
        t.focus(3); await Promise.all([speak(en.loop.end, sig, see(3) + link + see(0)), t.link(3, sig, 1200).then(() => { if (!sig.aborted) t.focus(0) })]); if (sig.aborted) return
        done(); await speak(level.phrase, sig, ringWord())
      } else if (step === 'place' && t) {
        // A new story with the same shape. She opens the lanterns one by one.
        const tale = tales[plan.story]!
        t.setup(false, 4, 0); t.play('kid', 'hop'); await speak(tale.line, sig, thingPic(tale.things.again)); if (sig.aborted) return
        show({ phase: 'play' })
        for (let i = 0; i < 4; i++) {
          const m2 = ((plan.start + i) % 4) as Moment, invite = () => { t.shake(i); chatter((s) => speak(en.loop.lantern, s, pic('guess'))) }
          live.current = new Set([`l${i}`]); t.focus(i); if (!i) invite()
          await until(() => opened.current > i, invite, sig); if (sig.aborted) return
          quiet(); t.open(i)
          if (i < 3) chatter((s) => speak(tale.moments[m2], s, seen(m2))); else { live.current = new Set(); show({ phase: 'watch' }); await speak(tale.moments[m2], sig, seen(m2)) }
        }
        done()
      } else if (step === 'happen' && t) {
        const q = plan.happen, tale = tales[plan.story]!
        if (over) { t.setup(true); t.links([0, 1, 2, 3]); t.focus(0); show({ line: level.phrase, pics: ringWord(), mark: 'right' }); return done() }
        t.setup(false); t.focus(3); show({ phase: 'ask' }); chatter(async (s) => { await speak(tale.moments[q.from], s, seen(q.from)); await ask(task, s, taskPics) })
      } else if (step === 'change' && t) {
        const q = plan.change, tale = tales[plan.story]!, i = (q.stuck - plan.start + 4) % 4, next = after(q.stuck)
        t.setup(true)
        if (over) { t.links([0, 1, 2, 3]); t.focus((i + 1) % 4); show({ line: tale.moments[next], pics: seen(next), mark: 'right' }); return done() }
        t.links([0, 1, 2, 3].filter((x) => x !== i)); t.stop(i, 'gap'); t.focus(i); t.shut((i + 1) % 4)
        show({ phase: 'ask' }); chatter(async (s) => { await speak(tale.moments[q.stuck], s, seen(q.stuck)); await ask(task, s, taskPics) })
      } else if (step === 'know' && t) {
        t.bare(); show({ shapes: [see(0) + same + seen(0)] }); await speak(en.loop.like, sig)
        const got: string[] = [], what = [seen(plan.happen.from) + link + seen(plan.start), ringWord(true), ringWord()]
        for (const [i, l] of en.loop.know.entries()) { if (sig.aborted) return; got.push(what[i]!); show({ shapes: [...got] }); t.on('spin', i === 2)
          // The last line is something to do, so she may go on whenever she likes.
          if (i === 2) done()
          await speak(l, sig) }
        if (!sig.aborted) tune()
      } else if (step === 'yours' && d) {
        // One try after the other: she changes something, touches the sun, and sees whether the circle still goes on.
        const full = () => enough(level, latest()), sees = (who: HillWho) => (who === 'sun' ? sunPic : who === 'gate' ? gatePic(!d.gate) : pic('rain', d.rain))
        /** What to do now, from how things stand: change something, or look what the new day brings. */
        const lead = (again: boolean, poke = false): [string, string] => {
          const who = helpHill(level, d.state, latest().ways), plain = !!d.gate && d.rain === 1, two = plain && who !== 'sun' && !latest().ways.length, next = { sun: again ? en.loop.sunAgain : en.loop.sun, gate: en.loop.gate, cloud: en.loop.cloud }[who]
          if (two) d.point(who, who === 'gate' ? 'cloud' : 'gate'); else d.point(who)
          if (poke) d.play(who === 'cloud' ? 'cloud-1' : who, 'wiggle')
          return two ? [en.loop.change, gatePic(true) + pic('rain', 2)] : [next, sees(who)]
        }
        const help = async (s: AbortSignal, again = false, poke = false) => { if (s.aborted) return; if (full()) return home(s); const [line, pics] = lead(again, poke); await speak(line, s, pics) }
        const nudge = () => { if (!full()) chatter(async (s) => { await help(s, false, true); await home(s) }) }
        d.setup(0); changes.current = []
        if (!me.ways.length) {
          // First she sees what "the circle" is: once around, a little faster than she makes the days pass herself.
          await Promise.all([speak(en.loop.goes, sig, ringWord()), (async () => { for (let i = 0; i < 4 && !sig.aborted; i++) await d.day(sig, 1000) })()]); if (sig.aborted) return
          await speak(en.loop.can, sig, ringWord(true)); if (sig.aborted) return
        }
        live.current = new Set(['sun', 'gate', 'cloud']); show({ phase: 'play' }); chatter(async (s) => { await home(s); if (!full()) await help(s) })
        while (!sig.aborted) {
          const n = suns.current; await until(() => suns.current > n || changes.current.length > 0, nudge, sig); if (sig.aborted) return
          quiet(); d.point(null)
          const did = changes.current.at(-1); changes.current = []
          if (suns.current === n && did) { chatter(async (s) => { await speak(did === 'gate' ? (d.gate ? en.loop.open : en.loop.shut) : en.loop.rains[d.rain]!, s, did === 'gate' ? gatePic(!d.gate) : pic('rain', d.rain)); await help(s) }); continue }
          const was = d.moment; await d.day(sig); if (sig.aborted) return
          changes.current = []
          if (d.moment !== was || !still(level, d.state)) { chatter(async (s) => { await speak(level.links[was], s, see(d.moment)); await help(s, true) }); continue }
          // It stands still. First she sees why. Then everything is as it was, so the next try is a fresh one.
          const k = keyOf(d.state), shut = !d.gate && (was === 1 || was === 3), stop = en.loop.stops[k]!; show({ phase: 'show' })
          if (latest().ways.includes(k)) { notYet(); await speak(stop, sig, see(was, shut)); await speak(en.oldWay, sig, ringWord(true)) }
          else {
            const own = !lock.current || lock.current.hers, all = act({ do: 'way', key: k }).ways.length === level.waysToFind
            onIdea(k, own); firefly(); d.play('goat', 'hop'); d.play('kid', 'hop')
            await speak(stop, sig, see(was, shut)); await (all ? cheer : speak)(k === level.secret ? en.loop.secret : en.newWay, sig, see(was, shut) + ringWord(true))
            if (all && !sig.aborted) { tune(); await speak(en.loop.know[1]!, sig, ringWord(true)) }
          }
          if (sig.aborted) return
          await Promise.all([speak(en.loop.again, sig, sunPic), d.anew(sig)]); if (sig.aborted) return
          lock.current = null; show({ phase: 'play' }); chatter(home)
        }
      }
    }
    void go()
    return () => { ac.abort(); hush() }
  }, [run.step, key, scene, level, plan, act, shower, speak, ask, cheer, chatter, quiet, begin, latest, home, until, see, seen, task, taskPics, onIdea, opening])

  const thank = () => void talk.thank(() => { hill.current?.play('goat', 'hop'); hill.current?.play('kid', 'hop') })

  const answer = async (card: number) => {
    const sig = signal(), d = hill.current, t = rings.current
    if (ui.phase !== 'ask' || !sig || sig.aborted || latest().tried.includes(card)) return
    quiet(); pressSound(); log(`answer ${run.step} ${card}`)
    const q = question(level, latest())!, step = run.step, good = card === q.right, show = shower(sig), tale = tales[plan.story]!
    show({ phase: 'show', line: task, pics: taskPics, mark: undefined, hint: false })
    const misses = act({ do: 'answer', card }).tried.filter((c) => c !== q.right).length
    const praise = async (line: string, pics: string, big = false) => { rightSound(); show({ mark: 'right' }); await (big ? cheer : speak)(line, sig, pics) }
    // Show first, mark second: she sees the result with her own eyes before the mark appears.
    let back = () => { /* the picture as it was before her answer */ }, hint = en.loop.before
    if (d && (step === 'guess0' || step === 'guess1')) {
      const { from } = plan.guesses[step === 'guess0' ? 0 : 1]!; back = () => d.setup(from); hint = level.moments[from]
      await d.day(sig); if (good && !sig.aborted) await praise(level.links[from], see(after(from)))
    } else if (d && step === 'reason') {
      // Her picture comes to life: does it make this happen?
      const c = causeOf(why.choices[card]!); back = () => d.setup(plan.mission.goal)
      d.setup(c.moment, { gate: c.gate }); await wait(600, sig); if (!sig.aborted) await d.day(sig)
      if (good && !sig.aborted) await praise(en.yes, see(plan.mission.goal), true)
    } else if (t && step === 'happen') {
      // The row bends into a circle, and the end meets the start.
      back = () => { t.setup(false); t.focus(3) }; hint = en.loop.circle
      await t.curl(sig); if (!sig.aborted) await t.link(3, sig); if (!sig.aborted) t.focus(0); await wait(500, sig)
      if (good && !sig.aborted) { t.links([0, 1, 2, 3]); await praise(level.phrase, ringWord()) }
    } else if (t) {
      const { stuck } = plan.change, i = (stuck - plan.start + 4) % 4; back = () => { t.stop(i, 'gap'); t.focus(i) }; hint = tale.moments[stuck]
      t.stop(i, plan.change.choices[card]!); await wait(1100, sig)
      if (good && !sig.aborted) { t.stop(i, null); await t.link(i, sig); if (!sig.aborted) t.open((i + 1) % 4); if (!sig.aborted) await t.round(sig, (i + 1) % 4); if (!sig.aborted) await praise(tale.moments[after(stuck)], seen(after(stuck)), true) } else { t.shake(i); await wait(700, sig) }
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
  const telling = run.step === 'yours' && ui.line === en.story
  useEffect(() => { away.current = what || telling; touched.current++ }, [what, telling])
  const onHit = useCallback((id: HitId) => {
    const d = hill.current, t = rings.current; if (ui.phase === 'show') return
    if (ui.phase === 'play' && live.current.has(id)) {
      if (t) { touched.current++; log(`touch ${id}`); opened.current++; return }
      if (!d) return
      if (d.busy || (lock.current?.id === id && performance.now() < lock.current.until)) { d.play(id === 'cloud' ? 'cloud-1' : id, 'wiggle'); return pokeSound('duck') }
      touched.current++; log(`touch ${id}`); pressSound()
      if (telling) chatter(home)
      if (id === 'sun') { d.play('sun', 'pulse'); suns.current++; return }
      if (lock.current?.id === id) lock.current.hers = true
      d.set(id === 'gate' ? { gate: d.gate ? 0 : 1 } : { rain: (d.rain + 1) % 3 }); d.point(null); changes.current.push(id as HillWho); return d.play('kid', 'hop')
    }
    if (QUIET.has(run.step) && ui.phase === 'ask') return
    pokeSound(id); if (t) return t.shake(Number(id.slice(1)))
    const part: Record<HillWho, string> = { sun: 'sun', gate: 'gate', cloud: 'cloud-1', goat: 'goat', grass: 'grass', kid: 'kid' }
    d?.play(part[id as HillWho], id === 'sun' || id === 'gate' || id === 'cloud' ? 'wiggle' : 'hop')
  }, [chatter, home, log, run.step, telling, ui.phase])
  const whatIf = async (w: LoopLevel['whatIfs'][number]) => {
    setWhat(false); const d = hill.current, sig = signal(); if (!d || !sig) return
    pressSound(); log(`what-if ${w.id}`)
    // A day may still be passing. It ends first, and then her card counts.
    while (d.busy && !sig.aborted) await wait(100, sig)
    if (sig.aborted) return
    d.setup(0, w.set); lock.current = { id: w.lock === 'rain' ? 'cloud' : w.lock, until: performance.now() + 20000, hers: false }
    chatter(async (s) => { await speak(w.line, s, pic('guess')); if (s.aborted) return; d.point('sun'); await speak(en.loop.sun, s, sunPic) })
  }

  const name = (m: Moment) => level.moments[m]
  const cards: Card[] = !asks ? [] : run.step === 'reason' ? why.choices.map((c) => { const { moment, gate } = causeOf(c); return { html: see(moment, !gate), kind: 'scene' as const, say: gate ? [name(moment)] : [name(moment), en.loop.shut] } })
    : run.step === 'happen' ? plan.happen.choices.map((m) => ({ html: seen(m), kind: 'scene' as const, say: [tales[plan.story]!.moments[m]] }))
      : run.step === 'change' ? plan.change.choices.map((c) => ({ html: thingPic(c), kind: 'one' as const, say: [en.loop.things[c]!] }))
        : plan.guesses[run.step === 'guess0' ? 0 : 1]!.choices.map((m) => ({ html: see(m), kind: 'scene' as const, say: [name(m)] }))
  const hits = useMemo((): Hits => { const k = camera(here.view, r.w, r.h, r.edge).scale; return isHill ? hillHits(meadow, k, far) : run.step === 'place' ? ringHits(circle, k) : [] }, [here, meadow, circle, isHill, far, run.step, r.w, r.h, r.edge.l, r.edge.r, r.edge.t, r.edge.b]) // eslint-disable-line react-hooks/exhaustive-deps -- the four edges stand for the edge
  const joining = run.step === 'see' && ui.phase === 'play'
  return <PlayScreen {...{ box, art, room: r, here, scene, land, hits, night, talk, level, player, run, beside, cards, onHit, onJump, onLeave, log }} calm={QUIET.has(run.step) && ui.phase !== 'show'} right={question(level, run)?.right} onAnswer={(i) => void answer(i)} onThank={thank} replay={run.step === 'see'}
    over={joining && <Join room={r} place={circle} onStart={() => { touched.current++; pressSound() }} onJoin={() => { if (joined.current) return; touched.current++; log('join'); joined.current = true }} />}>
    {run.step === 'yours' && <Playground {...{ level, talk, run, telling }} note={besideHer.loop.yours} whatIf={(w) => void whatIf(w)} open={what} setOpen={setWhat} picture={(id) => (id === 'dry' ? pic('rain', 0) : id === 'wet' ? pic('rain', 2) : gatePic(true))} />}
  </PlayScreen>
}

/** She draws the missing arrow: drag from the end to the start, or touch one and then the other. */
function Join({ room: r, place, onStart, onJoin }: { room: Room; place: RingPlace; onStart: () => void; onJoin: () => void }) {
  const ref = useRef<SVGSVGElement>(null), grab = useRef<{ id: number; from: 'end' | 'start' } | null>(null), [held, setHeld] = useState<'end' | 'start' | null>(null), [tip, setTip] = useState<readonly [number, number] | null>(null)
  const { box } = camera(place.view, r.w, r.h, r.edge), end = corner(place, 3), start = corner(place, 0), [[a, b], [c, d]] = ringLine(place, 3)
  const spot = (e: React.PointerEvent): readonly [number, number] => { const m = ref.current?.getScreenCTM(); if (!m) return end; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, q.y] }
  const on = ([x, y]: readonly [number, number], [u, v]: readonly [number, number]) => Math.abs(x - u) < LANTERN.w / 2 + 46 && Math.abs(y - v) < LANTERN.h / 2 + 30
  const which = (p: readonly [number, number]) => (on(p, start) ? 'start' as const : on(p, end) ? 'end' as const : null)
  const touch = (w: 'end' | 'start') => { if (held && held !== w) return onJoin(); setHeld(w); onStart() }
  const lantern = (w: 'end' | 'start', [x, y]: readonly [number, number]) => <g data-id={`join-${w}`} className="hit end" role="button" tabIndex={0} aria-label={w === 'end' ? 'The end' : 'The start'} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(w) } }}>
    <rect className="ring" x={x - LANTERN.w / 2 - 12} y={y - LANTERN.h / 2 - 12} width={LANTERN.w + 24} height={LANTERN.h + 24} rx="28" fill="#fff" fillOpacity="0" stroke={held === w ? '#ffd23f' : '#fff6c2'} strokeWidth="10" strokeDasharray={held === w ? undefined : '22 14'} /></g>
  return <svg ref={ref} viewBox={box} className="hits stickers join" style={{ touchAction: 'none' }}
    onPointerDown={(e) => { const w = which(spot(e)); if (!w || grab.current) return; grab.current = { id: e.pointerId, from: w }; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* already gone */ } if (!held) { setHeld(w); onStart() } else if (held !== w) { grab.current = null; onJoin() } }}
    onPointerMove={(e) => { if (grab.current?.id === e.pointerId) setTip(spot(e)) }}
    onPointerUp={(e) => { const g = grab.current; if (g?.id !== e.pointerId) return; grab.current = null; setTip(null); const w = which(spot(e)); if (w && w !== g.from) onJoin() }}
    onPointerCancel={() => { grab.current = null; setTip(null) }}>
    <path className="ghost" d={`M${a} ${b}L${c} ${d}`} fill="none" stroke="#fff6c2" strokeWidth="14" strokeLinecap="round" />
    {tip && <path d={`M${held === 'start' ? c : a} ${held === 'start' ? d : b}L${tip[0]} ${tip[1]}`} fill="none" stroke="#ffd23f" strokeWidth="22" strokeLinecap="round" pointerEvents="none" />}
    {lantern('end', end)}{lantern('start', start)}
  </svg>
}
