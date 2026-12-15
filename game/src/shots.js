// Screenshot staging for Night Market Hunt. Each named shot plays the real
// game: it clicks true difference coordinates through clickScene and moves
// the clock through updateGame in fixed steps, so every HUD number in the
// captured frame is genuine game state, never painted on.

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

function completeCurrentSet(game) {
  game.level.differences.slice().forEach((diff) => {
    clickScene(game, diff.x, diff.y);
    advance(game, 0.4);
  });
}

export function stageShot(game, shot) {
  if (shot === 'cover') {
    // Set 1, two chained finds with a live streak, about 11 seconds in.
    startRun(game);
    advance(game, 9);
    find(game, 0);
    advance(game, 1);
    find(game, 1);
    advance(game, 1);
  } else if (shot === 'tense') {
    // Set 2, four finds, one mistake, timer drained to about 24 seconds.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    find(game, 0);
    advance(game, 0.5);
    find(game, 1);
    advance(game, 0.5);
    find(game, 2);
    advance(game, 0.5);
    find(game, 3);
    clickScene(game, 300, 14);
    while (game.level.timeLeft > 24) updateGame(game, 0.25);
  } else if (shot === 'hint') {
    // Set 2, two finds banked, then a paid hint glowing over a third spot.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 15);
    find(game, 0);
    advance(game, 0.5);
    find(game, 1);
    useHint(game);
    advance(game, 1.5);
  } else if (shot === 'complete') {
    // Set 1 finished cleanly in 24 seconds: seven finds, three stars.
    startRun(game);
    advance(game, 6);
    for (let i = 0; i < 7; i += 1) {
      find(game, i);
      if (i < 6) advance(game, 3);
    }
  }
  return game;
}
