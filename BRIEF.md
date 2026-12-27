Build a learning app for my 6-year-old daughter that teaches SYSTEMS THINKING: seeing how things connect, change over time and come back around. She plays it with me or alone for about 10 minutes at a time.

You are the lead developer, the learning designer and the art director. Be honest with me. If an idea of mine would weaken the learning or the fun, say so and offer a better one.

FIRST, ASK ME THESE FOUR QUESTIONS, then wait
1. Which device will she use (Android phone, iPad, laptop)? Default: Android phone, landscape.
2. Which languages? Default: simple English, Filipino and Bisaya, with a button to switch at any time.
3. Can she read short words yet? Default: assume no. Everything must work by voice and picture.
4. Which three things does she love? Use them in the stories.

THE SAMPLE
I may attach sample-level.html, a playable sample of the water drum level. Treat its art, words, answer marks and flow as the MINIMUM quality, not the finished design. Keep what works and make it better. If I did not attach it, continue without it.

BEFORE YOU BUILD
Save this whole brief as BRIEF.md in the project, word for word, and keep PROGRESS.md up to date (step, decisions, open bugs, what is next). Read both at the start of every session. Copy everything about Stages 2 and 3 and CHANCE into LATER.md and do not work on it now. If this brief contradicts itself, tell me and suggest a fix. Do not guess silently.

YOUR TOOLS
I have added two plugins. Check both before you build, and tell me in one line each whether they work.
- Frontend Design (skill). Load it before any visual work: the two art scenes, every new screen, and the grown-up area. Use its method: write a short design plan (4 to 6 named colors, one or two typefaces, layout, the one memorable thing), question anything that looks generic, then build. Save the approved plan in STYLE.md. If its advice conflicts with this brief, this brief wins, above all on child-friendly controls, voice instead of text, and safety.
- Playwright (browser tool). Use it to open the app, tap through it, take screenshots and read the console, as she would play it. Test it first on a tiny page.
  If it fails to open a browser (in cloud sessions it can stop with a "sandbox" error), do not give up and do not skip testing. Run Playwright from the project instead, headless, with the Chromium already on the machine.
- Use the plugin for looking and exploring. Keep the repeatable tests as Playwright test files in the project, so they run the same way every time.
- If a plugin is missing, say so and continue without it. Do not install other plugins or paid services without asking me.

THE BIG IDEA
A small tropical island, seen like a living paper-cut diorama. Everything on it is connected. Her guide is Kislap, a firefly. When she finds a connection, Kislap flies along it and leaves a glowing trail, so invisible links become visible. Each chapter she finishes wakes up one more part of the SAME island. By the end she can see how all of it works together.

START FROM THE END (design every level backward)
Before you build any level, fill in these three lines in its data file. If the game move does not practise the goal, change the game.
   1. GOAL: what should she be able to do in real life?
   2. PROOF: what would she say or do that shows it?
   3. GAME MOVE: what is the fun action that IS that thinking?

The big goals:
| She can... | Proof | Game move |
| see what is connected | names what stops when a part is gone | free the stuck part, watch the island wake up |
| explain why something changes | says both what goes in and what goes out | keep the drum in balance |
| think ahead | makes a guess, then checks it | guess first, then let it happen |
| find more than one answer | finds a second and third way | light a new firefly for each new way |
| make her own system | builds one and tells its story | design her own island |

THE GAME LAYER
- She is the island's helper. Every chapter is a small rescue with a clear mission, and someone is happy when it works.
- The reward is the world changing. A sleeping part of the island wakes up, animals move in, the night fills with fireflies.
- FIREFLIES: one lights up for each NEW idea she finds, not for finishing, speed or tapping. Finding the same way twice gives "You know this one. Try a new way!"
- SECRETS: hide one surprising answer in every chapter, such as no rain and no open faucet, which also keeps the water the same.
- HER ISLAND MAP is the home screen: finished parts are awake and moving, the next one glows, later ones sleep under leaves.
- IDEA BOOK: a picture page of every way she has found, so she can look back and show me.
- Still not allowed: coins, points, streaks, timers, leaderboards, prizes for logging in, or losing something she earned.

