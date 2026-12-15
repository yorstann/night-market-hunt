// Night Market Hunt — boot, input wiring and the HUD.
//
// The rules live in game.js; this file owns the DOM: two canvases, the
// counters, the timer bar and the overlay cards. Clicks on either canvas
// are mapped into scene coordinates and handed to the same clickScene the
// screenshot staging uses, so a staged find and a player's find are the
// same event.

import { createAudio } from './audio.js';
import { drawPanel } from './render.js';
import { SETS } from './scene.js';
import { DIFF_COUNT } from './differences.js';
import {
  createGame, startRun, nextLevel, retryLevel, clickScene, useHint, updateGame, totalStars,
  SCREEN_MENU, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_COMPLETE, SCREEN_FAILED, SCREEN_WIN,
  HINT_COST, MAX_MISTAKES,
} from './game.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(seed);
const audio = createAudio();
let muted = false;

const el = {
  setLabel: document.getElementById('set-label'),
  foundCounter: document.getElementById('found-counter'),
  scoreCounter: document.getElementById('score-counter'),
  streakCounter: document.getElementById('streak-counter'),
  mistakeCounter: document.getElementById('mistake-counter'),
  muteButton: document.getElementById('mute-button'),
  timerLabel: document.getElementById('timer-label'),
  timerFill: document.getElementById('timer-fill'),
  leftCanvas: document.getElementById('left-canvas'),
  rightCanvas: document.getElementById('right-canvas'),
  messageLine: document.getElementById('message-line'),
  hintButton: document.getElementById('hint-button'),
  restartButton: document.getElementById('restart-button'),
  overlay: document.getElementById('overlay'),
  menuCard: document.getElementById('menu-card'),
  howtoCard: document.getElementById('howto-card'),
  completeCard: document.getElementById('complete-card'),
  failedCard: document.getElementById('failed-card'),
  winCard: document.getElementById('win-card'),
  completeTitle: document.getElementById('complete-title'),
  completeStars: document.getElementById('complete-stars'),
  completeSummary: document.getElementById('complete-summary'),
  failedSummary: document.getElementById('failed-summary'),
  winStars: document.getElementById('win-stars'),
  winSummary: document.getElementById('win-summary'),
  status: document.getElementById('status'),
};

const leftCtx = el.leftCanvas.getContext('2d');
const rightCtx = el.rightCanvas.getContext('2d');

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function showOnlyCard(card) {
  for (const item of [el.menuCard, el.howtoCard, el.completeCard, el.failedCard, el.winCard]) {
    item.hidden = item !== card;
  }
  el.overlay.hidden = card === null;
}

function renderCards() {
  if (game.screen === SCREEN_MENU) showOnlyCard(el.menuCard);
  else if (game.screen === SCREEN_HOWTO) showOnlyCard(el.howtoCard);
  else if (game.screen === SCREEN_COMPLETE) {
    const result = game.lastResult;
    el.completeTitle.textContent = `${SETS[game.setIndex].name} Complete!`;
    el.completeStars.textContent = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
    el.completeSummary.textContent = `All ${DIFF_COUNT} differences found · ${result.levelScore} points this set · ${result.timeLeft}s to spare · ${result.mistakes} mistakes · ${result.hintsUsed} hints. Total score: ${game.score}.`;
    showOnlyCard(el.completeCard);
  } else if (game.screen === SCREEN_FAILED) {
    el.failedSummary.textContent = `${game.lastResult.reason} You found ${game.lastResult.found} of ${DIFF_COUNT}. Score so far: ${game.score}.`;
    showOnlyCard(el.failedCard);
  } else if (game.screen === SCREEN_WIN) {
    const stars = totalStars(game);
    el.winStars.textContent = '★'.repeat(stars) + '☆'.repeat(9 - stars);
    el.winSummary.textContent = `All three sets cleared — ${game.totalFound} differences found for ${game.score} points and ${stars} of 9 stars. The pasar malam keeps no secrets from you.`;
    showOnlyCard(el.winCard);
  } else {
    showOnlyCard(null);
  }
}

