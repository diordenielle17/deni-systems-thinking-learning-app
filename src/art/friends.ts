import type { Costume } from '../app/save'
import { INK as k, at, halo, many, P, star } from './paint'
const mirror = (s: string) => `<g transform="scale(-1 1)">${s}</g>`
const line = (d: string, w = 6) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const DIM = 'rgba(16,30,48,.62)'
/** Happy and sad faces are both drawn. The scene shows the one that is true. */
export const face = (s = 1) => `<g transform="scale(${s})"><g class="happy">${line('M-36 -8q9 -13 18 0M18 -8q9 -13 18 0M-16 10q16 16 32 0', 7)}</g><g class="sad">${line('M-34 -6q9 9 18 0M16 -6q9 9 18 0M-8 14q8 -6 16 0', 7)}</g></g>`

export function carabao() {
  const horn = 'M-34 -66 C-84 -88 -136 -72 -160 -132 C-186 -62 -128 -10 -50 -26Z', ear = 'M-58 -16 C-92 -34 -128 -18 -140 10 C-112 24 -80 18 -56 4Z', body = 'M-138 190 C-160 50 -96 -26 0 -26 C96 -26 160 50 138 190Z', head = 'M-68 -44 C-62 -88 62 -88 68 -44 C80 -6 62 36 54 62 C44 108 -44 108 -54 62 C-62 36 -80 -6 -68 -44Z'
  return P(body, 'hideDark') + P(horn, 'horn') + mirror(P(horn, 'horn')) + P(ear, 'hideDark') + mirror(P(ear, 'hideDark')) + P(head, 'hide') + P('M-14 -84 C-30 -110 -6 -112 0 -98 C8 -114 30 -108 14 -84 C22 -66 -22 -66 -14 -84Z', 'hideDark')
    + `<g class="shade sad" fill="${DIM}"><path d="${body}"/><path d="${horn}"/><path d="${horn}" transform="scale(-1 1)"/><path d="${ear}"/><path d="${ear}" transform="scale(-1 1)"/><path d="${head}"/></g><ellipse cx="0" cy="66" rx="50" ry="34" fill="#efe4ff"/><ellipse cx="-20" cy="60" rx="6" ry="8" fill="${k}"/><ellipse cx="20" cy="60" rx="6" ry="8" fill="${k}"/><circle cx="-48" cy="30" r="13" fill="#ff7fa0" opacity=".75"/><circle cx="48" cy="30" r="13" fill="#ff7fa0" opacity=".75"/>`
    + `<g class="happy">${line('M-46 2q14 -20 28 0M18 2q14 -20 28 0M-26 78q26 24 52 0', 7)}</g><g class="sad"><ellipse cx="-32" cy="2" rx="10" ry="13" fill="${k}"/><ellipse cx="32" cy="2" rx="10" ry="13" fill="${k}"/><circle cx="-28" cy="-3" r="4" fill="#fff"/><circle cx="36" cy="-3" r="4" fill="#fff"/>${line('M-50 -20l26 -10M50 -20l-26 -10M-20 90q20 -20 40 0', 7)}</g>`
}
const PETAL = 'M0 0 C-58 -30 -60 -96 -18 -108 C-8 -100 8 -100 18 -108 C60 -96 58 -30 0 0Z'
export const flower = () => many(5, (i) => `<g transform="rotate(${i * 72})">${P(PETAL, 'petal')}<path d="M0 -34 C-4 -56 -4 -70 0 -86" stroke="#c01f45" stroke-width="5" fill="none" stroke-linecap="round"/></g>`)
  + `<g class="shade sad" fill="rgba(16,30,48,.6)">${many(5, (i) => `<path d="${PETAL}" transform="rotate(${i * 72})"/>`)}</g>` + P('M-36 0A36 36 0 1 1 36 0A36 36 0 1 1 -36 0Z', 'heart')
  + `<g class="happy">${line('M-20 -4q7 -11 14 0M6 -4q7 -11 14 0M-12 10q12 13 24 0')}</g><g class="sad">${line('M-14 -5v3M14 -5v3M-10 18q10 -11 20 0')}</g>`
export const duck = () => P('M-42 -10 C-56 -22 -54 -30 -44 -30 C-30 -16 -14 -22 2 -20 C4 -26 2 -32 4 -40 C10 -62 46 -58 44 -32 C43 -18 34 -14 36 -4 C34 18 -28 22 -42 -10Z', 'duck')
  + `<path d="M43 -40q22 2 24 10q-12 7 -25 3Z" fill="#ff6a3c" stroke="${k}" stroke-width="3"/><circle cx="27" cy="-40" r="5" fill="${k}"/><path d="M-24 -10q18 -10 30 0q-10 16 -30 0Z" fill="#ff9f1f"/>`