CREATIVE THINKING
- Every chapter ends with MAKE IT YOURS: a small open playground with the same parts and one friendly limit, such as "Find 3 ways to keep it the same." It has several right answers and no wrong ones, only "Look what happened!"
- Add "What if...?" cards she can turn over: What if it never rains? What if the frog had ten babies? She changes the island to find out.
- Let her place, colour and name things, then ask for the story: "Tell me about your island."
- Praise the thinking: "That is a new way", "You changed two things". Never rate how creative she is.
- For me: show how many different ways she found and which idea was her own, not a creativity score.

HER AVATAR
- She chooses a paper-cut costume (raincoat, farmer hat, firefly, frog). Her own face from a selfie shows inside it. Keep to this fixed list of full costumes.
- At each log-in, invite a new selfie: "Show me your face today!" Always offer "Use my last face" and "No photo" (a drawn face), so the camera never blocks play. The whole step takes under 15 seconds.
- She moves her face into the circle by dragging, with big plus and minus buttons.
- Her avatar has a JOB in the story. She sits on the drum, opens the faucet and carries the seed. She is never just decoration, and she stays still while Kislap explains.
- Use the photo as it is, inside the frame. No filters, beautifying, face-changing, face recognition, mood detection or AI editing.
- Privacy: shrink the photo to a small square, remove hidden details such as location, keep ONLY the newest one, on this device only. Never put it in code, logs, problem reports or test files. Use a drawn face for all tests. "Erase this player" deletes the photo. Leave photos out of the backup unless I tick a box.

LEARNING PATH (three stages)
Build ONLY Stage 1 now. Design the engine so Stages 2 and 3 can be added later without rewriting it: several stocks, several flows, more than one loop, delays, and chance.

Stage 1, EXPLORER (now, about age 6): the five chapters in the teaching script. No chance yet: the same action always gives the same result, so she can learn the pattern.
Stage 2, CONNECTOR (later, roughly ages 7 to 8):
   6. "More makes more": growing loops. Bees and flowers.
   7. "Two drums": two stocks joined together. Filling one empties the other.
   8. "The hidden helper": parts she cannot see, such as water under the ground.
   9. "Oops, something else changed": side effects. Remove the frogs, and too many bugs come.
   10. "Look with my eyes": the same island seen by the goat, the farmer and the fish.
   11. "Maybe, maybe not": first chance. A dark sky means rain is likely, not certain.
Stage 3, BUILDER (later, roughly age 9 and up):
   12. "Push and stop": a growing loop meets a limit.
   13. "Too much, too little": a loop with a delay makes things swing up and down.
   14. "Small push, big change": finding the best place to act.
   15. "Same shape, new story": the same pattern in two very different systems.
   16. "Be ready": plan for good days and bad days, with several things changing by chance.
   17. "Make your own": she builds a system, predicts, tests and fixes it.

CHANCE, LIKE REAL LIFE (Stages 2 and 3 only)
- Add it slowly: first ONE thing that varies (rain), then two (rain and visitors), then rare surprises (a storm, a broken faucet, a festival with many guests).
- She must be able to SEE the chance before she decides: a sky picture with 1, 2 or 3 dark clouds, or a spinner. Never a hidden dice roll.
- Ask "What will PROBABLY happen?" and "What if it does not?"
- Let her run the same plan many times, such as 10 days in fast forward, and see all the results side by side. The lesson is that one lucky day does not prove a good plan.
- Reward the plan, not the luck. If a good plan meets a bad day, say so: "Good plan. Hard day!" Never let bad luck erase her progress.
- Teach being ready: keep extra water, have two ways to get it, check and change the plan.
- Keep it fair and testable: every chance event comes from a saved seed number, so the same seed always replays the same days. Set limits so no level becomes impossible. Test each chance level with at least 1,000 seeds and report how often a sensible plan succeeds.
- Do not use chance as a prize. No mystery boxes, lucky draws or random rewards.

