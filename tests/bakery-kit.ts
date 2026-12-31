// What the tests of the bakery share.
import { ch1 } from '../src/levels/ch1'
import { question, teamPlanOf, type Run, type Step } from '../src/flow/run'
import { player, runAt, save, type Game } from './kit'

export const enter = async (g: Game, step: Step, seed = 77, more: Partial<Run> = {}, she = {}) => { await g.open(save({ duck: player({ done: ['3B', '4'], ...she, run: { ...runAt(step, seed, ch1), ...more } }) })); await g.login() }
export const seedFor = (ok: (p: ReturnType<typeof teamPlanOf>) => boolean) => { for (let s = 1; s < 800; s++) if (ok(teamPlanOf(ch1, runAt('why', s, ch1)))) return s; throw new Error('no seed') }
export const plan = async (g: Game) => teamPlanOf(ch1, (await g.run())!)
export const right = async (g: Game) => question(ch1, (await g.run())!)!.right
/** What the picture shows: who is away, and what has stopped. */
export const gone = (g: Game) => g.page.locator('svg.play').getAttribute('data-gone')
export const dark = (g: Game) => g.page.locator('svg.play').getAttribute('data-dark')
/** The arrows that can be seen: those that work, and those that have stopped. */
export const trails = (g: Game, cut: boolean) => g.page.evaluate((c) => [...document.querySelectorAll<SVGGElement>('.play .trail.there')].filter((e) => e.classList.contains('cut') === c).map((e) => e.dataset.p!).sort(), cut)
