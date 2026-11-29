// Boot and the one loop: the session advances in small fixed steps, the
// renderer paints what is there, and the sound follows the dimming. The game
// moves between four phases: welcome, puzzle, breathing and rest.
//
// ?seed=N fixes the stars and the rings' starting angles. ?shot=start|mid|
// breath (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { CANVAS_HEIGHT, CANVAS_WIDTH, LANTERN } from './config.js';
import { createRandom } from './random.js';
import { createLullabyAudio } from './audio.js';
import { createPuzzle, stepPuzzle } from './puzzle.js';
import { createInput } from './input.js';
import { createRenderer, createStars } from './render.js';
import {
  PHASE_BREATHING,
  PHASE_PUZZLE,
  PHASE_REST,
  PHASE_WELCOME,
  beginAgain,
  beginBreathing,
  beginPuzzle,
  createSession,
  stepSession,
} from './session.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const stars = createStars(random);
const puzzle = createPuzzle(random);
const session = createSession();
const audio = createLullabyAudio();
const renderer = createRenderer(canvas, stars);
const centre = { x: CANVAS_WIDTH / 2, y: LANTERN.y };
const input = createInput(canvas, puzzle, centre);

// Screen readers (and anyone watching the page's text) hear the phase
// changes and each ring settling.
function announce(message) {
  status.textContent = message;
}

input.onFirstGesture = () => {
  audio.ensure();
  if (session.phase === PHASE_WELCOME) {
    beginPuzzle(session);
    announce('The rings are turning. Find each little star, slowly.');
  } else if (session.phase === PHASE_REST) {
    beginAgain(session);
    announce('Lullock. Turn the rings, slowly, until the moonlight finds the lantern.');
  }
};

input.onSettle = (index) => {
  audio.chime(puzzle.settledCount - 1);
  const left = puzzle.rings.length - puzzle.settledCount;
  if (puzzle.complete) {
    announce('The moonlight has found the lantern. Breathe now.');
    beginBreathing(session);
  } else {
    announce(`A ring settles. ${left} ring${left === 1 ? '' : 's'} left to turn.`);
  }
};

function runShot(name) {
  stageShot(name, session, puzzle);
  let painted = 0;
  function paint() {
    renderer.draw(session, puzzle, input.selected);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  announce('Lullock. Turn the rings, slowly, until the moonlight finds the lantern.');

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      input.step(STEP);
      stepPuzzle(puzzle, STEP);
      const changed = stepSession(session, STEP, puzzle.settledCount);
      if (changed && session.phase === PHASE_BREATHING) {
        audio.breathe(session.breathAmount);
        announce(changed === 'breath-in' ? 'Breathe in…' : 'Breathe out…');
      }
      if (session.phase === PHASE_BREATHING) {
        audio.breathe(session.breathAmount);
      }
      audio.setDim(session.dim);
    }
    renderer.draw(session, puzzle, input.selected);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
