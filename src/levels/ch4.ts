import type { LoopLevel } from './types'

/** The grass is an amount from 0 to 1. One step is one day: rain adds 1, the goat eats 2. The goat comes when the grass is full
 *  and leaves when it is empty, but only through an open gate. That makes a circle of four moments. */
export const ch4: LoopLevel = {
  kind: 'loop',
  id: '4',
  chapter: 4,
  place: 3,
  name: 'Goat hill',
  goal: 'Explain how the end of something makes the start happen again.',
  proof: 'She says what the end does to the start, about something outside the app.',
  gameMove: 'She moves the days forward, breaks the circle with a gate, repairs it, and joins the end to the start with her finger.',
  practised: 'She practised seeing a circle: how the end of something makes the start happen again, and what stops it.',
  system: {
    stocks: [{ id: 'grass', min: 0, max: 1, start: 1 }],
    flows: [
      { id: 'grow', to: 'grass', rate: 1, control: 'rain' },
      { id: 'eat', from: 'grass', rate: 2, control: 'goat' },
    ],
    switches: [{ control: 'goat', stock: 'grass', needs: 'gate' }],
  },
  why: [
    { line: 'This is Goat hill.', who: 'goat' },
    { line: 'Goat eats the green grass.', who: 'goat' },
    { line: 'Oh no! The grass is all gone.', who: 'grass' },
    { line: 'Is this the end? Let us see!', who: 'kid' },
  ],
  moments: ['The grass is tall. Goat is here.', 'The grass is short. Goat is hungry.', 'The grass is short. Goat is away.', 'The grass is tall. Goat is away.'],
  links: ['Goat eats. The grass gets short.', 'No more grass. Goat walks away.', 'Goat is away. The grass grows!', 'Tall grass! Goat comes back.'],
  phrase: 'It goes back to the start.',
  first: 2,
  look: { sun: 'Touch the sun! A new day comes.', job: 'Our job: find out what comes next!' },
  missions: [
    { id: 'grass', start: 0, goal: 3, need: 'Goat wants to stay. Close the gate!', stopped: 'Goat eats every new leaf!', task: 'Bring the tall grass back!', got: 'The grass is tall again!', tell: 'Why did the grass grow back? Tell us!', cause: '2', notCause: ['0', '1x'] },
    { id: 'goat', start: 2, goal: 0, need: 'Can we keep Goat out? Close the gate!', stopped: 'Goat cannot come in!', task: 'Bring Goat back to the grass!', got: 'Goat came back!', tell: 'Why did Goat come back? Tell us!', cause: '3', notCause: ['2', '3x'] },
  ],
  stories: ['drink', 'nap', 'mud', 'beach', 'toybox'],
  waysToFind: 3,
  secret: '0',
  help: ['1', '2', '3', '0'],
  whatIfs: [
    { id: 'dry', line: 'What if it never rains?', set: { rain: 0 }, lock: 'rain' },
    { id: 'wet', line: 'What if it rains a lot?', set: { rain: 2 }, lock: 'rain' },
    { id: 'shut', line: 'What if the gate stays closed?', set: { gate: 0 }, lock: 'gate' },
  ],
  dinner: 'Ask her: "We wash the plates every day. Why do they get dirty again?"',
  home: {
    title: 'The circle walk',
    steps: ['Draw four pictures together: play, thirsty, drink, not thirsty.', 'Put them on the floor in a big circle.', 'She walks around and says what happens at each picture.', 'At the last picture ask: "What comes now? Why?"'],
    listen: 'This week, listen for "again" with a reason. Example: "My hands are dirty again because I played again."',
  },
}
