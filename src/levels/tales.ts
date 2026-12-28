import type { Tale } from './types'
// Five circles with the same shape as the hill. Things are pictures in src/art/ring.ts.
// Never add a fish pond or a school canteen here. The before-and-after check uses them.
export const tales: Record<string, Tale> = {
  drink: { id: 'drink', line: 'Now a story about you!', moments: ['You play with the ball.', 'You get thirsty.', 'You drink water.', 'You are not thirsty now.'], things: { again: 'ball', help: 'cup', odd: 'pillow' } },
  nap: { id: 'nap', line: 'Now a story about Frog!', moments: ['Frog jumps and plays.', 'Frog gets tired.', 'Frog sleeps.', 'Frog is not tired now.'], things: { again: 'rope', help: 'pillow', odd: 'bucket' } },
  mud: { id: 'mud', line: 'Now a story about Carabao!', moments: ['Carabao plays in the mud.', 'Now Carabao is dirty.', 'Carabao takes a bath.', 'Carabao is clean.'], things: { again: 'puddle', help: 'tub', odd: 'pillow' } },
  sand: { id: 'sand', line: 'Now a story about the beach!', moments: ['Crab builds with sand.', 'The sand castle is big.', 'A wave comes.', 'The sand is flat.'], things: { again: 'bucket', help: 'wave', odd: 'cup' } },
  toybox: { id: 'toybox', line: 'Now a story about Duck!', moments: ['Duck plays with toys.', 'Toys are all over the floor.', 'Duck puts the toys away.', 'The floor is clean.'], things: { again: 'toys', help: 'box', odd: 'cup' } },
}
