// Lullock rendering: one clear job — draw the night sky, the three rings, the
// dimming, and the breathing circle on the canvas. All text lives in the DOM.
import { CENTER, COLORS, RINGS, SEGMENT_ANGLE, VIEW } from './config.js';
import { alignedCount, isAligned, progress } from './puzzle.js';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ninety fixed stars, so the sky is the same every run.
const STARS = (() => {
  const rng = mulberry32(99);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: rng() * VIEW.width,
      y: rng() * VIEW.height,
      r: 0.6 + rng() * 1.3,
      phase: rng() * Math.PI * 2,
      speed: 0.3 + rng() * 0.7,
    });
  }
  return stars;
})();

function drawBackground(ctx, time, p) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, COLORS.backgroundTop);
  grad.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars brighten as the scene dims: the sky takes over from the puzzle.
  for (const star of STARS) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.001 * star.speed + star.phase);
    ctx.globalAlpha = (0.12 + p * 0.6) * twinkle;
    ctx.fillStyle = '#dfe3f5';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBeam(ctx, p) {
  const beamGrad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  beamGrad.addColorStop(0, `rgba(242, 217, 160, ${0.05 + p * 0.09})`);
  beamGrad.addColorStop(1, 'rgba(242, 217, 160, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(CENTER.x - 46, 0, 92, VIEW.height);
}

function drawCenterMoon(ctx, time) {
  const pulse = 1 + 0.04 * Math.sin(time * 0.0006);
  const glow = ctx.createRadialGradient(CENTER.x, CENTER.y, 4, CENTER.x, CENTER.y, 58 * pulse);
  glow.addColorStop(0, 'rgba(239, 232, 210, 0.85)');
  glow.addColorStop(0.45, 'rgba(239, 232, 210, 0.22)');
  glow.addColorStop(1, 'rgba(239, 232, 210, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 58 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.moon;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawRings(ctx, puzzle, time) {
  for (let i = 0; i < RINGS.length; i += 1) {
    const ring = RINGS[i];
    // A breath of sway, visual only: the logic never moves on its own.
    const sway = Math.sin(time * 0.00025 + i * 2.1) * 0.006;
    const rotation = puzzle.rings[i].rotation * SEGMENT_ANGLE + sway;

    // The track.
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Segment ticks, so the ring reads as something turnable.
    ctx.strokeStyle = COLORS.tick;
    ctx.lineWidth = 2;
    for (let s = 0; s < ring.segments; s += 1) {
      const a = rotation + s * SEGMENT_ANGLE;
      const x1 = CENTER.x + Math.cos(a) * (ring.radius - 15);
      const y1 = CENTER.y + Math.sin(a) * (ring.radius - 15);
      const x2 = CENTER.x + Math.cos(a) * (ring.radius + 15);
      const y2 = CENTER.y + Math.sin(a) * (ring.radius + 15);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // The moon pearl: a glowing orb riding on the ring.
    const pearlAngle = rotation + ring.pearl * SEGMENT_ANGLE;
    const px = CENTER.x + Math.cos(pearlAngle) * ring.radius;
    const py = CENTER.y + Math.sin(pearlAngle) * ring.radius;
    const lit = isAligned(puzzle, i);
    ctx.save();
    ctx.shadowColor = COLORS.pearlGlow;
    ctx.shadowBlur = lit ? 26 : 16;
    ctx.fillStyle = COLORS.pearl;
    ctx.beginPath();
    ctx.arc(px, py, lit ? 14 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // The chosen ring gets a soft outline, so keyboard play is visible.
    if (puzzle.selected === i) {
      ctx.strokeStyle = COLORS.selected;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, ring.radius + 24, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // A small diamond at the top of each ring: the beam's landing mark.
  for (const ring of RINGS) {
    ctx.fillStyle = 'rgba(242, 217, 160, 0.5)';
    ctx.beginPath();
    ctx.moveTo(CENTER.x, CENTER.y - ring.radius - 32);
    ctx.lineTo(CENTER.x + 5, CENTER.y - ring.radius - 25);
    ctx.lineTo(CENTER.x, CENTER.y - ring.radius - 18);
    ctx.lineTo(CENTER.x - 5, CENTER.y - ring.radius - 25);
    ctx.closePath();
    ctx.fill();
  }
}

/** `breath` is null outside the breathing cue, else { scale: 0..1 }. */
export function draw(ctx, puzzle, time, breath) {
  const p = progress(puzzle);
  drawBackground(ctx, time, p);
  drawBeam(ctx, p);
  drawCenterMoon(ctx, time);

  const faded = puzzle.phase !== 'puzzle';
  ctx.save();
  if (faded) ctx.globalAlpha = 0.25;
  drawRings(ctx, puzzle, time);
  ctx.restore();

  // The scene dims as the moons gather: darker, quieter, slower.
  if (p > 0) {
    ctx.fillStyle = COLORS.dim;
    ctx.globalAlpha = p * 0.9;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }

  if (breath) {
    const radius = 62 + breath.scale * 108;
    const glow = ctx.createRadialGradient(CENTER.x, CENTER.y, 10, CENTER.x, CENTER.y, radius + 40);
    glow.addColorStop(0, 'rgba(242, 217, 160, 0.20)');
    glow.addColorStop(1, 'rgba(242, 217, 160, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, radius + 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 217, 160, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export { alignedCount };
