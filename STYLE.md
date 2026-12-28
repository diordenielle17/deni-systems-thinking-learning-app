# Style: Lantern lagoon
Approved by the parent on 27 Dec 2026 (direction B). The island is made of glowing paper lanterns on a bamboo raft, from sunset into night.

**The one memorable thing:** a part that has what it needs glows. A part without it goes dark. Kislap flies from one thing to the next and leaves a thick arrow behind: green goes in, orange goes out.

**Colors** ink `#1d1030`, paper `#fffdf2`, mango `#ffb43d`, hibiscus `#ef3358`, lagoon `#1d7a7c` to `#0c3a47`, ube `#7a4fc0`. Water is always `#5fe6ee` to `#149bb0`.

**Type** Andika, made for new readers. Bold for her, regular for grown-ups. Sentence case.

**Shapes** Thin paper with a dark bamboo frame (5 px ink line) and light from inside. Capiz-window lines and small parol stars for pattern. Everything alive has a face.

**Picture words** (redrawn 28 Dec 2026, after the grown-up said the pictures were hard to understand) A picture word shows the real thing, not a symbol for it (`src/art/words.ts`). More, same, less: the drum, or the jar, basket or box of that story, with a lot, the same or a little in it, beside an arrow up, two equal bars or an arrow down. Goes in: a green arrow into a cup. Goes out: an orange arrow out of it. A reason: the drum with the clouds and faucets as they were. A new place: who brings them, an arrow, and as many things as Kislap says. Guess: thought cloud. Tell: speech cloud. The body moves match: stretch tall, stand on one foot, go down low.

**In and out** Green arrows go in, orange arrows go out, in every place and on every card.

**Marks** Right: green round check, three rising notes. Not yet: orange square arrow, two soft falling notes. Never red, never a cross. A touched card gets a gold ring and looks the same, right or not yet, until the scene has played. Then the mark appears at full strength.

**Motion** Water moves the way the effect goes. The arrow grows along each working link, one note per link. When she thinks, a veil dims the scene and decoration stops. Reduced motion is respected. Nothing flashes.

**Room** Buttons stay at least 8 px apart, also from the sound button, and clear of the camera hole of a phone. A "yes, erase" never takes the place of the button that was just touched.

**Sound** Notes and water are made in the browser, soft triangle notes, no files. Water gets louder when more water moves.
**Voice** Built into the app, one small file per line in `voice/en`, made by `npm run voice`: Qwen3-TTS (free, Apache 2.0). Chosen by the grown-up on 28 Dec 2026: "voice A", a warm young mother reading a picture book at bedtime. `voice/kislap.flac` is the sample that every line follows, computer-made from the words in `voice/kislap.json`. If the voice does not load, the device's own voice reads. Local words are written the way they sound in `scripts/voice.py` (ka-ra-BAO). No real person's recording is ever kept in the project.

**Layout** Nothing may lie on the picture: no button, word, card or light on the drum, the water, the animals, the jar or her (`tests/clear.spec.ts` checks this at seven sizes). Lying down: the left column holds the way home, five small progress lights and Kislap; the words are one strip along the bottom; buttons or cards stand in the right column. Upright: the picture on top, words and cards below. The picture takes the room that is left (`room()` in `src/app/ui.tsx`).

**Kislap is the "hear it again" button** in the bottom left corner, with a small sound sign. The words come out of Kislap. There is only one Kislap on the screen: the corner fades while Kislap flies in the picture.

**Context first** Kislap says what is there, then why it matters, then asks: "One cloud rains. Water goes in." before "What will the water do?". She may answer at any time and the talk stops.

**For the grown-up** Two small notes beside the picture, when she explains and when the app explains. They are never read aloud.

**Original only** No known cartoon, game, brand or song.
