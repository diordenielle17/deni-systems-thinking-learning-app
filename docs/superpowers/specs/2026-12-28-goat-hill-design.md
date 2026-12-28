# Goat hill: "It goes back to the start."
Place 4 of the island (BRIEF.md, chapter 4 "It comes back around"). The parent approved the order of the places and "ok lets develop the next phases" on 28 Dec 2026. After this place we stop for a yes.

## Start from the end
- **Goal:** she can say what the end does to the start. Not only "first, next, last".
- **Proof:** "The plates are dirty again, because we ate again."
- **Game move:** she guesses what comes next, breaks the circle, repairs it, and joins it with her finger.

She may think the story is over when the grass is gone. So the game asks "Is this the end?"

## The four moments
Two things are either on or off: the grass is tall or short, the goat is here or away. That gives exactly four moments, and each one makes the next one.

| | Moment | What makes the next one |
|---|---|---|
| 0 | tall grass, goat here | Goat eats. The grass gets short. |
| 1 | short grass, goat here | No more grass. Goat walks away. |
| 2 | short grass, goat away | Goat is away. The grass grows! |
| 3 | tall grass, goat away | Tall grass! Goat comes back. (back to 0) |

One touch on the sun is one new day, and one day is one step. It is a real simulation: grass is an amount (rain adds 1 a day, the goat eats 2 a day), and the goat comes when the grass is full and leaves when it is empty, but only through an open gate. The engine gets one new general part, a *switch*: an amount that is full turns something on, an empty one turns it off.

A circle can stop at each of the four moments, and each one has its own cause. This is the "3 ways" game:

| Stops at | Because |
|---|---|
| 1 short, goat here | the gate is closed, so goat eats every new leaf |
| 3 tall, goat away | the gate is closed, so goat cannot come in |
| 2 short, goat away | it does not rain, so nothing grows |
| 0 tall, goat here (the secret) | lots of rain: as much grows as goat eats, so both stay |

The secret is chapter 3 again: same in, same out.

## The five levels
1. **Look.** Goat eats until the grass is gone. "Is this the end? Let us see!" She touches the sun, and goat walks away.
2. **Guess.** "What happens next?" twice, one day after the other. Three pictures: the three other moments. The first time she plays, these are "the grass grows back" and "goat comes back", which she has not seen yet. Later the questions start at another moment.
3. **Try it.** She closes the gate and sees that a new day changes nothing. Then the job: bring the grass back (or, in another play, bring the goat back). Then she sees the circle and joins the end to the start with her finger. She says why, picks the picture that shows why, and Kislap explains all four links and the idea.
4. **New place.** One of five stories with the same shape: play, thirsty, drink, not thirsty (herself), and frog's sleep, carabao's mud, crab's sand castle, duck's toys. The story starts at another moment each time. Two questions: "What comes next?" always about the end, because the link from the end to the start is what we teach; and "The circle stopped! What helps?" with three things.
5. **3 ways.** Sun, gate and cloud are all free. "Find 3 ways to stop the circle."

## How it is built
- **One screen part for every place.** What all places share (Kislap's voice, the question and marks, the level bar, the go button, the guard for a stuck moment) moves out of the water drum screen into `src/screens/play.tsx`. Each place then has its own small scripts: `Level.tsx` for the drum, `Loop.tsx` for the hill. The water drum must work exactly as before; its tests do not change.
- **Rules:** `src/flow/run.ts` keeps the same steps and the same five levels for every place. The questions come from a plan per kind of place: `plan.ts` (amounts) and `loop.ts` (circles).
- **Save, version 3:** `run` is the play where she last was. `parked` keeps the unfinished plays of the other places. Green checks, ideas and results already carry the level they belong to. An old save opens without any loss.
- **Art:** `hill.ts` (the hill, goat, grass, gate, sun, cloud) and `ring.ts` (four lanterns in a circle, one drawing per moment, used in the circle and on the cards). Three arrangements each: middle, wide, tall. Arrows are the same plain straight arrow as everywhere, in yellow: "this makes that".

## Approaches
1. Teach the drum screen a second game with more "if" lines. Fast now, but five games in one file is how bugs start.
2. **Chosen:** shared parts plus one small file for each game.
3. One general engine for all games, driven only by data. The places are too different, so it would become a second programming language.

## My calls (the parent can change them)
- Both places are open on the map. The one to do next glows. Nothing is locked, because every level must make sense on its own.
- Friends to place (stickers) stay on the lagoon only. The hill has enough to touch.
- A new day gets a little darker and lighter again, slowly, at most once in about two seconds. Nothing flashes.

## Not now
Two goats, seasons, the real delay of growing (that is the Seed garden).
