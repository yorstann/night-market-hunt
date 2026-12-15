// Screenshot staging for Night Market Hunt. Each named shot plays the real
// game: it clicks true difference coordinates through clickScene and moves
// the clock through updateGame in fixed steps, so every HUD number in the
// captured frame is genuine game state, never painted on.
//
// The four shots tell one cumulative run (the Total Score carries across
// sets): the cover opens mid-run in the dramatic Ferris Lane with two finds
// banked for 2500; the tense shot continues that set to five finds, one
// mistake and a drained timer for 3450; the hint shot moves into the
// festival Lantern Street, two quick finds in with a paid hint glowing at
// 1:22, for 4550; the complete shot finishes Set 3 at 0:46 — the last five
// finds spread over 36 seconds of honest searching, roughly seven seconds
// per find — for a 6600-point win with nine stars.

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
    // Ferris Lane after a 2200-point Set 1: two chained finds with a live
    // streak, five big story differences still hiding in plain sight.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 9);
    find(game, 0);
    advance(game, 1);
    find(game, 1);
    advance(game, 1);
  } else if (shot === 'tense') {
    // The same Ferris Lane continued: a paid hint, three more chained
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
  } else if (shot === 'hint') {
    // Lantern Street after two cleared sets (4400): two quick finds in the
    // first seconds, then a paid hint glowing over a third spot at 1:22.
    // Total Score 4550, no mistakes.
    startRun(game);
    completeCurrentSet(game);
    nextLevel(game);
    completeCurrentSet(game);
    nextLevel(game);
    advance(game, 2);
    find(game, 0);
    advance(game, 0.5);
    find(game, 1);
    useHint(game);
    advance(game, 0.5);
  } else if (shot === 'complete') {
    // Lantern Street finished cleanly at 0:46: the seven finds spread over
    // 39 seconds (about 5.5 seconds of searching between chained finds,
    // inside the 6-second streak window), the win card with nine stars,
    // and a cumulative Total Score of 6600 — the strongest proof frame.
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
