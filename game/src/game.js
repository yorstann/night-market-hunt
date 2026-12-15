// Game rules for Night Market Hunt: run state, click handling, streak
// scoring, mistake penalties, the paid hint, the countdown, star awards and
// screen flow across the three sets. This module is pure logic — the browser
// shell in main.js only feeds it clicks and time steps.

import { createRandom } from './random.js';
import { generateScene, SETS } from './scene.js';
import { injectDifferences } from './differences.js';

export const SCREEN_MENU = 'menu';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_FAILED = 'failed';
export const SCREEN_WIN = 'win';

export const HINT_COST = 150;
export const MAX_MISTAKES = 3;
export const WRONG_TIME_PENALTY = 5;
export const STREAK_WINDOW = 6;
export const HINT_SECONDS = 4;

function createLevel(game, setIndex) {
  const set = SETS[setIndex];
  const random = createRandom(game.seed + setIndex * 7919 + 17);
  const leftObjects = generateScene(setIndex, random);
  const { rightObjects, differences } = injectDifferences(leftObjects, random, set.subtle);
  return {
    setIndex,
    name: set.name,
    duration: set.time,
    timeLeft: set.time,
    elapsed: 0,
    leftObjects,
    rightObjects,
    differences: differences.map((d) => ({ ...d, found: false })),
    foundCount: 0,
    mistakes: 0,
    streak: 0,
    lastFindAt: -Infinity,
    pointsEarned: 0,
    hintsUsed: 0,
    hint: null,
    hintTimeLeft: 0,
    hintRadius: 54,
    wrongMarks: [],
    stars: 0,
    failReason: '',
  };
}

export function createGame(seed) {
  const game = {
    seed: seed >>> 0,
    screen: SCREEN_MENU,
    score: 0,
    totalFound: 0,
    totalStars: 0,
    setIndex: 0,
    scoreAtSetStart: 0,
    totalFoundAtSetStart: 0,
    message: 'Find the 7 differences hiding in the night market!',
    level: null,
  };
  game.level = createLevel(game, 0);
  return game;
}

export function startRun(game) {
  game.score = 0;
  game.totalFound = 0;
  game.totalStars = 0;
  game.setIndex = 0;
  game.scoreAtSetStart = 0;
  game.totalFoundAtSetStart = 0;
  game.level = createLevel(game, 0);
  game.screen = SCREEN_PLAY;
  game.message = 'Find 7 differences — click either picture!';
  return game;
}

export function nextLevel(game) {
  if (game.setIndex >= SETS.length - 1) return game;
  game.setIndex += 1;
  game.scoreAtSetStart = game.score;
  game.totalFoundAtSetStart = game.totalFound;
  game.level = createLevel(game, game.setIndex);
  game.screen = SCREEN_PLAY;
  game.message = `Set ${game.setIndex + 1}: ${game.level.name} — find 7 differences!`;
  return game;
}

export function restartSet(game) {
  game.score = game.scoreAtSetStart;
  game.totalFound = game.totalFoundAtSetStart;
  game.level = createLevel(game, game.setIndex);
  game.screen = SCREEN_PLAY;
  game.message = 'Fresh start — find 7 differences!';
  return game;
}

function awardStars(level) {
  const timeFraction = level.timeLeft / level.duration;
  if (level.mistakes === 0 && timeFraction >= 0.4) return 3;
  if (level.mistakes <= 1 && timeFraction >= 0.2) return 2;
  return 1;
}

function failSet(game, reason) {
  game.level.failReason = reason;
  game.screen = SCREEN_FAILED;
  game.message = reason;
}

export function clickScene(game, x, y) {
  if (game.screen !== SCREEN_PLAY || !game.level) return 'ignored';
  const level = game.level;

  let nearest = null;
  let nearestDistance = Infinity;
  let touchedFound = false;
  for (const diff of level.differences) {
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d <= diff.r) {
      if (diff.found) touchedFound = true;
      else if (d < nearestDistance) {
        nearest = diff;
        nearestDistance = d;
      }
    }
  }

  if (!nearest) {
    if (touchedFound) {
      game.message = 'Already found — keep hunting!';
      return 'already';
    }
    level.mistakes += 1;
    level.streak = 0;
    level.lastFindAt = -Infinity;
    level.timeLeft = Math.max(0, level.timeLeft - WRONG_TIME_PENALTY);
    level.wrongMarks.push({ x, y, t: 0.9 });
    game.message = `Not there — −${WRONG_TIME_PENALTY}s. Mistakes: ${level.mistakes}/${MAX_MISTAKES}.`;
    if (level.mistakes >= MAX_MISTAKES) {
      failSet(game, 'Three mistakes — the market keeps its secrets this time.');
    } else if (level.timeLeft <= 0) {
      failSet(game, 'Time ran out — the lanterns dim and the hunt ends.');
    }
    return 'wrong';
  }

  nearest.found = true;
  level.foundCount += 1;
  game.totalFound += 1;
  if (level.elapsed - level.lastFindAt <= STREAK_WINDOW) {
    level.streak = Math.min(4, level.streak + 1);
  } else {
    level.streak = 1;
  }
  level.lastFindAt = level.elapsed;
  const gained = 100 * level.streak;
  game.score += gained;
  level.pointsEarned += gained;
  if (level.hint === nearest) {
    level.hint = null;
    level.hintTimeLeft = 0;
  }
  const left = level.differences.length - level.foundCount;
  game.message = level.streak > 1
    ? `Found! +${gained} (streak ×${level.streak}) — ${left} left.`
    : `Found! +${gained} — ${left} left.`;

  if (level.foundCount >= level.differences.length) {
    level.stars = awardStars(level);
    game.totalStars += level.stars;
    game.screen = game.setIndex >= SETS.length - 1 ? SCREEN_WIN : SCREEN_COMPLETE;
  }
  return 'found';
}

export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || !game.level) return false;
  const level = game.level;
  if (game.score < HINT_COST) {
    game.message = `A hint costs ${HINT_COST} pts — find a difference first!`;
    return false;
  }
  const unfound = level.differences.filter((d) => !d.found);
  if (unfound.length === 0) return false;
  // Prefer a difference whose searchlight ring fits inside the picture.
  const radiusFor = (d) => 45 + ((level.differences.indexOf(d) * 7) % 18);
  const target = unfound.find((d) => {
    const r = radiusFor(d);
    return d.x >= r && d.x <= 600 - r && d.y >= r && d.y <= 450 - r;
  }) || unfound[0];
  game.score -= HINT_COST;
  level.hintsUsed += 1;
  level.hint = target;
  level.hintTimeLeft = HINT_SECONDS;
  level.hintRadius = radiusFor(target);
  game.message = `Hint (−${HINT_COST}): look inside the glowing ring.`;
  return true;
}

export function updateGame(game, dt) {
  if (game.screen !== SCREEN_PLAY || !game.level) return game;
  const level = game.level;
  level.elapsed += dt;
  level.timeLeft -= dt;
  if (level.elapsed - level.lastFindAt > STREAK_WINDOW) level.streak = 0;
  if (level.hintTimeLeft > 0) {
    level.hintTimeLeft -= dt;
    if (level.hintTimeLeft <= 0) {
      level.hint = null;
      level.hintTimeLeft = 0;
    }
  }
  level.wrongMarks = level.wrongMarks
    .map((mark) => ({ ...mark, t: mark.t - dt }))
    .filter((mark) => mark.t > 0);
  if (level.timeLeft <= 0) {
    level.timeLeft = 0;
    failSet(game, 'Time ran out — the lanterns dim and the hunt ends.');
  }
  return game;
}
