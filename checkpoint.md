# Checkpoint: Pip's Number Circus

_Last updated: 2026-12-05 (v2)_

## Goal
A web game for the user's 4-year-old son, inspired by **Math Rabbit** (The Learning Company, Mac 1991), which the user
played as a kid. It must be an **original** game (own name, characters and art), not a recreation. "Doesn't have to be
perfect, but it should be awesome." Fun to play, simple to learn.

**The player:** 4 years old, can't read, so everything is spoken. He knows the keyboard but is slow. He uses a laptop
trackpad, also slowly. **He can already count. He's getting OK at basic single-digit arithmetic (adding and taking away).**

## Status: v2 done. Six sums games added; the five v1 counting games are unchanged
The user asked for **"make this game harder and include basic arithmetic"**, then, mid-build: **"keep the existing
games, and just add more."** So the v1 games are back exactly as they were (byte-identical to
`.scratchpad/v1-backup/`), and the arithmetic work became new games.

- **Menu:** two rows. Top row is "1+2" sums games (`registerGame({ math: true })`), bottom row is "123" counting.
- **New games** (built by 6 parallel sub-agents, `.scratchpad/task-v2-*.md`, logs `agent-v2-*.log`):

  | File | Game | Prefix | Rounds |
  |---|---|---|---|
  | `magichat` | 🎩 Magic Hat | `mh-` | Objects pop from or vanish into the hat. Stages by `skill.total`: visible, hidden in hat (Space/👀 peek), bare equation |
  | `sumballoons` | 🎉 Sum Balloons | `sb-` | Pop the answer; one more / one less |
  | `snacks` | 🥜 Snack Sums | `es-` | Make N (counting on), take some back, quick two-kind sum, dome cover later |
  | `clownstories` | 🤡 Clown Stories | `cs-` | How many more (1:1 line-up hint), add/take stories, curtain later. `?cc=more\|add\|take` testing hook |
  | `jugglesums` | 🏀 Juggle Sums | `ju-` | Two-colour add, take away (seal), missing part (sack), doubles, curtain later |
  | `sumparade` | 🎺 Sum Parade | `sp-` | Sum parade (two animal groups), take-away parade. Wrong number still plays its parade |

  The sums games were first written as extensions of the v1 games, then copied to new ids with re-prefixed CSS and
  the plain counting rounds removed from the mix. When sums are off, they fall back to counting. The agents'
  versions of the extended v1 files are in `.scratchpad/<game>.v2.js/css` for reference.
- **Shared additions:**
  - `js/core.js`: `C.settings.math` ('off'|'add'|'both', default 'both') and `C.settings.startLevel` (default 5).
    `C.skill` now has a floor at startLevel, plus `streak` and `total`. `C.mathOps()`, `C.mathOn()`,
    `C.makeSum({max, op, avoid, minAnswer})` and `C.equationHTML(p, {answer, className})`.
  - `css/style.css`: `.equation` card classes, menu rows.
  - `js/main.js`: grown-ups "Sums" and "Start at" selects, and the grouped menu.
- **Emoji fix:** emoji showed as black outlines in the user's browser (**Brave** on Linux). Brave hides installed
  fonts from pages to block fingerprinting, so emoji fell back to Symbola/DejaVu. The fix: **Noto Color Emoji is
  loaded as a web font** from Google Fonts in `index.html`, and is second in `--font` in `css/style.css`. A local
  `@font-face` alias, 'Circus Emoji', is an offline fallback for other browsers. Checked in headless Brave via
  playwright-core: the v1 copy shows outlines, the current version is all colour. Offline in Brave, emoji may be
  outlines again; bundling the font would fix that.
  Brave test script: `/tmp/bravetest/shot.js <url> <out.png>`. It launches `/opt/brave.com/brave/brave` with
  playwright-core. The brave CLI `--screenshot` hangs.
- **Note:** the startLevel floor (default 5) also applies to the v1 counting games, so they start at 5, not 3.
- **Tested** headless at 1280×720 and 1440×900: every game loads, plays with key mashing and shows no console errors,
  and the menu and grown-ups panel work. Each agent also played 10+ rounds of its game, including the sticker show.
  Not yet tested: the real voice, opening from disk, and play with the child.

## Next steps / ideas
- Watch him play. Tune the stage thresholds (`skill.total` 8/18 in Magic Hat, 10 elsewhere) and the sum sizes.
- Agents asked for `ctx.choose` to return a `cancel()`, so a number key that isn't on a card can end the choice.
  Magic Hat fakes a click and Clown Stories builds its own `C.makeChoice`. Worth adding, then removing the workarounds.
