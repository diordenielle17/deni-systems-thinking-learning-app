// Lantern lagoon: thin paper on bamboo frames, lit from inside. See STYLE.md.
export const INK = '#1d1030'
export const CARD = { ink: '#0f2f38', water: '#35b8c4', hill: '#86cf74', pop: '#ff9e2c', paper: '#fffdf2', in: '#35c98d', out: '#ff8a1f', next: '#ffd23f' }
const TONES = {
  hide: ['#d9c8ff', '#7f63c4'], hideDark: ['#a78be0', '#573f9a'], horn: ['#fff6dc', '#f2c98a'], petal: ['#ffb3a1', '#ef3358'], heart: ['#fff7c9', '#ffc23d'],
  duck: ['#fffbd0', '#ffc52e'], coat: ['#fff2a8', '#ff9f1f'], boot: ['#ff9d8a', '#d92c50'], red: ['#ffb08f', '#e2314f'], jade: ['#c6ffe1', '#22a07c'], mango: ['#fff3b4', '#ffa726'],
  ube: ['#dcc6ff', '#7a4fc0'], capiz: ['#fffdf2', '#f4dcae'], cloud: ['#ffffff', '#a9e0ec'], leaf: ['#c9f59a', '#2f9a55'], frog: ['#dcffb0', '#4fae4a'], straw: ['#fff0c0', '#d9a24a'], clay: ['#ffd0a8', '#c9623a'], cookie: ['#ffe0ab', '#cf8a44'], egg: ['#ffffff', '#f3d9b8'], shell: ['#ffe9f0', '#ff94ab'], sleep: ['#4d7f86', '#1b4650'],
} as const
export type Tone = keyof typeof TONES
const GLOW = { mango: '#ffb43d', red: '#ff5a6a', jade: '#3fe0b0', ube: '#a57bff', aqua: '#5fe6ee', capiz: '#ffe7b0' } as const
export type Glow = keyof typeof GLOW
/** One lantern piece: glowing paper with a dark bamboo frame. */
export const P = (d: string, tone: Tone | `#${string}`, width = 5) => `<path d="${d}" fill="${tone in TONES ? `url(#g-${tone})` : tone}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`
export const halo = (x: number, y: number, r: number, c: Glow, o = 0.6, cls = '') => `<circle ${cls ? `class="${cls}"` : `opacity="${o}"`} cx="${x}" cy="${y}" r="${r}" fill="url(#h-${c})"/>`
export const star = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) => {
  let s = ''
  for (let i = 0; i < n * 2; i++) { const a = ((rot + (i * 180) / n) * Math.PI) / 180, q = i % 2 ? r : R; s += `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}` }
  return `${s}Z`
}
/** A question mark, drawn around the middle. Never typed: a typed one is read together with the words, and depends on the font. */
export const query = (size: number, color: string, edge = 0) => { const one = (c: string, more: number) => `<path d="M40 33Q42 22 52 23Q63 26 58 36Q50 40 50 47" fill="none" stroke="${c}" stroke-width="${7.5 + more}" stroke-linecap="round"/><circle cx="50" cy="60" r="${4.8 + more / 2}" fill="${c}"/>`; return `<g transform="scale(${size}) translate(-50.5 -42)">${edge ? one(INK, edge) : ''}${one(color, 0)}</g>` }
export const at = (x: number, y: number, s: string, k = 1, extra = '') => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}${extra}">${s}</g>`
export const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
/** Shared colours, drawn once for the whole app. */
export const DEFS = `<defs>${Object.entries(TONES).map(([k, [a, b]]) => `<radialGradient id="g-${k}" cx=".5" cy=".42" r=".68"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}
${Object.entries(GLOW).map(([k, c]) => `<radialGradient id="h-${k}"><stop stop-color="${c}" stop-opacity=".75"/><stop offset=".5" stop-color="${c}" stop-opacity=".24"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
<radialGradient id="kGlow"><stop stop-color="#fffbd0"/><stop offset=".4" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
<pattern id="capiz" width="38" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H38V38" fill="none" stroke="${INK}" stroke-width="3" opacity=".3"/></pattern>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0c3a47"/><stop offset=".45" stop-color="#1d7a7c"/><stop offset=".74" stop-color="#f2a65a"/><stop offset="1" stop-color="#ffd58a"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#e79a5c"/><stop offset=".16" stop-color="#2d8b8c"/><stop offset="1" stop-color="#08303c"/></linearGradient>
<linearGradient id="land" x2="0" y2="1"><stop stop-color="#4fbf7a"/><stop offset=".22" stop-color="#2b8a5c"/><stop offset="1" stop-color="#0d3f3c"/></linearGradient><linearGradient id="far" x2="0" y2="1"><stop stop-color="#7ad48a"/><stop offset="1" stop-color="#2f8f6a"/></linearGradient>
<linearGradient id="aq" x2="0" y2="1"><stop stop-color="#d8fffb"/><stop offset=".35" stop-color="#5fe6ee"/><stop offset="1" stop-color="#149bb0"/></linearGradient></defs>`
