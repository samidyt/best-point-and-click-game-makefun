// Sound: a tiny WebAudio synth — no audio files, nothing fetched. Every
// sound is a few oscillators, made up on the spot. Audio starts only after
// the player's first click, as browsers require.

let ctx = null;

/** Create (or reuse) the audio context. Safe to call before any gesture. */
function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

/** Unlock audio on the first pointer gesture. */
export function unlockAudio() {
  const ac = audio();
  if (ac && ac.state === "suspended") ac.resume().catch(() => {});
}

/** One short note: frequency, when to start, how long, how loud. */
function note(freq, delay, length, volume, shape = "sine") {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = shape;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

/** The soft click of choosing something. */
export function blip() {
  note(660, 0, 0.08, 0.08, "triangle");
}

/** Two rising notes for picking an item up. */
export function chime() {
  note(523, 0, 0.18, 0.1);
  note(784, 0.09, 0.28, 0.1);
}

/** A low buzz for a use that does not work. */
export function thud() {
  note(140, 0, 0.22, 0.12, "sawtooth");
}

/** A little fanfare for the lantern lighting. */
export function success() {
  const tune = [523, 659, 784, 1047];
  tune.forEach((freq, i) => note(freq, i * 0.13, 0.4, 0.12));
  note(1319, 0.55, 0.7, 0.08);
}
