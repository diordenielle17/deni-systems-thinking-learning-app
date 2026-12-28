// The simulation engine. It knows about things that fill (stocks), things that move (flows),
// how one thing changes another (effects), waiting (delays) and seeded chance. It knows nothing
// about levels, words or pictures. Chance is off unless a level asks for it (Stage 1 never does).

export interface Stock { id: string; min: number; max: number; start: number }

/** A flow is stronger or weaker depending on how full a stock is. `low` applies at min, `high` at max. */
export interface Effect { stock: string; low: number; high: number }

export interface Flow {
  id: string
  /** Leave out `from` or `to` when it comes from, or goes, outside the system. */
  from?: string
  to?: string
  /** Units per second when fully open. */
  rate: number
  /** Name of the control that opens it. 0 is shut, 1 is open, 2 is double. No control means always open. */
  control?: string
  effects?: Effect[]
  /** Seconds between leaving `from` and arriving at `to`. */
  delay?: number
}

export interface Chance { control: string; every: number; odds: { value: number; weight: number }[] }

/** A full stock turns the control on, and an empty one turns it off again. In between nothing changes. `needs` is a control that must be open for this. */
export interface Switch { control: string; stock: string; needs?: string }

export interface System { stocks: Stock[]; flows: Flow[]; chance?: Chance[]; switches?: Switch[] }

export interface State {
  t: number
  stocks: Record<string, number>
  controls: Record<string, number>
  /** What each flow really moved in the last step, in units per second. */
  moved: Record<string, number>
  /** Things on their way because of a delay. */
  pipe: { flow: string; at: number; amount: number }[]
  /** Amount per second that did not fit, by stock. */
  spill: Record<string, number>
  rolls: number
}

/** Small seeded generator: the same seed always gives the same numbers. */
export function random(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function begin(sys: System, controls: Record<string, number> = {}, stocks: Record<string, number> = {}): State {
  const s: Record<string, number> = {}
  for (const k of sys.stocks) s[k.id] = Math.min(k.max, Math.max(k.min, stocks[k.id] ?? k.start))
  return { t: 0, stocks: s, controls: { ...controls }, moved: {}, pipe: [], spill: {}, rolls: 0 }
}

/** How fast a flow wants to run, before asking whether there is anything left to move. */
export function wanted(sys: System, st: State, f: Flow): number {
  let r = f.rate * (f.control === undefined ? 1 : (st.controls[f.control] ?? 0))
  for (const e of f.effects ?? []) {
    const k = sys.stocks.find((x) => x.id === e.stock)
    if (!k) continue
    const full = (st.stocks[e.stock]! - k.min) / (k.max - k.min || 1)
    r *= e.low + (e.high - e.low) * full
  }
  return Math.max(0, r)
}

export function step(sys: System, st: State, dt: number, seed?: number): State {
  const next: State = { t: st.t + dt, stocks: { ...st.stocks }, controls: { ...st.controls }, moved: {}, pipe: [], spill: {}, rolls: st.rolls }

  if (sys.chance && seed !== undefined) {
    for (const c of sys.chance) {
      if (Math.floor(next.t / c.every) === Math.floor(st.t / c.every) && st.t > 0) continue
      const roll = random(seed + next.rolls * 7919)()
      next.rolls++
      let sum = c.odds.reduce((a, o) => a + o.weight, 0) * roll
      for (const o of c.odds) if ((sum -= o.weight) < 0) { next.controls[c.control] = o.value; break }
    }
  }

  // A switch looks at how things were when this step began, and works from the next step on.
  const turned: Record<string, number> = {}
  for (const w of sys.switches ?? []) {
    const k = sys.stocks.find((x) => x.id === w.stock)
    if (!k || (w.needs !== undefined && !st.controls[w.needs])) continue
    if (st.stocks[k.id]! >= k.max) turned[w.control] = 1
    else if (st.stocks[k.id]! <= k.min) turned[w.control] = 0
  }

  // What comes in from outside or through a delay arrives first, so it can flow straight out again.
  const arriving: Record<string, number> = {}
  for (const p of st.pipe) {
    const f = sys.flows.find((x) => x.id === p.flow)
    if (p.at <= next.t && f?.to) arriving[f.to] = (arriving[f.to] ?? 0) + p.amount
    else next.pipe.push(p)
  }
  const wants = sys.flows.map((f) => wanted(sys, next, f) * dt)
  sys.flows.forEach((f, i) => { if (!f.from && f.to && !f.delay) arriving[f.to] = (arriving[f.to] ?? 0) + wants[i]! })

  // If several flows want more than there is, they share it fairly.
  const share: Record<string, number> = {}
  for (const k of sys.stocks) {
    const out = sys.flows.reduce((a, f, i) => a + (f.from === k.id ? wants[i]! : 0), 0)
    const have = next.stocks[k.id]! - k.min + (arriving[k.id] ?? 0)
    share[k.id] = out > have ? Math.max(0, have) / out : 1
  }
  sys.flows.forEach((f, i) => {
    const amount = wants[i]! * (f.from ? share[f.from]! : 1)
    next.moved[f.id] = dt > 0 ? amount / dt : 0
    if (f.from) next.stocks[f.from]! -= amount
    if (f.to && f.delay) next.pipe.push({ flow: f.id, at: next.t + f.delay, amount })
    else if (f.to && f.from) next.stocks[f.to]! += amount
  })
  for (const k of sys.stocks) {
    const v = next.stocks[k.id]! + (arriving[k.id] ?? 0)
    if (v > k.max) next.spill[k.id] = (v - k.max) / (dt || 1)
    next.stocks[k.id] = Math.min(k.max, Math.max(k.min, v))
  }
  Object.assign(next.controls, turned)
  return next
}
