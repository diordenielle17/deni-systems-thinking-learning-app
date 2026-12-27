// Her photo: shrunk to a small square and redrawn, which also drops hidden details such as location.
export const SIZE = 192
export const cameraAllowed = () => {
  const d = document as Document & { featurePolicy?: { allowsFeature(f: string): boolean } }
  try { return !!navigator.mediaDevices?.getUserMedia && (d.featurePolicy?.allowsFeature('camera') ?? true) } catch { return false }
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
