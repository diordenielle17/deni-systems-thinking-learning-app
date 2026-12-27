// The device's own voice. Never an English voice for another language: no voice means silence plus pictures.
import { soundOn } from './sound'
export const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((done) => {
  if (signal?.aborted) return done()
  const t = setTimeout(end, ms)
  function end() { clearTimeout(t); signal?.removeEventListener('abort', end); done() }
  signal?.addEventListener('abort', end)
})
const synth = (): SpeechSynthesis | null => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis)
export function findVoice(lang = 'en'): SpeechSynthesisVoice | null {
  try {
    const all = synth()?.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)) ?? []
    return all.find((v) => v.localService && /PH/i.test(v.lang)) ?? all.find((v) => v.localService && v.default) ?? all.find((v) => v.localService) ?? null
  } catch { return null }
}
/** Voices can arrive late, so wait a moment before saying there is none. */
export async function voiceReady(): Promise<boolean> {
  for (let i = 0; i < 12; i++) { if (findVoice()) return true; await wait(200) }
  return false
}
export const readTime = (text: string) => 700 + text.split(/\s+/).length * 330
/** The line that is being said now. Only one at a time. */
interface Job { text: string; done: () => void; timer: ReturnType<typeof setTimeout> | undefined; u?: SpeechSynthesisUtterance | undefined }
let job: Job | null = null
const cancel = () => { try { synth()?.cancel() } catch { /* fine */ } }
function begin(j: Job) {
  clearTimeout(j.timer)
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
/** Says one line. Always ends. */
export async function say(text: string, signal?: AbortSignal): Promise<void> {
  hush()
  if (signal?.aborted) return
  await new Promise<void>((res) => {
    const stop = () => { if (job === j) hush() }
    const j: Job = { text, timer: undefined, done: () => { clearTimeout(j.timer); if (job === j) job = null; signal?.removeEventListener('abort', stop); res() } }
    signal?.addEventListener('abort', stop); job = j; begin(j)
  })
}
let extra: Promise<void> | null = null
/** Done when a line she asked to hear again has ended. The story waits for this before its next line. */
export const settled = async () => { while (extra) await extra }
/** Hear it again: the whole line from its start. The story waits for it and never skips ahead. */
export function again(text: string, signal?: AbortSignal) {
  if (job?.text !== text) { const p: Promise<void> = say(text, signal).then(() => { if (extra === p) extra = null }); extra = p; return }
  job.u = undefined; cancel(); begin(job)
}