WHEN SHE MOVES UP
- By what she shows, never by age. Move to the next stage only when she has got the "new place" questions alone in 4 of 5 chapters, remembered them in the reminder on two different days, and I tap "She can explain it" in the grown-up area.
- If she struggles, give the same idea in a new story. Never tell her she failed or moved down.
- I can open or close any stage in the grown-up area.

THE ACADEMIC BASE (for the grown-up area and BRIEF.md, never shown to her)
- System dynamics: stocks, flows, feedback loops and delays. This is what the simulation engine is built on.
- The Systems Thinking Hierarchical model (Ben-Zvi Assaraf and Orion) sets the order, with some steps moved to suit her age: parts (ch. 1), simple links (ch. 2), changing links (ch. 3), cycles (ch. 4), time (ch. 5, 13, 16), the whole network (island finale, ch. 7), hidden parts (ch. 8), general patterns (ch. 15).
- The Habits of a Systems Thinker (Waters Center) supply the thinking habits, such as looking from other views (ch. 10), side effects (ch. 9) and finding where to act (ch. 14).
- Be honest in the grown-up area: the hierarchical model was developed with older students, so using it at age 6 is our adaptation, not a proven program.

TEACHING SCRIPT FOR STAGE 1 (in this order, one idea per chapter)
Never use the grown-up word with her. Use the child phrase, the same way every time. "She may think" is our guess about her starting idea. Check it when she plays.

1. "They need each other" (parts and wholes)
   She may think: a missing part only matters to itself.
   She does: takes one part away from the island bakery (hen, oven, water, baker).
   She sees: the things that needed it stop, one after another, along Kislap's trail.
   She can say: "No hen, no eggs, so no cookies."
   New place: a jeepney with no driver, or no wheel.
2. "And then what?" (cause-and-effect chains)
   She may think: only the last thing made it happen.
   She does: stops ONE link and predicts everything after it, then follows the links: rain, plants, hens, eggs, cookies. Two steps first, four only if she is ready.
   She sees: one change travel all the way down the line.
   She can say: "It rained, so the plants grew, so the hens ate."
   New place: she stays up late, and then what?
3. "Going in, going out" (stocks and flows)
   She may think: if water is coming in, the drum must be going up.
   She does: opens and closes the faucets on a water drum while rain falls in.
   She sees: one in and two out goes down. One in and one out stays still. One in and none out spills.
   She can say: "It went down because more goes out than comes in."
   New place: a cookie jar. We bake 3, we eat 1.
4. "It comes back around" (one balancing loop)
   She may think: the story ends when the grass is gone.
   She does: runs the days herself, then breaks the circle (a fence that keeps the goat in one place) and sees the grass never come back. Then she closes the circle again by joining the last trail with her own finger.
   She sees: grass gets short, goat walks away, grass grows back, goat returns. Kislap's trail closes into a circle.
   She can say: "It goes back to the start."
   New place: thirsty, drink, not thirsty, play, thirsty again.
   Watch out: "first, next, last" is only a story order. She understands the loop only if she can say what the END does to the START. This is the hardest chapter at 6, so test it early.
5. "Wait for it" (delay)
   She may think: nothing happened, so I must do more.
   She does: waters a seed, then chooses to wait or to pour more.
   She sees: too much water floods it. After waiting, it grows. Show days passing with the sun and moon.
   She can say: "I have to wait."
   New place: dough rising, or warm water taking time to reach the faucet.
   Watch out: waiting is not always right. Include one seed that is missing sunlight, so she learns to ask "Is it slow, or is something missing?"

Each chapter has three short levels:
   A. NOTICE: watch and find what is connected or changing.
   B. GUESS: predict, then test it.
   C. FIX: something is wrong on the island. Change one thing and see what happens. Allow more than one good answer.

LOG IN AND SAVING
- She logs in by tapping her own picture (hibiscus, duck, carabao, bangka). No password, email, name or typing. Up to four players, each with separate progress.
- Save by itself after every step, on this device only. She never has to press "save".
- If the browser blocks saving, the game still works and tells only me, in the grown-up area.
- In the grown-up area: see progress, copy a backup, restore a backup, erase a player.
- Do not build online accounts now. Playing on two devices would need them, and they would send a child's data to a server. If I ask later, explain the cost and privacy first.

