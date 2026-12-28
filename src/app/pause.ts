// While she looks at the level list or a question, the game stands still. Afterwards it goes on from the same moment.
let holds = 0
const waiting = new Set<() => void>()
export const held = () => holds > 0
/** Runs f now, or as soon as the game goes on. */
export function whenFree(f: () => void) { if (holds) waiting.add(f); else f() }
export const forget = (f: () => void) => { waiting.delete(f) }
/** Stops the game. The answer lets it go on, and using it twice does no harm. */
export function hold(): () => void {
  let mine = true; holds++
  return () => { if (!mine) return; mine = false; if (--holds) return; const all = [...waiting]; waiting.clear(); for (const f of all) f() }
}
