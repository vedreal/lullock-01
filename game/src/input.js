// Input: the mouse and the keyboard, both slow on purpose.
// Drag a ring to turn it, or pick a ring with 1, 2, 3 and turn it with the
// arrow keys. A drag never flings a ring: it follows the pointer, and the
// turn rate is capped so the piece always moves at a gentle pace.
import { KEY_TURN_RATE, MAX_TURN_RATE } from './config.js';
import { angleDistance, ringAtPoint, turnRing } from './puzzle.js';

export function createInput(canvas, puzzle, centre) {
  const state = {
    // The ring the pointer or the keys are turning, or -1 for none.
    selected: 2,
    dragging: -1,
    lastPointerAngle: 0,
    keys: new Set(),
    // Called when a ring settles: (ringIndex) => void.
    onSettle: null,
    // Called on the first gesture, so the sound may start.
    onFirstGesture: null,
    gestured: false,
  };

  function noteGesture() {
    if (!state.gestured) {
      state.gestured = true;
      if (state.onFirstGesture) state.onFirstGesture();
    }
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    return { x, y, angle: Math.atan2(y - centre.y, x - centre.x) + Math.PI / 2 };
  }

  canvas.addEventListener('pointerdown', (event) => {
    noteGesture();
    const point = pointerAngle(event);
    const ring = ringAtPoint(puzzle, point.x, point.y, centre.x, centre.y);
    if (ring >= 0 && !puzzle.rings[ring].settled) {
      state.dragging = ring;
      state.selected = ring;
      state.lastPointerAngle = point.angle;
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (state.dragging < 0) return;
    const point = pointerAngle(event);
    let delta = angleDistance(point.angle, state.lastPointerAngle);
    // Cap the turn so a fast flick still turns the ring slowly.
    delta = Math.max(-MAX_TURN_RATE * 0.05, Math.min(MAX_TURN_RATE * 0.05, delta));
    state.lastPointerAngle = point.angle;
    if (turnRing(puzzle, state.dragging, delta) && state.onSettle) {
      state.onSettle(state.dragging);
      state.dragging = -1;
    }
  });

  function endDrag() {
    state.dragging = -1;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      const index = Number(event.key) - 1;
      if (!puzzle.rings[index].settled) state.selected = index;
      noteGesture();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' ||
        event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      noteGesture();
      state.keys.add(event.key);
    }
  });
  window.addEventListener('keyup', (event) => {
    state.keys.delete(event.key);
  });

  /** Turn the selected ring from the held arrow keys; `dt` is seconds. */
  state.step = function step(dt) {
    if (state.dragging >= 0) return;
    let direction = 0;
    if (state.keys.has('ArrowLeft') || state.keys.has('ArrowUp')) direction -= 1;
    if (state.keys.has('ArrowRight') || state.keys.has('ArrowDown')) direction += 1;
    if (direction === 0) return;
    const ring = puzzle.rings[state.selected];
    if (!ring || ring.settled) {
      // Move the selection to the next ring still turning.
      const next = puzzle.rings.find((r) => !r.settled);
      if (!next) return;
      state.selected = next.index;
      return;
    }
    if (turnRing(puzzle, state.selected, direction * KEY_TURN_RATE * dt) && state.onSettle) {
      state.onSettle(state.selected);
    }
  };

  return state;
}
