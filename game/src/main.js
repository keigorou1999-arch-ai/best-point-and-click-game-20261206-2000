// Boot: paint the three backgrounds, wire the mouse and keyboard to the game, and run the frame
// loop. With ?shot=<name> in the URL it stages a screenshot moment instead and holds it still.
import { Game } from './game.js';
import { paintBackgrounds, fitView, renderFrame } from './render.js';
import { bindInput } from './input.js';
import { toggleMute, unlockAudio } from './audio.js';
import { clearSave, loadGame } from './save.js';
import { stageShot } from './shots.js';
import { SCREEN } from './config.js';
import { titleItems } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const backgrounds = paintBackgrounds();
const game = new Game();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot ? stageShot(game, shot) : false;
let saved = frozen ? null : loadGame();

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}
window.addEventListener('resize', resize);
resize();

function clickTitle(x, y) {
  const item = titleItems(Boolean(saved)).find((i) => y > i.y - 26 && y < i.y + 8 && Math.abs(x - SCREEN.width / 2) < 120);
  if (!item) return;
  if (item.id === 'new') {
    clearSave();
    game.start(true, null);
  } else game.start(false, saved);
}

bindInput(canvas, {
  move: (x, y) => game.pointerMove(x, y),
  click: (x, y, button, double) => {
    if (frozen) return;
    unlockAudio();
    if (game.mode === 'title') clickTitle(x, y);
    else game.click(x, y, button, double);
    if (game.mode === 'title') saved = loadGame();
  },
  keyDown: (code) => {
    if (frozen) return;
    if (code === 'KeyH' || code === 'Tab') game.hintsHeld = true;
    else if (code === 'KeyM') toggleMute();
    else game.key(code);
  },
  keyUp: (code) => {
    if (code === 'KeyH' || code === 'Tab') game.hintsHeld = false;
  },
});

let last = performance.now();
let lastStatus = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) game.update(dt);
  const ratio = window.devicePixelRatio || 1;
  renderFrame(ctx, game, backgrounds, fitView(canvas.width / ratio, canvas.height / ratio), ratio, Boolean(saved));
  // Screen readers hear each spoken line once.
  const said = game.line ? `${game.line.who}: ${game.line.text}` : '';
  if (said !== lastStatus) {
    lastStatus = said;
    status.textContent = said;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.gullStair = game;
