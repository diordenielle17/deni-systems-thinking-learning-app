// The last guard. If the whole app breaks while it starts, she would see an empty page. This starts it again,
// first as it was, then without the half-finished game,
// then without the save, which stays on the device. Her ideas, results and photo are never thrown away.
import { Component, Fragment, type ReactNode } from 'react'
import { keep, openStore, setAside, VERSION_NAME } from './save'
import { icon } from './ui'

export function mend(tries: number, e: unknown) {
  try {
    const s = openStore(), message = `start: ${String(e instanceof Error ? e.message : e).replace(/data:[^\s"')]+/g, '[picture]').slice(0, 180)}`
    s.write((d) => { d.reports = keep([...d.reports, { at: Date.now(), version: VERSION_NAME, level: '', step: 'start', actions: [], message }]); if (tries > 1) for (const p of Object.values(d.players)) delete p.run })
  } catch { /* the app starts without its notes */ }
  if (tries > 2) setAside()
}
export class Rescue extends Component<{ children: ReactNode }, { broken: boolean; tries: number }> {
  override state = { broken: false, tries: 0 }
  static getDerivedStateFromError() { return { broken: true } }
  override componentDidCatch(e: unknown) { const tries = this.state.tries + 1; mend(tries, e); this.setState({ tries, broken: tries > 3 }) }
  override render() {
    if (!this.state.broken) return <Fragment key={this.state.tries}>{this.props.children}</Fragment>
    return this.state.tries > 3 ? <div className="app rescue"><button type="button" className="tap round go" data-id="again" aria-label="Start again" onClick={() => location.reload()}><span dangerouslySetInnerHTML={{ __html: icon.again }} /></button></div> : null
  }
}
