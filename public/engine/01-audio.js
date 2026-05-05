// ══════════════════════════════════════════════════════════════════
// engine/01-audio.js
// Audio engine: tone synthesis + BG music scheduler
// ══════════════════════════════════════════════════════════════════
// FOKUS PENGEMBANGAN: BG music — ubah MELODY / BEAT_SEC / BG_MAX_LOOPS
// BG music PLAY di: splash enter, start screen, teach screen (saat idle)
// BG music STOP di: saat game aktif (Level 1/2/3)
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { PIANO_WHITE_FREQS, PIANO_BLACK_FREQS, PIANO_TOTAL_WHITE, PIANO_BLACK_SLOTS } = MKE;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
MKE.audioCtx = audioCtx;

MKE.resumeAudio = function() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
};

// ══ SHARED REVERB ══════════════════════════════════════════════════
let _sharedReverb = null;
function sharedReverb() {
  if (_sharedReverb) return _sharedReverb;
  const sr = audioCtx.sampleRate;
  const len = Math.floor(sr * 2.8);
  const buf = audioCtx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const env = i < sr * 0.08
        ? Math.pow(1 - i / (sr * 0.08), 0.5)
        : Math.pow(1 - (i - sr * 0.08) / (len - sr * 0.08), 2.8);
      d[i] = (Math.random() * 2 - 1) * env;
    }
  }
  const conv = audioCtx.createConvolver();
  conv.buffer = buf;
  const revGain = audioCtx.createGain();
  revGain.gain.setValueAtTime(0.32, audioCtx.currentTime);
  conv.connect(revGain);
  revGain.connect(audioCtx.destination);
  _sharedReverb = conv;
  return _sharedReverb;
}

// ══ BASIC TONE ═════════════════════════════════════════════════════
function playTone(freq, type='sine', dur=.3, vol=.2, delay=0) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  const t = audioCtx.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur);
}

// ══ CLARINET (default untuk nada game) ═════════════════════════════
function playClarinet(freq, dur=1.1, vol=0.22, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.025);
  mg.gain.setValueAtTime(vol, t + dur * 0.7);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  mg.connect(audioCtx.destination);
  [{m:1,a:1},{m:3,a:.55},{m:5,a:.28},{m:7,a:.12},{m:9,a:.05}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ MALLET (untuk reward jingle) ═══════════════════════════════════
function playMallet(freq, dur=0.9, vol=0.22, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.015);
  mg.gain.exponentialRampToValueAtTime(vol*0.35, t + 0.08);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  mg.connect(audioCtx.destination);
  [{m:1,a:1},{m:2,a:.40},{m:3,a:.15},{m:5,a:.06}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ XYLOPHONE (BG music) ═══════════════════════════════════════════
function playXylophone(freq, dur=0.7, vol=0.15, delay=0) {
  const t = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol, t);
  wet.gain.setValueAtTime(vol * 0.45, t);
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(1, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.4, t + 0.07);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(dry); env.connect(wet);
  [{m:1,a:1},{m:2,a:.35},{m:3,a:.20},{m:4.2,a:.10}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(env);
    o.start(t); o.stop(t + dur);
  });
}

