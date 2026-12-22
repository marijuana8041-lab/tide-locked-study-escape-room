# The Tide-Locked Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/marijuana8041-lab/tide-locked-study-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/marijuana8041-lab/tide-locked-study-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room point-and-click escape room game for the browser. The study door
clicked shut behind you: three locks, one room, and dawn on the other side.

## How to play

- Click objects to examine and search them: the bookshelf, desk drawer,
  lighthouse painting, safe, fuse box, rug and door.
- Three locks chain together: a three-wheel dial on the desk drawer, a
  four-digit keypad on the safe, and the powered electronic lock on the door.
- Clues hide in plain sight — gold book spines, ink that only UV light can
  read, and something flat under the rug.
- Items you find go into the inventory bar; click one to inspect it.
- Press **H** (or the Hint button) when the room stalls you, **R** to restart.
  Number keys and Enter work on the safe keypad.

## Run it

Static files, no build step and no network: serve `game/` with any static
server (`node serve.ts`, then open http://localhost:8080) or open
`game/index.html` in desktop Chrome.

## Source layout

- `game/src/state.js` — flags, inventory, codes and the hint chain
- `game/src/room.js` — drawing the room, hotspots, HUD and inventory bar
- `game/src/puzzles.js` — puzzle logic and the dial/keypad lock overlays
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/main.js` — canvas, input, screenshot states and the win screen
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

MIT licensed; see `LICENSE`.
