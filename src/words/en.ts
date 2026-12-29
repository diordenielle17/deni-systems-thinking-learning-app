import type { Flows, Way } from '../levels/types'
// Every line Kislap says. Rules (tested): 8 words or fewer, common words, "touch" and never "tap".
const N = ['None', 'One', 'Two', 'Three']
export const en = {
  hello: 'Hello! Touch your picture.',
  again: 'Hello again!',
  clothes: 'Pick your clothes.',
  face: 'Show me your face today!',
  /** The phone or the page does not let the app use the camera. */
  noCamera: 'The camera is sleeping. Pick a picture!',
  name: 'What is your name?',
  menu: 'What do you want to do?',
  move: 'Move your face. Then touch the check.',
  map: 'Touch the glowing drum!',
  /** The same for the other places, and when every place is done. */
  mapTo: { 1: 'Touch the glowing bakery!', 4: 'Touch the glowing goat!' } as Record<string, string>,
  mapAll: 'Pick a place to play!',
  /** Until she has seen the music show. */
  mapShow: 'Look, a music show! Touch the stage.',
  sleeping: 'This one is still sleeping.',
  night: 'The island is sleeping. Good night!',
  replay: 'Play it again, or go on?',
  /** What she sees in the scene, said before every question: why there is water, and where it goes. */
  rain: ['No rain. No water goes in.', 'One cloud rains. Water goes in.', 'Two clouds rain. Lots of water goes in.'],
  faucets: ['The faucets are closed. No water goes out.', 'One faucet is open. Water goes out.', 'Two faucets are open. Lots goes out.'],
  guess: 'What will the water do?',
  /** What an answer card shows. Kislap says each one after the question, in the order on the screen, and never says which one is right. */
  option: { up: 'It goes up.', same: 'It stays the same.', down: 'It goes down.' } satisfies Record<Way, string>,
  count: 'How many in? How many out?',
  notYet: 'Not yet. Look!',
  /** Why she plays with the faucets, and then what she should do. */
  need: { up: 'The water is low. We need more!', same: 'This is just right. Keep it here!', down: 'Too much water! It may spill.' } satisfies Record<Way, string>,
  task: { up: 'Bring the duck up to the star!', same: 'Make the duck stay still!', down: 'Bring the duck down to the star!' } satisfies Record<Way, string>,
  how: 'Open or close the faucets!',
  faucet: 'Touch a faucet.',
  cloud: 'Touch the cloud too!',
  spills: 'Too much! It spills.',
  empty: 'The drum is empty!',
  didIt: 'You did it!',
  look: 'Look what you did!',
  went: { up: 'The duck went up!', same: 'The duck stayed!', down: 'The duck went down!' } satisfies Record<Way, string>,
  tell: { up: 'Why did the water go up? Tell us!', same: 'Why did it stay the same? Tell us!', down: 'Why did the water go down? Tell us!' } satisfies Record<Way, string>,
  thanks: 'Thank you for telling me!',
  why: 'Which picture shows why?',
  yes: 'Yes! That is why!',
  lesson: 'Always ask: what goes in? What goes out?',
  like: 'It works just like the water!',
  /** One, two or three things. */
  countIn: ['One goes in.', 'Two go in.', 'Three go in.'],
  countOut: ['One goes out.', 'Two go out.', 'Three go out.'],
  know: { up: 'More in? Stretch up tall!', same: 'The same? Stand on one foot!', down: 'More out? Go down low!' } satisfies Record<Way, string>,
  free: 'Rain goes in. Do not let it spill!',
  yours: 'Find 3 ways to keep it the same.',
  newWay: 'That is a new way!',
  oldWay: 'You know this one. Try a new way!',
  /** What is left to find: one, or two. */
  more: ['Find 1 more way!', 'Find 2 more ways!'],
  /** The idea behind her three ways, when she has them all. */
  idea: 'Same in, same out. It stays the same!',
  secret: 'A secret way! None in, none out.',
  /** Three ways, and one more when she goes on looking. */
  allWays: ['You found three ways!', 'You found four ways!', 'You found five ways!'],
  happened: 'Look what happened!',
  story: 'Tell me about your island.',
  home: 'Now play with a real cup!',
  homeTo: { 1: 'Now play with helper cards at home!', 4: 'Now make a big circle at home!' } as Record<string, string>,
  /** The level list, and the question before she leaves the place where she is. */
  levels: 'Pick a level.',
  toLevel: ['Go to level 1? Are you sure?', 'Go to level 2? Are you sure?', 'Go to level 3? Are you sure?', 'Go to level 4? Are you sure?', 'Go to level 5? Are you sure?'],
  toIsland: 'Go to the island? Are you sure?',
  toPlayers: 'Change the player? Are you sure?',
  book: 'These are your ideas.',
  noBook: 'Your ideas will live here.',
  /** Goat hill and every other circle. */
  loop: {
    next: 'What comes next?',
    sun: 'Touch the sun!',
    sunAgain: 'Touch the sun again!',
    gate: 'Touch the gate!',
    each: 'Look! Each one makes the next one.',
    join: 'Join the end to the start!',
    broke: 'The gate was closed. The circle stopped.',
    fixed: 'You opened it. It goes around again!',
    end: 'The end makes the start happen again.',
    lantern: 'Touch the glowing lantern!',
    stuck: 'The circle stopped! What makes it go on?',
    before: 'What happened just before?',
    circle: 'Think of a circle!',
    /** What an answer card shows, when it is not one of the four moments. */
    shut: 'The gate is closed.',
    things: { ball: 'A ball.', cup: 'A cup of water.', pillow: 'A pillow.', rope: 'A jumping rope.', bucket: 'A bucket.', puddle: 'A puddle of mud.', tub: 'A bath tub.', wave: 'A big wave.', sun: 'The sun.', toys: 'Some toys.', box: 'A toy box.' } as Record<string, string>,
    like: 'It goes around, just like Goat hill!',
    know: ['The end makes the start happen again.', 'Stop one part, and it all stops.', 'Now turn around like a circle!'],
    /** Level 5: first the whole circle, then what she can do. */
    goes: 'Look! It goes around and around.',
    can: 'Can you make it stop?',
    yours: 'Find 3 ways to stop the circle.',
    change: 'Touch the gate or the cloud!',
    cloud: 'Touch the cloud!',
    /** What it is like after her touch. */
    open: 'The gate is open.',
    rains: ['No rain.', 'A little rain.', 'Lots of rain!'],
    again: 'A new day! We start again.',
    /** Why it stands still, by the moment where it stopped. */
    stops: { 0: 'Lots of rain! Goat can stay.', 1: 'Goat cannot walk away!', 2: 'No rain. The grass cannot grow!', 3: 'Goat cannot come in!' } as Record<string, string>,
    secret: 'A secret way! Goat and grass both stay.',
  },
  /** The bakery, and the other places where things need each other. */
  team: {
    stops: 'What will stop too?',
    take: 'Touch one. It goes away!',
    works: 'It all works again!',
    all: 'Cookies need them all.',
    /** She touches something that is made. Then Kislap points at who makes it. */
    from: { eggs: 'The eggs come from the hen.', dough: 'The baker makes the dough.', cookies: 'The cookies come from the oven.' } as Record<string, string>,
    follow: 'Follow the arrow!',
    missing: 'What is missing?',
    /** What an answer card shows. */
    things: { hen: 'The hen.', eggs: 'The eggs.', water: 'The water.', dough: 'The dough.', baker: 'The baker.', cookies: 'The cookies.', oven: 'The oven.', wheel: 'A wheel.', mic: 'A microphone.', sail: 'A sail.', twigs: 'Some twigs.', gymnast: 'A gymnast.', kite: 'A kite.', bucket: 'A bucket.', ball: 'A ball.', toys: 'Some toys.', wave: 'A big wave.' } as Record<string, string>,
    none: { hen: 'No hen.', water: 'No water.', baker: 'No baker.', oven: 'No oven.' } as Record<string, string>,
    like: 'It works just like the bakery!',
    know: ['One is gone, and others stop too.', 'Follow the arrows to see what stops.', 'Hold hands with somebody. Now let go!'],
    yours: 'Find 3 ways to stop the cookies.',
    secret: 'A secret way! The oven needs wood.',
  },
  /** The music show. Kislap says very little here: what she sees, and one question at the end. */
  show: {
    start: 'It is show time! Who will dance?',
    more: 'They hear the music. More friends come!',
    frog: 'Frog hears it. Frog comes too!',
    goat: 'Goat hears it. Goat comes too!',
    shake: 'So loud! So many! The stage shakes!',
    safe: 'You saved the stage!',
    fall: 'Boom! Everybody fell down!',
    build: 'Touch the stage. Build it again!',
    strong: 'Bamboo makes the stage strong.',
    whale: 'Wow! Even the whale hears you!',
    wear: 'Clothes make music!',
    ask: 'What made it so loud?',
    idea: 'More music, more friends. More friends, more music!',
  },
}
export const happen = (things: string) => `What will happen to the ${things}?`
export const want = (things: string, w: Way) => (w === 'up' ? `We need more ${things}! Which one helps?` : w === 'down' ? `Too many ${things}! Which one helps?` : `Keep the ${things} the same. Which one?`)
const END: Record<Way, string> = { up: 'It goes up!', same: 'It stays the same!', down: 'It goes down!' }
/** What a card with signs shows: how many in, how many out. */
export const pair = (f: Flows) => `${N[f.in]} in, ${N[f.out]!.toLowerCase()} out.`
export const reason = (f: Flows, w: Way) => `${pair(f)} ${END[w]}`
/** Short words on the level list. The pictures say the same, so these are never spoken. */
export const sign = { level: 'Level', all: 'Levels', names: ['Look', 'Guess', 'Try it', 'New place', '3 ways'], done: 'Done', here: 'You are here', later: 'Later', yes: 'Yes', no: 'No', more: 'More!',
  back: 'Back', menu: 'Menu', selfie: 'Selfie', gallery: 'Gallery', last: 'Last one', drawn: 'No photo',
  /** The menu. The pictures say the same. */
  do: { island: 'Island', levels: 'Levels', book: 'My ideas', clothes: 'My clothes', face: 'My photo', name: 'My name', players: 'Players', sound: 'Sound is on', quiet: 'Sound is off' },
  /** Shown when she has touched her picture. Her name stays on the device, so it can never be one of the spoken lines. */
  hi: (name: string) => `Hi, ${name}!` }
