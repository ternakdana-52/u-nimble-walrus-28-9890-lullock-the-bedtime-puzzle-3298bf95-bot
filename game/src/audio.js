// Lullock sound: one clear job — soft synthesised WebAudio tones, nothing else.
// No audio files, no network. The pad starts on the first interaction (browsers
// need a gesture), stays very quiet, and gets quieter still as the puzzle dims.
let ctx = null;
let master = null;
let padGain = null;
let breathOsc = null;
let breathGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);

    // A low two-note pad: A2 + E3, through a low-pass filter.
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 620;
    padGain = ctx.createGain();
    padGain.gain.value = 0.035;
    padFilter.connect(padGain);
    padGain.connect(master);
    for (const freq of [110, 164.81]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(padFilter);
      osc.start();
    }

    // One continuous tone for the breathing cue; its pitch follows the breath.
    breathOsc = ctx.createOscillator();
    breathOsc.type = 'sine';
    breathOsc.frequency.value = 196;
    breathGain = ctx.createGain();
    breathGain.gain.value = 0;
    breathOsc.connect(breathGain);
    breathGain.connect(master);
    breathOsc.start();
  } catch (e) {
    ctx = null;
  }
}

/** A soft chime when a moon gathers under the beam. */
export function chime() {
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 2);
  } catch (e) {
    // Sound is garnish: a failure here never breaks the puzzle.
  }
}

/** The pad quiets as the scene dims (p = progress 0..1). */
export function setPadLevel(p) {
  if (!ctx || !padGain) return;
  try {
    padGain.gain.linearRampToValueAtTime(0.035 * (1 - p * 0.7), ctx.currentTime + 1);
  } catch (e) {
    // Ignore.
  }
}

/** The breathing tone: rises on inhale, settles on hold, falls on exhale. */
export function setBreath(phaseName) {
  if (!ctx || !breathOsc || !breathGain) return;
  try {
    const now = ctx.currentTime;
    const freq = phaseName === 'in' ? 261.63 : phaseName === 'out' ? 196 : 220;
    breathOsc.frequency.linearRampToValueAtTime(freq, now + 0.8);
    breathGain.gain.linearRampToValueAtTime(phaseName === 'hold' ? 0.012 : 0.035, now + 0.8);
  } catch (e) {
    // Ignore.
  }
}

export function stopBreathTone() {
  if (!ctx || !breathGain) return;
  try {
    breathGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
  } catch (e) {
    // Ignore.
  }
}

export function toggleMute() {
  muted = !muted;
  if (ctx && master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}
