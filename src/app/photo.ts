// Her photo: shrunk to a small square and redrawn, which also drops hidden details such as location.
export const SIZE = 192
/** Asks for the front camera. The page around the app may say "no camera" until somebody asks, so this always asks. Null: she cannot use it here. */
export async function openCamera(): Promise<MediaStream | null> {
  try { return await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false }) } catch { return null }
}
// When the grown-up allows the camera, the page may start again. This remembers for a few minutes who was about to take a photo, and from where.
const ASKED = 'kislap.photo', SOON = 5 * 60_000
export const asking = {
  start(who: string, from: string) { try { sessionStorage.setItem(ASKED, `${who} ${Date.now()} ${from}`) } catch { /* then she starts at her picture */ } },
  end() { try { sessionStorage.removeItem(ASKED) } catch { /* nothing was kept */ } },
  last(): { who: string; from: string } | null { try { const [who, at, from = ''] = (sessionStorage.getItem(ASKED) ?? '').split(' '); this.end(); return who && Math.abs(Date.now() - Number(at)) < SOON ? { who, from } : null } catch { return null } },
}
export interface Placed { x: number; y: number; zoom: number }
/** Draws the picture into a square. x and y move it by a part of the square, zoom 1 just covers it. */
export function square(src: CanvasImageSource, w: number, h: number, p: Placed, flip = false): string | null {
  if (!w || !h) return null
  const c = document.createElement('canvas'); c.width = c.height = SIZE
  const g = c.getContext('2d'); if (!g) return null
  const k = (SIZE / Math.min(w, h)) * p.zoom
  g.fillStyle = '#f4dcae'; g.fillRect(0, 0, SIZE, SIZE)
  g.translate(SIZE / 2 + p.x * SIZE, SIZE / 2 + p.y * SIZE); g.scale(flip ? -k : k, k)
  try { g.drawImage(src, -w / 2, -h / 2); return c.toDataURL('image/jpeg', 0.85) } catch { return null }
}
/** Opens a picture file safely. Broken, huge or odd files give null, never an error. */
export async function openPicture(file: Blob): Promise<ImageBitmap | null> {
  if (!file.type.startsWith('image/') || file.size > 60_000_000) return null
  const work = createImageBitmap(file, { resizeWidth: 900, resizeQuality: 'medium' }).catch(() => null)
  return Promise.race([work, new Promise<null>((r) => setTimeout(() => r(null), 8000))])
}
