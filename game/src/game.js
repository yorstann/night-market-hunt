// Game rules for Night Market Hunt: state, timer, scoring and level flow.
//
// A run is three sets of seven differences. Finding one pays 100 points
// times the current streak multiplier; finds chained within six seconds
// raise the streak. A wrong click costs five seconds and one of three
// mistake marks — the third ends the level. A hint costs 150 points and
// lights the rough area of one unfound difference. Stars reward a fast,
// clean hunt.

import { createRandom } from './random.js';
import { generateScene, SETS } from './scene.js';
import { injectDifferences, DIFF_COUNT } from './differences.js';

export const SCREEN_MENU = 'menu';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_FAILED = 'failed';
export const SCREEN_WIN = 'win';

export const FIND_POINTS = 100;
export const HINT_COST = 150;
export const WRONG_TIME_PENALTY = 5;
export const MAX_MISTAKES = 3;
export const STREAK_WINDOW = 6;

export function createGame(seed) {
  return {
    seed,
    screen: SCREEN_MENU,
    setIndex: 0,
    score: 0,
    totalFound: 0,
    stars: [],
    level: null,
    animTime: 0,
    message: '',
    messageKind: '',
    lastResult: null,
  };
}

function startLevel(game, setIndex) {
  const random = createRandom(game.seed + setIndex * 7919);
  const leftObjects = generateScene(setIndex, random);
  const { rightObjects, differences } = injectDifferences(leftObjects, random, SETS[setIndex].subtle);
  game.setIndex = setIndex;
  game.level = {
    setIndex,
    leftObjects,
    rightObjects,
    differences,
    foundCount: 0,
    mistakes: 0,
    timeLeft: SETS[setIndex].timeLimit,
    timeLimit: SETS[setIndex].timeLimit,
    streak: 0,
    streakTimer: 0,
    hint: null,
    hintTimer: 0,
    hintsUsed: 0,
    wrongMarks: [],
    levelScore: 0,
  };
  game.screen = SCREEN_PLAY;
  game.message = `${SETS[setIndex].name} — find ${DIFF_COUNT} differences!`;
  game.messageKind = '';
}

export function startRun(game) {
  game.score = 0;
  game.totalFound = 0;
  game.stars = [];
  game.lastResult = null;
  startLevel(game, 0);
}

export function nextLevel(game) {
  if (game.setIndex + 1 < SETS.length) startLevel(game, game.setIndex + 1);
}

export function retryLevel(game) {
  game.score -= game.level ? game.level.levelScore : 0;
  game.totalFound -= game.level ? game.level.foundCount : 0;
  startLevel(game, game.setIndex);
}

function starsFor(level) {
  const timeRatio = level.timeLeft / level.timeLimit;
  if (level.mistakes === 0 && timeRatio >= 0.4) return 3;
  if (level.mistakes <= 1 && timeRatio >= 0.2) return 2;
  return 1;
}

function finishLevel(game) {
  const level = game.level;
  const stars = starsFor(level);
  game.stars[game.setIndex] = stars;
  game.lastResult = {
    stars,
    levelScore: level.levelScore,
    timeLeft: Math.ceil(level.timeLeft),
    mistakes: level.mistakes,
    hintsUsed: level.hintsUsed,
  };
  game.screen = game.setIndex + 1 >= SETS.length ? SCREEN_WIN : SCREEN_COMPLETE;
}

function failLevel(game, reason) {
  game.lastResult = { reason, found: game.level.foundCount };
  game.screen = SCREEN_FAILED;
}

/**
 * A click at scene coordinates (x, y). Returns 'found', 'wrong',
 * 'already' or 'ignored'. Found differences complete the level at seven.
 */
export function clickScene(game, x, y) {
  if (game.screen !== SCREEN_PLAY || !game.level) return 'ignored';
  const level = game.level;
  // Prefer an unfound difference when click targets overlap.
  const inRange = level.differences.filter((diff) => {
    const dx = x - diff.x;
    const dy = y - diff.y;
    return dx * dx + dy * dy <= (diff.radius + 8) * (diff.radius + 8);
  });
  const hit = inRange.find((diff) => !diff.found) || inRange[0];
  if (hit && hit.found) return 'already';
  if (hit) {
    hit.found = true;
    level.foundCount += 1;
    game.totalFound += 1;
    level.streak = level.streakTimer > 0 ? Math.min(4, level.streak + 1) : 1;
    level.streakTimer = STREAK_WINDOW;
    const points = FIND_POINTS * level.streak;
    level.levelScore += points;
    game.score += points;
    if (level.hint && level.hint.id === hit.id) {
      level.hint = null;
      level.hintTimer = 0;
    }
    game.message = level.streak > 1
      ? `Found! +${points} (streak ×${level.streak}) — ${DIFF_COUNT - level.foundCount} left.`
      : `Found! +${points} — ${DIFF_COUNT - level.foundCount} left.`;
    game.messageKind = 'good';
    if (level.foundCount >= DIFF_COUNT) finishLevel(game);
    return 'found';
  }
  level.mistakes += 1;
  level.streak = 0;
  level.streakTimer = 0;
  level.timeLeft = Math.max(0, level.timeLeft - WRONG_TIME_PENALTY);
  level.wrongMarks.push({ x, y, age: 0 });
  game.message = `Not there — −${WRONG_TIME_PENALTY}s. Mistakes: ${level.mistakes}/${MAX_MISTAKES}.`;
  game.messageKind = 'bad';
  if (level.mistakes >= MAX_MISTAKES) failLevel(game, 'Three mistakes — the market keeper shoos you away.');
  else if (level.timeLeft <= 0) failLevel(game, 'Time ran out.');
  return 'wrong';
}

/** Spend points to light the rough area of one unfound difference. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || !game.level) return false;
  const level = game.level;
  const remaining = level.differences.filter((diff) => !diff.found);
  if (remaining.length === 0 || game.score < HINT_COST) return false;
  game.score -= HINT_COST;
  level.levelScore -= HINT_COST;
  level.hintsUsed += 1;
  level.hint = remaining[0];
  level.hintTimer = 4;
  game.message = `Hint (−${HINT_COST}): look inside the golden ring.`;
  game.messageKind = '';
  return true;
}

/** Advance timers and fading marks by dt seconds. */
export function updateGame(game, dt) {
  game.animTime += dt;
  if (game.screen !== SCREEN_PLAY || !game.level) return;
  const level = game.level;
  level.timeLeft -= dt;
  if (level.streakTimer > 0) {
    level.streakTimer -= dt;
    if (level.streakTimer <= 0) level.streak = 0;
  }
  if (level.hintTimer > 0) {
    level.hintTimer -= dt;
    if (level.hintTimer <= 0) level.hint = null;
  }
  for (const mark of level.wrongMarks) mark.age += dt;
  level.wrongMarks = level.wrongMarks.filter((mark) => mark.age < 0.9);
  if (level.timeLeft <= 0) {
    level.timeLeft = 0;
    failLevel(game, 'Time ran out — the lanterns dim.');
  }
}

/** Total stars across finished sets, for the win screen. */
export function totalStars(game) {
  return game.stars.reduce((sum, value) => sum + (value || 0), 0);
}
