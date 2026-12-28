import type { Costume } from '../app/save'
import { at, CARD, halo, INK as k, many, P, star, type Tone } from './paint'
import { boat, carabao, crab, duck, face, flower, frog, hen, kid, kislap, oven, parolSmall, shed } from './friends'

import { DRUM_PLACES, spouts, type DrumPlace, type MapPlace } from './places'

const streak = (x: number, c: string, w: number, y = 770) => many(6, (i) => `<rect x="${(x - w * (0.5 - i * 0.05) + (i % 2 ? 9 : -9)).toFixed(0)}" y="${y + i * 21}" width="${(w * (1 - i * 0.1)).toFixed(0)}" height="9" rx="4.500" fill="${c}" opacity="${(0.6 - i * 0.08).toFixed(2)}"/>`)
const rope = (x1: number, y1: number, x2: number, y2: number, s: number) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.max(y1, y2) + s * 2} ${x2} ${y2}" fill="none" stroke="${k}" stroke-width="4"/>`
const parol = (x: number, y: number, s: number, tone: 'red' | 'jade' | 'mango' | 'ube', glow: 'red' | 'jade' | 'mango' | 'ube') => at(x, y, halo(0, 0, 120, glow, 0.7) + `<circle r="58" fill="none" stroke="#f4dcae" stroke-width="5"/>` + `<g transform="scale(1.500)">${parolSmall(tone)}</g>`, s)
/** A bamboo raft from one side to the other. A tall screen has two: one behind, one in front. */
const raftOf = (x1: number, x2: number, y: number) => { const w = x2 - x1, posts = Math.round((w - 60) / 135), flags = Math.round(w / 59); return at(x1, y - 702, many(3, (i) => `<rect x="${-i * 14}" y="${702 + i * 24}" width="${w + i * 28}" height="28" rx="14" fill="${['#f0cd84', '#d8a953', '#b98538'][i]}" stroke="${k}" stroke-width="5"/>`)
  + many(posts + 1, (i) => { const x = 34 + (i * (w - 68)) / posts; return `<path d="M${x.toFixed(0)} 704V776" stroke="${k}" stroke-width="7"/><path d="M${(x - 8).toFixed(0)} 708v64M${(x + 8).toFixed(0)} 708v64" stroke="#d92c50" stroke-width="5"/>` })
  + many(flags, (i) => `<path d="M${(((i + 0.5) * w) / flags - 8).toFixed(0)} 778l16 0l-8 26z" fill="${['#ff9f1f', '#e2314f', '#22a07c', '#7a4fc0'][i % 4]}" stroke="${k}" stroke-width="3"/>`)) }

const HILLS = `<path d="M-500 524L-380 440L-240 480L-80 430L20 470L130 420L210 452L330 360Q372 330 408 364L520 460L600 440L720 524Z" fill="#2a6a72"/><path d="M-500 524L-300 470L-100 500L70 470L200 500L300 440L470 524Z" fill="#17505a"/>
 <path d="M1180 524L1330 410Q1376 378 1420 414L1540 486L1660 440L1800 400L1960 470L2200 430V524Z" fill="#2a6a72"/><path d="M1290 524L1420 470L1640 510L1840 480L2200 510V524Z" fill="#17505a"/>`
const GLINTS = `<g fill="#bff3ea">${many(40, (i) => `<rect x="${-460 + ((i * 263) % 2560)}" y="${548 + ((i * 47) % 420)}" width="${60 + ((i * 31) % 90)}" height="5" rx="2.500" opacity="${(0.12 + (i % 4) * 0.05).toFixed(2)}"/>`)}</g>`
const ROPES = `${rope(-500, 40, -20, 60, 54)}${rope(-20, 60, 560, 40, 54)}${rope(560, 40, 1130, 34, 20)}${rope(1130, 34, 1640, 70, 40)}${rope(1640, 70, 2200, 40, 40)}`
/** The land, and its mirror picture on both sides. A very low screen sees far to the left and the right. */
const around = (land: string) => `${land}<g transform="translate(4398 0) scale(-1 1)">${land}</g><g transform="translate(-998 0) scale(-1 1)">${land}</g>`
/** Sky, far mountains, sea and boats. Night falls a little between steps as she plays.
 *  Star lanterns hang here only when no lesson is on: next to the drum they look like its faucets. */
