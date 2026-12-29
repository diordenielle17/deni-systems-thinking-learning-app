# Style: Lantern lagoon
Approved by the parent on 27 Dec 2026 (direction B). The island is made of glowing paper lanterns on a bamboo raft, from sunset into night.

**The one memorable thing:** a part that has what it needs glows. A part without it goes dark. Kislap flies from one thing to the next and leaves a thick arrow behind: green goes in, orange goes out.

**Arrows** (redrawn 28 Dec 2026, after the grown-up said they looked messy) One plain, straight shape each, always the same size, with one dark edge. An arrow takes the place of the stream it is about, so nothing lies on top of each other. It starts under its cloud or comes out of its faucet, and never covers a face, a cloud, a star, the duck or her wings. `src/art/arrows.test.ts` and `tests/arrows.spec.ts` guard this at every screen shape. In the words box "more goes in than out" is shown with the same green and orange arrows, one for each cloud and each open faucet.

**Colors** ink `#1d1030`, paper `#fffdf2`, mango `#ffb43d`, hibiscus `#ef3358`, lagoon `#1d7a7c` to `#0c3a47`, ube `#7a4fc0`. Water is always `#5fe6ee` to `#149bb0`.

**Type** Andika, made for new readers. Bold for her, regular for grown-ups. Sentence case.

**Shapes** Thin paper with a dark bamboo frame (5 px ink line) and light from inside. Capiz-window lines and small parol stars for pattern. Everything alive has a face.

**Rain you can count** (28 Dec 2026, after the first child who played could not see a raining cloud as "one in", while one faucet was clearly "one out") Over the drum, one cloud pours one stream, drawn exactly like the stream of one faucet: the same blue, the same width, the same light dashes. Two clouds, two streams. No loose drops, because drops cannot be counted. In a small picture the stream falls into a tub: a cloud on one stream alone looks like a tree. On Goat hill the rain is drops, because nothing is counted there.

**Picture words** (redrawn 28 Dec 2026, after the grown-up said the pictures were hard to understand) A picture word shows the real thing, not a symbol for it (`src/art/words.ts`). More, same, less: the drum, or the jar, basket or box of that story, with a lot, the same or a little in it, beside an arrow up, two equal bars or an arrow down. Goes in: a green arrow into a cup. Goes out: an orange arrow out of it. Rain that goes in: a cloud with one stream into a tub. A reason: the drum with the clouds and faucets as they were. A new place: who brings them, an arrow, and as many things as Kislap says. Guess: thought cloud. Tell: speech cloud. The body moves match: stretch tall, stand on one foot, go down low.

**In and out** Green arrows go in, orange arrows go out, in every place and on every card.

**Marks** Right: green round check, three rising notes. Not yet: orange square arrow, two soft falling notes. Never red, never a cross. A touched card gets a gold ring and looks the same, right or not yet, until the scene has played. Then the mark appears at full strength.

**Motion** Water moves the way the effect goes. The arrow grows along each working link, one note per link. When she thinks, a veil dims the scene and decoration stops. Reduced motion is respected. Nothing flashes.

**Room** Buttons stay at least 8 px apart, also from the sound button, and clear of the camera hole of a phone. A "yes, erase" never takes the place of the button that was just touched.

**Sound** Notes and water are made in the browser, soft triangle notes, no files. Water gets louder when more water moves.
**Voice** Built into the app, one small file per line in `voice/en`, made by `npm run voice`: Qwen3-TTS (free, Apache 2.0). Chosen by the grown-up on 28 Dec 2026: "voice A", a warm young mother reading a picture book at bedtime. `voice/kislap.flac` is the sample that every line follows, computer-made from the words in `voice/kislap.json`. If the voice does not load, the device's own voice reads. Local words are written the way they sound in `scripts/voice.py` (ka-ra-BAO). No real person's recording is ever kept in the project.

**Level bar** Jade with a white check: finished. Mango with an orange ring: here. Grey: later. Never by colour alone: a check, a ring or a number says the same. No red ring, because red looks like a mistake. Only the check she has just earned pops up. The level cards carry the same three signs, and a legend names them. "No" is an open hand on white, "Yes" a check on jade. No is on the left. For the first moment Yes does not react, so a second quick touch never says yes.

**Back and Menu** (28 Dec 2026, the grown-up could not find them) A picture with its word. Back is on every screen where there is something to go back to; Menu is on the island and in the games. They are never hidden in another list, also not on the lowest screen. Back goes one step back; in a game it asks "Are you sure?" first. Menu holds: island, levels, ideas, clothes, photo, name, players, sound. The game waits while it is open, and the big arrow goes on where she was.

**What spills** Water that is too much jumps over the edge as drops, never as a stream: a stream always means one in or one out. An empty drum shows the empty drum, never a closed faucet.

**Two touches** After a sheet closes, nothing answers for 0.4 seconds, and the spot she touched stays asleep for 1.2 seconds. A second touch never answers a question for her.

**Typing** One box, for a name, asked once and never needed. While somebody types, nothing changes size because of the keyboard.

