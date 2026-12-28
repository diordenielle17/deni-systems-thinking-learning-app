// Kislap's voice is built into the app (made by "npm run voice"). If a line has none, the device's own voice reads it.
// Never an English voice for another language: no voice means silence plus pictures.
import index from '../../voice/en/lines.json'
import { forget, held, hold, onStill, still, whenFree } from './pause'
import { playClip, soundOn, stopClip } from './sound'
/** Waits this long, counting only the time in which she can see the game move. So a mark never comes before the scene it belongs to. */
export const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((done) => {
  if (signal?.aborted) return done()
  let left = ms, since: number | null = null, t: ReturnType<typeof setTimeout> | undefined
  const turn = () => {
    clearTimeout(t); if (since !== null) left -= performance.now() - since; since = null
    if (still()) return
    if (left <= 0) return end()
    since = performance.now(); t = setTimeout(turn, left)
  }
  const off = onStill(turn)
  function end() { clearTimeout(t); off(); signal?.removeEventListener('abort', end); done() }
  signal?.addEventListener('abort', end); turn()
})
const synth = (): SpeechSynthesis | null => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis)
export function findVoice(lang = 'en'): SpeechSynthesisVoice | null {
  try {
    const all = synth()?.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)) ?? []
    return all.find((v) => v.localService && /PH/i.test(v.lang)) ?? all.find((v) => v.localService && v.default) ?? all.find((v) => v.localService) ?? null
  } catch { return null }
}
const lines = index as Record<string, { file: string; ms: number } | undefined>
let clips: Record<string, string> | null = null
/** The voice comes after the first picture, so it never slows the start. */
async function load(): Promise<boolean> { try { clips ??= (await import('virtual:voice')).default; return Object.keys(clips).length > 0 } catch { return false } }
/** Voices can arrive late, so wait a moment before saying there is none. */
export async function voiceReady(): Promise<boolean> {
  if (await load()) return true
  for (let i = 0; i < 12; i++) { if (findVoice()) return true; await wait(200) }
  return false
}
export const readTime = (text: string) => 700 + text.split(/\s+/).length * 330
/** The line that is being said now. Only one at a time. */
interface Job { text: string; done: () => void; timer: ReturnType<typeof setTimeout> | undefined; u?: SpeechSynthesisUtterance | undefined; token?: object | undefined }
let job: Job | null = null
/** The line that waits while the game stands still. It is said again from its start.
 *  The phone can lock while a question is open, so one stop can lie on top of another. Each keeps its own line. */