/** The boats and the star lanterns are only there when no lesson is on. They never hang behind someone. */
export const lagoon = (rafts: readonly (readonly [number, number, number])[] = [], west = 40, east = 1560) => `<rect x="-3200" y="-1100" width="8100" height="990" fill="#0c3a47"/><rect x="-3200" y="1150" width="8100" height="1460" fill="#08303c"/><rect x="-3200" y="-120" width="8100" height="680" fill="url(#sky)"/>
 <g fill="#fff3cf">${[[120, 70], [260, 130], [430, 60], [560, 150], [985, 70], [1080, 190], [1460, 90], [1530, 220], [60, 230], [395, 190], [1700, 120], [1850, 60], [-120, 90], [-260, 180], [700, -40], [300, -60], [1250, -50]].map(([x, y], i) => `<path d="${star(x!, y!, i % 3 ? 6 : 9, i % 3 ? 2.4 : 3.4, 4)}"/>`).join('')}</g>
 ${halo(1050, 520, 330, 'mango', 0.9)}<path d="M978 524a72 72 0 0 1 144 0Z" fill="#fff1c4"/>
 ${around(HILLS)}
 <rect x="-3200" y="520" width="8100" height="640" fill="url(#sea)"/>${around(GLINTS)}${streak(1050, '#fff1c4', 150, 532)}
 ${rafts.length ? '' : at(west, 548, boat('jade', 'mango'), 0.6) + streak(west, '#ffb43d', 84, 580) + at(east, 550, boat('ube', 'mango'), 0.64) + streak(east, '#a57bff', 90, 584)}
 ${around(ROPES)}
 ${rafts.length ? '' : parol(98, 176, 0.72, 'red', 'red') + parol(460, 150, 0.46, 'jade', 'jade') + parol(1430, 190, 0.6, 'ube', 'ube')}
 ${rafts.map(([a, b, y]) => streak(a + (b - a) * 0.22, '#a57bff', 220, y + 68) + streak(800, '#5fe6ee', 300, y + 68) + streak(a + (b - a) * 0.78, '#ff5a6a', 200, y + 68) + raftOf(a, b, y)).join('')}
 <rect class="night" x="-3200" y="-1100" width="8100" height="3700" fill="#04141f"/>`

const leaf = (x: number, y: number, r: number, s: number, c: string) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C60 -70 190 -84 290 -10 C200 40 80 50 0 0Z" fill="${c}"/><path d="M0 0 C60 -70 190 -84 290 -10" stroke="#ffb43d" stroke-opacity=".75" stroke-width="4" fill="none"/><path d="M8 -2Q140 -30 270 -10" stroke="#ffb43d" stroke-opacity=".25" stroke-width="4" fill="none"/></g>`
export const leaves = leaf(-40, 330, -66, 1.1, '#0b2f33') + leaf(-30, 350, -38, 1.2, '#0f3d3f') + leaf(-40, 366, -12, 1.1, '#0b2f33')

