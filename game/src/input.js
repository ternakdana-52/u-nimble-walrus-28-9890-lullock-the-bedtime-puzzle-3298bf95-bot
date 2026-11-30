// Lullock input: one clear job — mouse drag and keyboard, both slow and gentle.
// Clicking a ring chooses it; dragging it turns it; arrow keys turn the chosen
// ring one segment at a time. Nothing here is timed or scored.
import { CENTER, RINGS, SEGMENT_ANGLE } from './config.js';
import { rotateRing } from './puzzle.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function ringAt(point) {
  const dx = point.x - CENTER.x;
  const dy = point.y - CENTER.y;
  const dist = Math.hypot(dx, dy);
  for (let i = 0; i < RINGS.length; i += 1) {
    if (Math.abs(dist - RINGS[i].radius) <= 32) return i;
  }
  return -1;
}

function angleOf(point) {
  return Math.atan2(point.y - CENTER.y, point.x - CENTER.x);
}

/**
 * hooks: { onInteract(), onRestart() }.
 * onInteract runs on the first gesture (the page needs one to start sound).
 */
export function attachInput(canvas, puzzle, hooks) {
  let drag = null;

  canvas.addEventListener('pointerdown', (event) => {
    hooks.onInteract();
    const point = canvasPoint(canvas, event);
    const ring = ringAt(point);
    if (ring === -1) return;
    puzzle.selected = ring;
    drag = {
      ring,
      startAngle: angleOf(point),
      startRotation: puzzle.rings[ring].rotation,
      moved: 0,
    };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const point = canvasPoint(canvas, event);
    const delta = angleOf(point) - drag.startAngle;
    const steps = delta / SEGMENT_ANGLE;
    drag.moved = Math.max(drag.moved, Math.abs(steps));
    const value = drag.startRotation + steps;
    puzzle.rings[drag.ring].rotation = value;
    puzzle.rings[drag.ring].target = value;
  });

  canvas.addEventListener('pointerup', (event) => {
    if (!drag) return;
    const ring = puzzle.rings[drag.ring];
    // Settle on the nearest whole segment: the puzzle only ever rests aligned
    // to a segment, never between two.
    ring.target = Math.round(ring.rotation);
    ring.rotation = ring.target;
    drag = null;
    void event;
  });

  canvas.addEventListener('pointercancel', () => {
    if (!drag) return;
    const ring = puzzle.rings[drag.ring];
    ring.target = Math.round(ring.rotation);
    ring.rotation = ring.target;
    drag = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      hooks.onInteract();
      rotateRing(puzzle, puzzle.selected, event.key === 'ArrowLeft' ? -1 : 1);
      event.preventDefault();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Tab') {
      hooks.onInteract();
      const dir = event.key === 'ArrowUp' ? -1 : 1;
      puzzle.selected = (puzzle.selected + dir + RINGS.length) % RINGS.length;
      event.preventDefault();
    } else if ((event.key === 'Enter' || event.key === ' ') && puzzle.phase === 'done') {
      hooks.onRestart();
      event.preventDefault();
    }
  });
}
