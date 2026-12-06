// Starlight Drift — bootstrap and main loop. Fixed 1280x800 canvas,
// requestAnimationFrame, delta-time updates, and the ?shot= / ?seed=
// query used to render deterministic screenshots.
import { CONFIG } from './config.js';
import { hashSeed } from './random.js';
import { createGame, updateGame } from './game.js';
import { createInput, bindInput } from './input.js';
import { renderGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;

const params = new URLSearchParams(window.location.search);
const seedText = params.get('seed') || 'veridian-1';
const seed = hashSeed(seedText);
const shot = params.get('shot');

const game = createGame(seed);
const input = createInput();
bindInput(input, canvas);

// Debug/test handle: lets a scripted play-test read and drive the game.
window.__game = game;
window.__input = input;

// Expose the autopilot waypoint to the renderer.
game.__waypoint = null;

if (shot) {
  applyShot(game, shot, seed);
  game.sound.muted = true;
  renderGame(ctx, game, 12.5);
} else {
  let last = performance.now();
  let animTime = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    animTime += dt;
    // Keep the renderer's waypoint marker in sync with input.
    game.__waypoint = input.waypoint;
    updateGame(game, input, dt);
    renderGame(ctx, game, animTime);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
