// Where everyone stands, for each shape of screen: low and wide, in between, and tall.
// Everybody has room: no two characters or shapes touch each other. Nothing here knows about the lesson.
import type { Focus } from './camera'

type Box = [number, number, number, number]
type Raft = readonly [x1: number, x2: number, y: number]
export interface DrumPlace {
  name: 'wide' | 'mid' | 'tall'; view: Focus; rafts: readonly Raft[]
  /** How far the carabao, the flower and her picture line move from where they are drawn. */
  cara: readonly [number, number]; flor: readonly [number, number]; board: readonly [number, number]
  /** Where her feet stand, and how big she is. */
  kid: readonly [number, number, number]
  clouds: readonly [readonly [number, number], readonly [number, number]]
  /** From the side of the drum to the middle of the spout. */
  spout: number
}
export const DRUM_PLACES: readonly DrumPlace[] = [
  { name: 'mid', view: { x: 130, y: 74, w: 1254, h: 736 }, rafts: [[118, 1396, 702]], cara: [-94, 0], flor: [78, 0], board: [34, 0], kid: [934, 258, 0.9], clouds: [[599, 168], [780, 140]], spout: 146 },
  { name: 'wide', view: { x: 100, y: 128, w: 1556, h: 644 }, rafts: [[82, 1654, 702]], cara: [-124, -36], flor: [118, -36], board: [84, 44], kid: [1538, 708, 1.12], clouds: [[677, 206], [880, 178]], spout: 170 },
  { name: 'tall', view: { x: 214, y: 34, w: 1136, h: 1016 }, rafts: [[540, 1060, 702], [196, 1368, 950]], cara: [-22, 236], flor: [34, 236], board: [0, -20], kid: [934, 258, 0.9], clouds: [[595, 130], [782, 98]], spout: 74 },
]
const shift = ([x, y, w, h]: Box, [dx, dy]: readonly [number, number]): Box => [x + dx, y + dy, w, h]
/** The middle of the left and the right spout. */
export const spouts = (p: DrumPlace) => [640 - p.spout, 960 + p.spout] as const
export type Who = 'duck' | 'cara' | 'flor' | 'kid' | 'left' | 'right' | 'rain'
/** Where the stars of the faucets begin. The cloud's touch area grows on a small screen, but never down over them. */
const STAR_TOP = 426
/** What she plays with in the drum scene: both faucets and the cloud. */
export const drumPlay = (p: DrumPlace): Box[] => drumKeep(p).slice(0, 3)
/** Touch areas for small hands, in world units. Later ones lie on top. On a small screen they grow to a finger's size. */
export function drumHits(p: DrumPlace, scale: number): [Who, string, ...Box][] {
  const [l, r] = spouts(p), [kx, ky, ks] = p.kid, [c1, c2] = p.clouds, need = 100 / scale
  const grow = ([x, y, w, h]: Box): Box => { const W = Math.max(w, need), H = Math.max(h, need); return [x - (W - w) / 2, y - (H - h) / 2, W, H] }
  const low = Math.min(l - 34, 500), high = Math.max(r + 34, 1100), sky = Math.min(c1[1], c2[1]) - 70
  return [
    ['duck', 'Duck', 742, 340, 128, 240], ['cara', 'Carabao', ...shift([240, 430, 370, 340], p.cara)], ['flor', 'Flower', ...shift([1024, 372, 250, 410], p.flor)],
    ['kid', 'You', ...grow([kx - 66 * ks, ky - 178 * ks, 132 * ks, 190 * ks])],
    ['left', 'Left faucet', ...grow([low, 400, 690 - low, 220])], ['right', 'Right faucet', ...grow([910, 400, high - 910, 220])],
    ['rain', 'Rain cloud', c1[0] - 96, sky, c2[0] - c1[0] + 190, Math.min(Math.max(170, need), STAR_TOP - 10 - sky)],
  ]
}
/** Places a new friend must never hide: the faucets and their water, the clouds, the drum, her, and the two faces. */
export function drumKeep(p: DrumPlace): Box[] {
  const [l, r] = spouts(p), [kx, ky, ks] = p.kid, [c1, c2] = p.clouds
  return [[l - 40, 410, 690 - l + 40, 190], [910, 410, r + 40 - 910, 190], [c1[0] - 90, Math.min(c1[1], c2[1]) - 60, c2[0] - c1[0] + 180, 150], [640, 250, 320, 400],
    [kx - 70 * ks, ky - 190 * ks, 140 * ks, 262 * ks], shift([250, 420, 360, 370], p.cara), shift([1024, 372, 260, 210], p.flor), [l - 84, 590, 158, 110 + p.cara[1]], [r - 74, 590, 184, 110 + p.flor[1]]]
}

export interface TalePlace {
  name: 'wide' | 'mid' | 'tall'; view: Focus; rafts: readonly Raft[]
  /** The one who brings them, the box, and her feet. The signs say how many. */
  source: readonly [number, number]; kid: readonly [number, number, number]; signIn: readonly [number, number]; signOut: readonly [number, number]; sign: number
}
export const TALE_PLACES: readonly TalePlace[] = [
  { name: 'mid', view: { x: 284, y: 232, w: 1032, h: 538 }, rafts: [[262, 1338, 702]], source: [38, 0], kid: [1172, 672, 1.28], signIn: [436, 424], signOut: [1172, 344], sign: 0.84 },
  { name: 'wide', view: { x: 196, y: 232, w: 1216, h: 538 }, rafts: [[170, 1440, 702]], source: [-54, 0], kid: [1266, 672, 1.3], signIn: [342, 414], signOut: [1266, 334], sign: 0.92 },
  { name: 'tall', view: { x: 364, y: 250, w: 916, h: 938 }, rafts: [[600, 1000, 702], [330, 1314, 1110]], source: [110, 408], kid: [1142, 1096, 1.28], signIn: [512, 842], signOut: [1142, 772], sign: 0.86 },
]

export interface MapPlace { name: 'wide' | 'mid' | 'tall'; view: Focus; at: readonly (readonly [number, number])[]; kid: readonly [number, number]; /** Where the music show is, and how big. */ show: readonly [number, number, number] }
export const MAP_PLACES: readonly MapPlace[] = [
  { name: 'mid', view: { x: 210, y: 206, w: 1190, h: 494 }, at: [[356, 560], [556, 326], [800, 560], [1050, 326], [1296, 560]], kid: [1050, 662], show: [803, 300, 0.9] },
  { name: 'wide', view: { x: 14, y: 316, w: 1586, h: 330 }, at: [[136, 530], [384, 444], [634, 526], [1238, 444], [1480, 530]], kid: [1034, 622], show: [862, 452, 0.82] },
  { name: 'tall', view: { x: 440, y: 156, w: 760, h: 990 }, at: [[592, 1066], [1050, 872], [650, 660], [1032, 450], [640, 280]], kid: [890, 754], show: [848, 992, 0.82] },
]
