// Lullock configuration: one clear job — every number the puzzle, the dimming
// and the breathing cue agree on, in one place.
export const VIEW = { width: 960, height: 640 };
export const CENTER = { x: 480, y: 322 };

// Three concentric rings. Each ring has 8 positions; one position holds its moon.
// A ring is aligned when its moon sits at the top (12 o'clock), under the beam:
// with 8 positions that means (rotation + pearl) % 8 === 6.
export const RINGS = [
  { radius: 88, segments: 8, pearl: 3 },
  { radius: 148, segments: 8, pearl: 5 },
  { radius: 208, segments: 8, pearl: 1 },
];
export const SEGMENT_ANGLE = (Math.PI * 2) / 8;
export const TOP_ANGLE = -Math.PI / 2;

// The breathing cue at the end: inhale 4s, hold 1s, exhale 6s, three breaths.
export const BREATH = { inhale: 4, hold: 1, exhale: 6, cycles: 3 };

export const COLORS = {
  backgroundTop: '#161c38',
  backgroundBottom: '#090b1d',
  track: 'rgba(196, 200, 228, 0.16)',
  tick: 'rgba(196, 200, 228, 0.28)',
  pearl: '#f2d9a0',
  pearlGlow: 'rgba(242, 217, 160, 0.55)',
  moon: '#efe8d2',
  beam: 'rgba(242, 217, 160, 0.10)',
  selected: 'rgba(242, 217, 160, 0.45)',
  dim: 'rgba(3, 4, 14, 0.45)',
};