const wing = `<path d="M-6 -2 C-30 -44 -66 -36 -58 -12 C-52 6 -24 6 -6 -2Z" fill="#d8fffb" opacity=".9"/>`
export const kislap = () => `<circle r="74" cy="26" fill="url(#kGlow)"/><g transform="scale(1.25)"><g class="wing">${wing}</g><g transform="scale(-1 1)"><g class="wing">${wing}</g></g>
 <path d="M-16 8 C-26 34 -12 56 0 58 C12 56 26 34 16 8Z" fill="#FFE169"/><path d="M-19 24q19 9 38 0M-17 38q17 8 34 0" stroke="#F2A516" stroke-width="4" fill="none"/><path d="M-15 12 C-18 -6 18 -6 15 12 C8 18 -8 18 -15 12Z" fill="#3c2160"/>
 <path d="M-10 -42q-8 -18 -20 -16M10 -42q8 -18 20 -16" stroke="#3c2160" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-31" cy="-58" r="5" fill="#FFE169"/><circle cx="31" cy="-58" r="5" fill="#FFE169"/>
 <circle cy="-24" r="25" fill="#3c2160"/><ellipse cx="-9" cy="-25" rx="8" ry="10" fill="#fff"/><ellipse cx="9" cy="-25" rx="8" ry="10" fill="#fff"/><circle cx="-7" cy="-23" r="4.600" fill="#241326"/><circle cx="7" cy="-23" r="4.600" fill="#241326"/><path d="M-6 -10q6 6 12 0" stroke="#FFE9C7" stroke-width="3" fill="none" stroke-linecap="round"/></g>`

