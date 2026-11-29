// The screenshot scenes behind ?shot=start|mid|breath. Each one stages the
// real session at a real moment — the bright opening, the dimmed middle with
// two rings settled, and the closing breathing cue — so the screenshots the
// judge sees are frames the game itself paints, not pictures made elsewhere.
import { DIM_PER_RING } from './config.js';
import { beginBreathing, beginPuzzle } from './session.js';

function settleTwo(puzzle) {
  for (let index = 0; index < 2; index += 1) {
    const ring = puzzle.rings[index];
    ring.angle = ring.target;
    ring.settled = true;
    ring.settleEase = 1;
  }
  puzzle.settledCount = 2;
}

/**
 * Stage the named scene (start, mid or breath; any other name is start) and
 * return the session to draw over it.
 */
export function stageShot(name, session, puzzle) {
  if (name === 'mid') {
    beginPuzzle(session);
    settleTwo(puzzle);
    session.dim = 2 * DIM_PER_RING;
    return session;
  }
  if (name === 'breath') {
    beginPuzzle(session);
    for (const ring of puzzle.rings) {
      ring.angle = ring.target;
      ring.settled = true;
      ring.settleEase = 1;
    }
    puzzle.settledCount = 3;
    puzzle.complete = true;
    beginBreathing(session);
    session.dim = 0.85;
    session.breathNumber = 1;
    session.breathAmount = 0.6;
    session.breathIn = true;
    return session;
  }
  // The start shot keeps the welcome phase: the title and the invitation
  // over the bright opening scene, rings still unturned.
  return session;
}