// ══ PIANO ══════════════════════════════════════════════════════════
// Attack cepat + decay exponential — karakter perkusif
function playPiano(freq, dur=1.2, vol=0.22, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.008);   // attack sangat cepat
  mg.gain.exponentialRampToValueAtTime(vol * 0.6, t + 0.12);
  mg.gain.exponentialRampToValueAtTime(vol * 0.3, t + dur * 0.5);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  mg.connect(audioCtx.destination);
  // Piano punya harmonics 1,2,3,4,5 dengan volume turun cepat
  [{m:1,a:1},{m:2,a:.50},{m:3,a:.25},{m:4,a:.12},{m:5,a:.05}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ FLUTE ══════════════════════════════════════════════════════════
// Lembut, mostly fundamental, sedikit noise "breath"
function playFlute(freq, dur=1.2, vol=0.20, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.06);    // slow attack (embouchure)
  mg.gain.setValueAtTime(vol, t + dur * 0.75);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  mg.connect(audioCtx.destination);
  // Fundamental dominan + sedikit 2nd harmonic (airy quality)
  [{m:1,a:1},{m:2,a:.18},{m:3,a:.06}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    // Slight vibrato pada fundamental
    if (m === 1) {
      o.frequency.setValueAtTime(freq, t + 0.15);
      o.frequency.linearRampToValueAtTime(freq * 1.004, t + 0.35);
      o.frequency.linearRampToValueAtTime(freq * 0.997, t + 0.55);
      o.frequency.linearRampToValueAtTime(freq * 1.003, t + 0.75);
    }
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
  // Breath noise (filtered white noise singkat di awal)
  const bufSr = audioCtx.sampleRate;
  const bufLen = Math.floor(bufSr * 0.06);
  const noiseBuffer = audioCtx.createBuffer(1, bufLen, bufSr);
  const nd = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) nd[i] = (Math.random()*2-1) * (1 - i/bufLen);
  const ns = audioCtx.createBufferSource();
  ns.buffer = noiseBuffer;
  const nf = audioCtx.createBiquadFilter();
  nf.type = 'bandpass'; nf.frequency.value = freq * 2; nf.Q.value = 2;
  const ng = audioCtx.createGain();
  ng.gain.setValueAtTime(vol * 0.06, t);
  ns.connect(nf); nf.connect(ng); ng.connect(audioCtx.destination);
  ns.start(t); ns.stop(t + 0.06);
}

// ══ VIOLIN ═════════════════════════════════════════════════════════
// Gesek: sawtooth-based, bow attack lambat, bright harmonics
function playViolin(freq, dur=1.1, vol=0.18, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.08);   // bow attack
  mg.gain.setValueAtTime(vol, t + dur * 0.8);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  mg.connect(audioCtx.destination);
  // Sawtooth-style: harmonics 1-6 turun linear
  [{m:1,a:1},{m:2,a:.55},{m:3,a:.38},{m:4,a:.20},{m:5,a:.12},{m:6,a:.07}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ TRUMPET ════════════════════════════════════════════════════════
// Bright, brassy: strong even+odd harmonics, cepat attack
function playTrumpet(freq, dur=0.9, vol=0.20, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.02);
  mg.gain.setValueAtTime(vol, t + dur * 0.75);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  // Sedikit distorsi brassy via overdrive filter
  const bpf = audioCtx.createBiquadFilter();
  bpf.type = 'peaking'; bpf.frequency.value = freq * 3;
  bpf.Q.value = 2; bpf.gain.value = 6;
  mg.connect(bpf); bpf.connect(audioCtx.destination);
  [{m:1,a:1},{m:2,a:.70},{m:3,a:.50},{m:4,a:.35},{m:5,a:.20},{m:6,a:.12}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ ORGAN ══════════════════════════════════════════════════════════
// Hammond-style: drawbar harmonics, steady sustain, instant off
function playOrgan(freq, dur=1.0, vol=0.18, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(vol, t);        // organ: langsung on, tidak ada attack
  mg.gain.setValueAtTime(vol, t + dur - 0.01);
  mg.gain.linearRampToValueAtTime(0, t + dur);  // langsung off (no decay)
  mg.connect(audioCtx.destination);
  // Hammond drawbar: 16',8',5⅓',4',2⅔',2',1⅗',1⅓',1'
  [{m:0.5,a:.4},{m:1,a:1},{m:1.5,a:.6},{m:2,a:.7},{m:3,a:.5},{m:4,a:.4},{m:5,a:.2},{m:6,a:.15},{m:8,a:.1}]
    .forEach(({m,a}) => {
      const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
      g2.gain.setValueAtTime(a * 0.25, t);  // scale down karena banyak oscillator
      o.connect(g2); g2.connect(mg);
      o.start(t); o.stop(t + dur);
    });
}

// ══ GUITAR ═════════════════════════════════════════════════════════
// Petik: Karplus-Strong approximation, medium decay
function playGuitar(freq, dur=1.3, vol=0.22, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  // Approx Karplus-Strong: noise burst → low-pass → decay
  const bufSr = audioCtx.sampleRate;
  // Fundamental via harmonic series dengan attack cepat dan decay medium
  const mg = audioCtx.createGain();
  mg.gain.setValueAtTime(0, t);
  mg.gain.linearRampToValueAtTime(vol, t + 0.005);   // pluck: instant
  mg.gain.exponentialRampToValueAtTime(vol * 0.5, t + 0.15);
  mg.gain.exponentialRampToValueAtTime(0.001, t + dur);
  const lpf = audioCtx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(freq * 8, t);
  lpf.frequency.exponentialRampToValueAtTime(freq * 3, t + dur);
  mg.connect(lpf); lpf.connect(audioCtx.destination);
  [{m:1,a:1},{m:2,a:.45},{m:3,a:.22},{m:4,a:.10},{m:5,a:.05}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(mg);
    o.start(t); o.stop(t + dur);
  });
}

// ══ HARP ═══════════════════════════════════════════════════════════
// Petik + reverb wet: mallet character dengan tail panjang
function playHarp(freq, dur=1.6, vol=0.20, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol * 0.5, t);
  wet.gain.setValueAtTime(vol * 0.6, t);
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(1, t + 0.01);   // pluck
  env.gain.exponentialRampToValueAtTime(0.4, t + 0.2);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(dry); env.connect(wet);
  [{m:1,a:1},{m:2,a:.40},{m:3,a:.18},{m:4.1,a:.08}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(env);
    o.start(t); o.stop(t + dur);
  });
}

