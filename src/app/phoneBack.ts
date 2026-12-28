// The phone's own Back, or a swipe from the edge, would throw her out of the game. While she plays it does what the
// screen says instead: it asks before leaving, or closes a book. On the first screen it leaves the app as usual.
import { useEffect, useLayoutEffect, useRef } from 'react'

const MARK = 'kislap'
let act: (() => void) | null = null
const arm = () => { try { if (history.state !== MARK) history.pushState(MARK, '') } catch { /* a page around the app may forbid it */ } }

/** The app keeps one step in the phone's history for as long as somebody plays. */
export function usePhoneBack(playing: boolean) {
  useEffect(() => {
    if (!playing) return
    const f = () => { arm(); act?.() }
    arm(); addEventListener('popstate', f); return () => removeEventListener('popstate', f)
  }, [playing])
}
/** What Back does on this screen. Without this it does nothing. */
export function useBack(f: () => void) {
  const go = useRef(f); useLayoutEffect(() => { go.current = f }, [f])
  useEffect(() => { const mine = () => go.current(); act = mine; return () => { if (act === mine) act = null } }, [])
}
