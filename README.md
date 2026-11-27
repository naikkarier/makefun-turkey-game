# Gobble Dash: Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/naikkarier/makefun-turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/naikkarier/makefun-turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An original turkey escape game for the [make.fun](https://make.fun/bounty/turkey-run-game-01) bounty "Make the best turkey escape game". A turkey runs for its life through the farmyard, the barn, the kitchen and finally the forest, chased by the farmer and dodging fences, hay bales, carving knives, the oven and low branches, grabbing corn and pie on the way.

## How to play

- SPACE, UP or CLICK: jump
- DOWN: slide under low branches
- P: pause, M: mute, R: restart after being caught or escaping
- Reach 1,600 m to escape into the forest. Three hearts: every stumble costs one and lets the farmer close in. If he catches up, dinner is served.

## How it runs

The game is plain static files under `game/` (canvas, ES modules, no library, no network request). Serve it with `node serve.ts` and open http://localhost:8080, or open `game/index.html` from any static server.

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Screenshots

The four screenshots under `screenshots/` are real renders of the game's own code: the title screen, a farmyard run, the kitchen stage, and the escaped end screen.
