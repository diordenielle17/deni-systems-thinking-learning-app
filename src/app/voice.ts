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
export function hush() { try { synth()?.cancel() } catch { /* fine */ } }
export const readTime = (text: string) => 700 + text.split(/\s+/).length * 330
/** Says one line. Always ends, even if the device never reports that it finished. */
export async function say(text: string, signal?: AbortSignal): Promise<void> {
  hush()
  if (signal?.aborted) return
  const voice = soundOn() ? findVoice() : null
  if (!voice) return wait(readTime(text), signal)
  const spoken = new Promise<void>((done) => {
    try {
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voice; u.lang = voice.lang; u.rate = 0.85; u.pitch = 1.1
      u.onend = () => done(); u.onerror = () => done()
      synth()!.speak(u)
    } catch { done() }
  })
  signal?.addEventListener('abort', hush, { once: true })
  await Promise.race([spoken, wait(readTime(text) * 2 + 1500, signal)])
}