WHEN SHE COMES BACK (a 30-second reminder)
1. Greet her with her picture and show how far she got.
2. Do not just tell her what she did. Ask ONE easy picture question about it, let the scene play, then mark it. Trying to remember helps learning more than being told.
3. If she misses it, show the answer kindly, then let her continue from where she stopped.
4. If she has been away for more than a week, or missed the question, offer one short replay first.
5. Sometimes ask about an older chapter, not only the last one.
6. If she stopped before learning anything, skip the question and start the level again.

HOW EVERY LEVEL FLOWS
0. WHY IT MATTERS: open with a tiny story problem in 2 or 3 short lines, so she cares. Someone needs help. Example: "The carabao wants a bath. The flower wants water. No water, no bath! Help me watch the drum."
1. LOOK (5 to 10 seconds): a short animated scene. Show every part she will need. She only watches.
2. GUESS: "What do you think will happen?" Three big picture answers. Let the scene play out first, then mark her guess (see ANSWER MARKS).
3. TRY: she changes something with her own hands. The island responds at once. Say very little.
4. SEE (5 to 10 seconds): replay what SHE did, from above. Kislap traces the links and the picture line draws itself. She can watch again.
5. TELL: "Why did that happen?" She says it aloud to me, or to Kislap if she is alone. Never record, listen to or grade her voice. Then ask "Which picture shows why?" with three pictures of what goes in and out, in mixed order. This proves the REASON, not only the result. Then Kislap says the idea once in the child phrase.
6. NEW PLACE: say what is coming in one line ("Now cookies! They go in and out too."). Then the same idea in a different setting, with two picture questions, three choices each: "What will happen?" and "What could you change?" This is the real test of understanding. "Alone" means both right on the first try, because one right answer can be luck. Save "got it alone", "got it with help" or "not yet" for me only. Mark each answer for her, but never show her a score or a percentage.
   End with three pictures of what she now knows, such as more in = up, same = same, more out = down.
7. MAKE IT YOURS: the open creative challenge (see CREATIVE THINKING). Short after levels A and B, longer after level C. She can stop when she likes.
8. REAL LIFE: after the last level of a chapter, offer one 5-minute activity at home with the same idea. A grown-up joins. No fire, sharp tools, medicine, or water deeper than a cup.

ANSWER MARKS (so she always knows how she did)
- Right: a green check, a happy sound, and one line that says WHY it is right ("One in, one out. Same!").
- Not yet: an orange "try again" arrow, a soft sound, and "Not yet. Look!" Then the scene shows what happened and she picks again. No red X, buzzer, sad face or lost points.
- Show first, mark second. She should see the result with her own eyes before the mark appears.
- Every mark uses shape, color and sound together. A row of dots shows how far she is.
- For me: a "for grown-ups" button at the end shows each question as "first try" or "with help", plus one thing to ask her.

WORDS (English is not her first language)
- 8 words or fewer in a spoken line. One idea per line. Common words only.
- No idioms, jokes that depend on English, or words with two meanings. Example: say "faucet", because "tap" also means touch.
- Use the same word for the same thing every time. Every line must also make sense from the picture alone, with the sound off.
- Write each language naturally. Do not translate word for word. Give me the Filipino and Bisaya lines in one simple table to check before you build with them. I am the final judge.
- Use a real Filipino voice for Filipino and Bisaya. Never let an English voice read them. If the device has no such voice, stay silent, show the text and ask me to record it.
- Use a clear font made for new readers, such as Andika.

VIDEO
- No separate teaching videos and no talking lessons. LOOK and SEE do that job, drawn live by the simulation so they always match what she did.
- Never put two moving things in competition. When Kislap explains, everything else goes calm.
- No scene she only watches may last longer than 10 seconds without giving her something to do.

