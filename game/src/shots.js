// Screenshot staging for Night Market Hunt.
//
// Each shot plays the real game: clicks go through clickScene at the true
// coordinates of differences the generator injected, and the clock is
// advanced through updateGame in fixed steps, so the counters, rings,
// timer and score in every screenshot are the game's own state — the same
// numbers a player would have earned reaching that moment.

import { startRun, nextLevel, clickScene, useHint, updateGame, SCREEN_COMPLETE } from './game.js';

const STEP = 1 / 30;

function advance(game, seconds) {
  let remaining = seconds;
  while (remaining > 0) {
    const dt = Math.min(STEP, remaining);
    updateGame(game, dt);
    remaining -= dt;
  }
}

/** Click the centre of the nth unfound difference (0-based among remaining). */
function findNext(game, skip = 0) {
  const remaining = game.level.differences.filter((diff) => !diff.found);
  const target = remaining[Math.min(skip, remaining.length - 1)];
  if (target) clickScene(game, target.x, target.y);
  return target;
}

/** Click a spot guaranteed to hold no difference: the open sky corner. */
function clickWrong(game) {
  const candidates = [
    { x: 300, y: 18 }, { x: 590, y: 430 }, { x: 12, y: 430 }, { x: 300, y: 440 },
  ];
  for (const spot of candidates) {
    const clear = game.level.differences.every((diff) => {
      const dx = spot.x - diff.x;
      const dy = spot.y - diff.y;
      return dx * dx + dy * dy > (diff.radius + 30) * (diff.radius + 30);
    });
    if (clear) {
      clickScene(game, spot.x, spot.y);
      return;
    }
  }
}

/** Finish the current set by finding every remaining difference. */
function finishSet(game) {
  let guard = 0;
  while (game.screen !== SCREEN_COMPLETE && guard < 12) {
    findNext(game);
    advance(game, 1.2);
    guard += 1;
  }
}

export function stageShot(name, game) {
  startRun(game);
  if (name === 'cover') {
    // Set 1 mid-hunt: two finds banked with a streak, five still hiding.
    advance(game, 6);
    findNext(game, 1);
    advance(game, 3);
    findNext(game, 0);
    advance(game, 2.5);
  } else if (name === 'tense') {
    // Set 2, late: four found, one mistake on the board, timer in the red.
    finishSet(game);
    nextLevel(game);
    advance(game, 9);
    findNext(game, 2);
    advance(game, 4);
    findNext(game, 0);
    advance(game, 4);
    findNext(game, 1);
    advance(game, 3);
    findNext(game, 0);
    clickWrong(game);
    advance(game, 52);
  } else if (name === 'hint') {
    // Set 2 with the hint searchlight lit over a remaining difference.
    finishSet(game);
    nextLevel(game);
    advance(game, 8);
    findNext(game, 0);
    advance(game, 3.5);
    findNext(game, 2);
    advance(game, 5);
    useHint(game);
    advance(game, 1.2);
  } else if (name === 'complete') {
    // Set 1 finished cleanly: all seven ringed, stars on the card.
    advance(game, 5);
    findNext(game, 1);
    advance(game, 3);
    findNext(game, 0);
    advance(game, 3);
    findNext(game, 2);
    advance(game, 4);
    findNext(game, 0);
    advance(game, 3);
    findNext(game, 1);
    advance(game, 4);
    findNext(game, 0);
    advance(game, 3);
    findNext(game, 0);
    advance(game, 1.5);
  }
}
