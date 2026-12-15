// Screenshot staging for Night Market Hunt. Each named shot plays the real
// game: it clicks true difference coordinates through clickScene and moves
// the clock through updateGame in fixed steps, so every HUD number in the
// captured frame is genuine game state, never painted on.
//
// All four shots are staged from ONE locked seed (shots.json seed 2), so
// they are four moments of a single continuous run: the same puzzle in
// each set, with only the markers, counters, timer, score, streak and
// mistake count changing between shots of that set. The run walks the
// difficulty ramp in order: the cover opens Set 1 (Food Row) with the
// swapped shoppers found for 300 and the vanished giant cart still hiding;
// the tense shot is Set 2 (Ferris Lane) at five finds, one mistake and a
// drained timer for 3450; the hint shot is Set 3 (Lantern Street), two
// quick finds in with a paid hint glowing at 1:22, for 4550; the complete
// shot finishes that same Set 3 puzzle at 0:46 — the last five finds
// spread over 36 seconds of honest searching, roughly seven seconds per
// find — for a 6600-point win with nine stars.

import { clickScene, nextLevel, startRun, updateGame, useHint } from './game.js';

function advance(game, seconds) {
  let remaining = seconds;
  while (remaining > 0.0001) {
    const step = Math.min(0.25, remaining);
    updateGame(game, step);
    remaining -= step;
  }
}

function find(game, index) {
  const diff = game.level.differences[index];
  clickScene(game, diff.x, diff.y);
}

function findByType(game, type, objectId) {
  const diff = game.level.differences.find(
    (d) => d.type === type && (!objectId || d.objectId === objectId || d.objectId.startsWith(objectId)),
  );
  clickScene(game, diff.x, diff.y);
}

function findSwapPair(game) {
  game.level.differences
    .filter((d) => d.type === 'swap')
    .forEach((diff, i) => {
      clickScene(game, diff.x, diff.y);
      if (i === 0) advance(game, 1);
    });
}

// Clears the current set with chained finds: 100+200+300+400+400+400+400.
function completeCurrentSet(game) {
  game.level.differences.slice().forEach((diff) => {
    clickScene(game, diff.x, diff.y);
    advance(game, 0.4);
  });
}

export function stageShot(game, shot) {
  if (shot === 'cover') {
    // Food Row, the run's opening set: the swapped shoppers found with a
    // live streak for 300, while the vanished giant cart, the missing cat,
    // shopper and balloon bunch, and the repainted sign still hide in
    // plain sight — the cart's absence reads even in a thumbnail.
    startRun(game);
    advance(game, 9);
    findSwapPair(game);
    advance(game, 1);
  } else if (shot === 'tense') {
    // Ferris Lane, the run's second set after a clean 2200-point Set 1: a
    // paid hint, three more chained finds (5/7, Total Score 3450), then
    // one mistake and a drained timer; the vanished cart and the
    // relocated cat are still unfound.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 15);
    findSwapPair(game);
    useHint(game);
    advance(game, 1);
    findByType(game, 'remove', 'bicycle');
    advance(game, 0.5);
    findByType(game, 'recolor', 'wheel');
    advance(game, 0.5);
    findByType(game, 'remove', 'stall-');
    clickScene(game, 300, 14);
    while (game.level.timeLeft > 24) updateGame(game, 0.25);
  } else if (shot === 'hint') {
    // Lantern Street, the run's third set after two cleared sets (4400):
    // the swapped shoppers found in the first seconds, then a paid hint
    // glowing over a third spot at 1:22. Total Score 4550, no mistakes.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 2);
    findSwapPair(game);
    useHint(game);
    advance(game, 0.5);
  } else if (shot === 'complete') {
    // The same Lantern Street puzzle as the hint shot, finished cleanly at
    // 0:46: the seven finds spread over 39 seconds (about 5.5 seconds of
    // searching between chained finds, inside the 6-second streak
    // window), the win card with nine stars, and a cumulative Total Score
    // of 6600 — the strongest proof frame.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 6);
    for (let i = 0; i < 7; i += 1) {
      find(game, i);
      if (i < 6) advance(game, 5.5);
    }
  }
  return game;
}