HONEST EVIDENCE (so we do not fool ourselves)
- Before any step counts as proof, run random players on it. If luck passes it much more often than its number of choices predicts, it is practice, not proof. In our sample, one step was passed by luck 100% of the time and had to be removed from the results.
- Never repeat the same question with the same right answer. Change the setup on every replay (up, down or same) and mix the order of the pictures. Keep at least 4 different stories per idea, and use a fresh one for "new place" and for each reminder.
- Three levels of proof, shown separately to me: same place, new place, and real life. Only real life proves the big goal, so give me one thing to listen for at home each week.
- For the before-and-after check, write down her exact words and ask another adult to score both without knowing which came first. I built this app, so I will tend to see what I hope to see.

CALM WHEN SHE IS THINKING
- During GUESS, TELL and NEW PLACE, all decoration stops moving. Only the thing the question is about may move.
- Rich art belongs around the lesson, never on top of it. If a test child looks at the decoration instead of the drum, remove the decoration.

WHEN THERE IS NO VOICE
- She cannot read yet, so silence can stop her completely. At start, check for a real voice in the chosen language. If there is none, tell the grown-up on the first screen and ask me to read aloud or record the lines.
- Every screen must still be playable from the pictures alone. Test this with the sound off and the words hidden.

LEARNING RULES
- She must think, not just tap. Simulate 200 random players per level. Fewer than 1 in 5 may get "alone" (pure luck is about 1 in 9). Finishing with hints is fine and is saved as "with help".
- A wrong guess is never punished. Say something like "Ooh, look what happened!" and let her rewind and try another way.
- After two misses, give a hint. After three, show the first step and let her finish.
- Teach through what the island does, not through long talking. One spoken sentence at a time, 8 words or fewer.
- Praise what she did ("You tried a different way"), not "You're so smart", and not after every tap.
- Every level must make sense on its own, even if she skipped an earlier one.
- Bring earlier ideas back in later chapters in a new setting.
- Show change over time as a simple picture line: up like a hill, down like a slide, flat like a table.

VISUAL DIRECTION
- It must look like a page from a beautiful picture book, never like a diagram or a set of plain shapes. Plain boxes, flat empty backgrounds and stock icons are not acceptable.
- Every scene has at least four layers: sky, far mountains and sea, the middle where the action happens, and leaves or flowers in front that frame it.
- Every living thing has a face and shows how it feels. The carabao smiles in the bath and frowns when the water stops. The flower droops when it is dry.
- Use local pattern and color: banig weaving, hibiscus, nipa huts, bangka sails, clay ovens. Small things move gently, such as waves, clouds and a duck floating on the water.
- Buttons are part of the art: big, chunky and drawn in the same style.
- Layered paper-cut or painted look, soft shadows, warm morning light that moves toward sunset as she plays.
- Philippine island life: coconut trees, bangka, sari-sari store, water drum, mango tree, carabao. Warm and specific, not a postcard.
- Original characters only. Do not imitate any known cartoon, game or brand.
- The most beautiful moment on screen must be the connection lighting up. Decoration never competes with it.
- Motion explains cause: water visibly flows, trails travel in the direction of the effect.
- Using Frontend Design, show me two clearly different art directions as small working scenes. Recommend one and say why. I choose.

CHILD-FRIENDLY CONTROLS
- Tap targets at least 1.5 cm wide (about 96 CSS px on a phone), well spaced.
- Every drag also works as tap-then-tap. No double taps, pinches or long presses for her.
- One main action per screen. A "hear it again" button is always in the same place.
- Never use color alone to carry meaning. Respect reduced-motion settings. Sound can be turned off. No flashing lights or sudden loud sounds.
- Start the sound only when she taps her picture to log in, because phones block sound until the first touch.
- If the phone is held the wrong way, show a picture of turning it. Never block her with text.

MY VOICE
In the grown-up area, add a simple studio listing every spoken line, where I can record each one in my own voice. Start with the lines of ONE level, about 40 short lines, not all of them. Use the device's built-in voice for any line I have not recorded. Check that this voice exists and works offline. If it does not, tell me which lines to record first and use pictures and sounds meanwhile. The microphone is used only here, only by me. The camera is used only for her avatar photo.

