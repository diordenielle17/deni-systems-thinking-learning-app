# Progress

Read BRIEF.md and this file at the start of every session.

## Where we are
Three places on the island can be played: the water drum, Goat hill and the bakery (28 Dec 2026). Beside them stands a sample of another kind, the music show (29 Dec 2026). The grown-up said yes to building all places, one at a time, each with its own game and the same five levels: Goat hill, Bakery, Rain path, Seed garden, the whole island. After each one: test it, update the private page, stop and wait for a yes. She has played: her first remark was about the rain (version 0.6.0, below); after it the grown-up asked that Kislap explains the answer cards (version 0.7.0). The newest changes are at the end of this file.

## Answers to the four questions (27 Dec 2026)
1. Device: Samsung A54, held sideways, and "tabs" (taken to mean tablets; it also runs in a normal browser tab).
2. Language: English only for now. Keep Filipino and Bisaya possible without a rebuild.
3. Reading: some short words. A grown-up sits beside her. Voice and pictures must still carry everything.
4. Loves: gymnastics, Toca Boca (confirmed), KPop Demon Hunters. Original characters and music only.

## Decisions
- Picture words: one fixed shape for each hard idea, plus a safe body move (parent's request). Shapes live in design/step1/kit.js (WORD).
- Kislap's trail moves like a gymnast's ribbon. Each link plays one note.
- Recommended art: B, Lantern lagoon. It changes the "morning light" rule, so it needs the parent's yes.
- Every tap must survive a sliding finger, a long press, a fast double tap and a second resting finger. Every character reacts when poked.

## Open points
- The GitHub repository is PUBLIC. The parent said on 27 Dec 2026 to push anyway. Never put her name, photo or voice in it.
- sample-level.html was never attached.
- The private page may use the camera when the page asks for it and it is open in Chrome. In the Claude app it cannot. No offline mode there.
- The full flow may run longer than 10 minutes. Time it in step 2.
- Suggested and not yet approved: a gymnast costume; a selfie once a day instead of at every login.

## Tools
- Graphify (28 Dec 2026, the grown-up asked for it): `npm run map` (scripts/map.mjs), the free version, fixed at 0.9.128. It reads only the code, gets no keys, needs `uv`, and its output is not in git. Not part of the app or of the checks. The plugin with the same name in the Claude catalog works through their server and needs an account; it is not used. The map finds who uses what; the tests still decide whether a change is right.
- Frontend Design plugin: works. Playwright plugin: works (opened a page, tapped, read the console).

## Files
- design/step1/: plan page, two art scenes, paper stories, child-test.cjs
- Child test: `cd design/step1 && python3 -m http.server 8124`, then `NODE_PATH=$(npm root -g) node child-test.cjs`

## Child test, 27 Dec 2026
Found and fixed 14 problems in each art scene: sliding and double-tapping fingers; tap areas under 96 px; friends that did not react; happy faces with too little water; no invitation when idle; no turn-the-phone picture; easy to leave by accident; duck hidden when the drum is full. All 74 checks pass (50 short, 24 wild, 1,000 random touches per scene).
A second resting finger also works now (the first test for that was wrong, so the old behaviour is unproven).
Not tested: a real Samsung A54, the phone's own voice, a real child.

## Next
Step 2: automatic checks, then chapter 3 level B at finished quality.

## Step 2, in progress (27 Dec 2026)
- The parent chose art direction B, Lantern lagoon. "Tabs" means tablets. English only for now.
- Built: engine, chapter 3 level B with all steps, log-in, clothes, photo, map, reminder, Find 3 ways, What if cards, friends to place, idea book, end screen, a small grown-up page, offline copy, automatic checks, child-reviewer agent.
- Decision: back within 30 minutes in the middle of a level goes straight to the same place, without a new selfie. After an hour or more she gets the reminder question.
- Decision: the two what-goes-in-and-out sentences were shortened to fit 8 words: "More goes out than in. Down!" The brief's own phrase has 10.
- The parent said "push it anyway": the branch is pushed while the repository is public, notes included. No photos, names or addresses are in it.
- One whole play takes about 1.5 to 2 minutes plus her thinking time.

### Fix loop, round 1 (child-reviewer, 27 Dec 2026)
Nothing stopped play. 13 confusing and 9 small problems. Each has a test in `tests/truth.spec.ts` or `tests/kit.ts`, written before the fix.
- The right card was brighter for a moment before she answered. A new step now never shows a frame of the old one.
- The replay used her last faucets for the whole film, so water could rise with more going out. It now starts just before her last turn and shows the faucets as they were (`src/flow/replay.ts`).
- The replay no longer says "One in, one out. Same!". That gave away the next question. The brief does not ask for it there.
- The question or goal always comes back after a hint. The mark comes only after the scene has played.
- Help after two misses shows in and out without a number, because a number could be false.
- The reminder and the next play never use the same place. The reminder no longer says "Do you remember this?" about a place she has not seen.
- What if cards now open a problem, not a ready answer. Left and right ways have their own pictures (carabao, flower).
- Hear it again repeats the whole line and the story waits. The words jump a little when there is no sound.
- New friends appear in free places only.
Left as it is, on purpose: the second guess never has the same answer as the first, so an attentive child could rule one card out. The two "alone" questions do not have this.

### Fix loop, round 2 (27 Dec 2026)
Nothing stopped play. Of the 22 fixes, the reviewer found 17 fixed or mostly fixed and 5 partly. 4 confusing and 7 small problems were left. Each has a test.
- The reminder now never uses the place that an unfinished play will use later.
- Touching go early in Find 3 ways no longer switches off the help. If she plays on, go asks for her story again.
- After three ways nobody tells her to touch more faucets. Kislap only waves.
- Upright: the picture of a new way fits, and the greeting does not cover her.
- "What makes this?": the result now stands in the words box beside the question. The big card hid the flower's face.
- Friends keep their whole body clear of the words. Three ducks fit on a card. A replay with very many turns runs slower, so nothing flashes.
- A line she asks to hear again is finished before the story goes on.
- Small phone: four ideas fit in the idea book without scrolling.

### Fix loop, round 3, the last one (27 Dec 2026)
Nothing stopped play. 1 confusing and 6 small problems were left. No reviewer has looked at these last fixes, only the tests have.
- Cause of the go button problem: the button kept its own note of "she is telling her story", apart from the words on screen. Now the words decide. Go ends the play only while they say "Tell me about your island."
- A test from round 2 let the play end early and so hid this problem. It is stricter now.
- After three ways the words never ask for three ways again, also after a What if card or reopening the app.
- New friends stay away from the running water. The mark no longer covers the third thing on a card. The reminder shows the answer beside its reason. On the smallest phone the lamps are smaller, so both clouds can be seen.
- Left: with 8 friends on a very small phone (640 x 320), one can land on another. She can move it.

### Step 2 is built (27 Dec 2026). Waiting for a yes
- Final version: 49 engine and level tests, 265 browser tests and 60 random-touch screens (1,000 touches each) pass. 60 frames per second with the processor slowed 4 times, slowest frame 33 ms.
- One whole play in real time, with misses, worked inside a strict frame like the one the private test page uses.
- `play`, `truth` and `wild` run at three sizes. `hands`, `trouble` and `offline` run at phone size only.
- The private test page is made from this build. Its link is not written here, because this repository is public.
- Never tried: a real voice, a real A54 or tablet, a real camera photo, a real child.
- Next: Story A on paper first, then step 3 (she plays, the grown-up stays quiet).

### Voice and name (28 Dec 2026)
- The grown-up asked for a voice, so she can also play when nobody can read aloud. All lines are now spoken by a computer voice inside the app, also offline.
- The privacy scan still refuses every recording in the project. It now knows the computer-made lines by their exact fingerprint.
- A computer listened to all lines and understood all but one. "Carabao" is the one it does not know. A person must listen.
- Kislap can say her name at log-in. A grown-up adds the sound once in "For grown-ups". It is kept like the photo: on the device only, never in the project, erased with the player.
- Her name is not said during questions, because calling her would break her thinking. It comes before the big praise, five times in a play: "You did it!", the thank-you after she explains, the right reason, the last new-place question, and the third way. A test keeps it out of every question.
- After she explains out loud, Kislap says "Thank you for telling me!" (the grown-up said yes). It is a thank-you and never a mark, because the app cannot hear her.
- The first voice (Kokoro) sounded too robotic. The grown-up chose "voice A" (Qwen3-TTS). A new line takes about a minute. In a new cloud session `npm run voice` first downloads about 10 GB, a few minutes.
- One sound outside the project, such as her name: `scripts/voice.py <home> voice --say "..." file.mp3`. Never save it in the project.
- On a slow connection the first line waits for the voice, at most 4 seconds.

### Design check (28 Dec 2026)
- Checked with the ui-ux-pro-max rules at phone and tablet size: button sizes, gaps, word sizes, contrast, names for buttons, motion. The look stays as approved.
- Fixed, each with a test in `tests/design.spec.ts`: a fast double touch on "Erase" wiped a player; the sound button touched the first picture on a phone; buttons did not keep clear of a phone's camera hole; hints kept blinking when the device asks for less motion.
- The new voice left long gaps between short sentences, so one step was 10.5 s of only watching. The voice maker now shortens gaps to 0.35 s.
- Left on purpose: pinch zoom is off, so her fingers cannot zoom the game by accident.

### Easier to understand (28 Dec 2026)
The grown-up played it and said: hard to understand; buttons and the words cover the picture; the app should explain what happened after she explains, and what we are trying to teach; the pictures are hard to read; the cookie part makes no sense; say why the rain is there.
- Nothing lies on the picture any more. It gets its own free room at every screen size, and a test checks it at every step.
- Every step first says what is there and why: "This is our water drum. Carabao needs water for a bath." In the first look she now opens a faucet herself. Before, she only watched.
- New step "lesson", after she explains and picks the reason: the app shows it again slowly (what went in, what went out, what the water did), then says the one idea: "Always ask: what goes in? What goes out?". It comes after the reason question, so it does not give the answer away.
- New places: we see who brings the things and who takes them (the oven bakes, you eat), one in and one out, before any question. The signs show as many things as the words say.
- Picture words are redrawn as real things, and thick arrows replace the thin loops. The star lanterns beside the drum are gone, because they looked like the faucets.
- The reason cards show the faucets she really used.
- Found while testing: after the reminder question the three answer cards were squeezed too small, because the go button stands below them. Now only the right one stays.
- Never tried: a real A54 or tablet, a real camera photo, a real child.

### Both ways up, more room, and guards (28 Dec 2026)
The grown-up played it on a phone and said: the turn-the-phone picture is a nuisance, make it small and outside the frame; the game must be playable upright and lying down; some parts were not visible when turned; characters and shapes stand too close; build guards that repair bugs and possible bugs by themselves.
- Cause of the cut parts: sizes came from three places (the window, the style sheet and the code), and a phone's browser bars or a page around the app leave less room than any test had tried. Now one measured box is shared out in one place (`src/app/room.ts`).
- Every scene has three arrangements (`src/art/places.ts`): middle, wide and tall. The app takes the one that shows it biggest. Turning the phone moves everyone; the water, the faucets and her place in the lesson stay.
- A test measures the real outlines: nobody touches anybody, at 13 sizes, in every step.
- The turn sign is 22 px, in the top line, only upright.
- Guards (`src/app/guard.ts`, `src/app/Rescue.tsx`, `src/app/save.ts`):
  1. The screen: measured on every change and once a second. If something leaves it, is cut or lies on something else, everything gets a little smaller until it fits.
  2. A page around the app that hides a part of it: the app draws itself inside the part that can be seen.
  3. A moment that never ends: after 20 seconds the step starts again; the second time she goes to the map. Never while the app waits for her.
  4. The app breaks while starting: it starts again, then without the half-finished game, then without the save (which stays on the device), then one big button. Never an empty screen.
  5. A damaged line in the save is left out and the rest stays. A copy is kept, without her photo and without the sound of her name.
  Each repair is written down on the grown-up page (newest ten). Nothing is sent anywhere.
- What the guards cannot do: rewrite the code. A new mistake in the lesson or the pictures still needs a fix and a test here.
- Found by the new tests while building: the "never ends" guard slept while Kislap was talking; the rain fell beside the drum after the clouds moved.
- On a screen under about 230 px high the buttons are smaller than 96 px (84 px, the way home 55 px), because two of them have to fit above each other.
- The random touches and the whole play now also run upright (project `up`, 390 x 700).
- Final check of this version (81a0ee2): 57 engine and save tests, 583 browser tests and 84 random-touch screens (1,000 touches each, four screen shapes) pass. 60 frames per second upright and lying down with the processor slowed 4 times. One whole play in real time, upright, inside a page like the private test page.
- Never tried: a real A54 or tablet, a real camera photo, a real child.

### Level bar, going back, and "Are you sure?" (28 Dec 2026)
The grown-up asked for markers that show which level this is, an option to go back when it was not understood, a bar of the available levels with a green check for finished ones, and "Are you sure?" with yes and no before going back or going.
- The five parts of a play are now called levels: 1 Look, 2 Guess, 3 Try it, 4 New place, 5 3 ways. The places on the map stay places. When more chapters come, each place has its own bar.
- The bar is one button (`src/screens/LevelBar.tsx`). A child's finger needs 96 px, and five such buttons would cover the picture, so the small signs only show the way, and the big cards open on touch.
- On a screen lower than 300 px the bar takes the place of home, and home moves into the level list.
- A level opens once she has reached it (`stops` in `src/flow/run.ts`). After a finished play all five are open, also from the map.
- Picking a level starts it with new questions and a new place (`goTo` in `src/flow/back.ts`), so she thinks and does not only remember. The checks stay, and she can go forward again.
- Honest results: what she missed before going back still counts, so going back never makes "alone". Questions she went past are shown as "Not this time". Without both new-place questions, no result is saved.
- "Are you sure?" comes before every level she picks and before every way out (to the island, to the player pictures). Not on the go arrow: it would ask about 14 times in one play. A second quick touch can never say yes.
- While the list or the question is open, the game stands still (`src/app/pause.ts`): water, rain, animations, waiting times and the guards. "No" goes on from the same moment, and the sentence that was cut off is said again.
- After a break of more than an hour without having learned the idea, the lesson starts at level 1 again as before, but now the checks stay.
- Her three ways moved from the left column to a place beside the words.
- Voice: 8 new lines, all understood by the computer that listens.
- Found by the full run and fixed: (1) the guard against "nothing moves" kept counting although a sentence had started again after the level list closed, so playing with the list restarted the step for no reason; now every pause starts the count again. (2) "A secret way! None in, none out." had no room beside the three fireflies on a phone lying down, and the whole screen shrank; its picture is shorter now. (3) Her wing touched the edge on a nearly square screen.
- Final check of this version (b236e85): 67 engine and save tests, 639 browser tests and 84 random-touch screens (1,000 touches each, four screen shapes) pass. 60 frames per second upright and lying down with the processor slowed 4 times. One whole play in real time, lying down, and the level list, No, Yes and leaving, upright, inside a page like the private one: no problems.
- Never tried: a real A54 or tablet, a real camera photo, a real child.
- The grown-up said the five level names are clear.
### Review of the level bar with Superpowers (28 Dec 2026, a new session on `claude/hopeful-cerf-pbpplx`)
Superpowers works in this project. A separate reviewer looked for ways she could get stuck, lose her progress or get a wrong result. Each problem got a test that failed first, then a fix.
- The green check could come before the water moved, when the level list was open or the phone was locked during the answer. `wait` in `src/app/voice.ts` now counts only the time in which she can see the game move.
- Two quick touches on home or the bar opened the list and closed it again. Two quick touches on the go arrow or No reached the game below and could answer a question. Now each pair counts as one touch (`CALM` and `.shield`). A finger that goes on touching the spot of a level card never says yes (`SPOT`).
- Going back to learn could still give "not yet". Now her newest try decides, and an old miss only counts as "with help" (`before` and `grade` in `src/flow/run.ts`). It still never makes "alone".
- Picking a level could ask a guess she had just answered. Now never (`freshSeed`).
- A result could name a place she never saw. Now it names the place she was asked about.
- Kislap was missing on the level list and on "Are you sure?". Now Kislap is in the usual corner on both and says it again. The words of the game below are hidden while they are open.
- A line from the island was finished inside the level she picked. Now it is dropped.
- When the same place broke twice, the green checks went away. Now they stay.
- `npm run check` ran only 4 of the 11 browser test files. Now it runs every file in `tests/`.
- Final check of this version (8e70d22): 74 engine and save tests, 670 browser tests and 84 random-touch screens pass, 60 frames per second. Two whole plays in real time, upright and lying down, inside a page like the private one: no repairs. The private page has this version.
- Never tried: a real A54 or tablet, a real camera photo, a real child.

### Unreal Engine and Blender (28 Dec 2026)
The grown-up asked for the Unreal Engine plugin and Blender MCP. Both need the program open on a computer, and none was connected, so neither was added.
- Unreal: advised against. Unreal 5 has no built-in way to make a web app.
- Blender itself runs in the cloud session without MCP (the official `bpy` package). One sample picture was made and shown. Nothing of it is in the project.
- Decided by the grown-up (yes, 28 Dec 2026): the lessons keep the drawn art. Blender is only for special pictures (icon, "You did it!"), and only after she has played. Show each picture to the grown-up before it goes into the app.
- To get Blender in a cloud session: `pip install --only-binary=:all: bpy==5.3.1` in a separate folder, never in this project.

## Bug check of the whole app (28 Dec 2026, version 0.4.1)
The parent asked for a bug check with the Superpowers plugin, and then for the other levels. I read all the code, and a second reviewer read it too. Every bug below was first shown by a failing test (`tests/life.spec.ts`, `tests/review.spec.ts`, `src/app/save.test.ts`) and then fixed at its cause.
- The rain kept falling while the water stood still during a question, so the picture hinted at a wrong answer. Rain and water now have one switch (`DrumWorld.running`).
- A locked phone let the story run on. Now the game stands still and says the missed line again (`stand()` can lie on top of another `stand()`).
- An old page that was still open could undo newer progress or bring back an erased photo. The newest save always wins (`Store.catchUp`).
- The second touch of a quick double touch hit whatever appeared next. At log-in it could delete her photo. A button is not ready for the first 0.4 seconds (`useReady`).
- The phone's Back threw her out. Now it asks first (`src/app/phoneBack.ts`).
- After more than 30 minutes away, the app starts at the log-in pictures. Time away does not count as play time, and logging in alone does not use up the reminder.
- The camera: only one at a time, off when the phone locks, off after a minute.
- A friend can no longer cover a faucet or the cloud. With eight friends, a new one takes the place of the oldest.
- The installed app may be turned (the manifest said "landscape" only).
- Erasing one player also clears the copies kept for repair. The copy of a newer save holds no photo.
- Two lines were not true and were changed: "Empty! No more water." is now "The drum is empty!", and the fourth way says "You found four ways!".
- Smaller: the reminder does not ask again after a quick answer; the map says again where to play; an update never reloads the page while she logs in; the grown-up is told about damaged lines, the date of the results and when the sound is off.

### Done with Goat hill: what had to change before a second place (found by the reviewer)
- `App.tsx` uses one fixed level. A list of levels is needed, and one unfinished play per level in the save (with a new save version).
- `back.ts` (`goTo`, `learned`, `remind`) and `Grown.tsx` must look only at the level they are about.
- `src/words/lines.ts` reads only `ch3b`. New lines would get no voice and skip the word rules.
- `LevelBar`, `IslandMap`, and the `look` part of `Level` have drum pictures and names in them.

### Two sessions, one version (28 Dec 2026)
Two sessions fixed things at the same time: the level bar review on `claude/hopeful-cerf-pbpplx`, and the bug check and arrows on `claude/gracious-mendel-ikvcgy`. Both are joined on `claude/gracious-mendel-ikvcgy` (version 0.4.3). Work on that branch only.
- Final check of this version (9e72960): 106 engine and save tests, 717 browser tests and 84 random-touch screens pass. Two whole plays in real time, upright and lying down, inside a page like the private one: no problems. The private page has this version.
- Never tried: a real A54 or tablet, a real camera photo, a real child.

### The arrows (28 Dec 2026)
The parent said the explaining pictures looked messy, above all the rain going into the drum. The arrows bent, had a blurry white edge, and lay on top of the clouds, drops, faucets and duck. They are now plain and straight and take the place of the water (`arrowPoints` in `src/art/scenes.ts`). A bug was behind part of it: an arrow's length was measured once, so on an upright phone, or when the phone turned, it was cut short. Its length is now read all the time.

## Goat hill (28 Dec 2026, version 0.5.0)
The second place. The design is in `docs/superpowers/specs/2026-12-28-goat-hill-design.md`. She moves the days with the sun, closes the gate and sees the circle stop, repairs it, and joins the end to the start with her finger. She learns to say: "It goes back to the start."
- Shared parts for every place are in `src/screens/play.tsx`. `Level.tsx` is the drum, `Loop.tsx` is every circle. Each place keeps its own unfinished play (save version 3).
- Five stories: drink, nap, mud, beach, toybox. Each moment must really make the next one. The first beach story (a big sand castle, then a wave) was only an order, so it was replaced: Crab swims, gets cold, sits in the sun, gets warm.
- The voice said "crab" at the end of a line like a rude word. That line has other words now, and `scripts/voice.py` stops when a line sounds rude.

### Review by the child-reviewer, and the fixes (tests in `tests/hill-review.spec.ts`, each failed first)
- The gate stood open in the lesson while Kislap said it was closed: the hill left its state on the drawing. Every scene now cleans up after itself (`World.destroy`).
- "What makes it go on?" showed its own answer in the next lantern. That lantern stays closed until she answers.
- In a later play, level 1 showed what level 2 asks. Level 1 now always starts two moments before the first question.
- The check mark covered Goat. Goat on the far hill and the cloud did not answer a touch. A "What if" card did nothing while a day passed. An idea from a card counted as her own after 20 seconds. Wings on cards moved while she thinks. On an upright phone the goat's island ran over the edge of the map.
- "Let the grass grow. Close the gate!" was not true, because the grass grows with an open gate too. Now: "Can we keep Goat out? Close the gate!"
- Left as it is, on purpose: the picture word for "find 3 ways to stop the circle" is the four dots with an X. She has met it three times by then.
- Final check of this version (9b9b56c): 132 engine, word and save tests pass. Of 1,333 browser tests (four screen shapes, with 1,000 random touches on every step of both places) 1,331 passed in the full run. The other two were one test at two sizes that used the numbers of a later play; it was corrected and passes at all four sizes. 60 frames per second in both places with the processor slowed 4 times. Two whole plays of Goat hill in real time, upright and lying down, inside a page like the private one: no problems. The private page has this version.
- Never tried: a real A54 or tablet, a real camera photo, a real child.

## Back, Menu, name, selfie, and rain she can count (28 Dec 2026, version 0.6.0)
The grown-up played on a real phone: "there's no back button and menu, there's no input of name of the player and there is no selfie option, the photo only takes from gallery." And the first remark of the child: she could not see a raining cloud as "1 in", while one or two faucets were clearly 1 or 2 out.
- Back and Menu are on every screen (`LevelBar.tsx`, `Nav` and `Back` in `ui.tsx`). Before, the way out was one small house sign, on very low screens only inside the level list, and the clothes and photo screens had none.
- A name can be typed (`AskName` in `Start.tsx`), once, by the grown-up, and changed in the menu or on the page for grown-ups. BRIEF.md says log-in is without typing: the picture still logs her in, and the name can be skipped. The grown-up asked for it. It stays on the device, is never in a report or in a copy kept for repair, and is only ever said by a voice that is on the device itself. Tests use made-up names.
- Selfie and Gallery are two buttons. Cause of "only from gallery": the app first asked whether the page may use the camera, the private page says no until somebody has asked, and then the gallery opened instead. Now Selfie always asks for the camera. If it is refused she hears "The camera is sleeping. Pick a picture!", and a small note tells the grown-up to use Chrome. Allowing the camera starts the private page again; the app remembers for five minutes that she was at her photo.
- Rain: one cloud, one stream, the same as one faucet (STYLE.md, "Rain you can count"). What she learns and the lines did not change. Goat hill keeps its drops.
- The before-check with the fish pond story was meant for before her first play. These notes do not say whether it was done.

### The reviewer's round on 0.6.0 (28 Dec 2026)
A child-style review found 15 points; none stopped the play. `tests/child6.spec.ts` holds the tests, and each failed first.
- Fixed: a slow second touch on "go on" or "No" answered the card below it; the spill looked like two more streams going out; the empty drum showed a closed faucet; a refused camera could only be read, not seen; the page restart after "Allow" lost her place in a game; "Hello again!" was tiny upright; the page for grown-ups closed by itself after a greeting; the phone's Back did not close the "What if" cards and the friends; a broken gallery picture gave no sign; long names were too small in the menu; the second stream touched the firefly's wing.
- Also fixed, found by the full test run: on very low screens the cloud's touch area covered a faucet's star, and the photo buttons were too small.
- Found by the full run after that: on Goat hill the sentence for the secret way hung 7 px over the edge at the A54's own size (`hill.spec.ts` now says every way at 13 sizes). A narrow phone lying down leaves out the small circle picture there. Back, Menu and the level bar always answer, also right after a sheet closed.
- Left as it is, on purpose: the streams disappear at "Why did it stay the same?", because they would show the answer. "No photo" deletes her last photo at once (privacy). Clothes, photo, name or ideas opened from the menu bring her back to the start of the same step, not to the same second.

Checks on 0.6.0 (28 Dec 2026): 143 unit tests; 1,317 screen tests, one failure (Back lying on a reopened level list), fixed; then the 343 tests that use menus or random touches again on the final build, all passed; both games played at normal speed inside the strict page frame, upright and lying down, no problems. The private page was updated with it and may now ask for the camera. Never tried here: a real A54, a real tablet, a real camera.

## Kislap explains the answer cards, and the bakery (28 Dec 2026, version 0.7.0)
The grown-up asked: "can we explain the options?", and then: "let kislap explain the answer cards, then build the bakery".

**The answer cards.** After the question, every card lights up in turn while Kislap says what it shows; then the question is back and she thinks. She may touch at any time, and that stops the explaining. The explaining never tells which one is right (STYLE.md, "The card that Kislap is talking about"; `tests/cards.spec.ts`). The words are in `en.option`, `en.loop.things`, `en.team.things`.

**The bakery** (brief, chapter 1, "They need each other"). Map place 0, level '1', kind 'team'. Four files hold it: who needs whom (`src/engine/needs.ts`, `src/levels/ch1.ts`), the rules of play (`src/flow/team.ts`), the pictures (`src/art/bakery.ts`), the screen (`src/screens/Team.tsx`).
- 1 Look: the bakery is built up, one thing after the other. She takes the lamp away: nothing stops, because nobody needs it. She brings it back.
- 2 Guess: one is gone. What will stop too?
- 3 Try it: she takes the right part away herself, sees things stop along the arrows, and makes it whole again. Then she remembers which one was gone.
- 4 New place: one of five stories (`src/levels/crews.ts`: jeepney ride, music show, mango boat, bird's nest, gymnastics show). What stops? And: the first one is back and it still does not work, so what is missing?
- 5 Three ways to stop the cookies, five in all. The secret one is the wood for the oven.
- The game only ever takes things away in play, and she can always bring them back. Nobody is hurt or sad for long: "The baker is away", never worse.
- She learns to say: "No hen, no eggs, so no cookies."

**A fresh look, like a child** (the child-reviewer, 28 Dec 2026). Nothing stopped the play. Fixed, each with a test that failed first (`tests/bakery-review.spec.ts`):
- What had stopped looked as if it still went on, only darker (friends in a dark jeepney). Now it is dark and empty, and a right answer card changes to that look too.
- "What is missing?" showed a jeepney with both wheels. Now the picture really lacks the thing.
- "How to take one away" showed the answer, and the goal did not show what must stay.
- "What will stop too?" and "What is missing?" had the same picture.
- A long sentence broke in the middle of a step. The level box on the map did not say whose levels it showed, and it touched the bakery.
- The wood looked like biscuits, and the dark wall made the bakery look like a diagram.
- **Still open, for the grown-up:** in level 2 all roads lead to the cookies, so always touching the cookies is nearly always right. Idea: sometimes ask "What still works?" instead. It changes what she is asked, so it waits for a yes.

**The voice**: 387 lines, all in voice A. "Jeepney" and "dough" are spelled differently for the voice maker (`SAY` in `scripts/voice.py`), because they sounded like "cheap knee" and "toe".

**Final checks of 0.7.0** (28 Dec 2026, on the exact files of the private page): 185 engine and word checks; 1,291 browser checks at the A54's size (one was out of date: it expected the bakery to be asleep; corrected, passes); 579 on the small phone, tablet and upright shapes; 1,000 random touches on every step at all four shapes (204 screens, all passed); all three games played once at normal speed inside a strict frame like the private page's (bakery 3 min 10 s, Goat hill 2 min 50 s, drum 2 min 35 s; the bakery also upright), no errors. Not tried: a real A54, a real tablet, a real camera.

## Level 5 can no longer be skipped, and its goal is shown (28 Dec 2026, version 0.7.1)
The grown-up played Goat hill: "level 5 of goat, the player can just press next and finish it without answering the question. and honestly i am confused with what the objective is".
Cause: level 5 was a free playground with a goal in one spoken line. The go button glowed from the first second, and nothing in the rules asked for the three ways. The same in all three games.
- The rule sits in the game itself (`enough` in src/flow/run.ts): "go on" does nothing before three ways. The go button, the What if cards and the friends come after the third way. An older play that already has three ways can go on at once.
- Goat hill first shows the circle once around ("Look! It goes around and around."), then asks "Can you make it stop?", then points at the gate and the cloud.
- Every change is named ("The gate is closed.", "Lots of rain!"), then comes "Touch the sun!". When it stops she sees why, and everything goes back to the start, so each try is a fresh one.
- Three empty places with a "?" stand beside the words. Each way she finds puts its own picture there, with a check. Kislap says what is left: "Find 2 more ways!"
- Nobody stays stuck: `helpHill` and `helpDrum` know the next touch on the way to a way she has not found. A test starts from every situation and only follows the pointing.
- While the arrow is not there, a small note tells the grown-up the goal and when the arrow comes.
- `three.spec.ts` fails on 0.7.0 and passes on 0.7.1. Older checks that used the buttons in level 5 now start with three ways found, and ask for the same things as before. `look` now also finds a note, a place or words lying on each other; that showed the note on her places on very low screens, fixed.
- The child-reviewer agent could not end level 5 early in any game. It found these, all fixed: the gate hint in Goat hill could go round forever (Kislap now points only at what brings something new); the drum's hints began by undoing her success and came late; a touch on the cookies, the dough or the eggs got no answer (now: "The cookies come from the oven.", and he points at it); "Now it goes around again." did not match the picture (now: "A new day! We start again."); the small drum pictures looked the same; the note was a thin strip on a wide tablet; "You found three ways!" had no picture.
- The full run then found three tight spots, all fixed: on a wide tablet the note hid the goat on its far hill (it now stands in the free sky between the level bar and the cloud), upright the goat's horns came too close to the sun, and the "?" between two lanterns was too big for a very low screen. `three.spec` now also checks five more tablet sizes in all three games.
- Checked on this version: 1,082 browser checks at the A54's size, 354 on the other shapes, 204 rounds of random touches, 199 quick checks, and one play of each game at normal speed. The water drum's own checks ran on the build just before (its code did not change after that). Not yet tried on a real A54 or tablet. The private page holds this version.
- Left as it is: on a very small phone (640 x 320) the three places are about 32 px. The check and the count still tell her how many she has.

**The player finds it boring (29 Dec 2026). Build no new place in the old shape.** Measured in one play of each game: in Goat hill she can only watch or listen for 118 of 254 seconds, there are 5 questions, and free play starts after 134 to 158 seconds in all three games. All three have the same five steps. Proposed to the grown-up: one small sample that turns it around (play first, no question cards, everything answers a touch, one question at the end), and then let her choose between the two. The Rain path and the change in level 2 of the bakery wait for that.

## The music show: a sample that puts playing first (29 Dec 2026, version 0.8.0)
The grown-up said: "yes build the music show, she loves dressing up". It stands on the island next to the three games, which did not change. It is not a level: no steps, no questions with cards, nothing to finish.
- **What she does:** touches or carries friends onto the stage. Each of the five has its own sound, dance and trick (`src/art/dance.ts`, `src/app/band.ts`). In the dressing room she puts nine kinds of clothes in four colours on everybody. What they wear changes how they dance and how the music sounds. Her avatar wears the clothes on top of the costume, never over the photo.
- **What it is about:** more music brings more friends, more friends make more music (a circle that grows). Too much: the stage shakes, falls, everybody laughs, one touch builds it again. Bamboo makes it strong. The rules are in `src/engine/show.ts`, all with tests.
- **Kislap says little:** 14 lines, and one question at the end: "What made it so loud?" Nobody marks the answer. After 9 seconds the idea and its picture come.
- All music and sounds are made by the app itself while it plays. No files, no known songs.
- Clothes and her stage (who dances, where, how much bamboo) are kept on the device (`closet`, `stage`), so she finds everything as she left it. Who has never opened the show sees it glow on the island first; after that the next learning place glows again.
- Never stuck: after 9 seconds without a touch, something to do glows.
- **Bugs found while testing, each with a test:** in a small, almost square window the dressing room found no layout and the show closed itself (`showRoom.test.ts` now tries thousands of screen shapes); touch areas a few pixels too small on low screens; the title of the end counted as cut, so the app made everything smaller; a friend who turned around became a thin line.
- **Changed after the child-reviewer played it** (each with a test): friends stay where she puts them, and two of them swap. A touch on a dancer makes a trick, and then the others copy it. A touch on the sand under a dancer sent them away; now the small friends there jump and squeak. After the hammer everybody hops back up together (before, she had to carry all five back), and the stage holds still for about four seconds, so Kislap can finish saying what makes it strong. The hammer comes after the laughing. A crab takes the bamboo back, so the stage can fall again. The whale leaps in front of the stage; before, it hid behind it. When the phone lies down, the words and the lanterns are beside each other. The question at the end only comes when at least three lanterns were lit; with less, Back only asks "Are you sure?". The clothes on the cards hang on a pale figure, and the ribbon has curls.
- Found in the last full run, each with a test: when Kislap waved, it grew over the level bar (also in 0.7.1); now it grows to the free side. On very low screens a music note over the show's place left the map.
- Left as it is: somebody in the frog costume looks like Frog's twin. Upright on a phone the words still take the place of the lanterns, because there is no room for both.
- Speed: 60 pictures a second with five dancers, also with a processor made four times slower.

The private page holds this version (0.8.0, 29 Dec 2026). Last checks on it: all 1,386 passed (random touches on four screen shapes, the show, the map, and every game on the other shapes); the full run just before found three layout mistakes with two causes, both fixed. Played at normal speed: the show both ways up, and the three games. Not yet tried on a real A54 or tablet.

**The grown-up says it is not playable and asks for a new design of the whole game (31 Dec 2026).** Build nothing in the old shape. Measured in one play at normal speed: she only watches or listens for 96 of 176 s in the drum, 185 of 248 s at Goat hill, 149 of 190 s in the bakery. The full music show drops to 44 pictures a second on a processor 4 times slower, and to 32 on one 6 times slower (the lessons stay near 60), so it may stutter on a real A54. Three ideas were drawn and offered: A dig for water, B grow an island, C trick machine; A is recommended. New way of working: a rough playable version first, she tries it, and only then the polish and the long test runs. Waiting for the grown-up's choice.

Next: **she plays both kinds.** Keep the kind she asks to play again. Then decide: more like the show, or the Rain path in the old shape. The change in level 2 of the bakery waits too.
