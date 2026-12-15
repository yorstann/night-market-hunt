// Browser shell for Night Market Hunt: wires the DOM (canvases, HUD, buttons,
// overlay cards, keyboard) to the pure game logic, runs the animation loop,
// and honours the ?seed= and ?shot= URL parameters used for reproducible
// playtests and screenshot staging.

import {
  SCREEN_COMPLETE, SCREEN_FAILED, SCREEN_HOWTO, SCREEN_MENU, SCREEN_PLAY, SCREEN_WIN,
  clickScene, createGame, nextLevel, restartSet, startRun, updateGame, useHint,
} from './game.js';
import { drawPanel } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam !== null ? Number.parseInt(seedParam, 10) >>> 0 : Math.floor(Math.random() * 100000);
const shot = params.get('shot');

const game = createGame(seed);
const audio = createAudio();
const staged = Boolean(shot);
if (staged) stageShot(game, shot);

const el = (id) => document.getElementById(id);
const leftCanvas = el('left-canvas');
const rightCanvas = el('right-canvas');
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');

const foundCounter = el('found-counter');
const scoreCounter = el('score-counter');
const streakCounter = el('streak-counter');
const mistakeCounter = el('mistake-counter');
const setLabel = el('set-label');
const timeLabel = el('time-label');
const timerFill = el('timer-fill');
const messageLine = el('message-line');
const hintButton = el('hint-button');
const restartButton = el('restart-button');
const soundButton = el('sound-button');

const cards = {
  menu: el('menu-card'),
  howto: el('howto-card'),
  complete: el('complete-card'),
  failed: el('failed-card'),
  win: el('win-card'),
};

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function starString(stars, of) {
  let text = '';
  for (let i = 0; i < of; i += 1) text += i < stars ? '★' : '☆';
  return text;
}

function syncHud() {
  const level = game.level;
  setLabel.textContent = `Set ${game.setIndex + 1} · ${level.name}`;
  foundCounter.textContent = `Found ${level.foundCount}/7 · ${7 - level.foundCount} left`;
  scoreCounter.textContent = `Total Score ${game.score}`;
  streakCounter.textContent = `Streak ×${level.streak}`;
  streakCounter.style.visibility = level.streak > 0 ? 'visible' : 'hidden';
  mistakeCounter.textContent = `Mistakes ${level.mistakes}/3`;
  timeLabel.textContent = `Time ${formatTime(level.timeLeft)}`;
  const fraction = Math.max(0, level.timeLeft / level.duration);
  timerFill.style.width = `${fraction * 100}%`;
  timerFill.classList.toggle('danger', fraction < 0.25);
  messageLine.textContent = game.message;
  messageLine.classList.toggle('bad', game.message.startsWith('Not there'));
  const playing = game.screen === SCREEN_PLAY;
  hintButton.disabled = !playing;
  restartButton.disabled = !playing && game.screen !== SCREEN_FAILED;

  cards.menu.hidden = game.screen !== SCREEN_MENU;
  cards.howto.hidden = game.screen !== SCREEN_HOWTO;
  cards.complete.hidden = game.screen !== SCREEN_COMPLETE;
  cards.failed.hidden = game.screen !== SCREEN_FAILED;
  cards.win.hidden = game.screen !== SCREEN_WIN;

  if (game.screen === SCREEN_COMPLETE) {
    el('complete-title').textContent = `Set ${game.setIndex + 1} · ${level.name} Complete!`;
    el('complete-stars').textContent = starString(level.stars, 3);
    el('complete-summary').textContent =
      `All 7 differences found · ${level.pointsEarned} points this set · `
      + `${Math.ceil(level.timeLeft)}s to spare · ${level.mistakes} mistakes · `
      + `${level.hintsUsed} hints. Total score: ${game.score}.`;
  }
  if (game.screen === SCREEN_FAILED) {
    el('failed-reason').textContent =
      `${level.failReason} You found ${level.foundCount}/7 in ${level.name}.`;
  }
  if (game.screen === SCREEN_WIN) {
    el('win-stars').textContent = starString(game.totalStars, 9);
    el('win-summary').textContent =
      `Every difference in all three sets found! Final total score ${game.score} `
      + `with ${game.totalStars} of 9 stars.`;
  }
}

function draw() {
  const meta = { setIndex: game.setIndex, seed: game.seed };
  drawPanel(leftCtx, game.level.leftObjects, game.level, meta);
  drawPanel(rightCtx, game.level.rightObjects, game.level, meta);
}

function handleSceneClick(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 600;
  const y = ((event.clientY - rect.top) / rect.height) * 450;
  const before = game.screen;
  const result = clickScene(game, x, y);
  if (result === 'found') audio.playFind(game.level.streak);
  else if (result === 'wrong') audio.playWrong();
  if (before === SCREEN_PLAY && game.screen === SCREEN_COMPLETE) audio.playComplete();
  if (before === SCREEN_PLAY && game.screen === SCREEN_WIN) audio.playComplete();
  if (before === SCREEN_PLAY && game.screen === SCREEN_FAILED) audio.playFail();
  syncHud();
  draw();
}

leftCanvas.addEventListener('click', handleSceneClick);
rightCanvas.addEventListener('click', handleSceneClick);

el('play-button').addEventListener('click', () => {
  audio.unlock();
  startRun(game);
  syncHud();
  draw();
});
el('howto-button').addEventListener('click', () => {
  game.screen = SCREEN_HOWTO;
  syncHud();
});
el('howto-back').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  syncHud();
});
hintButton.addEventListener('click', () => {
  if (useHint(game)) audio.playHint();
  syncHud();
  draw();
});
restartButton.addEventListener('click', () => {
  restartSet(game);
  syncHud();
  draw();
});
el('next-button').addEventListener('click', () => {
  nextLevel(game);
  syncHud();
  draw();
});
el('replay-button').addEventListener('click', () => {
  restartSet(game);
  syncHud();
  draw();
});
el('retry-button').addEventListener('click', () => {
  restartSet(game);
  syncHud();
  draw();
});
el('failed-menu-button').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  syncHud();
});
el('again-button').addEventListener('click', () => {
  startRun(game);
  syncHud();
  draw();
});
el('win-menu-button').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  syncHud();
});
soundButton.addEventListener('click', () => {
  const muted = audio.toggleMute();
  soundButton.textContent = muted ? 'Sound Off' : 'Sound On';
});

function advance() {
  if (game.screen === SCREEN_MENU) startRun(game);
  else if (game.screen === SCREEN_HOWTO) game.screen = SCREEN_MENU;
  else if (game.screen === SCREEN_COMPLETE) nextLevel(game);
  else if (game.screen === SCREEN_FAILED) restartSet(game);
  else if (game.screen === SCREEN_WIN) startRun(game);
  syncHud();
  draw();
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') {
    if (useHint(game)) audio.playHint();
    syncHud();
    draw();
  } else if (key === 'r') {
    if (game.screen === SCREEN_PLAY || game.screen === SCREEN_FAILED) restartSet(game);
    syncHud();
    draw();
  } else if (key === 'm') {
    const muted = audio.toggleMute();
    soundButton.textContent = muted ? 'Sound Off' : 'Sound On';
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    advance();
  }
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!staged) {
    const before = game.screen;
    updateGame(game, dt);
    if (before === SCREEN_PLAY && game.screen === SCREEN_FAILED) audio.playFail();
  }
  syncHud();
  draw();
  window.requestAnimationFrame(frame);
}

syncHud();
draw();
window.requestAnimationFrame(frame);
