// Notes and water are made here, in the browser. Only Kislap's spoken lines are sound files, and they are built into the app.
let ctx: AudioContext | null = null
let water: GainNode | null = null
let on = true
export function wake() {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    if (!water) {
      const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0)
      let v = 0
      for (let i = 0; i < n; i++) { v = 0.97 * v + 0.03 * (Math.sin(i * 12.9898) * 43758.5453 % 1); d[i] = v * 6 }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter()
      water = ctx.createGain(); water.gain.value = 0; f.type = 'bandpass'; f.frequency.value = 900; s.buffer = b; s.loop = true
      s.connect(f).connect(water).connect(ctx.destination); s.start()
    }
  } catch { ctx = null }
}
export const setSound = (v: boolean) => { on = v; if (!v) flowing(0) }
export const soundOn = () => on
/** For the music show, which makes its own music. Nothing while the sound is off. */
export const audio = () => (on ? ctx : null)
/** After a locked phone: only what was already playing may start again. */
export const rouse = () => { try { void ctx?.resume() } catch { /* fine */ } }
export const sleep = () => { try { void ctx?.suspend() } catch { /* fine */ } }
let talking: AudioBufferSourceNode | null = null, turn = 0
export function stopClip() { turn++; const t = talking; talking = null; try { t?.stop() } catch { /* it had ended */ } }
/** Plays one spoken line. False means it cannot, so another voice may try. */
export function playClip(base64: string): boolean {
  stopClip(); if (!ctx || !on) return false
  const mine = turn, c = ctx
  try {
    const raw = atob(base64), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i)
    void c.decodeAudioData(b.buffer).then((a) => { if (mine !== turn || !on) return; const s = c.createBufferSource(); s.buffer = a; s.connect(c.destination); s.start(); talking = s }).catch(() => { /* the words and pictures are still there */ })
    return true
  } catch { return false }
}
export function note(freq: number, at = 0, long = 0.45, loud = 0.13, type: OscillatorType = 'triangle') {
  if (!ctx || !on) return
  try {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + long)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + 0.05)
  } catch { /* a missing sound must never stop the game */ }
}
/** Soft water noise, louder when more water moves. */
export function flowing(amount: number) { try { if (ctx && water) water.gain.setTargetAtTime(on ? Math.min(0.05, amount * 0.014) : 0, ctx.currentTime, 0.25) } catch { /* fine */ } }
export const LINK = [523, 587, 659, 784, 880]
export const right = () => [659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.5))
export const notYet = () => [440, 392].forEach((f, i) => note(f, i * 0.16, 0.4, 0.09, 'sine'))
export const press = () => note(494, 0, 0.16, 0.08)
export const firefly = () => [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.09, 0.6, 0.1))
export const tune = () => [523, 659, 784, 659, 880, 784, 1047].forEach((f, i) => note(f, i * 0.2, 0.6, 0.11))
