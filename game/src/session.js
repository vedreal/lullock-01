// The session: one slow arc from a bright opening to a dim close.
// Phases: welcome, puzzle, breathing, rest. There is no timer anywhere:
// the puzzle lasts as long as the player likes, and the breathing close runs
// three slow breaths and then rests on "Good night."
import {
  BREATHS,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  DIM_BREATHING,
  DIM_PER_RING,
} from './config.js';

export const PHASE_WELCOME = 'welcome';
export const PHASE_PUZZLE = 'puzzle';
export const PHASE_BREATHING = 'breathing';
export const PHASE_REST = 'rest';

const BREATH_SECONDS = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;

export function createSession() {
  return {
    phase: PHASE_WELCOME,
    // Seconds spent in the current phase.
    phaseTime: 0,
    // 0 is the bright opening, 1 is the dimmest the scene ever gets.
    dim: 0,
    // Which breath of the close we are on (1-based), and how far through it.
    breathNumber: 0,
    breathAmount: 0,
    breathIn: true,
  };
}

/** Move the session into its puzzle phase and reset the dimming. */
export function beginPuzzle(session) {
  session.phase = PHASE_PUZZLE;
  session.phaseTime = 0;
  session.dim = 0;
}

/** Move into the breathing close when the last ring settles. */
export function beginBreathing(session) {
  session.phase = PHASE_BREATHING;
  session.phaseTime = 0;
  session.breathNumber = 1;
  session.breathAmount = 0;
  session.breathIn = true;
}

/** Back to the start for another slow session. */
export function beginAgain(session) {
  session.phase = PHASE_WELCOME;
  session.phaseTime = 0;
  session.dim = 0;
  session.breathNumber = 0;
  session.breathAmount = 0;
  session.breathIn = true;
}

/**
 * Advance the session by `dt` seconds. `settledCount` is how many rings
 * have settled. Returns 'breath-in', 'breath-out' or null when a breath
 * phase changes, so the sound can follow it.
 */
export function stepSession(session, dt, settledCount) {
  session.phaseTime += dt;
  let changed = null;
  if (session.phase === PHASE_PUZZLE) {
    // Each settled ring dims the scene a little more, smoothly.
    const target = settledCount * DIM_PER_RING;
    session.dim += (target - session.dim) * Math.min(1, dt * 0.8);
  } else if (session.phase === PHASE_BREATHING) {
    const total = BREATHS * BREATH_SECONDS;
    const t = Math.min(session.phaseTime, total);
    const within = t % BREATH_SECONDS;
    const breathNumber = Math.min(BREATHS, Math.floor(t / BREATH_SECONDS) + 1);
    const inBreath = within < BREATH_IN_SECONDS;
    if (inBreath !== session.breathIn || breathNumber !== session.breathNumber) {
      changed = inBreath ? 'breath-in' : 'breath-out';
    }
    session.breathNumber = breathNumber;
    session.breathIn = inBreath;
    session.breathAmount = inBreath
      ? within / BREATH_IN_SECONDS
      : 1 - (within - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
    // The close dims the rest of the way, gently.
    const target = DIM_BREATHING;
    session.dim += (target - session.dim) * Math.min(1, dt * 0.5);
    if (session.phaseTime >= total) {
      session.phase = PHASE_REST;
      session.phaseTime = 0;
      session.breathAmount = 0;
    }
  }
  return changed;
}
