// Tiny Web Audio sound effects for Night Market Hunt: a find chime that
// rises with the streak, a wrong-click buzz, a hint sparkle, a completion
// arpeggio and a soft fail phrase. Everything is synthesised — no audio
// files, no network — and the context is only created after a user gesture.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (typeof AudioContext === 'undefined') return null;
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, duration, type = 'sine', volume = 0.12, delay = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    get muted() { return muted; },
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playFind(streak) {
      const base = 520 + streak * 90;
      tone(base, 0.12, 'sine', 0.14);
      tone(base * 1.5, 0.16, 'sine', 0.1, 0.06);
    },
    playWrong() {
      tone(165, 0.22, 'sawtooth', 0.07, 0, 90);
    },
    playHint() {
      tone(880, 0.12, 'triangle', 0.1);
      tone(1174, 0.15, 'triangle', 0.08, 0.08);
    },
    playComplete() {
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.2, 'triangle', 0.12, i * 0.09));
    },
    playFail() {
      [392, 330, 262].forEach((freq, i) => tone(freq, 0.24, 'triangle', 0.1, i * 0.13));
    },
  };
}