/** Her avatar: one full costume with a round opening. Her photo, or a drawn face, goes inside. */
export function kid(costume: Costume, photo?: string) {
  const legs = P('M-34 6 L-30 62 L-8 62 L-6 14Z', 'boot') + `<g class="legR">${P('M34 6 L30 62 L8 62 L6 14Z', 'boot')}</g>`
  const arm = (t: 'coat' | 'capiz' | 'mango' | 'frog') => `<g class="armL">${P('M-38 -36 C-62 -26 -70 -8 -66 6 C-60 14 -50 10 -48 2 C-46 -8 -40 -14 -30 -18Z', t)}</g><g class="armR">${P('M38 -36 C62 -26 70 -8 66 6 C60 14 50 10 48 2 C46 -8 40 -14 30 -18Z', t)}</g>`
  const body = (t: 'coat' | 'capiz' | 'mango' | 'frog') => P('M-46 22 C-44 -30 -30 -58 0 -58 C30 -58 44 -30 46 22 C20 32 -20 32 -46 22Z', t)
  const suit = {
    raincoat: arm('coat') + body('coat') + P(HOOD, 'coat') + BUTTONS,
    farmer: arm('capiz') + body('capiz') + line('M-16 -50L0 -34L16 -50', 5) + P('M-20 -44C-8 -36 8 -36 20 -44L10 -26L0 -34L-10 -26Z', 'red') + P('M-44 -98A44 44 0 1 1 44 -98A44 44 0 1 1 -44 -98Z', 'capiz'),
    firefly: at(-34, -26, `<g class="wing">${wing}</g>`, 1.1) + `<g transform="translate(34 -26) scale(-1.100 1.100)"><g class="wing">${wing}</g></g>` + halo(0, 10, 70, 'mango', 0.8) + arm('mango') + body('mango') + line('M-42 -10Q0 4 42 -10M-46 10Q0 24 46 10', 6) + line('M-20 -140q-6 -24 -22 -24M20 -140q6 -24 22 -24', 5) + `<circle cx="-43" cy="-164" r="8" fill="#FFE169" stroke="${k}" stroke-width="3"/><circle cx="43" cy="-164" r="8" fill="#FFE169" stroke="${k}" stroke-width="3"/>` + P(HOOD, 'ube'),
    frog: arm('frog') + body('frog') + `<ellipse cy="-8" rx="24" ry="22" fill="#fffdf2" opacity=".7"/>` + P('M-46 -138A20 20 0 1 1 -8 -146ZM46 -138A20 20 0 1 0 8 -146Z', 'frog') + P(HOOD, 'frog') + `<circle cx="-29" cy="-152" r="8" fill="${k}"/><circle cx="29" cy="-152" r="8" fill="${k}"/><circle cx="-26" cy="-155" r="2.500" fill="#fff"/><circle cx="32" cy="-155" r="2.500" fill="#fff"/>`,
  }[costume]
  const drawn = `<path d="M-36 -108 C-30 -140 30 -140 36 -108 C20 -120 8 -112 -2 -122 C-10 -110 -26 -114 -36 -108Z" fill="#2a1528"/><circle cx="-13" cy="-97" r="4.500" fill="${k}"/><circle cx="13" cy="-97" r="4.500" fill="${k}"/>${line('M-10 -82q10 10 20 0', 4)}`
  const front = `<circle cy="-98" r="38" fill="#ffd0a3"/>${photo ? `<g clip-path="url(#faceHole)"><image href="${photo}" x="-38" y="-136" width="76" height="76" preserveAspectRatio="xMidYMid slice"/></g>` : drawn}<circle cy="-98" r="38" fill="none" stroke="#fffdf2" stroke-width="5"/>`
  const hat = costume === 'farmer' ? P('M-78 -116 C-44 -136 -20 -168 0 -172 C20 -168 44 -136 78 -116 C40 -106 -40 -106 -78 -116Z', 'straw') + line('M-44 -128Q0 -118 44 -128M-22 -148Q0 -142 22 -148', 3) : ''
  return legs + suit + front + hat
}
/** Only her head and shoulders, for the small pictures: her face must be big enough to know. It fits in x -80 to 80, y -176 to -20. */
export function bust(costume: Costume, photo?: string) {
  const t = ({ raincoat: 'coat', farmer: 'capiz', firefly: 'mango', frog: 'frog' } as const)[costume], whole = kid(costume, photo).replace(BUTTONS, '')
  return P('M-50 -20 C-48 -52 -30 -62 0 -62 C30 -62 48 -52 50 -20Z', t) + whole.slice(whole.indexOf(HEAD[costume]))
}
export const BUTTONS = '<circle cy="-22" r="5" fill="#fffdf2"/><circle cy="0" r="5" fill="#fffdf2"/>'
/** Where the drawing of the head begins in each costume. */
const HOOD = 'M-52 -98 C-52 -160 52 -160 52 -98 C52 -40 -52 -40 -52 -98Z'
const HEAD: Record<Costume, string> = {
  raincoat: P(HOOD, 'coat'),
  farmer: P('M-44 -98A44 44 0 1 1 44 -98A44 44 0 1 1 -44 -98Z', 'capiz'),
  firefly: line('M-20 -140q-6 -24 -22 -24M20 -140q6 -24 22 -24', 5),
  frog: P('M-46 -138A20 20 0 1 1 -8 -146ZM46 -138A20 20 0 1 0 8 -146Z', 'frog'),
}
export const FACE_CLIP = '<defs><clipPath id="pic280"><rect x="-140" y="-100" width="280" height="200" rx="24"/></clipPath><clipPath id="faceHole"><circle cy="-98" r="38"/></clipPath></defs>'

