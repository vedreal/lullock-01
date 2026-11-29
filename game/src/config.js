// Lullock: shared constants for the bedtime puzzle.
// One slow session: three rings turn until the moonlight reaches the lantern,
// the scene dims and the sound quiets as rings settle, and the session closes
// on a short breathing cue. Nothing here is a score, a timer or a fail state.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The palette stays soft and low contrast, and stays readable as it darkens:
// pale cream text on deep indigo, with muted sage and a warm amber lantern.
export const PALETTE = {
  skyTop: '#2e3352',
  skyBottom: '#1a1d33',
  star: '#e8e4d8',
  moon: '#f2ead2',
  moonHalo: '#f2ead2',
  ringWood: '#8a7a68',
  ringWoodDark: '#6b5d4e',
  ringGuide: '#b9c4a8',
  beam: '#f5eec9',
  firefly: '#ffe9a8',
  lanternGlow: '#f7c873',
  lanternBody: '#c98f4e',
  textCream: '#f3ead6',
  textSoft: '#cfc8b4',
  veil: '#0b0d1d',
};

// Where each ring's gap must point, in radians from straight up (negative is
// left, positive is right). The moonlight bends gently from the moon at the
// top to the lantern below, so each ring has its own quiet target.
export const RING_TARGETS = [-0.62, 0.04, 0.55];
export const RING_RADII = [252, 196, 140];
export const RING_WIDTH = 26;
// Within this many radians of its target a ring settles, with a soft snap.
export const SETTLE_TOLERANCE = 0.09;
// A drag turns a ring no faster than this, so nothing ever spins or rushes.
export const MAX_TURN_RATE = 0.55;
// Arrow keys turn the selected ring at this gentle pace (radians per second).
export const KEY_TURN_RATE = 0.45;

// Dimming: each settled ring darkens the scene by this much, and the
// breathing close darkens it the rest of the way. The sound follows the same
// curve, so light and volume fall together, never in a jump.
export const DIM_PER_RING = 0.2;
export const DIM_BREATHING = 0.92;

// The breathing close: three slow breaths, four seconds in, four seconds out.
export const BREATHS = 3;
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 4;

// The lantern sits at the centre of the rings, low in the frame.
export const LANTERN = { x: CANVAS_WIDTH / 2, y: 470 };
export const MOON = { x: 350, y: 118, radius: 46 };