interface Stop { line: Job | null }
const stops: Stop[] = []
const cancel = () => { stopClip(); try { synth()?.cancel() } catch { /* fine */ } }
/** On a slow connection the first line waits for the voice, at most 4 seconds and only once. */
let patient = true
function begin(j: Job) {
  clearTimeout(j.timer)
  if (!clips && patient && lines[j.text] && soundOn()) {
    const mine = {}, go = () => { if (job === j && j.token === mine) { j.token = undefined; begin(j) } }
    j.token = mine; j.timer = setTimeout(() => { patient = false; go() }, 4000)
    return void load().then((ok) => { if (!ok) patient = false; go() })
  }
  const line = lines[j.text], clip = line && clips?.[line.file]
  // The clock ends the line, not the sound: a phone call or a lost sound never stops the story.
  if (line && clip && soundOn() && playClip(clip)) { j.timer = setTimeout(j.done, line.ms + 300); return }
  const voice = soundOn() ? findVoice() : null
  // Without a voice, or if the device never reports the end, the line still ends by itself.
  j.timer = setTimeout(j.done, readTime(j.text) * (voice ? 2 : 1) + (voice ? 1500 : 0))
  if (!voice) return
  try {
    const u = new SpeechSynthesisUtterance(j.text), end = () => { if (j.u === u) j.done() }
    u.voice = voice; u.lang = voice.lang; u.rate = 0.85; u.pitch = 1.1; u.onend = end; u.onerror = end
    j.u = u; synth()!.speak(u)
  } catch { j.done() }
}
export function hush() { const j = job; job = null; if (j) j.u = undefined; cancel(); j?.done() }
/** Stops the game and its words. What it gives back lets both go on. */
export function stand(): () => void {
  const go = hold(), j = job, me: Stop = { line: j }
  stops.push(me)
  if (j) { clearTimeout(j.timer); j.u = undefined; j.token = undefined; job = null; cancel() }
  return () => {
    const i = stops.indexOf(me); if (i < 0) return
    stops.splice(i, 1)
    // Something else still stops the game: its end gives this line back.
    const above = stops[i]; if (above) { if (above.line) me.line?.done(); else above.line = me.line }
    else { hush(); if (me.line) { job = me.line; begin(me.line) } }
    go()
  }
}
/** She goes somewhere else: the lines that wait belong to the place she leaves, so they are not said again. */
export function leaveBehind() { for (const s of stops) { const j = s.line; s.line = null; j?.done() } hush() }
/** Waits while the game stands still. */
const free = (signal?: AbortSignal) => new Promise<void>((go) => { const f = () => { signal?.removeEventListener('abort', f); forget(f); go() }; if (!held()) return go(); signal?.addEventListener('abort', f); whenFree(f) })
/** Says one line. Always ends. While the game stands still, only the question above it (`over`) may speak. */
export async function say(text: string, signal?: AbortSignal, over = false): Promise<void> {
  if (!over && held()) await free(signal)
  if (signal?.aborted) return
  hush()
  await new Promise<void>((res) => {
    const stop = () => { if (job === j) hush(); else for (const s of stops) if (s.line === j) { s.line = null; j.done() } }
    const j: Job = { text, timer: undefined, done: () => { clearTimeout(j.timer); if (job === j) job = null; signal?.removeEventListener('abort', stop); res() } }
    signal?.addEventListener('abort', stop); job = j; begin(j)
  })
}
/** Says her name with the sound a grown-up chose. The clock ends it, so the story never gets stuck. */
export async function greet(h: { audio: string; ms: number }, signal?: AbortSignal) {
  if (held()) await free(signal)
  hush(); if (signal?.aborted || !soundOn() || !playClip(h.audio)) return
  signal?.addEventListener('abort', stopClip, { once: true }); await wait(h.ms + 150, signal); signal?.removeEventListener('abort', stopClip)
}
/** Calls her by the name that was typed. Only a voice that lives on this device may say it, so her name never leaves it. */
export async function callName(name: string, signal?: AbortSignal) {
  if (held()) await free(signal)
  hush(); const voice = soundOn() ? findVoice() : null; if (signal?.aborted || !voice) return
  const quiet = () => { try { synth()?.cancel() } catch { /* fine */ } }, end = new AbortController(), stop = () => end.abort()
  signal?.addEventListener('abort', stop, { once: true })
  try { const u = new SpeechSynthesisUtterance(`${name}!`); u.voice = voice; u.lang = voice.lang; u.rate = 0.9; u.pitch = 1.15; u.onend = stop; u.onerror = stop; synth()!.speak(u) } catch { stop() }
  // The clock ends it if the phone never says that it is done.
  await wait(2600, end.signal); signal?.removeEventListener('abort', stop); if (!end.signal.aborted || signal?.aborted) quiet()
}
/** Her name, in the best way there is: the sound that a grown-up chose, or the voice of the phone. */
export const call = (p: { hello?: { audio: string; ms: number }; name?: string }, signal?: AbortSignal) => (p.hello ? greet(p.hello, signal) : p.name ? callName(p.name, signal) : Promise.resolve())
let extra: Promise<void> | null = null
/** Done when a line she asked to hear again has ended. The story waits for this before its next line. */
export const settled = async () => { while (extra) await extra }
/** Hear it again: the whole line from its start. The story waits for it and never skips ahead. `over` is for the question above a game that stands still. */
export function again(text: string, signal?: AbortSignal, over = false) {
  if (job?.text !== text) {
    if (over) return void say(text, signal, true)
    const p: Promise<void> = say(text, signal).then(() => { if (extra === p) extra = null }); extra = p; return
  }
  job.u = undefined; job.token = undefined; cancel(); begin(job)
}
