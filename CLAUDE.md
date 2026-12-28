# Kislap Island
A web app that teaches a 6-year-old to see how things connect. Read BRIEF.md (the rules) and PROGRESS.md (where we are) first. LATER.md is not for now.

Rules most often broken
- Stop after each build step and wait for a yes.
- Lines for her: 8 words or fewer, one idea, "touch" and never "tap", "faucet". Every line lives in `src/words`.
- Show first, mark second. Never a red X, points, streaks, timers or "wrong".
- Everything must work from the pictures alone, with the sound off, with the phone upright and lying down.
- When she thinks, decoration stops.
- Touch areas at least 96 px. No double touch, long press or pinch.
- Her photo, progress and voice stay on the device: never in code, logs, reports or tests. Use drawn faces in tests.
- Bug rule: write a test that shows the bug, fix the cause, run all tests. Never loosen a test.
- Ask before changing what she learns, the child phrases, the approved art, privacy, or publishing anything.
- Keep the engine (`src/engine`), level data (`src/levels`) and art (`src/art`) apart.

`npm run voice` makes the sound for every new or changed line. `npm run check` runs everything. `npm run check:quick` runs before each commit. `npm run map` makes a map of the code (Graphify, offline); before changing something shared, `npm run map -- affected <name>` shows what depends on it. STYLE.md holds the look, TESTING.md the checklist for a real phone.
