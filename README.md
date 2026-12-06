# 🎪 Pip's Number Circus

A number game for little kids (about 4), inspired by 1980s Mac edutainment. Pip the bunny ringmaster
hosts eleven circus acts: six sums games (adding and taking away to 10) and five counting games. Everything is spoken out loud, there's no timer, and nothing can go badly wrong.

**Play:** open `index.html` in Chrome, Safari or Edge, or serve the folder (`python3 -m http.server`)
and visit http://localhost:8000. Turn the sound on: the voice is half the game.

**Sums** (top row of the menu)

| Act | Skill |
|---|---|
| 🎩 Magic Hat | Doves pop out of Pip's hat (`3 + 2`) or float away (`5 − 2`). Later they hide in the hat and Space peeks |
| 🎉 Sum Balloons | Pop the balloon with the answer; also "one more / one less than 6" |
| 🥜 Snack Sums | "I have 3, make it 7!" (counting on), "take some back", quick two-kind sums |
| 🤡 Clown Stories | "How many more clowns?", clowns jump on or cartwheel off a car |
| 🏀 Juggle Sums | Two colours make a sum, balls fly to a seal, "how many behind my back?", doubles |
| 🎺 Sum Parade | "Make a parade of 2 + 3!" (two lions, three bears), animals running home |

Wrong answers in a sums game: Pip counts the objects together with him. After two misses he shows the answer and moves on.
Everything starts with countable objects, then moves to the bare equation with a peek hint as he gets better.

**Counting** (bottom row, the original five)

| Act | Skill |
|---|---|
| 🥁 Music Parade | Numeral → quantity (press 4, four animals march in, counted with music) |
| 🎈 Balloon Pop | Recognising numerals |
| 🤹 Juggle Count | Counting objects ("How many?") |
| 🐘 Feed Elephant | Counting out a quantity (Space adds, Enter feeds) |
| 🚗 Clown Cars | Comparing groups: more and fewer |

**Controls:** number keys (0 = 10), arrow keys + Space/Enter, or click the big targets. Esc or 🏠 goes home.
Click the instruction banner to hear it again.

**Rewards:** each right answer earns a 🥕. Five carrots earn a sticker for the shelf on the menu.

**Grown-ups (⚙️ on the menu):** voice, music, **Sums** (counting only / adding / adding & taking away),
**Start at** (2/3/5/7/10, default 5), biggest number (3/5/7/10), reset. Each act starts with numbers up to "Start at",
goes up after 3 right answers in a row, and comes back down after 2 misses, but never below "Start at".
With "Counting only", the sums games turn into counting games.

Code: `js/core.js` (sound, speech, confetti, difficulty, input), `js/pip.js` (Pip SVG), `js/main.js` (screens),
`js/games/*.js` + `css/games/*.css` (one per act). There's no build step and no dependencies; it uses the Fredoka font from
Google Fonts and falls back to a system font when offline.
