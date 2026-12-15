# Night Market Hunt

[![Make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yorstann/night-market-hunt/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yorstann/night-market-hunt/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a glowing Indonesian night market. Two
canvas pictures of food stalls with big sign boards, a giant bakso
street cart with a glass display case and a steaming steel pot,
shoppers and giant market cats sit side by side against a near-black
night sky — seven bold differences hide between them. Click either
picture to ring a find in gold, chain finds to build a streak worth up to
×4, and mind the clock: wrong clicks cost 5 seconds, three mistakes end the
set, and a hint that rings one hidden difference costs 150 points. Clear
Food Row, Ferris Lane and Lantern Street to win, earning up to three stars
per set.

Every scene is generated from a seed, and the right picture is built by
cloning the left and changing exactly seven things — each one a small
market story that gets subtler per set: a stall sign is repainted (ES TEH
becomes ES JERUK), the whole bakso cart vanishes, the ferris wheel's
lights flip from gold to magenta, a giant cat relocates across the
market or vanishes, the bicycle disappears, plates of food go missing,
a whole shopper or balloon bunch goes missing, two shoppers swap
places. The panels are identical
everywhere else. Everything is drawn in canvas code with synthesised Web
Audio bleeps: no libraries, no network, no image files.

## Scoring

The HUD **Total Score** is cumulative across all three sets of a run.
Each find pays **100 × streak**, where chained finds inside 6 seconds
raise the streak from ×1 up to ×4 — a clean set of seven chained finds
pays 100+200+300+400+400+400+400 = 2200. A hint deducts **150 points**
from the total; a wrong click deducts **5 seconds**, not points.
**Mistakes are counted per set** and reset to 0/3 at the start of every
set — three mistakes within one set fail that set. Restarting a set
rolls the total back to its value at that set's start. The screenshots
show one continuous run on a single locked seed (Set 1, Set 2, then
Set 3 twice — the hint and win frames are the same puzzle) under this
formula: 300 = 100+200; 3450 = 2200 + 100+200+300+400+400 − 150;
4550 = 4400 + 100+200 − 150; 6600 = 4400 + 2200.
Finishing a set awards 1–3 stars (3★: no mistakes and at least 40% of
the time left; 2★: at most one mistake and 20% left; otherwise 1★).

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
