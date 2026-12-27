import type { Way } from '../levels/types'
import type { Run } from './run'

/** One moment of the hands-on game: how much water, and which faucets are open. */
export interface Frame { v: number; l: number; r: number }

/** The part that shows cause and effect: her last turn of a faucet, and what the water did after it.
 *  The first frame is the moment just before she turned it. */
export function whatMattered(way: Way, all: Frame[]): Frame[] {
  const turns = all.flatMap((f, i) => (i && (f.l !== all[i - 1]!.l || f.r !== all[i - 1]!.r) ? [i] : [])).reverse()
  for (const i of turns) {
    const part = [{ ...all[i - 1]!, v: all[i]!.v }, ...all.slice(i)], move = part.at(-1)!.v - part[0]!.v
    // Up or down must be big enough to see. If not, begin one turn earlier.
    if (way === 'same' || (way === 'up' ? move : -move) >= 0.15) return part
  }
  return all
}

/** How often she turned a faucet. Many turns are shown a little slower, so nothing flashes. */
export const turnsIn = (f: Frame[]) => f.filter((x, i) => i > 0 && (x.l !== f[i - 1]!.l || x.r !== f[i - 1]!.r)).length

/** What she did, from the saved game. Older saves know the water but not the faucets. */
export function framesOf(run: Pick<Run, 'did' | 'trace' | 'open'>): Frame[] {
  const did = run.did ?? { in: 1, out: 1 }, l = did.out > 0 ? 1 : 0, r = did.out > 1 ? 1 : 0
  const trace = run.trace?.length ? run.trace : [0.5, 0.5]
  return trace.map((v, i) => { const o = Array.isArray(run.open) && run.open.length === trace.length && Array.isArray(run.open[i]) ? run.open[i]! : [l, r]; return { v, l: o[0] ? 1 : 0, r: o[1] ? 1 : 0 } })
}