**Layout** (rebuilt 28 Dec 2026: the grown-up wants both ways up, and everything on the screen) Nothing may lie on the picture, and nothing of it may leave the screen: `tests/clear.spec.ts` measures the real drawings at 13 sizes, from a tablet to a phone with the browser's own bars. One measured box is shared out in one place (`src/app/room.ts`); no size comes from anywhere else. Lying down: a column on the left with Back, Menu, the level bar and Kislap; the words in one strip along the bottom; buttons or cards on the right. Upright: Back, Menu, the level bar and Kislap in one line at the top, then the words, the picture, and buttons or cards at the bottom, near her hands.

**Three stages** Every scene is arranged for a wide, a middle and a tall space (`src/art/places.ts`). The app takes the one that shows the scene biggest. When the phone turns, the same characters move to their new places, so the water never starts again. In the tall one the drum or jar has its own raft above, and the others stand on a second raft below.

**Goat hill and every circle** (28 Dec 2026) Four moments, four lantern pictures, four plain yellow arrows (`src/art/ring.ts`). The start hangs at the top left and the arrows go the way of the clock. A closed lantern has a lid with a star. What stops the circle stands on the arrow that it breaks: the closed gate, or an empty place with a "?". The moment pictures are the same drawings on the lanterns, the cards, the words and the idea book. No moment picture may show the thing that is the answer. The sun is the button for a new day: it goes down and comes up, and only then something happens. Hungry or sad is shown by the face, never by turning somebody dark. Big things wiggle only a little (4 degrees), so they never bump into a neighbour. Costumes differ in width; the firefly with her wings is the widest and decides the space.

**The bakery and every place where things need each other** (28 Dec 2026) Round lanterns, one for each thing (`src/art/bakery.ts`), and square lanterns with pictures for the new places (`src/art/crew.ts`). One plain yellow arrow means "needs this". Three looks, the same on lanterns, cards, words and ideas:
- It works: the lantern is lit, the arrow is yellow.
- It has stopped: dark, and empty: an empty nest, bowl, plate or basket, a jeepney with nobody in it. Never the thing still happening in the dark, and never a sad face. The arrow to it is grey. A right answer card changes to this look before it gets its check.
- Something is missing: the picture really lacks it (one wheel, a bare mast), and the thing itself is nowhere else on the screen.
- It is gone: a dashed empty place with a faint picture of who should be there, and in small pictures a dark cross, like the cross of "no rain". The cross never means a mistake.
"What will stop too?" shows a dark lantern with a "?", "What is missing?" a dashed empty place with a "?". A goal shows both halves: what stops is dark, what must stay is lit. The wall is warm brown wood, so it looks like a stall and not like a diagram. In a question nothing goes dark before she answers, and no arrow is grey. When she must think back, all four parts wear the same purple "?" lid. The lamp needs nobody and nobody needs it. The wood stays unseen until level 5, because it is the secret.

**The card that Kislap is talking about** (28 Dec 2026) It gets a steady gold ring and grows a little, every card in the same way, one after the other from the first to the last. A hint after two misses pulses instead. So the light never tells her which one is right. After a miss, only the cards she has not tried are said again, and a last card is never said alone.

**Air** Characters and shapes never touch. The space between any two of them is at least one hundredth of the screen's short side. She may stand on the drum, and the faucets grow out of it; nothing else shares a place. Boats and star lanterns are only on the screens without a lesson.

**Turning the phone** Both ways are equal. Upright, a sign of 22 px sits in the top line, outside the picture. It asks nothing and never stops the game.

**Kislap is the "hear it again" button** in the bottom left corner, with a small sound sign. Upright it is the top right corner. Kislap stays there on the level list and on "Are you sure?" too. The words come out of Kislap. There is only one Kislap on the screen: the corner fades while Kislap flies in the picture.

**Context first** Kislap says what is there, then why it matters, then asks: "One cloud rains. Water goes in." before "What will the water do?". She may answer at any time and the talk stops.

**For the grown-up** Two small notes beside the picture, when she explains and when the app explains. They are never read aloud.

**Original only** No known cartoon, game, brand or song.

**Her three ways** (28 Dec 2026, level 5) An empty place is dark with a dashed cream edge and a cream "?". A way she found is a paper card with its own picture and a green check; the secret one glows purple. The places stand beside the words, upright below them, and on a very low screen below the note. What Kislap points at has the dashed ring; two rings mean "one of these". The go button comes only when the third place is full.

**The music show** (29 Dec 2026) Night lagoon, a bamboo stage with a red curtain and a dark cloth, so the dancers stand out. Five star lanterns over the stage are the picture of how loud it is. When Kislap speaks, the words stand beside smaller lanterns; only upright on a phone they take the place of the lanterns. A skirt, a cape and a vest are shown on a pale figure, so she sees where they go. All five dancers have the same body (`src/art/stars.ts`), so every hat, dress and shoe fits everybody. Clothes go on top of her costume and never over her photo. Four colour sets, one paint pot. A yellow glowing frame means "you can touch this now". The curtain closes over everything at the end. Each friend, each thing to wear and each touch has its own sound and its own move; notes fly up, so the music can be seen with the sound off.