// ---------- the drum ----------
export const DRUM = { top: 334, bottom: 586, duckX: 806, board: { x: 1092, y: 140, w: 172, h: 80 } }
export const waterY = (level: number) => DRUM.top + (DRUM.bottom - DRUM.top) * (1 - level * 0.94)
const SHELL = 'M664 286Q800 262 936 286Q994 440 948 604Q800 634 652 604Q606 440 664 286Z', HOLE = 'M712 330H888Q910 330 912 354Q924 460 910 566Q908 590 884 590H716Q692 590 690 566Q676 460 688 354Q690 330 712 330Z'
const wheel = (n: string) => `<g class="wheel" data-p="wheel-${n}"><g transform="scale(.84)">${P(star(0, 0, 58, 27), 'red')}<path d="M0 -58V24M55 -18L-23 8M-55 -18L23 8M34 47L-14 -19M-34 47L14 -19" stroke="${k}" stroke-width="2.500" opacity=".45"/>${P('M-16 0A16 16 0 1 1 16 0A16 16 0 1 1 -16 0Z', 'mango')}</g></g>`
/** The star that opens a faucet stands clear of the drum. The spout reaches as far as the tub and the pot are away. */
const STAR = 82
const pipe = (n: number) => `M-8 -20H${n - 14}Q${n + 16} -20 ${n + 16} 10V40H${n - 16}V22Q${n - 16} 14 ${n - 24} 14H-8Z`, mouth = (n: number) => `M${n - 22} 38H${n + 22}V54H${n - 22}Z`
const faucet = (s: 1 | -1, n: string, reach: number) => `<g data-p="faucet-${n}" transform="translate(${s < 0 ? 640 : 960} 540) scale(${s} 1)">${P(pipe(reach), 'mango').replace('<path', `<path data-p="pipe-${n}"`)}${P(mouth(reach), 'horn').replace('<path', `<path data-p="mouth-${n}"`)}${P(`M${STAR - 8} -22H${STAR + 8}V-52H${STAR - 8}Z`, 'horn')}${halo(STAR, -66, 80, 'red', 0.6)}<g transform="translate(${STAR} -66)"><circle class="point" data-p="point-${n}" r="68" fill="none" stroke="#fff6c2" stroke-width="10" stroke-dasharray="20 14"/>${wheel(n)}</g></g>`
type Pt = readonly [number, number]
type Line = readonly [from: Pt, to: Pt]
interface Way { d: string; tip: [number, number, number] }
/** The arrows that explain. One plain shape each, and always the same size. */
export const ARROW = { body: 26, head: 58, point: 44 }
/** Where each arrow goes. Rain: from under its cloud into the drum, side by side. Faucet: out of its own mouth, straight down. */
export function arrowPoints(p: DrumPlace): Record<'t-rain1' | 't-rain2' | 't-left' | 't-right', Line> {
  const [l, r] = spouts(p), [c1, c2] = p.clouds, end = 364, a: Pt = [Math.min(716, c1[0] + 42), c1[1] + 42], lean = (716 - a[0]) / (end - a[1])
  return {
    't-rain1': [a, [716, end]], 't-rain2': [[887 - lean * (end - c2[1] - 42), c2[1] + 42], [887, end]],
    't-left': [[l, 584], [l, 702 + p.cara[1]]], 't-right': [[r, 584], [r, 702 + p.flor[1]]],
  }
}
const way = ([[u, v], [x, y]]: Line): Way => {
  const f = 1 - ARROW.point / Math.hypot(x - u, y - v), e: Pt = [u + (x - u) * f, v + (y - v) * f]
  return { d: `M${u.toFixed(1)} ${v.toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`, tip: [e[0], e[1], (Math.atan2(y - v, x - u) * 180) / Math.PI] }
}
/** Every line that changes when things stand elsewhere: the falling water and the arrows. */
export function lines(p: DrumPlace) {
  const [l, r] = spouts(p), [c1, c2] = p.clouds, tub = 690 + p.cara[1], pot = 700 + p.flor[1], go = arrowPoints(p)
  const fall = (x: number, y: number, side: number) => `M${x} 592Q${x + side * 3} ${(592 + y) / 2} ${x + side * 12} ${y}`
  return {
    streamL: fall(l, tub, -1), streamR: fall(r, pot, 1), pipe: pipe(p.spout), mouth: mouth(p.spout),
    'rain-1': c1[0] + 46, 'rain-2': c2[0] + 8,
    't-rain1': way(go['t-rain1']), 't-rain2': way(go['t-rain2']), 't-left': way(go['t-left']), 't-right': way(go['t-right']),
  } satisfies Record<string, string | number | Way>
}
/** A thick arrow that grows along a link that is working. Green goes in, orange goes out, as in the picture words. */
const HEAD = `M-3 ${-ARROW.head / 2 + 5}L${ARROW.point - 6} 0L-3 ${ARROW.head / 2 - 5}Z`
const link = (id: string, { d, tip: [x, y, deg] }: Way, col: string) => { const t = `translate(${x} ${y}) rotate(${deg})`, body = (c: string, w: number) => `<path class="body" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
  return `<g class="trail" data-p="${id}">${body(k, ARROW.body + 6)}<path class="tip" transform="${t}" d="${HEAD}" fill="${k}" stroke="${k}" stroke-width="18" stroke-linejoin="round"/>${body(col, ARROW.body - 6)}<path class="tip" transform="${t}" d="${HEAD}" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round"/></g>` }
/** A cloud beside the drum: the wind blows its drops over the edge, and then they fall in. */
export const blow = (x: number) => `${Math.max(0, 722 - x)}px`
const rain = (n: number, x: number) => `<g clip-path="url(#air)"><g class="rain" data-p="rain-${n}" style="--in:${blow(x)}" transform="translate(${x} 0)" fill="#eaffff" stroke="#35b8c4" stroke-width="3">${[[0, 0], [-16, 0.25], [14, 0.5], [-4, 0.75]].map(([dx, d]) => `<path class="drop" style="animation-delay:-${d}s" d="M${dx!} 190c9 13 12 18 12 24a12 12 0 1 1 -24 0c0 -6 3 -11 12 -24Z"/>`).join('')}</g></g>`
const cloud = (n: number, [x, y]: readonly [number, number]) => `<g data-g="cloud-${n}" transform="translate(${x} ${y})">${at(0, 0, `<g class="cloud" data-p="cloud-${n}"><g class="${n === 1 ? 'bob' : 'bob b'}">${halo(0, -10, 210, 'aqua', 1, 'lamp')}${P('M-128 40 C-176 38 -176 -22 -128 -26 C-126 -70 -66 -82 -42 -52 C-20 -96 54 -92 62 -44 C104 -62 144 -30 130 0 C162 14 150 42 118 40Z', 'cloud')}<g class="sad"><path d="M-128 40 C-176 38 -176 -22 -128 -26 C-126 -70 -66 -82 -42 -52 C-20 -96 54 -92 62 -44 C104 -62 144 -30 130 0 C162 14 150 42 118 40Z" fill="rgba(16,30,48,.6)"/></g>${face()}</g></g>`, 0.52)}</g>`
export const WAVE = 'M660 6q17.500 -14 35 0t35 0t35 0t35 0t35 0t35 0t35 0t35 0'
export const board = (x: number, y: number) => at(x, y, P('M-116 -66H116V66H-116Z', 'mango') + P('M-102 -54H102V54H-102Z', '#fffdf2') + `<path d="M-70 -66L-56 -190M70 -66L56 -190" stroke="${k}" stroke-width="5"/>`)

const move = ([x, y, s = 1]: readonly number[]) => `translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}`
/** Everyone who stands somewhere else on another shape of screen. */
export const spots = (p: DrumPlace): Record<string, string> => ({ cara: move(p.cara), flor: move(p.flor), kid: move(p.kid), board: move(p.board), 'cloud-1': move(p.clouds[0]), 'cloud-2': move(p.clouds[1]) })
const first = DRUM_PLACES[0]!, L = lines(first), G = spots(first)
export const drumScene = (costume: Costume, photo?: string) => `<defs><clipPath id="air"><rect x="600" y="196" width="400" height="388"/></clipPath><clipPath id="win"><path d="${HOLE}"/></clipPath></defs>
 ${halo(800, 470, 330, 'aqua', 0.75)}${P('M604 610H996V636H604Z', 'capiz')}${P('M640 636H678L664 706H624ZM922 636H960L976 706H936Z', 'horn')}
 <ellipse cx="800" cy="283" rx="132" ry="20" fill="#14262f"/><path d="${HOLE}" fill="#0d3038"/>${rain(1, L['rain-1'])}${rain(2, L['rain-2'])}
 <g clip-path="url(#win)"><g data-p="water"><path d="${WAVE}V320H660Z" fill="url(#aq)"/><path d="${WAVE}" fill="none" stroke="#fff" stroke-width="6"/></g></g>
 <g data-p="drum"><path d="${SHELL}${HOLE}" fill-rule="evenodd" fill="url(#g-capiz)" stroke="${k}" stroke-width="6"/><path d="${SHELL}${HOLE}" fill-rule="evenodd" fill="url(#capiz)"/><path d="${HOLE}" fill="none" stroke="${k}" stroke-width="16"/><path d="${HOLE}" fill="none" stroke="#ffc23d" stroke-width="8"/><path d="M640 372H682M918 372H961M632 540H686M914 540H966" stroke="${k}" stroke-width="6"/></g>
 <g class="goal" data-p="star"><path d="M744 0H902" stroke="#fff6c2" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/><g transform="translate(722 0)">${halo(0, 0, 60, 'mango', 0.9)}${P(star(0, 0, 32, 14), 'mango', 4)}</g></g>
 ${link('t-rain1', L['t-rain1'], CARD.in)}${link('t-rain2', L['t-rain2'], CARD.in)}
 <g data-p="duck"><circle class="hold" data-p="hold" cy="-22" r="62" fill="none" stroke="#fff6c2" stroke-width="12" stroke-linecap="round" transform="rotate(-90 0 -22)"/><g data-p="duckIn">${duck()}</g></g>
 <g class="spill" fill="none" stroke-linecap="round"><path d="M664 282Q606 300 610 400T604 612M936 282Q994 300 990 400T996 612" stroke="#35b8c4" stroke-width="26"/><path class="flow" d="M664 282Q606 300 610 400T604 612M936 282Q994 300 990 400T996 612" stroke="#eaffff" stroke-width="9"/></g>
 <g data-g="kid" transform="${G.kid}">${halo(0, -60, 130, 'mango', 0.5)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g>
 <g data-g="cara" transform="${G.cara}"><g class="cara" data-p="cara">${halo(414, 590, 300, 'ube', 1, 'lamp')}${at(412, 548, carabao())}<ellipse cx="430" cy="688" rx="176" ry="26" fill="${k}"/><ellipse class="tubwater" cx="430" cy="690" rx="160" ry="18" fill="#5fe6ee"/>
  <g class="bubbles">${[[312, 676, 17], [340, 662, 12], [520, 668, 15], [546, 682, 10], [366, 684, 10], [492, 682, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#35b8c4" stroke-width="3"/>`).join('')}</g>
  ${P('M254 688Q430 732 606 688L584 782Q430 816 276 782Z', 'red')}<path d="M254 688Q430 732 606 688L584 782Q430 816 276 782Z" fill="url(#capiz)"/>${many(5, (i) => P(star(310 + i * 60, 748 + 12 * (1 - ((i - 2) / 2) ** 2),  20, 9), 'mango'))}</g></g>
 <g class="streamL"><path d="${L.streamL}" fill="none" stroke="#35b8c4" stroke-width="24" stroke-linecap="round"/><path class="flow" d="${L.streamL}" fill="none" stroke="#eaffff" stroke-width="10"/></g>
 <g data-g="flor" transform="${G.flor}"><g class="flor" data-p="flor">${halo(1138, 490, 250, 'red', 1, 'lamp')}<g fill="none" stroke-linecap="round"><g class="happy"><path d="M1120 716C1108 640 1124 580 1138 500" stroke="${k}" stroke-width="22"/><path d="M1120 716C1108 640 1124 580 1138 500" stroke="#7fd66b" stroke-width="13"/></g><g class="sad"><path d="M1120 716C1108 650 1118 576 1160 568Q1190 564 1200 596" stroke="${k}" stroke-width="21"/><path d="M1120 716C1108 650 1118 576 1160 568Q1190 564 1200 596" stroke="#5c7a56" stroke-width="12"/></g></g>
  <g class="happy">${P('M1118 660C1150 596 1214 600 1236 626C1206 662 1160 676 1118 660Z', 'leaf')}${P('M1114 640C1088 588 1040 594 1026 614C1046 646 1080 658 1114 640Z', 'leaf')}</g><g class="sad">${P('M1118 670C1160 660 1200 690 1202 722C1166 722 1130 706 1118 670Z', '#4d6b50')}${P('M1114 672C1080 664 1052 690 1050 716C1080 716 1108 704 1114 672Z', '#4d6b50')}</g>
  <g class="bloom">${flower()}</g>${P('M994 700H1246V732H994Z', 'mango')}${P('M1010 732H1230L1206 798H1034Z', 'jade')}<path d="M1010 732H1230L1206 798H1034Z" fill="url(#capiz)"/></g></g>
 <g class="streamR"><path d="${L.streamR}" fill="none" stroke="#35b8c4" stroke-width="24" stroke-linecap="round"/><path class="flow" d="${L.streamR}" fill="none" stroke="#eaffff" stroke-width="10"/></g>
 ${link('t-left', L['t-left'], CARD.out)}${link('t-right', L['t-right'], CARD.out)}${faucet(-1, 'left', first.spout)}${faucet(1, 'right', first.spout)}${cloud(1, first.clouds[0])}${cloud(2, first.clouds[1])}
 <g data-g="board" transform="${G.board}"><g class="board">${board(1178, 180)}<path data-p="line" fill="none" stroke="#149bb0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g data-p="dot"><g transform="translate(0 2) scale(.5)">${duck()}</g></g></g></g>
 <g data-p="stickers"></g><g class="kislap" data-p="kislap"><g class="bob">${kislap()}</g></g>`

// ---------- a new place: things go in, things go out ----------
export const BOX = { x: 668, y: 392, w: 264, h: 188, cols: 4, dx: 66, dy: 62 }
export const slot = (i: number): [number, number] => [BOX.x + 33 + (i % BOX.cols) * BOX.dx, BOX.y + BOX.h - 32 - Math.floor(i / BOX.cols) * BOX.dy]
const boxHole = `M${BOX.x + 20} ${BOX.y - 6}H${BOX.x + BOX.w - 20}Q${BOX.x + BOX.w} ${BOX.y - 6} ${BOX.x + BOX.w} ${BOX.y + 14}V${BOX.y + BOX.h - 14}Q${BOX.x + BOX.w} ${BOX.y + BOX.h + 6} ${BOX.x + BOX.w - 20} ${BOX.y + BOX.h + 6}H${BOX.x + 20}Q${BOX.x} ${BOX.y + BOX.h + 6} ${BOX.x} ${BOX.y + BOX.h - 14}V${BOX.y + 14}Q${BOX.x} ${BOX.y - 6} ${BOX.x + 20} ${BOX.y - 6}Z`
const holed = (d: string, tone: Tone) => `<path d="${d}${boxHole}" fill-rule="evenodd" fill="url(#g-${tone})" stroke="${k}" stroke-width="6" stroke-linejoin="round"/><path d="${d}${boxHole}" fill-rule="evenodd" fill="url(#capiz)"/><path d="${boxHole}" fill="none" stroke="#ffc23d" stroke-width="7"/>`
const wheelRound = (x: number) => P(`M${x - 40} 668A40 40 0 1 1 ${x + 40} 668A40 40 0 1 1 ${x - 40} 668Z`, 'ube') + P(star(x, 668, 24, 10), 'mango', 3)
const CONTAINER: Record<string, string> = {
  cookies: holed('M640 366Q640 340 666 340H934Q960 340 960 366V620Q960 660 920 660H680Q640 660 640 620Z', 'cloud') + P('M652 304H948V342H652Z', 'red') + P('M770 304Q770 272 800 272Q830 272 830 304Z', 'mango'),
  jeepney: holed('M606 340H990Q1010 340 1016 360L1040 470H1076Q1092 472 1092 490V640H606Z', 'red') + P('M590 322H1004Q1016 330 1004 344H590Q580 334 590 322Z', 'mango') + P('M956 386H996L1016 470H956Z', 'cloud') + wheelRound(700) + wheelRound(1000) + `<circle cx="1072" cy="540" r="17" fill="#fff6c2" stroke="${k}" stroke-width="5"/>` + many(6, (i) => P(star(650 + i * 54, 612, 15, 7), 'mango', 3)),
  shells: holed('M632 356H968L936 640Q934 660 914 660H686Q666 660 664 640Z', 'jade') + `<path d="M644 356C660 250 940 250 956 356" fill="none" stroke="${k}" stroke-width="16"/><path d="M644 356C660 250 940 250 956 356" fill="none" stroke="#ffc23d" stroke-width="8"/>`,
  eggs: holed('M620 372Q800 336 980 372Q990 520 920 660H680Q610 520 620 372Z', 'straw') + `<path d="M640 372C660 236 940 236 960 372" fill="none" stroke="${k}" stroke-width="20"/><path d="M640 372C660 236 940 236 960 372" fill="none" stroke="#e0ab55" stroke-width="11"/>`,
  toys: holed('M630 362H970V660H630Z', 'ube') + P('M616 336H984V368H616Z', 'mango') + many(5, (i) => P(star(680 + i * 60, 624, 17, 8), 'mango', 3)),
}
const SOURCE: Record<string, () => string> = { cookies: () => at(400, 630, oven()), jeepney: () => at(400, 634, shed(), 1.15), shells: () => at(400, 640, crab(), 1.25), eggs: () => at(390, 620, P('M-110 40Q0 74 110 40L92 84H-92Z', 'straw') + hen(), 1.15), toys: () => at(400, 630, frog(), 1.3) }
export const storyScene = (id: string, costume: Costume, photo?: string) => `<g class="prop">${halo(800, 480, 330, 'mango', 0.6)}<path d="${boxHole}" fill="#0d3038"/>
 ${P('M604 660H996V686H604Z', 'capiz')}<g data-g="source"><g class="bobless" data-p="source">${SOURCE[id]!()}</g></g>
 <g data-p="things"></g><g data-p="drum">${CONTAINER[id]}</g></g><g data-g="kid">${halo(0, -60, 180, 'mango', 0.6)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g><g data-p="cue-in"></g><g data-p="cue-out"></g><g data-p="flying"></g>`

// ---------- the island map ----------
const sleeping = `<g class="sleeper">${P('M-70 30 C-84 -50 -40 -90 0 -90 C40 -90 84 -50 70 30Z', 'sleep')}<path d="M-34 -22q12 10 24 0M10 -22q12 10 24 0" stroke="#a9d3d3" stroke-width="6" fill="none" stroke-linecap="round"/>${P('M-96 -20 C-70 -104 40 -130 104 -64 C60 -30 -30 0 -96 -20Z', '#2c6a55')}<path d="M-80 -28Q10 -80 92 -66" stroke="#7fc99a" stroke-width="4" fill="none"/>${P('M-90 30H90L74 58H-74Z', '#8f6a35')}</g>`
export const mapScene = (done: boolean, place: MapPlace) => place.at.slice(0, 4).map(([px, py], i) => { const [qx, qy] = place.at[i + 1]!; return `<path d="M${px} ${py + 40}Q${(px + qx) / 2} ${Math.max(py, qy) + 90} ${qx} ${qy + 40}" fill="none" stroke="#fff3cf" stroke-width="7" stroke-dasharray="3 20" stroke-linecap="round" opacity=".55"/>` }).join('')
  + place.at.map(([x, y], i) => at(x, y, i === 2 ? `<g class="awake" data-p="place-2">${halo(0, -30, 230, 'aqua', 1)}${halo(0, -30, 170, 'mango', 0.9)}${P('M-62 -96Q0 -112 62 -96Q92 -20 66 48Q0 62 -66 48Q-92 -20 -62 -96Z', 'capiz')}<path d="M-46 -20q12 -10 23 0t23 0t23 0t23 0V34H-46Z" fill="url(#aq)" stroke="${k}" stroke-width="4"/>${at(2, -16, duck(), 0.75)}${P('M-104 52H104L88 84H-88Z', 'straw')}${done ? at(-84, -84, parolSmall('red'), 0.7) + at(84, -84, parolSmall('jade'), 0.7) + at(82, 40, `<circle r="32" fill="#1f9a6d" stroke="${k}" stroke-width="7"/><path d="M-15 1L-4 13L16 -11" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`) : ''}</g>` : `<g data-p="place-${i}">${sleeping}</g>`, i === 2 ? 1.25 : 1)).join('')
export const STICKERS: Record<string, () => string> = { frog: () => frog(), ducks: () => at(-34, 20, duck(), 0.8) + at(38, 28, duck(), 0.55), parol: () => at(0, -10, parolSmall('red'), 1.25), boat: () => at(0, 20, boat('jade', 'mango'), 0.6), crab: () => crab() }
