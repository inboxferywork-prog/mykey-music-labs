// ══════════════════════════════════════════════════════════════════
// engine/06-piano.js
// Piano build (26 white + 18 black keys), auto-scroll, mic detection
// ══════════════════════════════════════════════════════════════════
// WARNA TUTS PIANO (classes di .white-key):
//   (tanpa class) = putih normal
//   .active       = ORANYE (start note di Level 1 & 2)
//   .hit          = BIRU (saat ditekan / saat salah: target terungkap)
//   .hit-green    = HIJAU (jawaban benar final)
//   .miss         = MERAH + shake (jawaban salah)
//   .mic-detected = UNGU pulse (terdeteksi dari mic)
//   .sp-pulse     = pulse dengan warna accent (saat spotlight)
//
// Piano label per level:
//   Level 1 & teach : label PENUH (solfege + ABC)
//   Level 2         : hanya ANCHOR key (startIdx) yang berlabel, lainnya titik
//   Level 3         : hanya C4 (MIDDLE_C) yang berlabel
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { PIANO_WHITE_NAMES, PIANO_TOTAL_WHITE, PIANO_BLACK_SLOTS, MIDDLE_C_IDX } = MKE;

MKE.whiteKeys = [];
MKE.gameBlackKeys = [];

function makeKeyLabel(i, mode) {
  const w = document.createElement('div');
  w.classList.add('key-label');
  if (i === MIDDLE_C_IDX) {
    const star = document.createElement('div');
    star.classList.add('middle-c-star-game');
    star.textContent = '★';
    w.appendChild(star);
  }
  const s = document.createElement('div'); s.classList.add('key-solfege');
  const n = document.createElement('div'); n.classList.add('key-note');
  // Override: kalau user matikan label, kosongkan apapun mode-nya
  if (MKE.state.showNoteLabels === false) {
      const noteFull = PIANO_WHITE_NAMES[i] || ''; // contoh: C4, D4
      const noteLetter = noteFull.replace(/[0-9]/g, '');
      const octave = noteFull.match(/[0-9]/)?.[0] || '';

      if (noteLetter === 'C') {
    // tampilkan C + oktav
      s.textContent = `C${octave}`;
      n.textContent = '';

    // khusus C4 → kasih bintang
    if (i === MIDDLE_C_IDX) {
      const star = document.createElement('div');
      star.classList.add('middle-c-star-game');
      star.textContent = '★';
      w.appendChild(star);
    }
  } else {
    // selain C → kosong
    s.textContent = '';
    n.textContent = '';
  }

  } else if (mode === 'dot') {
    s.textContent = '•'; s.style.opacity = '.35'; n.textContent = '';
  } else if (mode === 'lv3') {
    if (i === MIDDLE_C_IDX) {
      s.textContent = MKE.getNoteLabel(MIDDLE_C_IDX);
      n.textContent = '';
    } else { s.textContent = ''; n.textContent = ''; }
  } else {
    // 'full' — default
    s.textContent = MKE.getNoteLabel(i);
    n.textContent = (PIANO_WHITE_NAMES[i] || '').replace(/[0-9]/g,'');
  }
  w.appendChild(s); w.appendChild(n);
  return w;
}
MKE.makeKeyLabel = makeKeyLabel;

