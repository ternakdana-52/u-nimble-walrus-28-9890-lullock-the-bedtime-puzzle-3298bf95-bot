// Lullock puzzle state: one clear job — the rings, their rotations, what counts
// as aligned, and the slow phases (puzzle -> breathing -> done). No score, no
// timer, no fail state anywhere here.
import { RINGS } from './config.js';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The rotation (in whole segments) that puts a ring's moon at the top. */
export function alignedRotation(ringIndex) {
  const ring = RINGS[ringIndex];
  return ((6 - ring.pearl) % ring.segments + ring.segments) % ring.segments;
}

export function createPuzzle(seed = 7) {
  const rng = mulberry32(seed);
  const rings = RINGS.map((ring, i) => {
    const aligned = alignedRotation(i);
    // Start 1-7 steps away from aligned, never already aligned.
    let rotation = Math.floor(rng() * ring.segments);
    if (rotation === aligned) rotation = (rotation + 3) % ring.segments;
    return { rotation, target: rotation };
  });
  return {
    seed,
    rings,
    selected: 1,
    phase: 'puzzle', // 'puzzle' | 'breathe' | 'done'
    breathTime: 0,
    breathCycle: 0,
  };
}

function normalisedRotation(puzzle, i) {
  const segments = RINGS[i].segments;
  return ((Math.round(puzzle.rings[i].rotation) % segments) + segments) % segments;
}

export function isAligned(puzzle, i) {
  return (normalisedRotation(puzzle, i) + RINGS[i].pearl) % RINGS[i].segments === 6;
}

export function alignedCount(puzzle) {
  let n = 0;
  for (let i = 0; i < RINGS.length; i += 1) if (isAligned(puzzle, i)) n += 1;
  return n;
}

/** Progress 0..1: the share of moons gathered under the beam. */
export function progress(puzzle) {
  return alignedCount(puzzle) / RINGS.length;
}

/** Nudge a ring one segment in `dir` (-1 or 1). The ring eases there slowly. */
export function rotateRing(puzzle, i, dir) {
  puzzle.rings[i].target += dir;
}

/** Set a ring's rotation directly (dragging, or staging a screenshot). */
export function setRingRotation(puzzle, i, value) {
  puzzle.rings[i].rotation = value;
  puzzle.rings[i].target = value;
}

/** Ease every ring toward its target; when all three moons gather, the
 *  puzzle quietly becomes the breathing cue. */
export function updatePuzzle(puzzle, dt) {
  for (const ring of puzzle.rings) {
    const diff = ring.target - ring.rotation;
    if (Math.abs(diff) > 0.001) {
      ring.rotation += diff * Math.min(1, dt * 3.0);
      if (Math.abs(ring.target - ring.rotation) < 0.002) ring.rotation = ring.target;
    }
  }
  if (puzzle.phase === 'puzzle' && alignedCount(puzzle) === RINGS.length) {
    puzzle.phase = 'breathe';
    puzzle.breathTime = 0;
    puzzle.breathCycle = 0;
  }
}

/** Back to a fresh, quiet puzzle. */
export function resetPuzzle(puzzle, seed = 7) {
  const fresh = createPuzzle(seed);
  puzzle.seed = fresh.seed;
  puzzle.rings = fresh.rings;
  puzzle.selected = fresh.selected;
  puzzle.phase = 'puzzle';
  puzzle.breathTime = 0;
  puzzle.breathCycle = 0;
}
