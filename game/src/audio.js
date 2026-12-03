// Compound Quest — synthesised sound effects.
// Every sound is a short WebAudio oscillator phrase: no audio files, no
// network, and nothing to load. Audio starts only after the player's first
// gesture, so the page never tries to play before it is allowed to.

let context = null;
let muted = false;

export function ensureAudio() {
  if (context === null) {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, at, dur, type, gain) {
  if (context === null || muted) return;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, context.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, context.currentTime + at + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + at + dur);
  osc.connect(amp);
  amp.connect(context.destination);
  osc.start(context.currentTime + at);
  osc.stop(context.currentTime + at + dur + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, 'sine', 0.12);
}

export function playPick() {
  tone(440, 0, 0.08, 'triangle', 0.14);
  tone(660, 0.05, 0.08, 'triangle', 0.1);
}

export function playCorrect() {
  tone(523.25, 0, 0.12, 'triangle', 0.16);
  tone(659.25, 0.09, 0.12, 'triangle', 0.16);
  tone(783.99, 0.18, 0.2, 'triangle', 0.18);
}

export function playWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.08);
  tone(147, 0.1, 0.28, 'sawtooth', 0.08);
}

export function playTick() {
  tone(880, 0, 0.05, 'square', 0.05);
}

export function playWin() {
  tone(523.25, 0, 0.14, 'triangle', 0.16);
  tone(659.25, 0.12, 0.14, 'triangle', 0.16);
  tone(783.99, 0.24, 0.14, 'triangle', 0.16);
  tone(1046.5, 0.36, 0.3, 'triangle', 0.18);
}