/** Small print for the grown-up on the first screens. She never hears it. */
export const forGrown = {
  name: 'For grown-ups: type her name here, or go on without it. It stays on this device.',
  file: 'For grown-ups: this picture could not be opened. Please pick another one.',
  camera: 'For grown-ups: open this link in Chrome and allow the camera, or pick a picture.',
}
/** Small print beside the question, for the grown-up who listens. She never hears it, and it never gives the answer. */
export const besideHer = {
  title: 'For the grown-up',
  tell: 'Let her tell you why. Listen for two things: what went in, and what went out.',
  lesson: 'This is the idea she is learning: how much there is depends on what goes in and what goes out. It is the same for water, rice and money.',
  yours: 'The goal: find 3 ways to keep the water the same. She changes the rain and the faucets. The arrow comes after 3 ways.',
  loop: {
    yours: 'Goat eats, Goat leaves, the grass grows, Goat is back: a circle. The goal: find 3 ways to stop it. She changes the gate or the rain, then touches the sun. The arrow comes after 3 ways.',
    tell: 'Let her tell you why. Listen for what happened just before, and what it did.',
    lesson: 'This is the idea she is learning: the end of something can make the start happen again, like hungry and full, or clean and dirty.',
  },
  team: {
    yours: 'The goal: find 3 ways to stop the cookies. She takes one thing away and sees what stops. The arrow comes after 3 ways.',
    tell: 'Let her tell you why. Listen for what was gone, and what needed it.',
    lesson: 'This is the idea she is learning: things need each other. When one part is gone, what needs it stops too, like at home or in a team.',
  },
  show: 'Let her tell you first. The idea: more music brings more friends, and more friends make more music.',
}