export const frog = () => P('M-60 40 C-84 10 -50 -20 0 -20 C50 -20 84 10 60 40 C40 58 -40 58 -60 40Z', 'frog') + P('M-52 -6 C-66 -40 -40 -62 0 -58 C40 -62 66 -40 52 -6 C36 16 -36 16 -52 -6Z', 'frog') + P('M-44 -52A20 20 0 1 1 -8 -56ZM44 -52A20 20 0 1 0 8 -56Z', 'frog') + `<circle cx="-27" cy="-64" r="8" fill="${k}"/><circle cx="27" cy="-64" r="8" fill="${k}"/><circle cx="-34" cy="-18" r="8" fill="#ff7fa0" opacity=".7"/><circle cx="34" cy="-18" r="8" fill="#ff7fa0" opacity=".7"/>` + line('M-22 -20q22 20 44 0')
export const hen = () => P('M-74 40 C-96 -10 -60 -14 -44 0 C-30 -8 -10 -10 4 -30 C10 -70 60 -70 62 -30 C70 10 50 52 0 56 C-40 58 -64 54 -74 40Z', 'capiz') + P('M16 -62 C10 -84 28 -84 30 -70 C36 -88 50 -80 46 -64Z', 'red') + `<path d="M60 -40l24 10l-24 10Z" fill="#ff9f1f" stroke="${k}" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="-40" r="6" fill="${k}"/>` + P('M-46 14 C-20 0 10 6 16 20 C0 44 -36 42 -46 14Z', 'mango') + P('M50 -16q14 4 8 18q-14 0 -8 -18Z', 'red')
export const crab = () => P('M-64 -20 C-92 -30 -96 -64 -70 -72 L-68 -54 L-54 -70 C-38 -56 -44 -32 -56 -18Z', 'red') + mirror(P('M-64 -20 C-92 -30 -96 -64 -70 -72 L-68 -54 L-54 -70 C-38 -56 -44 -32 -56 -18Z', 'red')) + line('M-50 34l-22 16M-34 42l-14 18M50 34l22 16M34 42l14 18', 7) + P('M-62 10 C-62 -36 62 -36 62 10 C56 50 -56 50 -62 10Z', 'red') + line('M-18 -22v-18M18 -22v-18', 6) + `<circle cx="-18" cy="-46" r="11" fill="#fff" stroke="${k}" stroke-width="4"/><circle cx="18" cy="-46" r="11" fill="#fff" stroke="${k}" stroke-width="4"/><circle cx="-16" cy="-45" r="5" fill="${k}"/><circle cx="20" cy="-45" r="5" fill="${k}"/>` + line('M-16 12q16 16 32 0')
export const oven = (glow = true) => (glow ? halo(0, 20, 150, 'mango', 0.7) : '') + P('M-100 70 V10 C-100 -90 100 -90 100 10 V70Z', 'clay') + P('M-52 70 V34 C-52 -20 52 -20 52 34 V70Z', '#3a1420') + `<g class="fire">${P('M-30 70 C-44 40 -14 44 -16 12 C6 24 0 40 12 22 C34 44 38 58 30 70Z', 'mango')}</g>` + P('M50 -58V-104H80V-36Z', 'clay') + line('M-34 -34q7 -10 14 0M20 -34q7 -10 14 0M-10 -26q10 8 20 0', 5)
export const shed = () => P('M-74 70V-20H-60V70ZM60 70V-20H74V70Z', 'straw') + P('M-84 20H84V36H-84Z', 'straw') + P('M-120 -16 L-62 -86 H62 L120 -16Z', 'straw') + line('M-104 -30H104M-84 -54H84', 3)
export const parolSmall = (tone: 'red' | 'jade' | 'mango' | 'ube' = 'red') => `<path d="M-20 18Q-26 38 -18 56M20 18Q26 38 18 56" stroke="#ffa726" stroke-width="5" fill="none" stroke-linecap="round"/>${P(star(0, 0, 40, 17), tone, 4)}${P(star(0, 0, 15, 7, 5, 90), 'mango', 3)}`
export const boat = (a: 'mango' | 'jade' | 'ube', b: 'red' | 'mango' | 'capiz') => P('M-6 -10V-150L-92 -22Z', a) + P('M6 -10V-164L86 -22Z', b) + `<path d="M6 -120L62 -58M6 -80L80 -30M-6 -104L-66 -60" stroke="${k}" stroke-width="3" opacity=".5"/>` + P('M-100 -10H102Q74 26 38 26H-44Q-76 26 -100 -10Z', 'red') + line('M-122 38H-8M12 38H128M-52 6V38M56 6V38', 7)
export const item: Record<string, () => string> = {
  cookies: () => P('M-25 0A25 25 0 1 1 25 0A25 25 0 1 1 -25 0Z', 'cookie', 4) + `<g fill="#5a2c1c"><circle cx="-9" cy="-8" r="4.500"/><circle cx="8" cy="-11" r="3.500"/><circle cx="11" cy="6" r="4.500"/><circle cx="-6" cy="10" r="4"/></g>`,
  jeepney: () => at(-2, 16, duck(), 0.6),
  shells: () => P('M0 22 C-10 22 -10 14 -10 14 C-34 4 -30 -26 0 -26 C30 -26 34 4 10 14 C10 14 10 22 0 22Z', 'shell', 4) + line('M-4 12L-17 -14M0 12V-20M4 12L17 -14', 3),
  eggs: () => P('M0 -28C15 -28 23 -4 23 6A23 21 0 1 1 -23 6C-23 -4 -15 -28 0 -28Z', 'egg', 4),
  toys: () => P('M-24 0A24 24 0 1 1 24 0A24 24 0 1 1 -24 0Z', 'red', 4) + P('M-24 0Q0 -14 24 0Q0 14 -24 0Z', 'capiz', 4) + P(star(0, 0, 9, 4), 'mango', 2),
}
