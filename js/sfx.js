/* Bramblewick — tiny WebAudio synth. No audio assets; everything is generated. */
const Sfx = (() => {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slide) {
    const a = ac(); if (!a || muted) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, low) {
    const a = ac(); if (!a || muted) return;
    const t = a.currentTime;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = a.createGain(); g.gain.value = vol || 0.15;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  }

  // ±8% pitch variance so frequently-repeated blips don't grate.
  const pv = () => 0.92 + Math.random() * 0.16;

  const fx = {
    click:  () => tone(660, 0.06, 'square', 0.05),
    coin:   () => { tone(880, 0.07, 'square', 0.05); setTimeout(() => tone(1320, 0.09, 'square', 0.05), 60); },
    thunk:  () => tone(180 * pv(), 0.1, 'sine', 0.14, 90),
    splat:  () => noise(0.16, 0.16, 700 * pv()),
    shoo:   () => tone(520 * pv(), 0.14, 'triangle', 0.09, 1040),
    honk:   () => { tone(300, 0.12, 'sawtooth', 0.07, 260); },
    nibble: () => tone(240 * pv(), 0.09, 'triangle', 0.1, 180),
    place:  () => { tone(220, 0.08, 'sine', 0.1); setTimeout(() => tone(330, 0.1, 'sine', 0.1), 70); },
    upgrade:() => { [392, 494, 587].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.08), i * 70)); },
    fanfare:() => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.09), i * 130)); },
    sad:    () => { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine', 0.09), i * 160)); },
    boss:   () => { tone(110, 0.5, 'sawtooth', 0.09, 80); noise(0.3, 0.1, 300); },
    bonk:   () => { tone(200, 0.09, 'square', 0.1, 400); setTimeout(() => tone(900, 0.03, 'square', 0.05), 20); },
    pop:    () => tone(500, 0.08, 'triangle', 0.11, 900),
    wavestart: () => { tone(440, 0.13, 'triangle', 0.08); setTimeout(() => tone(660, 0.16, 'triangle', 0.08), 130); },
    woosh:  () => noise(0.25, 0.12, 500),
  };

  // Gentle pentatonic lullaby plucker — the whole soundtrack in 12 lines.
  const seq = [392, 440, 523, 440, 587, 523, 440, 349, 392, 523, 440, 392, 330, 392, 440, 349];
  function musicTick() {
    if (muted) return;
    const n = seq[musicStep % seq.length];
    musicStep++;
    tone(n / 2, 0.5, 'triangle', 0.028);
    if (musicStep % 4 === 0) tone(n / 4, 0.8, 'sine', 0.03);
  }
  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(musicTick, 480);
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    play(name) { if (fx[name]) fx[name](); },
    startMusic, stopMusic,
    setMuted(m) { muted = m; },
    get muted() { return muted; },
    unlock() { ac(); },
  };
})();