// ══ BELL ═══════════════════════════════════════════════════════════
// Metallic: inharmonic partials (Chowning bell formula), long decay + reverb
function playBell(freq, dur=2.5, vol=0.18, delay=0) {
  MKE.resumeAudio();
  const t = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol * 0.55, t);
  wet.gain.setValueAtTime(vol * 0.55, t);
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(1, t + 0.004);  // instant attack
  env.gain.exponentialRampToValueAtTime(0.001, t + dur);
  env.connect(dry); env.connect(wet);
  // Bell inharmonic partials (Chowning 1973 approximation)
  [{m:1,a:1},{m:2.76,a:.67},{m:5.4,a:.45},{m:8.93,a:.25},{m:13.34,a:.10}].forEach(({m,a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq*m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(env);
    o.start(t); o.stop(t + dur + 0.1);
  });
}

// ══ INSTRUMENT DISPATCH ════════════════════════════════════════════
// Dipanggil oleh playNoteIdx & playBlackNoteIdx.
// Membaca CFG.instrument untuk pilih synth yang tepat.
// Kalau instrument tidak dikenali → fallback ke clarinet.
//
// VALID_INSTRUMENTS didefinisikan di 00-core.js agar tersedia global.
// Synth durasi tiap instrumen:
//   piano/guitar/harp/bell → lebih panjang  (sustain)
//   trumpet/organ          → medium
//   clarinet/flute/violin  → medium-long
//   mallet                 → pendek (perkusif)
const INST_DUR = {
  clarinet:0.9, piano:1.1, flute:1.1, violin:1.0,
  trumpet:0.8,  organ:1.0, guitar:1.2, harp:1.4, bell:2.0, mallet:0.8,
};
const INST_VOL = {
  clarinet:0.22, piano:0.22, flute:0.20, violin:0.18,
  trumpet:0.20,  organ:0.18, guitar:0.22, harp:0.20, bell:0.18, mallet:0.22,
};
function dispatchInstrument(freq, durOverride, volOverride, delay) {
  const inst = (MKE.CFG && MKE.CFG.instrument) || 'clarinet';
  const dur = durOverride || INST_DUR[inst] || 0.9;
  const vol = volOverride || INST_VOL[inst] || 0.22;
  switch (inst) {
    case 'piano':   playPiano(freq, dur, vol, delay);   break;
    case 'flute':   playFlute(freq, dur, vol, delay);   break;
    case 'violin':  playViolin(freq, dur, vol, delay);  break;
    case 'trumpet': playTrumpet(freq, dur, vol, delay); break;
    case 'organ':   playOrgan(freq, dur, vol, delay);   break;
    case 'guitar':  playGuitar(freq, dur, vol, delay);  break;
    case 'harp':    playHarp(freq, dur, vol, delay);    break;
    case 'bell':    playBell(freq, dur, vol, delay);    break;
    case 'mallet':  playMallet(freq, dur, vol, delay);  break;
    default:        playClarinet(freq, dur, vol, delay); break;
  }
}