function updateHud() {
  const level = game.level;
  el.setLabel.textContent = SETS[game.setIndex].name;
  el.foundCounter.textContent = level
    ? `Found ${level.foundCount}/${DIFF_COUNT} · ${DIFF_COUNT - level.foundCount} left`
    : `Found 0/${DIFF_COUNT} · ${DIFF_COUNT} left`;
  el.scoreCounter.textContent = `Score ${game.score}`;
  el.streakCounter.textContent = level && level.streak > 1 ? `Streak ×${level.streak}` : '';
  el.mistakeCounter.textContent = `Mistakes ${level ? level.mistakes : 0}/${MAX_MISTAKES}`;
  el.muteButton.textContent = muted ? 'Sound Off' : 'Sound On';
  if (level) {
    el.timerLabel.textContent = `Time ${formatTime(level.timeLeft)}`;
    const ratio = Math.max(0, level.timeLeft / level.timeLimit);
    el.timerFill.style.width = `${ratio * 100}%`;
    el.timerFill.classList.toggle('low', ratio <= 0.25);
  }
  el.messageLine.textContent = game.message;
  el.messageLine.style.color = game.messageKind === 'bad' ? '#fca5a5' : game.messageKind === 'good' ? '#a7f3d0' : '#fef9c3';
  el.hintButton.disabled = !(game.screen === SCREEN_PLAY && game.score >= HINT_COST);
  el.hintButton.textContent = `Hint · ${HINT_COST} pts`;
  el.restartButton.disabled = game.screen !== SCREEN_PLAY;
  renderCards();
}

function draw() {
  const level = game.level;
  if (!level) return;
  const view = {
    setIndex: game.setIndex,
    found: level.differences.filter((diff) => diff.found),
    hint: level.hint ? { x: level.hint.x, y: level.hint.y } : null,
    wrongMarks: level.wrongMarks,
    animTime: game.animTime,
  };
  drawPanel(leftCtx, level.leftObjects, view);
  drawPanel(rightCtx, level.rightObjects, view);
}

function handleCanvasClick(event) {
  audio.unlock();
  const canvas = event.currentTarget;
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const result = clickScene(game, x, y);
  if (result === 'found') {
    audio.found(game.level ? game.level.streak : 1);
    if (game.screen === SCREEN_COMPLETE || game.screen === SCREEN_WIN) audio.complete();
  } else if (result === 'wrong') {
    audio.wrong();
    if (game.screen === SCREEN_FAILED) audio.fail();
  }
  updateHud();
}

el.leftCanvas.addEventListener('click', handleCanvasClick);
el.rightCanvas.addEventListener('click', handleCanvasClick);

function doHint() {
  audio.unlock();
  if (useHint(game)) audio.hint();
  updateHud();
}

el.hintButton.addEventListener('click', doHint);
el.restartButton.addEventListener('click', () => {
  audio.unlock();
  retryLevel(game);
  audio.click();
  updateHud();
});
el.muteButton.addEventListener('click', () => {
  muted = !muted;
  audio.setMuted(muted);
  updateHud();
});

function begin() {
  audio.unlock();
  startRun(game);
  audio.click();
  updateHud();
}

document.getElementById('play-button').addEventListener('click', begin);
document.getElementById('howto-play-button').addEventListener('click', begin);
document.getElementById('howto-button').addEventListener('click', () => {
  game.screen = SCREEN_HOWTO;
  updateHud();
});
document.getElementById('howto-back-button').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  updateHud();
});
document.getElementById('next-button').addEventListener('click', () => {
  nextLevel(game);
  audio.click();
  updateHud();
});
document.getElementById('replay-button').addEventListener('click', () => {
  retryLevel(game);
  audio.click();
  updateHud();
});
document.getElementById('retry-button').addEventListener('click', () => {
  retryLevel(game);
  audio.click();
  updateHud();
});
document.getElementById('failed-menu-button').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  updateHud();
});
document.getElementById('again-button').addEventListener('click', begin);

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') doHint();
  else if (key === 'r' && game.screen === SCREEN_PLAY) {
    retryLevel(game);
    updateHud();
  } else if (key === 'm') {
    muted = !muted;
    audio.setMuted(muted);
    updateHud();
  } else if (key === 'enter' || key === ' ') {
    if (game.screen === SCREEN_MENU || game.screen === SCREEN_HOWTO || game.screen === SCREEN_WIN) begin();
    else if (game.screen === SCREEN_COMPLETE) {
      nextLevel(game);
      updateHud();
    } else if (game.screen === SCREEN_FAILED) {
      retryLevel(game);
      updateHud();
    }
  }
});

// Staged screenshots boot the real game and play it through clickScene.
if (shotName) {
  stageShot(shotName, game);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.25, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!shotName) updateGame(game, dt);
  else game.animTime += dt;
  draw();
  updateHud();
  requestAnimationFrame(frame);
}
updateHud();
requestAnimationFrame(frame);
