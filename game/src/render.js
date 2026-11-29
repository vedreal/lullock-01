// The renderer: everything the player sees, painted on one canvas.
// A night garden in soft indigo and cream: stars, a pale moon, three wooden
// rings around a sleeping lantern, and a beam of moonlight that only reaches
// the lantern when every ring's gap is lined up. A dark veil settles over the
// scene as it dims, but the text and the lantern keep a soft glow so the
// picture stays readable at its darkest.
import { BREATHS, LANTERN, MOON, PALETTE, RING_WIDTH } from './config.js';
import { GAP_HALF_ANGLE, angleDistance } from './puzzle.js';
import { PHASE_BREATHING, PHASE_PUZZLE, PHASE_REST, PHASE_WELCOME } from './session.js';

const CENTRE = { x: 640, y: 470 };

/** A point on a ring at `angle` radians from straight up. */
function ringPoint(radius, angle) {
  return {
    x: CENTRE.x + radius * Math.sin(angle),
    y: CENTRE.y - radius * Math.cos(angle),
  };
}

export function createRenderer(canvas, stars) {
  const ctx = canvas.getContext('2d');

  function drawSky(dim) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Stars fade as the scene dims, but never vanish entirely.
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(star.phase + performance.now() / 2400);
      ctx.globalAlpha = star.brightness * twinkle * (1 - dim * 0.55);
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(dim) {
    ctx.save();
    ctx.globalAlpha = 1 - dim * 0.35;
    const halo = ctx.createRadialGradient(MOON.x, MOON.y, 10, MOON.x, MOON.y, 130);
    halo.addColorStop(0, 'rgba(242, 234, 210, 0.28)');
    halo.addColorStop(1, 'rgba(242, 234, 210, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, MOON.radius, 0, Math.PI * 2);
    ctx.fill();
    // Two quiet craters, drawn, not pictured.
    ctx.fillStyle = 'rgba(190, 180, 150, 0.5)';
    ctx.beginPath();
    ctx.arc(MOON.x - 14, MOON.y - 8, 9, 0, Math.PI * 2);
    ctx.arc(MOON.x + 16, MOON.y + 12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBeam(puzzle, dim) {
    // The moonlight travels from the moon to the lantern through each ring's
    // gap. It only gets as far as the first ring still unaligned, pooling
    // softly there; settled rings let it through.
    const settled = puzzle.rings.filter((r) => r.settled);
    if (settled.length === 0) return;
    ctx.save();
    ctx.globalAlpha = 0.55 * (1 - dim * 0.3);
    ctx.strokeStyle = PALETTE.beam;
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.shadowColor = PALETTE.beam;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(MOON.x + 30, MOON.y + 30);
    let last = { x: MOON.x + 30, y: MOON.y + 30 };
    for (const ring of puzzle.rings) {
      if (!ring.settled) break;
      const point = ringPoint(ring.radius, ring.target);
      const midX = (last.x + point.x) / 2;
      const midY = (last.y + point.y) / 2;
      ctx.quadraticCurveTo(midX, midY, point.x, point.y);
      last = point;
    }
    if (puzzle.complete) {
      ctx.quadraticCurveTo(
        (last.x + LANTERN.x) / 2, (last.y + LANTERN.y) / 2,
        LANTERN.x, LANTERN.y - 18,
      );
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawRings(puzzle, dim, selected) {
    for (const ring of puzzle.rings) {
      const glow = ring.settled ? 0.55 + 0.45 * ring.settleEase : 0;
      ctx.save();
      // The track: a faint circle so the player can see where to turn.
      ctx.strokeStyle = 'rgba(185, 196, 168, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTRE.x, CENTRE.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      // The star marker: where this ring's gap belongs.
      const marker = ringPoint(ring.radius, ring.target);
      ctx.globalAlpha = ring.settled ? 0.9 : 0.5 * (1 - dim * 0.3);
      ctx.fillStyle = PALETTE.ringGuide;
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // The ring itself: a wooden arc with one gap, turned to its angle.
      const start = -Math.PI / 2 + ring.angle + GAP_HALF_ANGLE;
      const end = -Math.PI / 2 + ring.angle + (Math.PI * 2 - GAP_HALF_ANGLE);
      ctx.lineWidth = RING_WIDTH;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = ring.settled ? '#a08b62' : PALETTE.ringWood;
      ctx.shadowColor = ring.settled ? PALETTE.firefly : 'transparent';
      ctx.shadowBlur = ring.settled ? 14 * ring.settleEase : 0;
      ctx.beginPath();
      ctx.arc(CENTRE.x, CENTRE.y, ring.radius, start, end);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // A firefly rides on each ring, dozing once its ring settles.
      const flyAngle = ring.angle + 2.1;
      const fly = ringPoint(ring.radius, flyAngle);
      const flyGlow = ring.settled ? 1 : 0.55 + 0.45 * Math.sin(performance.now() / 500 + ring.index * 2);
      ctx.globalAlpha = flyGlow * (1 - dim * 0.25);
      ctx.fillStyle = PALETTE.firefly;
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, ring.settled ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.25 * flyGlow;
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // The selected ring gets a quiet dotted hint, so keyboard players can
      // see which ring the arrow keys will turn.
      if (selected === ring.index && !ring.settled) {
        ctx.strokeStyle = 'rgba(243, 234, 214, 0.35)';
        ctx.setLineDash([2, 10]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(CENTRE.x, CENTRE.y, ring.radius + RING_WIDTH / 2 + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  function drawLantern(puzzle, dim) {
    const lit = puzzle.complete;
    ctx.save();
    const glowRadius = lit ? 150 : 70;
    const glow = ctx.createRadialGradient(
      LANTERN.x, LANTERN.y, 4, LANTERN.x, LANTERN.y, glowRadius,
    );
    glow.addColorStop(0, lit ? 'rgba(247, 200, 115, 0.55)' : 'rgba(247, 200, 115, 0.16)');
    glow.addColorStop(1, 'rgba(247, 200, 115, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(LANTERN.x, LANTERN.y, glowRadius, 0, Math.PI * 2);
    ctx.fill();
    // A small sleeping lantern: a rounded body, a cap, and a handle.
    ctx.strokeStyle = '#7d5a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(LANTERN.x, LANTERN.y - 26, 14, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = lit ? '#f2b95e' : '#8a6a44';
    ctx.beginPath();
    ctx.roundRect(LANTERN.x - 22, LANTERN.y - 18, 44, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#5d4326';
    ctx.fillRect(LANTERN.x - 26, LANTERN.y - 24, 52, 8);
    ctx.fillRect(LANTERN.x - 26, LANTERN.y + 22, 52, 8);
    // Two closed eyes: the lantern is asleep until the moonlight wakes it.
    ctx.strokeStyle = lit ? '#5d4326' : '#3d2c17';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(LANTERN.x - 9, LANTERN.y + 2, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(LANTERN.x + 9, LANTERN.y + 2, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  function textBlock(lines, y, dim) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.textCream;
    ctx.globalAlpha = Math.max(0.72, 1 - dim * 0.25);
    lines.forEach((line, index) => {
      ctx.font = line.font;
      ctx.fillText(line.text, 640, y + index * line.step);
    });
    ctx.restore();
  }

  function drawWelcome(dim) {
    textBlock([
      { text: 'Lullock', font: '64px Georgia, serif', step: 84 },
      { text: 'a bedtime puzzle that dims you to sleep', font: '21px Georgia, serif', step: 34 },
      { text: 'Turn each ring until its gap meets the little star,', font: '18px system-ui, sans-serif', step: 30 },
      { text: 'and let the moonlight find the lantern.', font: '18px system-ui, sans-serif', step: 30 },
      { text: 'Drag a ring, or press 1 2 3 and turn with the arrow keys.', font: '16px system-ui, sans-serif', step: 44 },
      { text: 'Click anywhere to begin  ·  there is nothing to win and nothing to lose', font: '15px system-ui, sans-serif', step: 26 },
    ], 92, dim);
  }

  function drawPuzzleHint(puzzle, dim) {
    const remaining = puzzle.rings.length - puzzle.settledCount;
    const message = remaining === 0
      ? 'The moonlight has found the lantern.'
      : remaining === 1
        ? 'One ring left to turn. Slowly does it.'
        : 'Turn the rings, slowly, until each gap meets its star.';
    textBlock([
      { text: message, font: '19px Georgia, serif', step: 30 },
      { text: 'No score. No timer. Nothing to lose.', font: '15px system-ui, sans-serif', step: 26 },
    ], 84, dim);
    // Three quiet dots: how many rings have settled. Not a score, just a
    // lantern's worth of light coming home.
    ctx.save();
    for (let index = 0; index < puzzle.rings.length; index += 1) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = index < puzzle.settledCount ? PALETTE.firefly : 'rgba(243, 234, 214, 0.35)';
      ctx.beginPath();
      ctx.arc(610 + index * 30, 760, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBreathing(session, dim) {
    // A soft circle swells as you breathe in and shrinks as you breathe out,
    // paced to slow breaths. The words stay on screen long enough to read.
    const amount = session.breathAmount;
    const radius = 62 + amount * 62;
    ctx.save();
    const glow = ctx.createRadialGradient(640, 400, 10, 640, 400, radius + 70);
    glow.addColorStop(0, 'rgba(242, 234, 210, 0.22)');
    glow.addColorStop(1, 'rgba(242, 234, 210, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(640, 400, radius + 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243, 234, 214, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(640, 400, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    textBlock([
      { text: session.breathIn ? 'breathe in…' : 'breathe out…', font: '34px Georgia, serif', step: 46 },
      { text: `breath ${session.breathNumber} of ${BREATHS}`, font: '16px system-ui, sans-serif', step: 28 },
      { text: 'Let the day go, one breath at a time.', font: '16px Georgia, serif', step: 28 },
    ], 596, dim);
  }

  function drawRest(dim) {
    textBlock([
      { text: 'Good night.', font: '52px Georgia, serif', step: 70 },
      { text: 'The lantern is lit, the rings are still, and the night is yours.', font: '19px Georgia, serif', step: 32 },
      { text: 'Press any key or click to begin again, whenever you like.', font: '16px system-ui, sans-serif', step: 28 },
    ], 330, dim);
  }

  /** Paint one frame of the session. */
  function draw(session, puzzle, selected) {
    const dim = session.dim;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSky(dim);
    drawMoon(dim);
    if (session.phase !== PHASE_BREATHING && session.phase !== PHASE_REST) {
      drawBeam(puzzle, dim);
      drawRings(puzzle, dim, selected);
      drawLantern(puzzle, dim);
    } else {
      // At the close the rings rest out of sight; only the lantern's glow
      // remains, low and warm, behind the breathing circle.
      drawLantern(puzzle, dim);
    }
    if (session.phase === PHASE_WELCOME) drawWelcome(dim);
    if (session.phase === PHASE_PUZZLE) drawPuzzleHint(puzzle, dim);
    if (session.phase === PHASE_BREATHING) drawBreathing(session, dim);
    if (session.phase === PHASE_REST) drawRest(dim);
    // The veil: a slow darkening over the whole scene, never a jump.
    if (dim > 0) {
      ctx.fillStyle = PALETTE.veil;
      ctx.globalAlpha = dim * 0.55;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  }

  return { draw };
}

/** The night sky's stars, placed once per seed. */
export function createStars(random) {
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: random() * 1280,
      y: random() * 620,
      size: 0.8 + random() * 1.6,
      brightness: 0.35 + random() * 0.65,
      phase: random() * Math.PI * 2,
    });
  }
  return stars;
}