SAFETY AND PRIVACY
- No ads, purchases, online accounts, analytics, outside links, chat or AI features inside the app.
- No coins, points, streaks, countdown timers, random prizes, autoplay or "come back tomorrow" messages.
- After about 10 minutes, and only when a level is finished, the sun sets, the island sleeps, and the app offers the real-life activity. No nagging.
- Her photo, name, progress and my voice recordings stay on the device. Ask the browser to keep this storage, and remind me to export a backup after I record. Never put them in the code, logs or a repository.
- Remind me not to share the app link or screenshots that show her face.
- The grown-up area opens with a simple grown-up check, and has export and delete-everything buttons.

GROWN-UP AREA (plain English, one screen each)
- Her stage, chapter and what she practised, in one sentence, and one question to ask her at dinner.
- A "She can explain it" button for each chapter, which only I press.
- The "new place" results: alone, with help, or not yet.
- Her idea book: the different ways she found.
- The real-life activity for that idea.
- A "copy problem report" button (see automatic fixing).
- The before-and-after check below.

BEFORE-AND-AFTER CHECK (this is how we find out if it works)
Use systems that never appear in the app. Story A (fish pond) before she plays ANY level, including the sample and the first test, or the comparison is spoiled. If she already played the sample, write that on the score sheet. Story B (school canteen) after four weeks. I read it aloud, she answers in her own words, I write them down, and another adult scores each answer 0, 1 or 2 (0 = no link, 1 = one link, 2 = two or more links, or a full loop).
   1. What are the parts, and which ones need each other?
   2. If this one goes away, what happens? And then what?
   3. What makes it go up? What makes it go down?
   4. Does anything come back around to where it started?
   5. It is broken. What would you change, and what might happen later?
Write both stories at the same difficulty and keep them out of her play area. Show the two scores side by side with this note: "One child, no comparison group. Growing older also helps. Treat this as a clue, not proof."
Never write that the app is proven or guaranteed to improve learning.

HOW TO BUILD IT
- A web app that installs on the phone's home screen and works fully offline. No server. Use Vite, React, TypeScript and SVG unless you have a better reason; tell me the reason in one line.
- Keep three things separate: a small simulation engine (things that fill, things that flow, links, delays, and seeded chance that stays switched off in Stage 1), level files as plain data, and the artwork. Adding a level should not need new engine code.
- Write automated tests for the engine and for every level: it can be finished, it stays under the random-player limit, and it has no dead ends.
- Must stay smooth on a mid-range Android phone.
- Write a short CLAUDE.md that points to BRIEF.md and lists the rules most often broken.
- Getting it onto her device: for the first test, use a private page if this session can publish one. For the installed app, suggest a free host and wait for my yes. Free GitHub accounts can host Pages only from a PUBLIC repository, so never suggest making this one public without telling me what others could see. Choose the final web address before I record my voice, because changing it loses what is saved on the device.

QUALITY STANDARD (every step must pass before you show me)
No app can be promised to have zero bugs. The target is: no known bug that stops play, loses progress or confuses her.
1. Clean build: strict TypeScript, no type errors, no lint warnings, no errors in the browser console.
2. Tests pass: the engine, every level from start to finish, and the grown-up area. Run them with Playwright in a real browser at a small phone, a large phone and a tablet size.
3. Wild-child test: 1,000 random taps and drags on every screen. It must never crash, freeze or get stuck.
4. Real-life trouble test. The app must recover calmly when:
   - the screen locks, a call comes in, or the phone rotates mid-level
   - the app is closed mid-level and opened again (she returns to the same place)
   - there is no internet, including on a fresh start after installing
   - two players take turns, or a saved game comes from an older version (nothing is lost or mixed up)
   - the camera is refused, the photo is broken or huge, or she cancels it
   - storage is full or blocked, the microphone is refused, or a sound fails to load
   - an update arrives (it waits until she is not playing and keeps her progress)
