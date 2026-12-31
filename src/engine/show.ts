// The music show. One idea: more music brings more friends, and more friends make more music, until the stage has too much.
// Only numbers and names here: no drawing, no sound, no words.
export type Star = 'kid' | 'duck' | 'cara' | 'frog' | 'goat'
/** In the order of their places on the stage. */
export const STARS: Star[] = ['kid', 'duck', 'cara', 'frog', 'goat']
export type Slot = 'head' | 'body' | 'hand'
export const SLOTS: Slot[] = ['head', 'body', 'hand']
export type Wear = 'crown' | 'flower' | 'party' | 'cape' | 'tutu' | 'vest' | 'boots' | 'ribbon' | 'mic'
/** Three places on a friend, and three things for each place. */
export const RACK: Record<Slot, Wear[]> = { head: ['crown', 'flower', 'party'], body: ['tutu', 'cape', 'vest'], hand: ['ribbon', 'mic', 'boots'] }
export const WEAR: Wear[] = SLOTS.flatMap((s) => RACK[s])
export const slotOf = (w: Wear): Slot => SLOTS.find((s) => RACK[s].includes(w))!
/** What a friend wears. `c` is the colour of all their clothes. */
export interface Outfit { head?: Wear; body?: Wear; hand?: Wear; c: number }
export type Closet = Record<Star, Outfit>
export const COLOURS = 4
export const bare = (): Closet => ({ kid: { c: 0 }, duck: { c: 1 }, cara: { c: 2 }, frog: { c: 3 }, goat: { c: 0 } })

export interface Show {
  /** Who has come. Frog and Goat come when they hear the music. */
  here: Star[]
  on: Star[]
  wear: Closet
  /** Small friends in the sand who dance along. */
  crowd: number
  poles: number
  /** How long it has been too much for the stage. Below zero: calm steps that are left after building. */
  shake: number
  down: boolean
  /** The whale rests this many steps before it comes again. */
  whale: number
  /** Whose place is where. The places have the names of STARS, from left to right, and she may swap the friends. */
  spots: Star[]
  /** Who danced when the stage fell. They hop back up when she has built it again. */
  fell: Star[]
}
/** What stays when she goes away: her stage is as she left it. */
export type Left = Pick<Show, 'here' | 'on' | 'poles' | 'spots'>
export const leftOf = (s: Left & Pick<Show, 'down' | 'fell'>): Left => ({ here: s.here, on: s.down ? s.fell : s.on, poles: s.poles, spots: s.spots })
export const newShow = (wear: Closet = bare(), left?: Left): Show => ({ here: ['kid', 'duck', 'cara'], on: [], wear, crowd: 0, poles: 0, shake: 0, down: false, whale: 0, spots: STARS, fell: [], ...left })
/** The place where a friend dances and waits, by the name of that place. */
export const spotOf = (s: Pick<Show, 'spots'>, who: Star): Star => STARS[s.spots.indexOf(who)]!

export const wearing = (s: Show, who: Star): Wear[] => SLOTS.flatMap((k) => s.wear[who][k] ?? [])
/** How loud the friends on the stage are. Everything they wear plays along. */
export const sound = (s: Show) => s.on.reduce((n, who) => n + 2 + wearing(s, who).length, 0)
export const loud = (s: Show) => sound(s) + s.crowd
/** Three small friends fit in front of each dancer. */
export const room = (s: Show) => s.on.length * 3
/** How many small friends hear the music now, and want to come. */
export const crowdFor = (s: Show) => Math.min(room(s), Math.floor(loud(s) / 2))
export const POLES = 3
export const strength = (s: Show) => 16 + 8 * s.poles
/** From here on the stage creaks, so she sees it coming. */
export const creaks = (s: Show) => !s.down && loud(s) > strength(s) * 0.8
/** So many steps with too much, and then it falls. One step is two beats. */
export const SHAKES = 8
/** After she has built the stage it holds for so many steps, whatever stands on it. */
export const CALM = 4
export const HEAR = { frog: 6, goat: 10 }
export const WHALE = 28
export const REST = 26
/** How many of the five lanterns are lit: the picture of how loud it is. */
export const lit = (s: Show) => [1, 6, 12, 20, WHALE].filter((n) => loud(s) >= n).length

export const hop = (s: Show, who: Star, up: boolean): Show => (!s.here.includes(who) || s.on.includes(who) === up || (up && s.down) ? s : { ...s, on: up ? STARS.filter((x) => x === who || s.on.includes(x)) : s.on.filter((x) => x !== who) })
/** She puts a friend at another place. Who was there takes the old one. */
export const move = (s: Show, who: Star, to: Star): Show => { const from = spotOf(s, who), other = s.spots[STARS.indexOf(to)]!; return from === to ? s : { ...s, spots: s.spots.map((x) => (x === who ? other : x === other ? who : x)) } }
/** Puts it on, or takes it off when they wear it already. */
export function dress(s: Show, who: Star, w: Wear): Show {
  const k = slotOf(w), now = { ...s.wear[who] }; if (now[k] === w) delete now[k]; else now[k] = w
  return { ...s, wear: { ...s.wear, [who]: now } }
}
export const paint = (s: Show, who: Star): Show => ({ ...s, wear: { ...s.wear, [who]: { ...s.wear[who], c: (s.wear[who].c + 1) % COLOURS } } })
export const pole = (s: Show): Show => (s.poles >= POLES ? s : { ...s, poles: s.poles + 1 })
/** The crab takes all the bamboo away again. Now it can fall again, and that is half the fun. */
export const unpole = (s: Show): Show => ({ ...s, poles: 0 })
export const build = (s: Show): Show => (s.down ? { ...s, down: false, shake: -CALM, on: s.fell, fell: [] } : s)

export type News = 'crowd' | 'frog' | 'goat' | 'creak' | 'shake' | 'safe' | 'fall' | 'whale'
/** Two beats pass. Friends come or go one after the other, never all at once. */
export function step(s: Show): { show: Show; news: News[] } {
  const news: News[] = [], want = s.down ? 0 : crowdFor(s), gap = want - s.crowd
  let n: Show = { ...s, crowd: s.crowd + Math.sign(gap) * Math.min(Math.abs(gap), Math.abs(gap) > 4 ? 2 : 1) }
  if (n.crowd > s.crowd) news.push('crowd')
  if (n.down) return { show: n, news }
  for (const who of ['frog', 'goat'] as const) if (!n.here.includes(who) && loud(n) >= HEAR[who]) { n = { ...n, here: [...n.here, who] }; news.push(who); break }
  if (creaks(n) && !creaks(s)) news.push('creak')
  if (n.shake < 0) n.shake++
  else if (loud(n) > strength(n)) { if (!n.shake) news.push('shake'); n.shake++ } else { if (n.shake) news.push('safe'); n.shake = 0 }
  if (n.shake > SHAKES) return { show: { ...n, on: [], fell: n.on, shake: 0, down: true }, news: [...news, 'fall'] }
  if (n.whale) n.whale--
  else if (loud(n) >= WHALE && n.shake <= 0) { n.whale = REST; news.push('whale') }
  return { show: n, news }
}
