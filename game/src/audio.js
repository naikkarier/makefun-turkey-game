// Tiny WebAudio synth: every sound the game makes is a few oscillators and a
// noise burst, built when the player first interacts, so the game ships no
// audio files at all.

export function makeAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, dur, type, volume, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function noise(dur, volume, lowpass) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.16, 620);
    },
    land() {
      noise(0.08, 0.1, 500);
    },
    corn() {
      tone(880, 0.1, 'triangle', 0.16);
      tone(1320, 0.14, 'triangle', 0.12);
    },
    pie() {
      tone(660, 0.1, 'triangle', 0.16);
      tone(880, 0.1, 'triangle', 0.16);
      tone(1100, 0.16, 'triangle', 0.14);
    },
    hit() {
      noise(0.22, 0.3, 900);
      tone(140, 0.25, 'sawtooth', 0.18, 70);
    },
    spotted() {
      tone(520, 0.12, 'square', 0.1, 780);
    },
    caught() {
      tone(420, 0.3, 'sawtooth', 0.18, 180);
      tone(210, 0.5, 'sawtooth', 0.16, 90);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.22, 'triangle', 0.18), i * 110);
      });
    },
    click() {
      tone(600, 0.06, 'sine', 0.12);
    },
  };
}