MKE.buildPiano = function() {
  const pianoEl = document.getElementById('piano');
  if (!pianoEl) return;
  const wrap = pianoEl.parentElement;
  pianoEl.innerHTML = '';
  MKE.whiteKeys.length = 0;
  MKE.gameBlackKeys.length = 0;

  // Lebar 1 tuts = containerW / 7 (tampil ~7 tuts sekaligus)
  const containerW = wrap.offsetWidth || 380;
  const ww = (containerW - 8) / 7;
  const totalW = 4 + PIANO_TOTAL_WHITE * ww + 4;
  pianoEl.style.width = totalW + 'px';
  wrap.style.overflowX = 'auto';
  wrap.style.webkitOverflowScrolling = 'touch';

  // White keys
  for (let i = 0; i < PIANO_TOTAL_WHITE; i++) {
    const k = document.createElement('div');
    k.classList.add('white-key');
    k.style.left = (4 + i * ww) + 'px';
    k.style.width = (ww - 3) + 'px';
    k.appendChild(makeKeyLabel(i, 'full'));
    k.setAttribute('data-idx', String(i));
    k.addEventListener('pointerdown', e => {
      e.preventDefault();
      const idx = parseInt(k.getAttribute('data-idx'), 10);
      if (!isNaN(idx)) MKE.handleClick(idx);
    });
    pianoEl.appendChild(k);
    MKE.whiteKeys.push(k);
  }

  // Black keys (aktif — bisa diklik untuk main suara, tidak hitung sebagai jawaban)
  PIANO_BLACK_SLOTS.forEach(([l, r, name], bi) => {
    const k = document.createElement('div');
    k.classList.add('black-key');
    const bw = ww * 0.58;
    k.style.left = (4 + r * ww - bw/2) + 'px';
    k.style.width = bw + 'px';
    k.setAttribute('data-bidx', String(bi));
    // Container label internal — diisi oleh refreshPianoLabels saat soal kromatis aktif
    const lbl = document.createElement('div');
    lbl.classList.add('black-key-label');
    k.appendChild(lbl);
    k.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      MKE.handleBlackClick(bi);
    });
    pianoEl.appendChild(k);
    MKE.gameBlackKeys.push(k);
  });
};

MKE.refreshPianoLabels = function() {
  const { currentLevel, startIdx, currentPair } = MKE.state;
  const keys = MKE.whiteKeys;
  keys.forEach((k, i) => {
    const label = k.querySelector('.key-label'); if (!label) return;
    let mode = 'full';
    k.replaceChild(makeKeyLabel(i, mode), label);
  });

  // ── CHROMATIC LABELS untuk black keys ──
  // Strategy: clear semua label hitam dulu, lalu label-kan HANYA yang relevan
  // dengan soal aktif (start/target chromatic). Begitu next soal load, label
  // hitam sebelumnya otomatis hilang.
  if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
    MKE.gameBlackKeys.forEach(k => {
      const lbl = k.querySelector('.black-key-label');
      if (lbl) lbl.textContent = '';
    });
    if (currentPair) {
      // Label start (kalau chromatic): di Level 1 selalu, Level 2/3 tidak
      if (currentPair.startBlack && currentLevel === 1
          && typeof currentPair.startBlackIdx === 'number'
          && MKE.gameBlackKeys[currentPair.startBlackIdx]) {
        const lbl = MKE.gameBlackKeys[currentPair.startBlackIdx].querySelector('.black-key-label');
        if (lbl) lbl.textContent = MKE.getChromaticLabel(currentPair.startTargetName);
      }
      // Label target (kalau chromatic): di Level 1 saja sebagai panduan.
      // Level 2 & 3 sengaja tidak label, biar user belajar identifikasi sendiri.
      if (currentPair.targetBlack && currentLevel === 1
          && typeof currentPair.targetBlackIdx === 'number'
          && MKE.gameBlackKeys[currentPair.targetBlackIdx]) {
        const lbl = MKE.gameBlackKeys[currentPair.targetBlackIdx].querySelector('.black-key-label');
        if (lbl) lbl.textContent = MKE.getChromaticLabel(currentPair.targetName);
      }
    }
  }
};

// Smooth scroll helper
MKE.smoothScrollTo = function(el, targetLeft, duration=900) {
  const startLeft = el.scrollLeft;
  const dist = targetLeft - startLeft;
  if (Math.abs(dist) < 2) return;
  const startTime = performance.now();
  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const e = t < 0.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2) + 1;
    el.scrollLeft = startLeft + dist * e;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
};

