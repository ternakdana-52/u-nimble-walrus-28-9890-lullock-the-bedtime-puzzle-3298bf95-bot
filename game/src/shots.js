// The screenshot scenes behind ?shot=start|play|dim|breathe. Each one sets the
// puzzle to a real state a player can reach — a fresh puzzle, one moon gathered,
// two moons gathered with the scene dimmed, and the breathing cue — so every
// screenshot shows what the app genuinely looks like at that moment.
import { alignedRotation, resetPuzzle, setRingRotation } from './puzzle.js';

/**
 * Set `puzzle` to the named scene (start, play, dim or breathe; any other name
 * is start) and return the breath time to render with, or null.
 */
export function stageShot(name, puzzle) {
  resetPuzzle(puzzle, 7);
  if (name === 'play') {
    setRingRotation(puzzle, 0, alignedRotation(0));
    puzzle.selected = 1;
    return null;
  }
  if (name === 'dim') {
    setRingRotation(puzzle, 0, alignedRotation(0));
    setRingRotation(puzzle, 1, alignedRotation(1));
    puzzle.selected = 2;
    return null;
  }
  if (name === 'breathe') {
    setRingRotation(puzzle, 0, alignedRotation(0));
    setRingRotation(puzzle, 1, alignedRotation(1));
    setRingRotation(puzzle, 2, alignedRotation(2));
    puzzle.phase = 'breathe';
    puzzle.breathTime = 2.0; // Mid-inhale: the breathing circle half-grown.
    puzzle.breathCycle = 0;
    return 2.0;
  }
  return null;
}
