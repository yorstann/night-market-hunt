# Night Market Hunt

[![Rank](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/rank?repo=yorstann/night-market-hunt)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Score](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/score?repo=yorstann/night-market-hunt)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/reward?repo=yorstann/night-market-hunt)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in an Indonesian night market, built for the
Make.fun bounty "Make the best spot the difference game".

Two pictures of the same pasar malam sit side by side — food stalls with
signs (SATE, BAKSO, ES TEH...), lantern strings, bunting, balloon bunches,
shoppers and market cats, all drawn in canvas code from a seed. The second
picture hides exactly seven differences: things vanished, appeared,
repainted, moved, resized, swapped, or changed in number. Click either
picture to ring a find in gold on both panels.

Three sets raise the stakes — Food Row, Ferris Lane and Lantern Street —
with denser scenes, subtler differences and tighter timers. Chained finds
build a streak multiplier up to ×4, a wrong click costs five seconds and
one of three mistake marks, and a 150-point hint lights the rough area of
one remaining difference. Finish all seven to earn 1–3 stars; clear all
three sets to win the night.

## Run it

Static files, no build step, no network: serve the folder and open the game.

```
node serve.ts
# open http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes the dossier with the vendored make.fun library.

## Layout

- `game/src/scene.js` — seeded night-market generation (three sets)
- `game/src/differences.js` — injects exactly seven differences per set
- `game/src/game.js` — rules: timer, streaks, mistakes, hints, stars
- `game/src/render.js` — canvas painting for both panels and markers
- `game/src/main.js` — boot, input and HUD wiring
- `game/src/shots.js` — screenshot staging through the real click handler

## License

MIT — see LICENSE.