// AFTER — hanya scroll jika key tidak terlihat di viewport wrap
MKE.scrollPianoToKey = function(keyIdx) {
  if (keyIdx < 0 || keyIdx >= PIANO_TOTAL_WHITE) return;
  const key = MKE.whiteKeys[keyIdx];
  const pianoEl = document.getElementById('piano');
  const wrap = pianoEl?.parentElement;
  if (!wrap || !key) return;

  const wrapW   = wrap.offsetWidth;
  const scrollL = wrap.scrollLeft;
  const keyL    = key.offsetLeft;
  const keyR    = keyL + key.offsetWidth;

  // Margin: anggap "visible" kalau key masih ada 1 lebar tuts dari tepi
  const margin = key.offsetWidth;
  const visible = keyL >= scrollL + margin && keyR <= scrollL + wrapW - margin;
  if (visible) return;

  MKE.smoothScrollTo(wrap, Math.max(0, keyL + key.offsetWidth/2 - wrapW/2), 700);
};

MKE.scrollPianoToBlackKey = function(bi) {
  if (bi < 0 || bi >= MKE.gameBlackKeys.length) return;
  const key = MKE.gameBlackKeys[bi];
  const pianoEl = document.getElementById('piano');
  const wrap = pianoEl?.parentElement;
  if (!wrap || !key) return;

  const wrapW   = wrap.offsetWidth;
  const scrollL = wrap.scrollLeft;
  const keyL    = key.offsetLeft;
  const keyR    = keyL + key.offsetWidth;

  const margin = key.offsetWidth * 2; // black key lebih kecil, margin lebih longgar
  const visible = keyL >= scrollL + margin && keyR <= scrollL + wrapW - margin;
  if (visible) return;

  MKE.smoothScrollTo(wrap, Math.max(0, keyL + key.offsetWidth/2 - wrapW/2), 700);
};

MKE.handleBlackClick = function(bi) {
  if (!MKE.state.canClick) return;
  MKE.resumeAudio();
  MKE.playBlackNoteIdx(bi);

  const k = MKE.gameBlackKeys[bi];
  const slot = MKE.PIANO_BLACK_SLOTS[bi];
  const noteName = slot ? slot[2] : null;   // e.g. "F#4", "Bb3"

  // ── CHROMATIC MODE OFF (default): cuma play sound + flash ──
  if (!MKE.CFG.features.chromatic) {
    if (k) { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 200); }
    return;
  }

  // ── CHROMATIC MODE ON: forward ke scoring ──
  MKE.handleChromaticClick(noteName, bi);
};

// ══════════════════════════════════════════════════════════════════
// MIC DETECTION — YIN algorithm
// ══════════════════════════════════════════════════════════════════
// Tombol mic: bottom-right, muncul saat game screen aktif
// Saat mic aktif: suara dari mic di-analisis, nada yang terdeteksi
// meng-highlight tuts (warna ungu) DAN men-trigger handleClick jika
// nada match dengan target.
//
// KETENTUAN:
//   - mic off secara default (user klik tombol 🎤 untuk aktifkan)
//   - saat ganti soal, mic di-pause sementara (micPause 2.2s) supaya
//     suara note yang diputar otomatis tidak ke-detect sebagai jawaban
// ══════════════════════════════════════════════════════════════════

const MIC_RMS_THRESHOLD = 0.015;
const MIC_CONFIDENCE    = 0.70;
const MIC_SMOOTH_MS     = 60;
const MIC_HOLD_MS       = 350;
const MIC_CENTS_TOL     = 80;

let micStream = null;
let micAudioCtx = null;
let micAnalyser = null;
let micSource = null;
let micActive = false;
let micRafId = null;
let micLastKeyIdx = -1;
let micHoldTimer = null;
let micStableCount = 0;
let micStableIdx = -1;
let micCooldown = false;

// ── Tap Hint Banner ───────────────────────────────────────────────
// Dua kondisi pemicu banner:
//   [A] Tuts ungu sudah muncul (terdeteksi) tapi belum ada jawaban
//       → timer mulai di highlightMicKey(), delay TAP_HINT_DELAY
//   [B] Mic aktif tapi YIN tidak mendeteksi nada sama sekali (suara
//       ruangan/noise) — tidak ada ungu, user sudah coba tapi frustasi
//       → timer mulai di _startNoDetectTimer(), delay NO_DETECT_DELAY
const TAP_HINT_DELAY   = 2500;  // ms — kondisi A: sudah ada ungu
const NO_DETECT_DELAY  = 5000;  // ms — kondisi B: sama sekali tidak terdeteksi
let _tapHintTimer      = null;
let _tapHintVisible    = false;
let _noDetectTimer     = null;

