// Lullock wiring: one clear job — the animation loop, the breathing cue's
// timing, the DOM around the canvas, and the ?shot= staging for screenshots.
import { BREATH } from './config.js';
import { alignedCount, createPuzzle, progress, resetPuzzle, updatePuzzle } from './puzzle.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { chime, ensureAudio, setBreath, setPadLevel, stopBreathTone, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const breathEl = document.getElementById('breath-text');
const goodnightEl = document.getElementById('goodnight');
const againBtn = document.getElementById('again');
const soundBtn = document.getElementById('sound');
const moonEls = [0, 1, 2].map((i) => document.getElementById(`moon-${i}`));

const params = new URLSearchParams(location.search);
const puzzle = createPuzzle(Number(params.get('seed') || 7));

let prevAligned = alignedCount(puzzle);
let lastBreathName = '';
// Wall-clock anchor for the breathing cue: the cue must last 3 x 11s of real
// time even if the frame rate dips (headless browsers throttle rAF), so the
// breath time is read off the clock, never accumulated from frame deltas.
let breathStart = null;

function breathParts() {
  const cycleLen = BREATH.inhale + BREATH.hold + BREATH.exhale;
  const t = puzzle.breathTime % cycleLen;
  if (t < BREATH.inhale) return { name: 'in', label: 'breathe in…', scale: t / BREATH.inhale };
  if (t < BREATH.inhale + BREATH.hold) return { name: 'hold', label: 'hold…', scale: 1 };
  const out = (t - BREATH.inhale - BREATH.hold) / BREATH.exhale;
  return { name: 'out', label: 'breathe out…', scale: 1 - out };
}

function syncDom() {
  const p = progress(puzzle);
  hintEl.style.opacity = String(1 - p * 0.75);
  for (let i = 0; i < 3; i += 1) {
    moonEls[i].classList.toggle('lit', puzzle.rings[i] && alignedCount(puzzle) > i && isRingLit(i));
  }
  if (puzzle.phase === 'breathe') {
    const parts = breathParts();
    breathEl.textContent = parts.label;
    breathEl.classList.add('show');
  } else {
    breathEl.classList.remove('show');
  }
  goodnightEl.hidden = puzzle.phase !== 'done';
  againBtn.hidden = puzzle.phase !== 'done';
}

function isRingLit(i) {
  // The moon dots light up left to right as the moons gather.
  const lit = alignedCount(puzzle);
  return i < lit;
}

function restart() {
  resetPuzzle(puzzle, 7);
  prevAligned = 0;
  lastBreathName = '';
  breathStart = null;
  stopBreathTone();
  setPadLevel(0);
  syncDom();
}

attachInput(canvas, puzzle, {
  onInteract: () => ensureAudio(),
  onRestart: () => restart(),
});

againBtn.addEventListener('click', () => {
  ensureAudio();
  restart();
});

soundBtn.addEventListener('click', () => {
  ensureAudio();
  soundBtn.textContent = toggleMute() ? 'sound: off' : 'sound: on';
});

// Stage a screenshot scene when the URL asks for one.
const shot = params.get('shot');
if (shot) stageShot(shot, puzzle);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  updatePuzzle(puzzle, dt);

  const aligned = alignedCount(puzzle);
  if (aligned > prevAligned) {
    chime();
    setPadLevel(progress(puzzle));
  }
  prevAligned = aligned;

  let breath = null;
  if (puzzle.phase === 'breathe') {
    // The staged 'breathe' screenshot seeds breathTime at 2.0s (mid-inhale);
    // anchor the clock so the cue keeps its real 2.0s head start.
    if (breathStart === null) breathStart = now - puzzle.breathTime * 1000;
    puzzle.breathTime = (now - breathStart) / 1000;
    const cycleLen = BREATH.inhale + BREATH.hold + BREATH.exhale;
    puzzle.breathCycle = Math.floor(puzzle.breathTime / cycleLen);
    if (puzzle.breathCycle >= BREATH.cycles) {
      puzzle.phase = 'done';
      breathStart = null;
      stopBreathTone();
    } else {
      const parts = breathParts();
      breath = { scale: parts.scale };
      if (parts.name !== lastBreathName) {
        setBreath(parts.name);
        lastBreathName = parts.name;
      }
    }
  }

  syncDom();
  draw(ctx, puzzle, now, breath);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For playtests and screenshots: the real state, not a copy.
window.__lullock = { puzzle, stageShot, alignedCount, progress, resetPuzzle };
