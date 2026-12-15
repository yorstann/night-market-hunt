# Night Market Hunt

![Rank](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/rank?repo=yorstann/night-market-hunt)
![Score](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/score?repo=yorstann/night-market-hunt)
![Reward](https://make.fun/badges/competition/best-spot-the-difference-game-20261215-0400/reward?repo=yorstann/night-market-hunt)

A spot-the-difference game set in a glowing Indonesian night market. Two
canvas pictures of food stalls with big sign boards, a pushcart with a
striped umbrella, shoppers and market cats sit side by side — seven
sneaky differences hide between them. Click either
picture to ring a find in gold, chain finds to build a streak worth up to
×4, and mind the clock: wrong clicks cost 5 seconds, three mistakes end the
set, and a hint that rings one hidden difference costs 150 points. Clear
Food Row, Ferris Lane and Lantern Street to win, earning up to three stars
per set.

Every scene is generated from a seed, and the right picture is built by
cloning the left and changing exactly seven things — each one a small
market story that gets subtler per set: a stall sign is repainted (ES TEH
becomes ES JERUK), a cat vanishes or moves house, the pushcart's umbrella
is repainted, a yellow lantern turns red, the bicycle disappears, plates
of food go missing, a shopper's cap comes off, two shoppers swap places.
The panels are identical
everywhere else. Everything is drawn in canvas code with synthesised Web
Audio bleeps: no libraries, no network, no image files.

## Scoring

The HUD **Total Score** is cumulative across all three sets of a run.
Each find pays **100 × streak**, where chained finds inside 6 seconds
raise the streak from ×1 up to ×4 — a clean set of seven chained finds
pays 100+200+300+400+400+400+400 = 2200. A hint costs **150 points**
from the total; a wrong click costs **5 seconds** (and one of three
allowed mistakes), not points. Restarting a set rolls the total back to
its value at that set's start. Finishing a set awards 1–3 stars (3★:
no mistakes and at least 40% of the time left; 2★: at most one mistake
and 20% left; otherwise 1★).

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