// Mulai countdown kondisi B — dipanggil saat mic aktif & soal baru dimuat.
// Di-cancel otomatis jika tuts ungu muncul (kondisi A yang lebih cepat ambil alih).
function _startNoDetectTimer() {
  if (_noDetectTimer) { clearTimeout(_noDetectTimer); _noDetectTimer = null; }
  _noDetectTimer = setTimeout(() => {
    _noDetectTimer = null;
    // Hanya tampil kalau: mic masih aktif, belum ada ungu, game masih bisa diklik
    if (micActive && micLastKeyIdx < 0 && MKE.state.canClick && !_tapHintVisible) {
      _showTapHint();
    }
  }, NO_DETECT_DELAY);
}
function _cancelNoDetectTimer() {
  if (_noDetectTimer) { clearTimeout(_noDetectTimer); _noDetectTimer = null; }
}

let _tapHintRaf = null;  // RAF untuk update posisi ring mengikuti scroll

function _showTapHint() {
  if (_tapHintVisible) return;
  const wrap = document.getElementById('pianoWrap');
  if (!wrap) return;
  if (document.getElementById('mkeTapHint')) return;

  _tapHintVisible = true;

  // ── Inject keyframes + ring style sekali saja ─────────────────
  if (!document.getElementById('mkeTapHintStyle')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'mkeTapHintStyle';
    styleEl.textContent = [
      '@keyframes mkeTapHintIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}',
      '@keyframes mkeTapRing{0%,100%{border-color:rgba(167,139,250,.9);box-shadow:0 0 0 0 rgba(167,139,250,.5)}',
      '50%{border-color:#fff;box-shadow:0 0 0 4px rgba(167,139,250,.0)}}',
      '@keyframes mkeTapLabel{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-2px)}}',
    ].join('');
    document.head.appendChild(styleEl);
  }

  // ── Banner: position:fixed agar tidak ikut scroll pianoWrap ───
  const wRect = wrap.getBoundingClientRect();
  const banner = document.createElement('div');
  banner.id = 'mkeTapHint';
  banner.style.cssText = [
    'position:fixed',
    `top:${Math.round(wRect.top - 46)}px`,
    `left:${Math.round(wRect.left)}px`,
    `width:${Math.round(wRect.width)}px`,
    'z-index:150',
    'display:flex','align-items:center','gap:8px',
    'padding:7px 10px',
    'background:rgba(15,10,60,0.88)',
    'border:1px solid rgba(167,139,250,0.45)',
    'border-radius:10px',
    'animation:mkeTapHintIn .35s cubic-bezier(.34,1.4,.64,1)',
    'pointer-events:auto',
  ].join(';');

  banner.innerHTML = `
    <div style="width:26px;height:26px;flex-shrink:0;background:rgba(124,58,237,.35);
      border:1px solid rgba(167,139,250,.5);border-radius:6px;
      display:flex;align-items:center;justify-content:center;font-size:13px;">🎤</div>
    <div style="flex:1;line-height:1.35;">
      <div style="font-size:11px;font-weight:600;color:#c4b5fd;">Mic kurang jelas — coba tekan langsung</div>
      <div style="font-size:10px;color:#a5b4fc;opacity:.85;">Ketuk tuts yang ditandai di bawah</div>
    </div>
    <div id="mkeTapHintClose"
      style="font-size:16px;color:#9ca3af;cursor:pointer;padding:2px 6px;line-height:1;flex-shrink:0;">×</div>
  `;
  document.body.appendChild(banner);

  document.getElementById('mkeTapHintClose')?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    _hideTapHint();
  });

  // ── Ring + label "Tap di sini" di tuts target ─────────────────
  _spawnTapRing();
}