// ══ PUBLIC: play note by piano index ═══════════════════════════════
MKE.playNoteIdx = function(idx, delay=0) {
  if (idx < 0) return;
  MKE.resumeAudio();
  const freq = PIANO_WHITE_FREQS[Math.max(0, Math.min(PIANO_TOTAL_WHITE-1, idx))];
  dispatchInstrument(freq, null, null, delay);
};
MKE.playBlackNoteIdx = function(bi, delay=0) {
  if (bi < 0) return;
  MKE.resumeAudio();
  const freq = PIANO_BLACK_FREQS[Math.max(0, Math.min(PIANO_BLACK_SLOTS.length-1, bi))];
  // Black keys sedikit lebih pendek / pelan (tetap proporsional dengan instrumen)
  const inst = (MKE.CFG && MKE.CFG.instrument) || 'clarinet';
  const dur = (INST_DUR[inst] || 0.9) * 0.85;
  const vol = (INST_VOL[inst] || 0.22) * 0.88;
  dispatchInstrument(freq, dur, vol, delay);
};

MKE.playWrong = function() {
  const ac = audioCtx;
  const now = ac.currentTime;

  // Wah-wah-wahhh
  [[440,0],[330,.22],[220,.44]].forEach(([freq, delay]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    const filt = ac.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(600, now + delay);
    filt.frequency.exponentialRampToValueAtTime(200, now + delay + .18);
    filt.Q.value = 3;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, now + delay);
    o.frequency.exponentialRampToValueAtTime(freq * .85, now + delay + .18);
    g.gain.setValueAtTime(.18, now + delay);
    g.gain.exponentialRampToValueAtTime(.001, now + delay + .22);
    o.connect(filt); filt.connect(g); g.connect(ac.destination);
    o.start(now + delay); o.stop(now + delay + .25);
  });

  // Boing (mulai setelah wah-wah selesai ~0.68s)
  const bo = ac.createOscillator(), bg = ac.createGain();
  bo.type = 'sine';
  bo.frequency.setValueAtTime(120, now + .68);
  bo.frequency.exponentialRampToValueAtTime(800, now + .76);
  bo.frequency.exponentialRampToValueAtTime(180, now + 1.03);
  bo.frequency.exponentialRampToValueAtTime(500, now + 1.18);
  bo.frequency.exponentialRampToValueAtTime(220, now + 1.33);
  bg.gain.setValueAtTime(.24, now + .68);
  bg.gain.exponentialRampToValueAtTime(.001, now + 1.43);
  bo.connect(bg); bg.connect(ac.destination);
  bo.start(now + .68); bo.stop(now + 1.45);
};

// Bell sparkle — note utama + shimmer oktaf + sparkle burst di atas
// Tidak ada interval melodi → aman untuk tangga nada apapun
MKE.playCorrectJingle = function(rootFreq) {
  const ac  = audioCtx;
  const now = ac.currentTime;

  // Note utama + harmonic ring (root, oktaf, 2 oktaf) — decay panjang
  [[rootFreq, .28],[rootFreq*2, .14],[rootFreq*4, .06]].forEach(([freq, vol]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(vol, now + .03);
    g.gain.exponentialRampToValueAtTime(.001, now + .9);
    o.connect(g); g.connect(ac.destination);
    o.start(now); o.stop(now + 1.0);
  });

  // Sparkle burst — 3 ketuk noise singkat di frekuensi tinggi, makin cepat menghilang
  [rootFreq*3, rootFreq*3.5, rootFreq*4.2].forEach((freq, i) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, now + i * .045);
    g.gain.setValueAtTime(.10, now + i * .045);
    g.gain.exponentialRampToValueAtTime(.001, now + i * .045 + .15);
    o.connect(g); g.connect(ac.destination);
    o.start(now + i * .045);
    o.stop(now + i * .045 + .18);
  });
};
MKE.playCountdownBeep = function(n) {
  playTone(n === 0 ? 880 : 400, 'square', .12, .14);
  if (n === 0) {
    playTone(1100, 'square', .09, .08, .1);
    playTone(1320, 'square', .12, .08, .2);
  }
};
MKE.playStartFanfare = function() {
  [392,523,659,784].forEach((f,i) => playTone(f, 'square', .10, .14, i*.09));
};
MKE.playEndFanfare = function(good) {
  if (good) [523,659,784,1047].forEach((f,i) => playTone(f, 'triangle', .16, .14, i*.09));
  else      [440,392,349,330].forEach((f,i) => playTone(f, 'triangle', .16, .10, i*.11));
};
MKE.playUrgentTick = function() { playTone(680, 'square', .05, .05); };
MKE.playRewardJingle = function() {
  MKE.resumeAudio();
  [[392,0],[523,.12],[659,.24],[784,.36],[659,.5],[784,.62],[1047,.74]].forEach(([f,d]) => {
    playMallet(f, 0.5, 0.22, d);
  });
};

