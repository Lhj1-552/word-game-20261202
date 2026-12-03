// Compound Quest — boot and fixed-step loop.
// Serves the game at 1280x720 logical pixels, scaled to the window; the
// simulation steps at a fixed 60 Hz and renders every animation frame, so
// the game plays the same on any machine. `?seed=N` fixes the rounds and
// trays; `?shot=start|play|late|end` stages a screenshot scene.

import { TUNING } from './config.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { createWorld, updateWorld } from './world.js';
import { render } from './render.js';
import * as sfx from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = params.get('seed') ?? 'compound-quest';
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);
const world = createWorld(seed);

if (shot) applyShot(world, shot);

function resize() {
  const scale = Math.min(window.innerWidth / TUNING.width, window.innerHeight / TUNING.height);
  canvas.width = TUNING.width;
  canvas.height = TUNING.height;
  canvas.style.width = `${Math.floor(TUNING.width * scale)}px`;
  canvas.style.height = `${Math.floor(TUNING.height * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= TUNING.stepSeconds) {
    updateWorld(world, TUNING.stepSeconds, input, sfx);
    input.endStep();
    accumulator -= TUNING.stepSeconds;
  }
  render(ctx, world, input);
  // Read aloud, never shown: the status line screen readers announce.
  const modeText =
    world.mode === 'title'
      ? 'Compound Quest. Press Enter to play.'
      : world.mode === 'over'
        ? `Game over. Final score ${world.score}. Press R to play again.`
        : `Round ${world.round} of ${TUNING.roundsPerGame}. Clue: ${world.entry.clue}. Score ${world.score}. ${world.hearts} hearts left.`;
  if (status.textContent !== modeText) status.textContent = modeText;
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousedown', () => sfx.ensureAudio(), { once: true });
window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'm') sfx.toggleMute();
  sfx.ensureAudio();
});

requestAnimationFrame(frame);
