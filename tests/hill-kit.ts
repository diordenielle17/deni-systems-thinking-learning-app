// What the tests of Goat hill share.
import { ch4 } from '../src/levels/ch4'
import { loopPlanOf, question, STEPS, type Run, type Step } from '../src/flow/run'
import { player, runAt, save, type Game } from './kit'

export const PLAY = STEPS.filter((s) => s !== 'home')
export const enter = async (g: Game, step: Step, seed = 77, more: Partial<Run> = {}, she = {}) => { await g.open(save({ duck: player({ done: ['3B'], ...she, run: { ...runAt(step, seed, ch4), ...more } }) })); await g.login() }
export const seedFor = (ok: (p: ReturnType<typeof loopPlanOf>) => boolean) => { for (let s = 1; s < 800; s++) if (ok(loopPlanOf(ch4, runAt('why', s, ch4)))) return s; throw new Error('no seed') }
export const plan = async (g: Game) => loopPlanOf(ch4, (await g.run())!)
export const right = async (g: Game) => question(ch4, (await g.run())!)!.right
export const listen = (g: Game) => g.page.evaluate(() => { const w = window as unknown as { lines: string[] }; w.lines = []; const add = () => { const t = document.querySelector('.say>div')?.textContent?.trim(); if (t && w.lines.at(-1) !== t) w.lines.push(t) }; add(); new MutationObserver(add).observe(document.body, { subtree: true, childList: true, characterData: true }) })
export const heard = (g: Game) => g.page.evaluate(() => (window as unknown as { lines: string[] }).lines)
export const arrows = (g: Game) => g.page.evaluate(() => [...document.querySelectorAll<SVGGElement>('.play .trail.there')].map((e) => e.dataset.p!).sort().join())
export const finger = async (g: Game) => { const c = await g.page.context().newCDPSession(g.page); return (type: string, ...p: [number, number][]) => c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: p.map(([x, y], id) => ({ x, y, id })) }) }
export const mid = async (g: Game, id: string): Promise<[number, number]> => { const b = (await g.page.locator(`[data-id="${id}"]`).first().boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] }