// ══════════════════════════════════════════════════════════════════
// BG MUSIC SCHEDULER
// ══════════════════════════════════════════════════════════════════
// FOKUS PENGEMBANGAN: ubah MELODY, BEAT_SEC, BG_MAX_LOOPS
// Logic: muter max BG_MAX_LOOPS kali lalu berhenti sendiri.
// startBgMusic() di: splash enter, startScreen, teachScreen
// stopBgMusic()  di: initGame (semua level)
// ══════════════════════════════════════════════════════════════════
const XFREQS = {
  'G4':392.00, 'A4':440.00, 'B4':493.88,
  'C5':523.25, 'D5':587.33, 'E5':659.25,
  'F5':698.46, 'G5':783.99, 'C6':1046.50
};
const T3 = 1/3;
// Default melody — Hot Cross Buns style, bisa di-override via CFG.bgMelody
const MELODY = (MKE.CFG.bgMelody) || [
  ['G4',1],['C5',1],['D5',1],['E5',1],
  ['D5',1],['G5',T3],[null,T3],['G5',T3],['G5',1],['G5',1],
  ['E5',1],['C5',1],['D5',1],['E5',1],
  ['D5',1],['G4',T3],[null,T3],['G4',T3],['G4',1],['G4',1],
  ['C5',2],['C6',2],
];
const BEAT_SEC     = MKE.CFG.bgBeatSec     || 0.52;
const BG_MAX_LOOPS = MKE.CFG.bgMaxLoops    || 2;

let bgMusicActive = false;
let bgMelodyStep  = 0;
let bgLoopCount   = 0;
let nextXylTime   = 0;
let scheduleInterval = null;
const LOOKAHEAD   = 0.30;
const SCHEDULE_MS = 50;

function scheduleLoop() {
  if (!bgMusicActive) return;
  while (nextXylTime < audioCtx.currentTime + LOOKAHEAD) {
    const [note, beats] = MELODY[bgMelodyStep];
    const delay = Math.max(0, nextXylTime - audioCtx.currentTime);
    if (note !== null) {
      const dur = beats * BEAT_SEC * (beats < 0.5 ? 0.40 : 0.85);
      playXylophone(XFREQS[note], dur, 0.13, delay);
    }
    bgMelodyStep = (bgMelodyStep + 1) % MELODY.length;
    if (bgMelodyStep === 0) {
      bgLoopCount++;
      if (bgLoopCount >= BG_MAX_LOOPS) { MKE.stopBgMusic(); return; }
    }
    nextXylTime += beats * BEAT_SEC;
  }
}

MKE.startBgMusic = function() {
  if (bgMusicActive) return;
  if (!MKE.CFG.features.bgMusic) return;
  bgMusicActive = true;
  bgMelodyStep = 0;
  bgLoopCount = 0;
  MKE.resumeAudio();
  sharedReverb();  // pre-build
  nextXylTime = audioCtx.currentTime + 0.08;
  scheduleLoop();
  scheduleInterval = setInterval(scheduleLoop, SCHEDULE_MS);
};

MKE.stopBgMusic = function() {
  bgMusicActive = false;
  if (scheduleInterval) { clearInterval(scheduleInterval); scheduleInterval = null; }
};

console.log('[MKE] 01-audio loaded.');
})();