function _spawnTapRing() {
  document.getElementById('mkeTapRing')?.remove();
  document.getElementById('mkeTapRingLabel')?.remove();
  if (_tapHintRaf) { cancelAnimationFrame(_tapHintRaf); _tapHintRaf = null; }

  const targetKey = MKE.whiteKeys[MKE.state.targetIdx];
  if (!targetKey) return;

  // Ring border berkedip di atas tuts target
  const ring = document.createElement('div');
  ring.id = 'mkeTapRing';
  ring.style.cssText = [
    'position:fixed',
    'z-index:148',
    'pointer-events:none',
    'border-radius:4px 4px 6px 6px',
    'border:2px solid rgba(167,139,250,.9)',
    'animation:mkeTapRing 1s ease-in-out infinite',
    'box-sizing:border-box',
  ].join(';');
  document.body.appendChild(ring);

  // Label "Tap di sini" di atas ring
  const lbl = document.createElement('div');
  lbl.id = 'mkeTapRingLabel';
  lbl.textContent = '👆 Tap di sini';
  lbl.style.cssText = [
    'position:fixed',
    'z-index:150',
    'pointer-events:none',
    'font-size:10px',
    'font-weight:700',
    'color:#fff',
    'background:rgba(124,58,237,.92)',
    'padding:2px 7px',
    'border-radius:20px',
    'white-space:nowrap',
    'transform:translateX(-50%)',
    'animation:mkeTapLabel 1s ease-in-out infinite',
  ].join(';');
  document.body.appendChild(lbl);

  // Update posisi ring + label setiap frame agar ikut scroll piano
  function _updateRingPos() {
    if (!_tapHintVisible) return;
    const key = MKE.whiteKeys[MKE.state.targetIdx];
    if (!key) { _tapHintRaf = requestAnimationFrame(_updateRingPos); return; }
    const kr = key.getBoundingClientRect();
    if (kr.width === 0) { _tapHintRaf = requestAnimationFrame(_updateRingPos); return; }

    ring.style.top    = Math.round(kr.top)    + 'px';
    ring.style.left   = Math.round(kr.left)   + 'px';
    ring.style.width  = Math.round(kr.width)  + 'px';
    ring.style.height = Math.round(kr.height) + 'px';

    lbl.style.top  = Math.round(kr.top - 20) + 'px';
    lbl.style.left = Math.round(kr.left + kr.width / 2) + 'px';

    _tapHintRaf = requestAnimationFrame(_updateRingPos);
  }
  _updateRingPos();
}

function _hideTapHint() {
  _tapHintVisible = false;
  if (_tapHintTimer) { clearTimeout(_tapHintTimer); _tapHintTimer = null; }
  if (_tapHintRaf)   { cancelAnimationFrame(_tapHintRaf); _tapHintRaf = null; }
  _cancelNoDetectTimer();
  document.getElementById('mkeTapHint')?.remove();
  document.getElementById('mkeTapRing')?.remove();
  document.getElementById('mkeTapRingLabel')?.remove();
}
// ─────────────────────────────────────────────────────────────────

// Ekspos ke namespace MKE agar bisa dipanggil dari modul lain (misal 09-game.js)
MKE.showTapHint = _showTapHint;
MKE.hideTapHint = _hideTapHint;

MKE.micActive = () => micActive;
MKE.micPause = function(ms) {
  if (!micActive) return;
  micCooldown = true; micStableCount = 0; micStableIdx = -1;
  _hideTapHint();           // sembunyikan banner dari soal sebelumnya
  setTimeout(() => {
    micCooldown = false;
    _startNoDetectTimer();  // mulai kondisi B untuk soal baru
  }, ms);
};