5. Smoothness: measure it with the browser's phone slowdown setting on. Report the number, not "it feels smooth".
6. Take Playwright screenshots of every changed screen and look at them yourself. Check for cut-off text, overlaps, tiny targets and art that does not match the style guide.
7. Bug rule: confirm the bug, first write a test that shows the bug, then fix the cause, then run ALL tests again. Never delete or weaken a test to make it pass.
8. Save each working step in git so we can always go back. Do not start new features while a play-stopping bug is open.
9. Keep two more short files: STYLE.md (colors, shapes, motion, sound, voice) and TESTING.md (a 10-minute checklist I can do by hand on her device).
10. Show proof: which tests ran, how many passed, what you could not test. Never say "it works" about something you did not run.

AUTOMATIC CHECKING AND FIXING
Set this up in step 2 and use it for everything after.
1. One command, "npm run check", runs the whole quality standard: types, lint, engine tests, level tests, random players, wild-child, offline, and a privacy scan for network calls, names and recordings. A quick version runs before every commit and blocks the commit if it fails.
2. A separate reviewer: create a subagent in .claude/agents/ that may run and look at the app but not edit it. Its only job is to break the app the way a 6-year-old would, and to compare it with BRIEF.md and STYLE.md. It reports only problems it reproduced, marked STOPS PLAY, CONFUSING or SMALL. If the new subagent is not available yet, use a general subagent with the same instructions.
3. The fix loop, before you show me any step:
   a. Run the full check. b. Run the reviewer. c. Fix every STOPS PLAY and CONFUSING problem using the bug rule. d. Repeat until both are clean, 3 rounds at most.
   If the same problem survives two fixes, stop patching and find the cause. If it survives round 3, go back to the last good version and tell me in plain words.
4. Fix WITHOUT asking me: bugs, layout, slowness, spelling, missing tests.
   ASK me first: changing what she learns or the child phrases, changing the approved art, removing a level or feature, publishing anything, anything that costs money, new plugins or services, any privacy or safety rule, and removing or loosening any test or limit in this brief.
5. Inside the app: if a level breaks, Kislap calmly takes her back to the island with her progress safe. Never show her an error. Save a short problem report on the device (level, last actions, app version, nothing personal). I can copy it from the grown-up area and paste it to you, and you turn it into a test and fix it.
6. Be honest about what this cannot check: whether she enjoys it, whether she understands it, and how it sounds and feels on her real device. Those are my job, so tell me exactly what to look for.

BUILD IN STEPS. STOP AFTER EACH AND WAIT FOR MY YES
Step 1. Ask the four questions. After I answer, check both plugins, then give me a one-page plan, the two art scenes, and Story A and Story B with scoring sheets I can use on paper. I do Story A with her now.
Step 2. Set up the automatic checks. Build ONE finished-quality level: chapter 3, level B, the water drum, with sound, every part of the flow, the picture log-in, the avatar, saving, the reminder and the "Find 3 ways" creative challenge. Run the fix loop before you show me.
Step 3. Help me open it on her device. I let her play while I stay quiet, and I report back:
   - Did she know what to do without me?
   - Did she guess before trying?
   - Could she tell me why the water went down, in her own words?
   - Did she get the two cookie jar questions alone?
   - Did she find a way I did not expect? What did she try first?
   - Did her eyes go to the drum, or to the avatar and decoration?
   - Did she ask to play again? Did she stop without a fight?
   Change the design based on what she did, not on what we hoped. If she missed the idea, fix this level before building more.
   GO OR STOP: build more only if she finishes it, explains the reason in her own words, and wants to play again on a different day. If two redesigns fail, stop and tell me honestly that this approach is not working for her.
Step 4. Build the grown-up area.
Step 5. Finish chapter 3, then build one level of chapter 4, the hardest idea, and test it early. Then build chapters 1 and 2. Test with her again.
Step 6. Finish chapter 4, build chapter 5, then the whole-island finale that joins all five.
Step 7. Final check. No new features. Ask me to show it to a Grade 1 teacher and, if possible, one other child, because you and your reviewer share the same blind spots. Run the fix loop on the whole app, then give me the TESTING.md checklist.
If time or usage runs short, cut chapters, never testing.
Stop there. Do not start Stage 2 until I say she has moved up and I have told you what Stage 1 taught us.

After each step, tell me in a few lines: what works, what you tested, what you are unsure about, and the one decision you need from me.

Start with the four questions.
