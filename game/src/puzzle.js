// The puzzle itself: three slow rings around the lantern, each with one gap.
// The player turns a ring until its gap meets the faint star marker on its
// track; when it does, the ring settles with a soft snap and stays put. There
// is no wrong move and no way to lose: an unsettled ring can always be turned
// a little further, at its own unhurried pace.
import { RING_RADII, RING_TARGETS, SETTLE_TOLERANCE } from './config.js';

export const GAP_HALF_ANGLE = 0.34;

/** A ring's gap starts away from its target, never already settled. */
function startAngle(random, target) {
  let angle = target + 1.1 + random() * 2.4;
  if (angle > Math.PI) angle -= Math.PI * 2;
  if (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function createPuzzle(random) {
  const rings = RING_RADII.map((radius, index) => ({
    index,
    radius,
    target: RING_TARGETS[index],
    angle: startAngle(random, RING_TARGETS[index]),
    settled: false,
    // 0 to 1 while the ring eases into its settled snap.
    settleEase: 0,
  }));
  return { rings, settledCount: 0, complete: false };
}

/** Shortest signed distance between two angles, in (-PI, PI]. */
export function angleDistance(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Turn one ring by `delta` radians. A settled ring does not move. Returns
 * true when this turn settles the ring: it eases onto its target and the
 * session grows a little dimmer and quieter.
 */
export function turnRing(puzzle, index, delta) {
  const ring = puzzle.rings[index];
  if (!ring || ring.settled) return false;
  ring.angle += delta;
  if (Math.abs(angleDistance(ring.angle, ring.target)) <= SETTLE_TOLERANCE) {
    ring.angle = ring.target;
    ring.settled = true;
    ring.settleEase = 0;
    puzzle.settledCount += 1;
    puzzle.complete = puzzle.settledCount === puzzle.rings.length;
    return true;
  }
  return false;
}

/** Advance the settle snap animation; `dt` is seconds. */
export function stepPuzzle(puzzle, dt) {
  for (const ring of puzzle.rings) {
    if (ring.settled && ring.settleEase < 1) {
      ring.settleEase = Math.min(1, ring.settleEase + dt * 1.4);
    }
  }
}

/** The ring whose track a point (x, y) falls on, or -1 when it falls on none. */
export function ringAtPoint(puzzle, x, y, centreX, centreY) {
  const dx = x - centreX;
  const dy = y - centreY;
  const distance = Math.hypot(dx, dy);
  let best = -1;
  let bestGap = Infinity;
  for (const ring of puzzle.rings) {
    const gap = Math.abs(distance - ring.radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = ring.index;
    }
  }
  return bestGap <= 34 ? best : -1;
}
