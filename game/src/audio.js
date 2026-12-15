// Tiny Web Audio sound effects: a bright chime for a find, a low buzz for
// a mistake, a small arpeggio for a finished set. No audio files.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) context = new AC();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, start, duration, type = 'sine', gain = 0.12) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration);
  }

  return {
    unlock() {
      ensure();
    },
    setMuted(value) {
      muted = value;
    },
    found(streak = 1) {
      tone(660 + streak * 60, 0, 0.14);
      tone(990 + streak * 60, 0.07, 0.18);
    },
    wrong() {
      tone(160, 0, 0.2, 'square', 0.07);
    },
    hint() {
      tone(520, 0, 0.12);
      tone(780, 0.09, 0.16);
    },
    complete() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.1, 0.22));
    },
    fail() {
      [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.12, 0.24, 'triangle'));
    },
    click() {
      tone(440, 0, 0.06);
    },
  };
}