function detectPitchYIN(buffer, sampleRate) {
  const N = buffer.length;
  const W = Math.floor(N / 2);
  let rmsSum = 0;
  for (let i = 0; i < N; i++) rmsSum += buffer[i] * buffer[i];
  const rms = Math.sqrt(rmsSum / N);
  if (rms < MIC_RMS_THRESHOLD) return -1;

  const diff = new Float32Array(W);
  for (let tau = 1; tau < W; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) {
      const d = buffer[j] - buffer[j + tau];
      s += d * d;
    }
    diff[tau] = s;
  }
  const cmnd = new Float32Array(W);
  cmnd[0] = 1;
  let runSum = 0;
  for (let tau = 1; tau < W; tau++) {
    runSum += diff[tau];
    cmnd[tau] = runSum === 0 ? 0 : diff[tau] * tau / runSum;
  }
  const YIN_THRESH = 1.0 - MIC_CONFIDENCE;
  let tauEst = -1;
  const tauMin = Math.floor(sampleRate / 1100);
  const tauMax = Math.ceil(sampleRate / 80);
  for (let tau = Math.max(2, tauMin); tau < Math.min(W, tauMax); tau++) {
    if (cmnd[tau] < YIN_THRESH) {
      while (tau + 1 < W && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEst = tau; break;
    }
  }
  if (tauEst < 2) return -1;
  const t1 = Math.max(2, tauEst - 1), t2 = Math.min(W - 1, tauEst + 1);
  const s0 = cmnd[t1], s1 = cmnd[tauEst], s2 = cmnd[t2];
  const denom = 2 * (2*s1 - s0 - s2);
  const refined = denom !== 0 ? tauEst + (s2 - s0) / denom : tauEst;
  if (refined <= 0) return -1;
  return sampleRate / refined;
}

function freqToKeyIdx(freq) {
  if (!freq || freq <= 0) return -1;
  let best = -1, bestCent = Infinity;
  for (let i = 0; i < MKE.PIANO_WHITE_FREQS.length; i++) {
    const cents = Math.abs(1200 * Math.log2(freq / MKE.PIANO_WHITE_FREQS[i]));
    if (cents < bestCent) { bestCent = cents; best = i; }
  }
  return bestCent <= MIC_CENTS_TOL ? best : -1;
}

function highlightMicKey(idx) {
  MKE.whiteKeys.forEach(k => k.classList.remove('mic-detected'));
  if (idx < 0 || idx >= MKE.whiteKeys.length) { micLastKeyIdx = -1; return; }
  MKE.whiteKeys[idx].classList.add('mic-detected');
  micLastKeyIdx = idx;

  // Kondisi A sudah ambil alih — tidak perlu lagi kondisi B
  _cancelNoDetectTimer();

  // Mulai hitung mundur — kalau tuts ungu masih ada setelah TAP_HINT_DELAY
  // tapi belum ada jawaban benar, tampilkan banner hint.
  if (!_tapHintVisible && !_tapHintTimer) {
    _tapHintTimer = setTimeout(() => {
      _tapHintTimer = null;
      // Cek ulang: hanya tampil kalau tuts ungu masih ada & game masih bisa diklik
      if (micLastKeyIdx >= 0 && MKE.state.canClick) _showTapHint();
    }, TAP_HINT_DELAY);
  }
}
function clearMicHighlight() {
  MKE.whiteKeys.forEach(k => k.classList.remove('mic-detected'));
  micLastKeyIdx = -1;
  _hideTapHint();  // jawaban benar / tuts tidak lagi terdeteksi → sembunyikan banner
}

