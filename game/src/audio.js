// All sound is synthesised with WebAudio: no audio files, no network. Clicks blip, pickups
// chime, the mailbox clunks open, stamping sparkles, and the crane's flight gets a little
// arpeggio. Everything is created lazily on the first user gesture (browsers block audio
// before one) and guarded so a missing AudioContext never breaks play. M mutes.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.45;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx) return;
    try {
      const t = ctx.currentTime + when;
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slideTo > 0) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch {
      // Sound is garnish; never let it break the game.
    }
  }

  function thud(dur, vol) {
    if (!ctx) return;
    try {
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = vol;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start();
    } catch {
      // Sound is garnish; never let it break the game.
    }
  }

  return {
    ensure,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.45;
      return muted;
    },
    /** A soft click for any hotspot press. */
    click() {
      tone(740, 0.07, 'sine', 0.2);
    },
    /** Two-note chime when an item lands in the inventory. */
    pickup() {
      tone(880, 0.14, 'sine', 0.25);
      tone(1174, 0.2, 'sine', 0.25, 0.09);
    },
    /** A low clunk when the brass key turns in the mailbox. */
    unlock() {
      thud(0.16, 0.35);
      tone(180, 0.22, 'triangle', 0.3, 0.05);
      tone(262, 0.18, 'triangle', 0.2, 0.14);
    },
    /** A bright sparkle when the stamp lands on the letter. */
    stamp() {
      tone(1568, 0.1, 'sine', 0.22);
      tone(2093, 0.16, 'sine', 0.2, 0.07);
      thud(0.08, 0.2);
    },
    /** The crane's flight: a rising arpeggio, then a warm landing chord. */
    flight() {
      tone(523, 0.16, 'sine', 0.25);
      tone(659, 0.16, 'sine', 0.25, 0.11);
      tone(784, 0.16, 'sine', 0.25, 0.22);
      tone(1046, 0.4, 'sine', 0.28, 0.33);
      tone(1318, 0.5, 'sine', 0.18, 0.45);
    },
    /** A sleepy two-note meow for Miso the cat. */
    meow() {
      tone(620, 0.22, 'sine', 0.18, 0, 880);
      tone(740, 0.3, 'sine', 0.15, 0.2, 520);
    },
    /** A dull knock for a wrong combination. */
    wrong() {
      tone(220, 0.12, 'square', 0.1);
      tone(196, 0.16, 'square', 0.1, 0.1);
    },
  };
}
