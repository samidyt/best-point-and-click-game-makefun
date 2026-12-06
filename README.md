[![Make.fun — Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/samidyt/best-point-and-click-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/samidyt/best-point-and-click-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Emberlight — The Keeper's Last Night

An original point-and-click adventure that runs entirely offline in a desktop
browser. You are **Wren**, the young keeper's apprentice of the cliffside
village of **Mirell**. On the night of the Tide Festival, the great lantern
has gone dark — and dawn is coming. Talk to Old Maren, search the workshop,
oil and wind the old mechanism, polish the lens, and light the lantern
before the festival begins.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). Click a hotspot to walk over and use it; hover to see what
it is. Click an inventory item to pick it up, then click a hotspot to use
the item there. Click or press Space to advance dialogue. Everything the
game loads lives under `game/` — no network requests, no libraries.

- **Three scenes:** the Cliff Path, the Old Workshop, the Lantern Room.
- **Puzzles:** a locked lighthouse door, a seized gear mechanism that needs
  oil before the key will turn it, a sooty lens that must be polished before
  the flame will catch.
- **An NPC who remembers:** Old Maren's lines change with what you have
  already done — she will not hand you the key twice, and she notices when
  the lantern burns again.
- **Win state:** light the lantern with a clean lens and watch dawn break
  over Mirell.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only). It
  copies `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `game/` — the playable game, plain static files.
  - `index.html` — page shell and canvas.
  - `src/main.js` — boot, game loop and wiring.
  - `src/state.js` — game state, flags and scene data.
  - `src/scenes.js` — the three scenes and their hotspots.
  - `src/paint.js` — all canvas painting: scenery, characters, dialogue,
    inventory.
  - `src/dialogue.js` — dialogue queue and NPC memory.
  - `src/inventory.js` — inventory strip and item use.
  - `src/puzzles.js` — the puzzle chain: key, oil, flint, lens, lantern.
  - `src/sound.js` — tiny WebAudio synth (clicks, chimes, fanfare).
  - `src/input.js` — mouse, hover and keyboard handling.
  - `src/walk.js` — Wren's walk-to-point movement.
  - `src/shots.js` — deterministic staged states for screenshots
    (`?shot=start|play|lantern|end`).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — four real renders of the game's own code.
- `serve.ts` — a small static server for local play-testing
  (`node serve.ts`, then open http://localhost:8080).

## Verify locally

```sh
node serve.ts            # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

## License

MIT — see `LICENSE`. All art, story, names, dialogue and sounds are
original, drawn and written for this entry.
