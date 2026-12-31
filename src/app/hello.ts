import { isHello, type Hello } from './save'
/** Turns a sound file that a grown-up picked into her greeting. It is read here, on this device, and goes nowhere else. */
export async function openHello(file: File): Promise<Hello | 'long' | 'bad'> {
  try {
    if (file.size > 280_000) return 'long'
    const raw = new Uint8Array(await file.arrayBuffer()), sound = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(raw.slice().buffer)
    if (sound.duration > 4) return 'long'
    let s = ''; for (const b of raw) s += String.fromCharCode(b)
    const hello = { audio: btoa(s), ms: Math.round(sound.duration * 1000) }
    return isHello(hello) ? hello : 'bad'
  } catch { return 'bad' }
}