- `C.makeSum` could avoid the last few sums, not just the last one.
- `C.equationHTML` could support missing-part cards (`4 + ? = 6`). Juggle Sums and Snack Sums build their own.

## Project layout (`/home/adrian/projects/math-rabbit`, not a git repo)
- `index.html` loads the CSS and then these scripts in order: `js/core.js`, `js/pip.js`, `js/games/*.js`,
  `js/main.js`. Classic scripts, no modules, no build step. Opening the file directly should work.
- `css/style.css`: the circus look (striped tent background, bunting, sawdust floor), shared classes (`.big-btn`,
  `.answer-btn`, `.answers-row`, `.bubble`, `.choice`/`.is-focused` with the 👇 pointer), and keyframes.
- `js/core.js`: the `window.Circus` (`C`) engine.
  - Sound is a Web Audio synth: `C.sfx.*` effects, `C.sfx.note(n)` on a pentatonic scale, `C.audio.tone`/`noise`,
    and an original circus waltz (`C.music`).
  - Speech: `C.say` uses the Web Speech API and prefers the Samantha or Google US voices. It keeps normal pacing if
    speech fails, and only shows captions on screen in games when the voice is off.
  - Also: `C.confetti`, `C.skill(id, cfg)` (adaptive difficulty, stored in localStorage), `C.stickers`,
    `C.makeChoice` (arrows, Space, hover, click and number keys), `C.keyLayer`, and `C.registerGame`.
- `js/pip.js`: `C.pip({size, mood, className})` draws Pip the bunny ringmaster as SVG, with animation classes.
- `js/main.js`: the title screen, the menu (speaks each game's name when highlighted, has the sticker shelf),
  the Grown-ups panel (voice, music, biggest number 3/5/7/10, reset), and the game host.
  - `makeCtx` builds the `ctx` object each game gets. Its promises never resolve after the player leaves a game, so
    game loops stop by themselves. Timers are cleaned up automatically. `ctx.correct()` fills a 🥕; five carrots
    trigger the sticker show (keys are ignored for 1.8s so it can't be skipped by accident). `ctx.oops()` is the
    gentle wrong-answer response.
  - Adding `?game=<id>` to the URL jumps straight into a game, which is useful for testing.
- Games, one JS file and one CSS file each, with a CSS class prefix:

  | File | Game | CSS prefix |
  |---|---|---|
  | (v2 sums games: see the Status table) | | |
  | `parade` | Music Parade | `mp-` |
  | `balloons` | Balloon Pop | `bp-` |
  | `juggle` | Juggle Count | `jg-` |
  | `elephant` | Feed Elephant | `fe-` |
  | `clowncar` | Clown Cars | `cc-` |

  A new game needs its own `js/games/<id>.js` and `css/games/<id>.css`, both linked in `index.html`.
- `README.md`: how to play, for the user.
- `.scratchpad/`: the brief and task files for the sub-agents (`brief.md`, `task-*.md`, which are good templates for
  new games), agent logs, and screenshots.

## Design rules (keep these)
- Every action works by keyboard (number keys with 0 = 10, arrows, Space/Enter) **and** by click on huge targets
  (at least 120px). No dragging, no timers that can fail, held keys are ignored, and mashing keys mid-feedback does
  nothing.
- Speak every instruction (`ctx.prompt`). Wrong answers get a gentle boop, a hint and a count-together. Never a game over.
- Chunky cartoon look: thick dark outlines, bright flat colours, inline SVG characters.

## How to test
- Server: `python3 -m http.server 8765` in the project folder. One was started in the background this session; it
  may not still be running.
- Browser automation: `PW="/home/adrian/.nvm/versions/node/v22.22.1/bin/playwright-cli -s=<session>"`. It isn't on
  PATH because it's installed under node v22.
  - `$PW open "http://localhost:8765/?game=balloons"`, `$PW resize 1280 720`, `$PW press 3`,
    `$PW screenshot --filename=.scratchpad/x.png`, `$PW console`, `$PW close`.
- Speech is silent in headless Chrome; `C.say` falls back to timed pauses.
- Sub-agents: `/home/adrian/.pi/skills/subagents/scripts/run-agents.sh .scratchpad/task-*.md`, run from the project
  root. This worked well for building the games in parallel.
