import type { Flows, Way } from '../levels/types'
// Every line Kislap says. Rules (tested): 8 words or fewer, common words, "touch" and never "tap".
const N = ['None', 'One', 'Two', 'Three']
export const en = {
  hello: 'Hello! Touch your picture.',
  again: 'Hello again!',
  clothes: 'Pick your clothes.',
  face: 'Show me your face today!',
  move: 'Move your face. Then touch the check.',
  map: 'Touch the glowing drum!',
  sleeping: 'This one is still sleeping.',
  night: 'The island is sleeping. Good night!',
  replay: 'Play it again, or go on?',
  guess: 'What will the water do?',
  count: 'How many in? How many out?',
  notYet: 'Not yet. Look!',
  star: 'Help the duck reach the star!',
  still: 'Make the duck stay still!',
  faucet: 'Touch a faucet.',
  cloud: 'Touch the cloud too!',
  spills: 'Too much! It spills.',
  empty: 'Empty! No more water.',
  didIt: 'You did it!',
  look: 'Look what you did!',
  tell: 'Why did that happen? Tell us!',
  thanks: 'Thank you for telling me!',
  why: 'Which picture shows why?',
  goal: { up: 'Make it go up. Which one?', same: 'Keep it the same. Which one?', down: 'Make it go down. Which one?' } satisfies Record<Way, string>,
  know: { up: 'More in. Up! Stretch up tall!', same: 'The same. Stand on one foot!', down: 'More out. Down! Go down low!' } satisfies Record<Way, string>,
  yours: 'Find 3 ways to keep it the same.',
  newWay: 'That is a new way!',
  oldWay: 'You know this one. Try a new way!',
  secret: 'A secret way! None in, none out.',
  allWays: 'You found three ways!',
  happened: 'Look what happened!',
  story: 'Tell me about your island.',
  home: 'Now play with a real cup!',
  book: 'These are your ideas.',
  noBook: 'Your ideas will live here.',
}
export const happen = (things: string) => `What will happen to the ${things}?`
const END: Record<Way, string> = { up: 'Up!', same: 'Same!', down: 'Down!' }
export const reason = (f: Flows, w: Way) => `${N[f.in]} in, ${N[f.out]!.toLowerCase()} out. ${END[w]}`
