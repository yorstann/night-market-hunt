# Night Market Hunt

![Rank](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/rank?repo=yorstann/night-market-hunt)
![Score](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/score?repo=yorstann/night-market-hunt)
![Reward](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/reward?repo=yorstann/night-market-hunt)

A spot-the-difference game set in a glowing Indonesian night market. Two
canvas pictures of food stalls, lantern rows, shoppers and sitting cats sit
side by side — seven sneaky differences hide between them. Click either
picture to ring a find in gold, chain finds to build a streak worth up to
×4, and mind the clock: wrong clicks cost 5 seconds, three mistakes end the
set, and a hint that rings one hidden difference costs 150 points. Clear
Food Row, Ferris Lane and Lantern Street to win, earning up to three stars
per set.

Every scene is generated from a seed, and the right picture is built by
cloning the left and changing exactly seven things — a cat vanishes, a
lantern appears, an awning changes colour, a balloon drifts away, two
shoppers swap places, a crate slides — so the panels are identical
everywhere else. Everything is drawn in canvas code with synthesised Web
Audio bleeps: no libraries, no network, no image files.

## Run it

Serve the game folder with any static file server, for example from this
repository root:

```sh
node serve.ts --port 8124
```

then open the local address it prints in a desktop browser. Add
`?seed=42` to the address for a reproducible market, or
`?shot=cover&seed=11` to stage the screenshot scenes.

## Layout

- `game/index.html` — page structure and overlay cards
- `game/styles.css` — night-market page styling
- `game/src/random.js` — seeded mulberry32 generator
- `game/src/scene.js` — the three sets and scene generation
- `game/src/differences.js` — the seven-difference injector
- `game/src/game.js` — rules: clicks, streaks, hints, timer, stars
- `game/src/render.js` — canvas painting for both panels
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — DOM wiring and the animation loop
- `game/src/shots.js` — screenshot staging through real clicks
- `screenshots/` — staged captures of genuine gameplay

## License

MIT
