// Sound: four small synthesized tones — a click, the ferry bell, the lamp
// catching, and the soft two-note ledger chime that marks a memory being
// written down. WebAudio starts lazily after the first gesture and every
// call is guarded, so the game plays silently anywhere audio is missing.

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}

export function playClickTone() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playBellTone() {
  tone(880, 0.9, 'sine', 0.2);
  tone(1318, 0.7, 'sine', 0.1, 0.02);
  tone(880, 0.9, 'sine', 0.16, 0.45);
}

export function playLampTone() {
  tone(240, 0.25, 'sawtooth', 0.05);
  tone(523, 0.5, 'sine', 0.14, 0.08);
  tone(784, 0.6, 'sine', 0.1, 0.16);
}

export function playLedgerTone() {
  tone(659, 0.18, 'sine', 0.12);
  tone(880, 0.3, 'sine', 0.12, 0.12);
}

export function playSoundFor(name) {
  if (name === 'bell') playBellTone();
  else if (name === 'lamp') playLampTone();
  else if (name === 'ledger') playLedgerTone();
  else if (name === 'click') playClickTone();
}

let audioContext = null;
let muted = false;

function ensureContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    return audioContext;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainPeak, delaySec = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Audio is decoration; silence is always acceptable.
  }
}