function micDetectLoop() {
  if (!micActive || !micAnalyser) return;
  const bufLen = micAnalyser.fftSize;
  const buf = new Float32Array(bufLen);
  micAnalyser.getFloatTimeDomainData(buf);
  const sr = micAudioCtx ? micAudioCtx.sampleRate : 44100;
  const freq = detectPitchYIN(buf, sr);
  const idx = freqToKeyIdx(freq);

  if (idx >= 0) {
    if (micHoldTimer) { clearTimeout(micHoldTimer); micHoldTimer = null; }
    if (idx === micStableIdx) micStableCount++;
    else { micStableIdx = idx; micStableCount = 1; }

    if (micStableCount >= 2) {
      if (idx !== micLastKeyIdx) highlightMicKey(idx);
      const label = document.getElementById('micStatusLabel');
      if (label) {
        const solf = MKE.PIANO_WHITE_SOLFEGE[idx] || '';
        const nm = MKE.PIANO_WHITE_NAMES[idx] || '';
        label.textContent = `🎹 ${solf} (${nm})`;
        label.classList.add('show');
      }
      // Kirim ke handleClick — sama seperti tap manual
      if (MKE.state.canClick && !micCooldown) {
        micCooldown = true;
        micLastKeyIdx = -1; // reset agar nada sama bisa trigger ulang
        MKE.handleClick(idx);
        micStableCount = 0; micStableIdx = -1;
        setTimeout(() => { micCooldown = false; }, 1300);
      }
    }
  } else {
    micStableCount = 0; micStableIdx = -1;
    if (!micHoldTimer && micLastKeyIdx >= 0) {
      micHoldTimer = setTimeout(() => {
        clearMicHighlight();
        const label = document.getElementById('micStatusLabel');
        if (label) label.classList.remove('show');
        micHoldTimer = null;
      }, MIC_HOLD_MS);
    }
  }
  micRafId = setTimeout(micDetectLoop, MIC_SMOOTH_MS);
}

MKE.startMic = async function() {
  try {
    if (!micAudioCtx) {
      micAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
    }
    if (micAudioCtx.state === 'suspended') await micAudioCtx.resume();

    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false, noiseSuppression: false,
        autoGainControl: false, channelCount: 1
      },
      video: false,
    });
    micSource = micAudioCtx.createMediaStreamSource(micStream);
    micAnalyser = micAudioCtx.createAnalyser();
    micAnalyser.fftSize = 4096;
    micAnalyser.smoothingTimeConstant = 0.0;
    micSource.connect(micAnalyser);

    micActive = true;
    micLastKeyIdx = -1; micStableCount = 0; micStableIdx = -1;
    _startNoDetectTimer();  // kondisi B: soal pertama setelah mic dinyalakan

    const btn = document.getElementById('micBtn');
    if (btn) { btn.textContent = '🔴'; btn.classList.add('mic-active'); }
    const label = document.getElementById('micStatusLabel');
    if (label) { label.textContent = '🎤 Mendengarkan...'; label.classList.add('show'); }
    setTimeout(() => {
      const l = document.getElementById('micStatusLabel');
      if (l && l.textContent.includes('Mendengarkan')) l.classList.remove('show');
    }, 2000);

    micDetectLoop();
  } catch (err) {
    console.warn('Mic error:', err);
    const label = document.getElementById('micStatusLabel');
    if (label) {
      label.textContent = err.name === 'NotAllowedError'
        ? '❌ Izin mikrofon ditolak'
        : '❌ Mikrofon tidak tersedia';
      label.classList.add('show');
      setTimeout(() => label.classList.remove('show'), 4000);
    }
  }
};

MKE.stopMic = function() {
  micActive = false;
  if (micRafId)     { clearTimeout(micRafId); micRafId = null; }
  if (micHoldTimer) { clearTimeout(micHoldTimer); micHoldTimer = null; }
  if (micSource)    { try { micSource.disconnect(); } catch(e){} micSource = null; }
  if (micStream)    { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
  if (micAudioCtx)  { try { micAudioCtx.close(); } catch(e){} micAudioCtx = null; }
  micAnalyser = null;
  micLastKeyIdx = -1; micStableCount = 0; micStableIdx = -1;
  micCooldown = false;
  clearMicHighlight();
  _hideTapHint();   // juga cancel _noDetectTimer via _hideTapHint
  const btn = document.getElementById('micBtn');
  if (btn) { btn.textContent = '🎤'; btn.classList.remove('mic-active'); }
  const label = document.getElementById('micStatusLabel');
  if (label) label.classList.remove('show');
};

MKE.toggleMic = function() {
  if (micActive) MKE.stopMic();
  else MKE.startMic();
};

MKE.showMicBtn = function() {
  const btn = document.getElementById('micBtn');
  if (btn) btn.classList.add('visible');
};
MKE.hideMicBtn = function() {
  const btn = document.getElementById('micBtn');
  if (btn) btn.classList.remove('visible');
  MKE.stopMic();
};

console.log('[MKE] 06-piano loaded.');
})();
