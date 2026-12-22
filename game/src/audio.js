// Tiny WebAudio sound effects, synthesized so the game needs no audio files.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  dial() { tone(420, 0.05, 'square', 0.03); tone(840, 0.04, 'square', 0.02, 0.03); },
  key() { tone(980, 0.07, 'triangle', 0.06); },
  pickup() { tone(523, 0.1, 'sine', 0.07); tone(784, 0.14, 'sine', 0.07, 0.08); },
  unlock() { tone(392, 0.12, 'triangle', 0.09); tone(587, 0.12, 'triangle', 0.09, 0.1); tone(880, 0.22, 'triangle', 0.09, 0.2); },
  denied() { tone(180, 0.18, 'sawtooth', 0.05, 0, 120); },
  power() { tone(110, 0.4, 'sawtooth', 0.04, 0, 220); tone(880, 0.2, 'sine', 0.05, 0.25); },
  creak() { tone(90, 0.5, 'sawtooth', 0.04, 0, 160); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.14)); },
};
