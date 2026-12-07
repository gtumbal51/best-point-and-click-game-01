# best-point-and-click-game-01

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gtumbal51/best-point-and-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gtumbal51/best-point-and-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockmaker's Garden.** A complete original point & click adventure that runs offline in a desktop browser from its own files. The Grand Clock stopped at midnight and the dawn festival needs it ticking. You are Wren, the clockmaker's apprentice: fish the brass gear out of the fountain with a magnet on kite string, negotiate with Miso the cat for the greenhouse key, find the oil and the winding crank Bram hid among the tomatoes, free a paper moth to light your way, then install, oil and wind the clock before dawn. Bram the owl and Miso both remember what you did. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

## How to play

- **Click** a hotspot — Wren walks there and uses it; sparkles mark what answers back
- **Click an inventory item**, then a hotspot to use it there, or another item to combine (magnet + string)
- **Dialogue choices** by click or keys 1–4; Bram gives story hints if you ask
- **H** contextual hint · **J** journal · **N** mute · **A/D or ←/→** walk · **R** play again after dawn

## The puzzles

Every puzzle is solved from the story, not by combining everything with everything: the blueprint names the clock's three lacks, Bram tells you where each one went, Miso must be petted before the mat lifts, and the tower refuses the crank until gear and oil are in place. Four painted rooms — workshop, garden, greenhouse, clock tower — each with its own palette and focal point.

## Structure

- `game/src/main.js` — engine: walking, hotspots, dialogue queue, combining, NPC memory, hints
- `game/src/story.js` — rooms, hotspots, puzzle chain and every spoken line
- `game/src/paint.js` — all art painted in code: rooms, Wren, Bram, Miso, item icons
- `game/src/hud.js` — parchment dialogue, inventory strip, journal, cursor, labels
- `game/src/audio.js` — procedural WebAudio music box and sound effects
- `game/src/shots.js` — deterministic staged scenes for the screenshots
- `game/src/config.js` — palette, fonts, item catalogue, tuning numbers

Sounds are generated with WebAudio (no audio files). All art is drawn in code — no borrowed assets.

---

<sub>Entered on [make.fun](https://make.fun/?ref=x5za685e&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
