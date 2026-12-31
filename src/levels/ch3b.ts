import type { Level } from './types'

export const ch3b: Level = {
  kind: 'drum',
  id: '3B',
  chapter: 3,
  place: 2,
  name: 'The water drum',
  practised: 'She practised seeing what goes in and what goes out, and what that does to the amount.',
  goal: 'Explain why the amount of something goes up, goes down or stays the same.',
  proof: 'She says both what goes in and what goes out, about something outside the app.',
  gameMove: 'She guesses first, then opens and shuts faucets to move the duck where it should be.',
  system: {
    stocks: [{ id: 'drum', min: 0, max: 1, start: 0.5 }],
    flows: [
      { id: 'rain', to: 'drum', rate: 0.07, control: 'rain' },
      { id: 'left', from: 'drum', rate: 0.07, control: 'left' },
      { id: 'right', from: 'drum', rate: 0.07, control: 'right' },
    ],
  },
  phrase: { up: 'More goes in than out. Up!', same: 'Same in, same out. It stays the same!', down: 'More goes out than in. Down!' },
  why: [
    { line: 'This is our water drum.', who: 'drum' },
    { line: 'Carabao needs water for a bath.', who: 'cara' },
    { line: 'Flower needs water to drink.', who: 'flor' },
    { line: 'Oh no! It is almost empty.', who: 'duckIn' },
  ],
  look: {
    rain: 'Rain! Water goes in the drum.', duck: 'The duck goes up with the water.', faucet: 'The rain stops. Touch the faucet!',
    bath: 'Water goes out. Carabao gets a bath!', drink: 'Water goes out. Flower gets a drink!', down: 'The duck goes down with the water.', job: 'Our job: keep water in the drum!',
  },
  guesses: {
    up: [{ in: 1, out: 0 }, { in: 2, out: 1 }],
    same: [{ in: 1, out: 1 }, { in: 2, out: 2 }],
    down: [{ in: 1, out: 2 }, { in: 0, out: 1 }],
  },
  tries: [
    { way: 'up', rain: 1, start: 0.4, star: 0.85, open: 2 },
    { way: 'down', rain: 1, start: 0.8, star: 0.3, open: 0 },
    { way: 'same', rain: 1, start: 0.55, star: 0.55, open: 0 },
    { way: 'same', rain: 2, start: 0.5, star: 0.5, open: 0 },
    { way: 'up', rain: 2, start: 0.35, star: 0.85, open: 2 },
  ],
  stories: ['cookies', 'jeepney', 'shells', 'eggs', 'toys'],
  waysToFind: 3,
  secret: '0-0-0',
  help: ['1-1-0', '1-0-1', '2-1-1', '0-0-0'],
  whatIfs: [
    { id: 'dry', line: 'What if it never rains?', set: { rain: 0, left: 1, right: 1 }, lock: 'rain' },
    { id: 'wet', line: 'What if it rains a lot?', set: { rain: 2, left: 0, right: 0 }, lock: 'rain' },
    { id: 'bath', line: 'What if the bath never stops?', set: { rain: 1, left: 1, right: 1 }, lock: 'left' },
  ],
  dinner: 'Ask her: "The rice bag at home. What makes it go down? What makes it go up?"',
  home: {
    title: 'The cup game',
    steps: ['Get one cup, half full of water, and a spoon.', 'Put 2 spoons in. Take 1 spoon out. Do it again.', 'Ask: "Is it going up or down? Why?"', 'Now ask her to keep it the same.'],
    listen: 'This week, listen for "in" and "out" together. Example: "The rice is low because we eat more than we buy."',
  },
}
