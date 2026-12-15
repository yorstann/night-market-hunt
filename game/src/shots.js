// Screenshot staging for Night Market Hunt. Each named shot plays the real
// game: it clicks true difference coordinates through clickScene and moves
// the clock through updateGame in fixed steps, so every HUD number in the
// captured frame is genuine game state, never painted on.
//
// The four shots tell one cumulative run (the Total Score carries across
// sets): cover finds two in Set 1 for 300; the hint shot has finished
// Set 1 for 2200, found two more in Set 2 and paid 150 for a hint, landing
// on 2350; the tense shot continues that Set 2 to five finds and one
// mistake for 3450 with the timer drained; the complete shot finishes
// Set 3 for a 6600-point win with all nine stars.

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

// Clears the current set with chained finds: 100+200+300+400+400+400+400.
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
  } else if (shot === 'hint') {
    // Set 2 after a 2200-point Set 1: two finds banked, then a paid hint
    // glowing over a third spot. Total Score 2350, no mistakes.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 15);
    find(game, 0);
    advance(game, 0.5);
    find(game, 1);
    useHint(game);
    advance(game, 1.5);
  } else if (shot === 'tense') {
    // The same Set 2 continued: the hint pays off with three more chained
    // finds (5/7, Total Score 3450), then one mistake and a drained timer.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 15);
    find(game, 0);
    advance(game, 0.5);
    find(game, 1);
    useHint(game);
    advance(game, 1);
    find(game, 2);
    advance(game, 0.5);
    find(game, 3);
    advance(game, 0.5);
    find(game, 4);
    clickScene(game, 300, 14);
    while (game.level.timeLeft > 24) updateGame(game, 0.25);
  } else if (shot === 'complete') {
    // Set 3 finished cleanly: 7/7, the win card with nine stars, and a
    // cumulative Total Score of 6600 — the strongest proof frame.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 4);
    for (let i = 0; i < 7; i += 1) {
      find(game, i);
      if (i < 6) advance(game, 3);
    }
  }
  return game;
}
