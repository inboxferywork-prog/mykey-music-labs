// ══════════════════════════════════════════════════════════════════
// engine/07-spotlight.js
// Spotlight walkthrough — bantuan awal di Level 1, 2, 3 (soal 0)
// ══════════════════════════════════════════════════════════════════
// TIMELINE L1 (total ~13.4 detik):
//   0ms        : Langsung muncul (tanpa delay) bersamaan GO!
//   0-400ms    : Fade in gelap di NOT ORANYE
//   400-3000   : HOLD NOT ORANYE + label fleksibel (atas/bawah notehead)
//   3000-3600  : Pindah ke TUTS ORANYE + arrow tumbuh (animasi 600ms)
//   3600-6000  : HOLD TUTS ORANYE + arrow tetap + label + pulse
//   6000-6600  : Pindah ke NOT BIRU (animasi 600ms)
//   6600-9600  : HOLD NOT BIRU + label fleksibel (berlawanan dengan note name)
//   9600-10400 : (tanpa animasi panah) langsung fade ke SQUARE PIANO AREA
//   10400-13400: HOLD SQUARE piano area + label "🎹 Tap di area piano ini!"
//   13400      : auto-unfreeze, canClick = true
//
// TIMELINE L2 & L3 (total ~7 detik):
//   0ms        : Langsung muncul (tanpa delay) bersamaan GO!
//   0-400ms    : Fade-in SQUARE PIANO AREA
//   400-3400   : HOLD SQUARE + label "Mau jawab di sini, atau main di piano-mu?"
//   3400-4000  : Arrow tumbuh melengkung dari piano → mic (600ms)
//   4000-7000  : HOLD MIC + label + pulse
//   7000       : auto-unfreeze, canClick = true
//
// POSISI LABEL FLEKSIBEL:
//   - not oranye: jika note name di bawah notehead → label SP di atas, dan sebaliknya
//   - not biru  : sama, berlawanan dengan note name
//
// User bisa tap layar untuk SKIP spotlight.
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { STAFF } = MKE;

const SP_MAX_Q = 1;  // spotlight aktif HANYA di soal 0 (soal pertama) di Level 1
MKE.SP_MAX_Q = SP_MAX_Q;

let _spActive = false;
let _spIsHelpBtn = false;  // true khusus saat runSpotlightHelpBtn aktif
let _spRaf = null;
let _spTimer = null;
let _spLabelEl = null;

function lerp(a, b, t) { return a + (b - a) * t; }
function easeInOut(t) { return t < .5 ? 2*t*t : -1 + (4 - 2*t)*t; }

// Kalkulasi posisi note di staff canvas → koordinat layar
function spGetNoteScreenPos(noteIdx, isTarget) {
  const canvas = document.getElementById('staffCanvas');
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return null;
  const scaleX = rect.width / canvas.width;
  const scaleY = rect.height / canvas.height;
  const sC = (STAFF.LEFT_X + STAFF.RIGHT_X) / 2;
  const xS = sC - 56, xT = sC + 56;
  let xC;
  if (MKE.state.currentLevel === 3) xC = sC;
  else                              xC = isTarget ? xT : xS;
  const activeClef = MKE.state.currentPair?.clef || 'G';
  const yC = MKE.noteToY(noteIdx, activeClef);
  return { x: rect.left + xC * scaleX, y: rect.top + yC * scaleY };
}

function spGetKeyScreenPos(keyIdx) {
  const k = Math.min(keyIdx, MKE.whiteKeys.length - 1);
  if (k < 0 || !MKE.whiteKeys[k]) return null;
  const rect = MKE.whiteKeys[k].getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height * 0.65,
    w: rect.width, h: rect.height,
    top: rect.top, bottom: rect.bottom,
  };
}

// Dapatkan bounding rect piano wrapper yang TERLIHAT di layar (clipped oleh scroll)
function spGetPianoVisibleRect() {
  const pianoEl = document.getElementById('piano');
  if (!pianoEl) return null;
  const wrap = pianoEl.parentElement;
  if (!wrap) return null;
  const rect = wrap.getBoundingClientRect();
  // Clip ke viewport
  const left   = Math.max(rect.left, 0);
  const top    = Math.max(rect.top, 0);
  const right  = Math.min(rect.right, window.innerWidth);
  const bottom = Math.min(rect.bottom, window.innerHeight);
  if (right <= left || bottom <= top) return null;
  return { left, top, right, bottom, w: right - left, h: bottom - top,
           cx: (left + right) / 2, cy: (top + bottom) / 2 };
}

// Apakah note label (note name) berada di ATAS notehead?
// Logika sama dengan drawNoteLabel: labelAbove = stemDown = noteY <= MIDDLE_LINE_Y
// Artinya: note tinggi (Y kecil, ≤ garis tengah) → stemDown=true → label di atas
function spNoteLabelIsAbove(noteIdx, clef) {
  const noteY = MKE.noteToY(noteIdx, clef || 'G');
  return MKE.shouldStemDown(noteY);  // true = label ada di atas notehead
}

function spDrawDark(cx, cy, r) {
  const cvEl = document.getElementById('spotlightCanvas');
  if (!cvEl) return;
  const W = window.innerWidth, H = window.innerHeight;
  if (cvEl.width !== W)  cvEl.width  = W;
  if (cvEl.height !== H) cvEl.height = H;
  const c = cvEl.getContext('2d');
  c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(4,24,48,.78)';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  const grad = c.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  grad.addColorStop(0,    'rgba(0,0,0,1)');
  grad.addColorStop(0.75, 'rgba(0,0,0,0.9)');
  grad.addColorStop(1,    'rgba(0,0,0,0)');
  c.fillStyle = grad;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI*2); c.fill();
  c.globalCompositeOperation = 'source-over';
}
// Oval spotlight — untuk teach screen (lebih lebar horizontal)
function spDrawOval(cx, cy, rx, ry) {
  const cvEl = document.getElementById('spotlightCanvas');
  if (!cvEl) return;
  const W = window.innerWidth, H = window.innerHeight;
  if (cvEl.width !== W)  cvEl.width  = W;
  if (cvEl.height !== H) cvEl.height = H;
  const c = cvEl.getContext('2d');
  c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(4,24,48,.78)';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  // Gradient oval: buat via save/restore + scale trick
  c.save();
  c.translate(cx, cy);
  c.scale(rx, ry);
  const grad = c.createRadialGradient(0, 0, 0.52, 0, 0, 1);
  grad.addColorStop(0,    'rgba(0,0,0,1)');
  grad.addColorStop(0.72, 'rgba(0,0,0,0.9)');
  grad.addColorStop(1,    'rgba(0,0,0,0)');
  c.fillStyle = grad;
  c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
  c.restore();
  c.globalCompositeOperation = 'source-over';
}
// Square spotlight — reveal persegi dari (x,y,w,h) dengan efek destination-out
// progress 0→1 untuk fade-in
function spDrawSquare(sx, sy, sw, sh, progress) {
  const cvEl = document.getElementById('spotlightCanvas');
  if (!cvEl) return;
  const W = window.innerWidth, H = window.innerHeight;
  if (cvEl.width !== W)  cvEl.width  = W;
  if (cvEl.height !== H) cvEl.height = H;
  const c = cvEl.getContext('2d');
  c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(4,24,48,.78)';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  // Gunakan alpha sesuai progress untuk fade-in
  c.globalAlpha = Math.min(1, progress);
  const pad = 8;
  const rx = 14;  // corner radius
  const bx = sx - pad, by = sy - pad, bw = sw + pad*2, bh = sh + pad*2;
  c.fillStyle = 'rgba(0,0,0,1)';
  if (typeof c.roundRect === 'function') {
    c.beginPath(); c.roundRect(bx, by, bw, bh, rx); c.fill();
  } else {
    c.fillRect(bx, by, bw, bh);
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  // Border glow kuning/accent di sekeliling kotak
  c.strokeStyle = 'rgba(251,191,36,0.7)';
  c.lineWidth = 2.5;
  c.setLineDash([8, 5]);
  if (typeof c.roundRect === 'function') {
    c.beginPath(); c.roundRect(bx, by, bw, bh, rx); c.stroke();
  } else {
    c.strokeRect(bx, by, bw, bh);
  }
  c.setLineDash([]);
}

// Arrow standar (untuk L1: not → tuts)
function spDrawArrow(fromX, fromY, toX, toY, progress) {
  const svg = document.getElementById('spotlightArrowSvg');
  if (!svg) return;
  svg.innerHTML = '';
  if (progress <= 0) return;

  const cpX = (fromX + toX) / 2 - 30;
  const cpY = fromY + (toY - fromY) * 0.4;
  const pts = 36;
  let d = '';
  const endPt = Math.floor(pts * progress);
  for (let i = 0; i <= endPt; i++) {
    const t = i / pts;
    const bx = (1-t)*(1-t)*fromX + 2*(1-t)*t*cpX + t*t*toX;
    const by = (1-t)*(1-t)*fromY + 2*(1-t)*t*cpY + t*t*toY;
    d += (i === 0 ? 'M' : 'L') + bx.toFixed(1) + ',' + by.toFixed(1) + ' ';
  }
  const glow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  glow.setAttribute('d', d); glow.setAttribute('fill', 'none');
  glow.setAttribute('stroke', 'rgba(56,189,248,.40)');
  glow.setAttribute('stroke-width', '12');
  glow.setAttribute('stroke-linecap', 'round');
  svg.appendChild(glow);

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', d); line.setAttribute('fill', 'none');
  line.setAttribute('stroke', '#38BDF8');
  line.setAttribute('stroke-width', '3.5');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-dasharray', '10,5');
  svg.appendChild(line);

  if (progress > 0.80) {
    const t2 = endPt / pts;
    const t1 = Math.max(0, endPt - 1) / pts;
    const ex1x = (1-t1)*(1-t1)*fromX + 2*(1-t1)*t1*cpX + t1*t1*toX;
    const ex1y = (1-t1)*(1-t1)*fromY + 2*(1-t1)*t1*cpY + t1*t1*toY;
    const ex2x = (1-t2)*(1-t2)*fromX + 2*(1-t2)*t2*cpX + t2*t2*toX;
    const ex2y = (1-t2)*(1-t2)*fromY + 2*(1-t2)*t2*cpY + t2*t2*toY;
    const ang = Math.atan2(ex2y - ex1y, ex2x - ex1x);
    const L = 16, W = 10;
    const p1x = ex2x - Math.cos(ang)*L + Math.cos(ang + Math.PI/2)*W;
    const p1y = ex2y - Math.sin(ang)*L + Math.sin(ang + Math.PI/2)*W;
    const p2x = ex2x - Math.cos(ang)*L - Math.cos(ang + Math.PI/2)*W;
    const p2y = ex2y - Math.sin(ang)*L - Math.sin(ang + Math.PI/2)*W;
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points',
      `${ex2x.toFixed(1)},${ex2y.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`);
    poly.setAttribute('fill', '#38BDF8');
    svg.appendChild(poly);
  }
}

// Arrow melengkung dengan offsetX eksplisit — dipakai L2 & L3 (piano → mic)
// offsetX positif = control point bergeser ke kanan, negatif = ke kiri
function spDrawArrowCurved(fromX, fromY, toX, toY, progress, offsetX) {
  const svg = document.getElementById('spotlightArrowSvg');
  if (!svg) return;
  svg.innerHTML = '';
  if (progress <= 0) return;

  const cpX = (fromX + toX) / 2 + (offsetX || 80);
  const cpY = fromY + (toY - fromY) * 0.4;
  const pts = 36;
  let d = '';
  const endPt = Math.floor(pts * progress);
  for (let i = 0; i <= endPt; i++) {
    const t = i / pts;
    const bx = (1-t)*(1-t)*fromX + 2*(1-t)*t*cpX + t*t*toX;
    const by = (1-t)*(1-t)*fromY + 2*(1-t)*t*cpY + t*t*toY;
    d += (i === 0 ? 'M' : 'L') + bx.toFixed(1) + ',' + by.toFixed(1) + ' ';
  }
  const glow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  glow.setAttribute('d', d); glow.setAttribute('fill', 'none');
  glow.setAttribute('stroke', 'rgba(56,189,248,.40)');
  glow.setAttribute('stroke-width', '12');
  glow.setAttribute('stroke-linecap', 'round');
  svg.appendChild(glow);

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', d); line.setAttribute('fill', 'none');
  line.setAttribute('stroke', '#38BDF8');
  line.setAttribute('stroke-width', '3.5');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-dasharray', '10,5');
  svg.appendChild(line);

  if (progress > 0.80) {
    const t2 = endPt / pts;
    const t1 = Math.max(0, endPt - 1) / pts;
    const ex1x = (1-t1)*(1-t1)*fromX + 2*(1-t1)*t1*cpX + t1*t1*toX;
    const ex1y = (1-t1)*(1-t1)*fromY + 2*(1-t1)*t1*cpY + t1*t1*toY;
    const ex2x = (1-t2)*(1-t2)*fromX + 2*(1-t2)*t2*cpX + t2*t2*toX;
    const ex2y = (1-t2)*(1-t2)*fromY + 2*(1-t2)*t2*cpY + t2*t2*toY;
    const ang = Math.atan2(ex2y - ex1y, ex2x - ex1x);
    const L = 16, W = 10;
    const p1x = ex2x - Math.cos(ang)*L + Math.cos(ang + Math.PI/2)*W;
    const p1y = ex2y - Math.sin(ang)*L + Math.sin(ang + Math.PI/2)*W;
    const p2x = ex2x - Math.cos(ang)*L - Math.cos(ang + Math.PI/2)*W;
    const p2y = ex2y - Math.sin(ang)*L - Math.sin(ang + Math.PI/2)*W;
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points',
      `${ex2x.toFixed(1)},${ex2y.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`);
    poly.setAttribute('fill', '#38BDF8');
    svg.appendChild(poly);
  }
}

// above=true  → label di atas posisi y (transform translateY(-100%) agar baseline di y)
// above=false → label di bawah posisi y
// offsetY: tambahan offset manual (default 0)
function spSetLabel(text, x, y, above, offsetY) {
  const ov = document.getElementById('spotlightOverlay'); if (!ov) return;
  if (!_spLabelEl) {
    _spLabelEl = document.createElement('div');
    _spLabelEl.className = 'sp-label';
    ov.appendChild(_spLabelEl);
  }
  _spLabelEl.textContent = text;
  _spLabelEl.style.left = x + 'px';
  const extra = offsetY || 0;
  const adjust = 8; // 🔥 tweak kecil

  _spLabelEl.style.top = (
  y + (above ? (-56 + extra + adjust) : (16 + extra + adjust))
  ) + 'px';
  _spLabelEl.style.opacity = '1';
}
function spHideLabel() { if (_spLabelEl) _spLabelEl.style.opacity = '0'; }

MKE.runSpotlight = function() {
  const ov = document.getElementById('spotlightOverlay');
  if (!ov || _spActive) return;

  const firstPair = MKE.ACTIVE_PAIRS && MKE.ACTIVE_PAIRS[0];
  if (!firstPair) { MKE.state.canClick = true; return; }

  const orangeKeyIdx = firstPair.startIdx;
  const targetKeyIdx = firstPair.targetIdx;
  const clef         = firstPair.clef || 'G';

  const noteSrc = spGetNoteScreenPos(orangeKeyIdx, false);
  const noteTgt = spGetNoteScreenPos(targetKeyIdx, true);
  const initialKeyStart = spGetKeyScreenPos(orangeKeyIdx);
  const initialPiano    = spGetPianoVisibleRect();

  if (!noteSrc || !noteTgt || !initialKeyStart || !initialPiano) {
    MKE.state.canClick = true;
    return;
  }

  const srcLabelAboveNote = spNoteLabelIsAbove(orangeKeyIdx, clef);
  const tgtLabelAboveNote = spNoteLabelIsAbove(targetKeyIdx, clef);

  const srcSpLabelAbove = !srcLabelAboveNote;
  const tgtSpLabelAbove = !tgtLabelAboveNote;

  _spActive = true;
  MKE.state.canClick = false;
  ov.classList.add('show');

  const R_NOTE = 52;

  // ── TIMING BARU ─────────────────────────────────────
  const T_Q1   = 2200; // NOT TARGET (awal)
  const T_M1   = 600;  // pindah ke NOT AWAL
  const T_H1   = 2200; // hold NOT AWAL
  const T_ARR  = 600;  // arrow ke tuts
  const T_HK   = 2200; // hold tuts
  const T_M2   = 600;  // balik ke NOT TARGET
  const T_Q2   = 2000; // NOT TARGET (ulang pertanyaan)
  const T_SQ   = 400;  // fade piano
  const T_HP   = 2600; // hold piano

  const P1 = T_Q1;
  const P2 = P1 + T_M1;
  const P3 = P2 + T_H1;
  const P4 = P3 + T_ARR;
  const P5 = P4 + T_HK;
  const P6 = P5 + T_M2;
  const P7 = P6 + T_Q2;
  const P8 = P7 + T_SQ;
  const P9 = P8 + T_HP;

  const sk = Math.min(orangeKeyIdx, MKE.whiteKeys.length - 1);

  let startTime = null;

  function frame(ts) {
    if (!_spActive) return;
    if (!startTime) startTime = ts;
    const e = ts - startTime;
    const svg = document.getElementById('spotlightArrowSvg');

    const keyStart = spGetKeyScreenPos(orangeKeyIdx) || initialKeyStart;
    const R_KS     = Math.max(keyStart.w * 0.7, 52);

    // 1. NOT TARGET (pertanyaan awal)
    if (e < P1) {
      spDrawDark(noteTgt.x, noteTgt.y, R_NOTE);
      spSetLabel('❓ Coba jawab! ini note apa?', noteTgt.x, noteTgt.y, tgtSpLabelAbove);
      if (svg) svg.innerHTML = '';

    // 2. Move ke NOT AWAL
    } else if (e < P2) {
      const p = easeInOut((e - P1) / T_M1);
      const cx = lerp(noteTgt.x, noteSrc.x, p);
      const cy = lerp(noteTgt.y, noteSrc.y, p);
      spDrawDark(cx, cy, R_NOTE);
      spHideLabel();

    // 3. NOT AWAL (bantuan)
    } else if (e < P3) {
      spDrawDark(noteSrc.x, noteSrc.y, R_NOTE);
      spSetLabel('🟠 Ini note bantuan!', noteSrc.x, noteSrc.y, srcSpLabelAbove);

    // 4. Arrow ke tuts
    } else if (e < P4) {
      const p = easeInOut((e - P3) / T_ARR);
      spDrawDark(noteSrc.x, noteSrc.y, R_NOTE);
      spHideLabel();
      spDrawArrow(noteSrc.x, noteSrc.y, keyStart.x, keyStart.y, p);

    // 5. TUTS
    } else if (e < P5) {
      spDrawDark(keyStart.x, keyStart.y, R_KS);
      const blackKeyBottom = keyStart.top + keyStart.h * 0.65 + 12;
      spSetLabel('🎹 Ini tuts note bantuan', keyStart.x, blackKeyBottom, false);
      MKE.whiteKeys[sk]?.classList.add('sp-pulse');
      spDrawArrow(noteSrc.x, noteSrc.y, keyStart.x, keyStart.y, 1);
    
    // 6. Balik ke NOT TARGET
    } else if (e < P6) {
      MKE.whiteKeys[sk]?.classList.remove('sp-pulse');

      if (svg) svg.innerHTML = ''; // 🔥 HAPUS ARROW

      const p = easeInOut((e - P5) / T_M2);
      const cx = lerp(keyStart.x, noteTgt.x, p);
      const cy = lerp(keyStart.y, noteTgt.y, p);
      const r  = lerp(R_KS, R_NOTE, p);

      spDrawDark(cx, cy, r);
      spHideLabel();
    

    // 7. NOT TARGET (ulang pertanyaan)
    } else if (e < P7) {
      spDrawDark(noteTgt.x, noteTgt.y, R_NOTE);
      spSetLabel('❓ Apa kamu tahu, ini note apa?', noteTgt.x, noteTgt.y, tgtSpLabelAbove);

    // 8. Fade ke piano
    } else if (e < P8) {
      const pr = spGetPianoVisibleRect() || initialPiano;
      const p = easeInOut((e - P7) / T_SQ);
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, p);
      spHideLabel();

    // 9. Fokus piano
    } else if (e < P9) {
      const pr = spGetPianoVisibleRect() || initialPiano;
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, 1);
      spSetLabel('🎹 tekan tuts yang tepat untuk note biru!', pr.cx, pr.top - 8, true);
    }

    if (e < P9) _spRaf = requestAnimationFrame(frame);
    else spFinish();
  }

  _spRaf = requestAnimationFrame(frame);
  _spTimer = setTimeout(spFinish, P9 + 500);
};

// ── SPOTLIGHT L2 ──────────────────────────────────────────────────
// Phase 1: Fade-in square piano (400ms)
// Phase 2: Hold square + label pilihan (3000ms)
// Phase 3: Arrow melengkung tumbuh piano → mic (600ms)
// Phase 4: Hold mic + pulse (3000ms)
MKE.runSpotlightL2 = function() {
  const ov = document.getElementById('spotlightOverlay');
  if (!ov || _spActive) return;

  const micBtnEl = document.getElementById('micBtn');
  const micRect  = micBtnEl ? micBtnEl.getBoundingClientRect() : null;
  if (!micRect || micRect.width === 0) { MKE.state.canClick = true; return; }

  const initialPiano = spGetPianoVisibleRect();
  if (!initialPiano) { MKE.state.canClick = true; return; }

  const micPos = {
    x: micRect.left + micRect.width  / 2,
    y: micRect.top  + micRect.height / 2,
    r: Math.max(micRect.width, 52) + 12,
  };

  _spActive = true;
  MKE.state.canClick = false;
  ov.classList.add('show');

  const T_SQ_FADE = 400, T_SQ_HOLD = 3000;
  const T_ARR = 600, T_MIC_HOLD = 3000;

  const P1 = T_SQ_FADE;
  const P2 = P1 + T_SQ_HOLD;
  const P3 = P2 + T_ARR;
  const P4 = P3 + T_MIC_HOLD;

  let startTime = null;

  function frame(ts) {
    if (!_spActive) return;
    if (!startTime) startTime = ts;
    const e = ts - startTime;
    const svg = document.getElementById('spotlightArrowSvg');

    const pr = spGetPianoVisibleRect() || initialPiano;

    // ── Phase 1: Fade-in square piano ────────────────────────────
    if (e < P1) {
      const p = easeInOut(e / T_SQ_FADE);
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, p);
      spHideLabel(); if (svg) svg.innerHTML = '';

    // ── Phase 2: Hold square + label pilihan ─────────────────────
    } else if (e < P2) {
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, 1);
      spSetLabel('🎹 Mau jawab di sini, atau main di piano-mu?', pr.cx, pr.top - 8, true);
      if (svg) svg.innerHTML = '';

    // ── Phase 3: Arrow melengkung tumbuh dari piano → mic ────────
    } else if (e < P3) {
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, 1);
      const p = easeInOut(Math.min(1, (e - P2) / T_ARR));
      spHideLabel();
      spDrawArrowCurved(pr.cx, pr.top, micPos.x, micPos.y, p, 120);

    // ── Phase 4: Hold mic + pulse ─────────────────────────────────
    } else if (e < P4) {
      spDrawDark(micPos.x, micPos.y, micPos.r);
      spSetLabel('🎤 Turn On Mic!',
                 micPos.x, micPos.y, true);
      if (svg) svg.innerHTML = '';
      if (micBtnEl) micBtnEl.style.boxShadow =
        Math.floor(e / 400) % 2 === 0
          ? '0 0 0 10px rgba(var(--accent-rgb),.35), 0 4px 0 var(--accent-dark)'
          : '0 4px 0 var(--accent-dark)';
    }

    if (e < P4) _spRaf = requestAnimationFrame(frame);
    else {
      if (micBtnEl) micBtnEl.style.boxShadow = '';
      spFinish();
    }
  }
  _spRaf = requestAnimationFrame(frame);
  _spTimer = setTimeout(() => {
    if (micBtnEl) micBtnEl.style.boxShadow = '';
    spFinish();
  }, P4 + 500);
};

// ── SPOTLIGHT L3 ──────────────────────────────────────────────────
// Identik dengan L2 — Phase 1: square piano, Phase 2: arrow → mic
MKE.runSpotlightL3 = function() {
  const ov = document.getElementById('spotlightOverlay');
  if (!ov || _spActive) return;

  const micBtnEl = document.getElementById('micBtn');
  const micRect  = micBtnEl ? micBtnEl.getBoundingClientRect() : null;
  if (!micRect || micRect.width === 0) { MKE.state.canClick = true; return; }

  const initialPiano = spGetPianoVisibleRect();
  if (!initialPiano) { MKE.state.canClick = true; return; }

  const micPos = {
    x: micRect.left + micRect.width  / 2,
    y: micRect.top  + micRect.height / 2,
    r: Math.max(micRect.width, 52) + 12,
  };

  _spActive = true;
  MKE.state.canClick = false;
  ov.classList.add('show');

  const T_SQ_FADE = 400, T_SQ_HOLD = 3000;
  const T_ARR = 600, T_MIC_HOLD = 3000;

  const P1 = T_SQ_FADE;
  const P2 = P1 + T_SQ_HOLD;
  const P3 = P2 + T_ARR;
  const P4 = P3 + T_MIC_HOLD;

  let startTime = null;

  function frame(ts) {
    if (!_spActive) return;
    if (!startTime) startTime = ts;
    const e = ts - startTime;
    const svg = document.getElementById('spotlightArrowSvg');

    const pr = spGetPianoVisibleRect() || initialPiano;

    // ── Phase 1: Fade-in square piano ────────────────────────────
    if (e < P1) {
      const p = easeInOut(e / T_SQ_FADE);
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, p);
      spHideLabel(); if (svg) svg.innerHTML = '';

    // ── Phase 2: Hold square + label pilihan ─────────────────────
    } else if (e < P2) {
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, 1);
      spSetLabel('🎹 Mau jawab di sini, atau main di piano-mu?', pr.cx, pr.top - 8, true);
      if (svg) svg.innerHTML = '';

    // ── Phase 3: Arrow melengkung tumbuh dari piano → mic ────────
    } else if (e < P3) {
      spDrawSquare(pr.left, pr.top, pr.w, pr.h, 1);
      const p = easeInOut(Math.min(1, (e - P2) / T_ARR));
      spHideLabel();
      spDrawArrowCurved(pr.cx, pr.top, micPos.x, micPos.y, p, 120);

    // ── Phase 4: Hold mic + pulse ─────────────────────────────────
    } else if (e < P4) {
      spDrawDark(micPos.x, micPos.y, micPos.r);
      spSetLabel('🎤 Turn On Mic!',
                 micPos.x, micPos.y, true);
      if (svg) svg.innerHTML = '';
      if (micBtnEl) micBtnEl.style.boxShadow =
        Math.floor(e / 400) % 2 === 0
          ? '0 0 0 10px rgba(var(--accent-rgb),.35), 0 4px 0 var(--accent-dark)'
          : '0 4px 0 var(--accent-dark)';
    }

    if (e < P4) _spRaf = requestAnimationFrame(frame);
    else {
      if (micBtnEl) micBtnEl.style.boxShadow = '';
      spFinish();
    }
  }
  _spRaf = requestAnimationFrame(frame);
  _spTimer = setTimeout(() => {
    if (micBtnEl) micBtnEl.style.boxShadow = '';
    spFinish();
  }, P4 + 500);
};
(function waitAndRunMicSpotlight() {
  const CHECK_INTERVAL = 500;

  const timer = setInterval(() => {
    const level = MKE?.state?.currentLevel;

    if (level !== 4) return;

    const micBtn = document.getElementById('micBtn');
    if (!micBtn) return;

    if (MKE.spIsHelpBtnActive?.()) return;

    // 🔥 kunci timing mendekati Level 3
    if (!MKE.state.canClick) return;

    clearInterval(timer);

    setTimeout(() => {
      MKE.runSpotlightL2();
    }, 300); // kecil saja
  }, CHECK_INTERVAL);
})();
// ── SPOTLIGHT HELP BUTTON (Level 1, detik 15) ─────────────────────
// Muncul bila user tidak menjawab selama 15 detik.
// Phase 1: Fade-in highlight tombol Help (400ms)
// Phase 2: Hold + arrow + label "Butuh bantuan? Tap di sini!" (4000ms)
MKE.runSpotlightHelpBtn = function() {
  const ov = document.getElementById('spotlightOverlay');
  if (!ov || _spActive) return;
  const helpBtnEl = document.getElementById('helpBtn');
  if (!helpBtnEl) return;
  const hr = helpBtnEl.getBoundingClientRect();
  if (!hr.width) return;

  const btnPos = {
    x: hr.left + hr.width  / 2,
    y: hr.top  + hr.height / 2,
    r: Math.max(hr.width, 60) + 16,
    left: hr.left, top: hr.top, w: hr.width, h: hr.height,
  };

  _spActive = true;
  _spIsHelpBtn = true;
  // canClick TIDAK diblok — user tetap bisa jawab atau tap helpBtn selama spotlight
  ov.classList.add('show');

  const T_FADE = 400, T_HOLD = 4200;
  const P1 = T_FADE, P2 = P1 + T_HOLD;

  let startTime = null;

  function frame(ts) {
    if (!_spActive) return;
    if (!startTime) startTime = ts;
    const e = ts - startTime;
    const svg = document.getElementById('spotlightArrowSvg');

    if (e < P1) {
      const p = easeInOut(e / T_FADE);
      spDrawDark(btnPos.x, btnPos.y, btnPos.r * p);
      spHideLabel(); if (svg) svg.innerHTML = '';

    } else if (e < P2) {
      spDrawDark(btnPos.x, btnPos.y, btnPos.r);
      // Pulse efek pada tombol
      helpBtnEl.style.boxShadow =
        Math.floor(e / 500) % 2 === 0
          ? '0 0 0 10px rgba(251,191,36,.45), 0 4px 0 var(--accent-dark)'
          : '0 4px 0 var(--accent-dark)';
      spSetLabel('🆘 Butuh bantuan? Tap tombol ini!', btnPos.x, btnPos.y, true);
      if (svg) svg.innerHTML = '';
    }

    if (e < P2) _spRaf = requestAnimationFrame(frame);
    else {
      helpBtnEl.style.boxShadow = '';
      spFinish();
    }
  }
  _spRaf = requestAnimationFrame(frame);
  _spTimer = setTimeout(() => {
    helpBtnEl.style.boxShadow = '';
    spFinish();
  }, P2 + 500);
};

// ── SPOTLIGHT TEACH (halaman teach, lesson 0 pertama kali) ───────────
// Highlight area notasi mencakup note pertama & note kedua, dengan label
// "Lihat posisi note kedua, dari note sebelumnya". Tidak memblok canClick.
// Dipanggil dari 08-teach.js sebelum animasi lesson 0 dimulai.
//
// TIMELINE (~4 detik total):
//   0-400ms   : fade-in circle mencakup kedua note
//   400-3800ms: hold + label
//   3800ms    : auto-dismiss (lesson animasi mulai berjalan)
// ── SPOTLIGHT TEACH (halaman teach, lesson 0 pertama kali) ───────────
// Oval highlight area notasi mencakup note pertama & note kedua.
// Timeline:
//   0–400ms   : fade-in oval
//   400ms     : onDone dipanggil → runTeachAnim mulai (paralel)
//   400–2600ms: HOLD — spotlight tetap aktif selama BLINK + awal SLIDE
//   2600–3000ms: fade-out (overlap akhir animasi slide)
MKE.runSpotlightTeach = function(anim, onDone) {
  const ov = document.getElementById('spotlightOverlay');
  if (!ov || _spActive) { if (onDone) onDone(); return; }

  const cv = document.getElementById('teachStaffCanvas');
  if (!cv) { if (onDone) onDone(); return; }
  const rect = cv.getBoundingClientRect();
  if (!rect.width) { if (onDone) onDone(); return; }

  // Hitung posisi kedua note di screen coords
  const scaleX = rect.width  / cv.width;
  const scaleY = rect.height / cv.height;
  const sC = (50 + 330) / 2;  // 190
  const isSame = anim.type === 'same';
  const xFC = isSame ? sC : (sC - 56);
  const xTC = isSame ? sC : (sC + 56);
  const clef = anim.clef || MKE._tc.currentClef || 'G';

  const TC_TOP = 48, TC_STEP = 13;
  const MIDDLE_C = MKE.MIDDLE_C_IDX || 11;
  function _toY(idx) {
    if (clef === 'F') return TC_TOP + (9 - idx) * TC_STEP;
    return (TC_TOP + 10 * TC_STEP) - (idx - MIDDLE_C) * TC_STEP;
  }
  const yFC = _toY(anim.fromIdx);
  const yTC = _toY(anim.toIdx);

  // Screen coords
  const sx1 = rect.left + xFC * scaleX;
  const sy1 = rect.top  + yFC * scaleY;
  const sx2 = rect.left + xTC * scaleX;
  const sy2 = rect.top  + yTC * scaleY;

  // Oval: center midpoint antara kedua note
  const cx = (sx1 + sx2) / 2;
  const cy = (sy1 + sy2) / 2;
  const hDist = Math.abs(sx2 - sx1);  // jarak horizontal
  const vDist = Math.abs(sy2 - sy1);  // jarak vertikal
  // rx lebih lebar agar mencakup area horizontal note + label kiri/kanan
  const RX = Math.max(hDist / 2 + 80, 100);
  // ry cukup untuk mencakup kedua note secara vertikal + label atas/bawah
  const RY = Math.max(vDist / 2 + 52, 60);

  _spActive = true;
  ov.classList.add('show');

  // BLINK_DUR (2600ms untuk diatonic, 2200ms untuk same) + SLIDE_DUR (1800ms)
  // Spotlight harus aktif sampai note kedua selesai bergerak ke posisi target.
  // Kita set HOLD = 400 (fade-in) + BLINK_DUR + SLIDE_DUR + 200ms buffer,
  // tapi agar tidak terlalu lama, cukup sampai akhir slide phase pertama.
  const BLINK_DUR = anim.type === 'same' ? 2200 : 2600;
  const SLIDE_DUR = 1800;
  const T_FADE_IN  = 400;
  const T_HOLD = (BLINK_DUR + SLIDE_DUR + 1200) * 2 + 1800 + 400;
  const T_FADE_OUT = 400;
  const P1 = T_FADE_IN;
  const P2 = P1 + T_HOLD;
  const P3 = P2 + T_FADE_OUT;

  let startTime = null;
  let _onDoneFired = false;

  function frame(ts) {
    if (!_spActive) return;
    if (!startTime) startTime = ts;
    const e = ts - startTime;
    const svg = document.getElementById('spotlightArrowSvg');
    if (svg) svg.innerHTML = '';

    if (e < P1) {
      // Fade-in oval
      const p = easeInOut(e / T_FADE_IN);
      spDrawOval(cx, cy, RX * p, RY * p);
      spHideLabel();
    } else if (e < P2) {
      // HOLD — oval penuh, label di atas
      spDrawOval(cx, cy, RX, RY);
      spSetLabel('👀 Note Biru ini sama tinggi dengan note Orange, ', cx, cy - RY, true);
      // Panggil onDone segera setelah fade-in selesai (animasi mulai paralel)
      if (!_onDoneFired) {
        _onDoneFired = true;
        if (onDone) onDone();
      }
    } else if (e < P3) {
      // Fade-out oval
      const p = easeInOut(1 - (e - P2) / T_FADE_OUT);
      spDrawOval(cx, cy, RX * p, RY * p);
      spHideLabel();
    }

    if (e < P3) {
      _spRaf = requestAnimationFrame(frame);
    } else {
      MKE.cleanupSpotlight();
      // onDone sudah dipanggil di fase HOLD, tidak perlu lagi
    }
  }
  _spRaf = requestAnimationFrame(frame);
  _spTimer = setTimeout(() => {
    if (!_onDoneFired) { _onDoneFired = true; if (onDone) onDone(); }
    MKE.cleanupSpotlight();
  }, P3 + 500);
};

function spFinish() {
  if (!_spActive) return;
  MKE.cleanupSpotlight();
  MKE.state.canClick = true;
}
MKE.spFinish = spFinish;
MKE.spIsHelpBtnActive = function() { return _spIsHelpBtn; };

MKE.spSkip = function(e) {
  spFinish();
  if (e && MKE.state.canClick) {
    const ov = document.getElementById('spotlightOverlay');
    if (ov) ov.style.pointerEvents = 'none';
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (el) {
      const key = el.closest ? el.closest('[data-idx]') : null;
      if (key) {
        const idx = parseInt(key.getAttribute('data-idx'), 10);
        if (!isNaN(idx)) setTimeout(() => MKE.handleClick(idx), 10);
      }
    }
  }
};

MKE.cleanupSpotlight = function() {
  _spActive = false;
  _spIsHelpBtn = false;
  if (_spRaf)   { cancelAnimationFrame(_spRaf); _spRaf = null; }
  if (_spTimer) { clearTimeout(_spTimer); _spTimer = null; }
  const ov = document.getElementById('spotlightOverlay');
  if (ov) {
    ov.style.pointerEvents = 'none';
    ov.style.transition = 'opacity .35s';
    ov.style.opacity = '0';
    setTimeout(() => {
      ov.classList.remove('show');
      ov.style.opacity = ''; ov.style.pointerEvents = '';
      const svg = document.getElementById('spotlightArrowSvg');
      if (svg) svg.innerHTML = '';
      if (_spLabelEl) { _spLabelEl.remove(); _spLabelEl = null; }
    }, 380);
  }
  MKE.whiteKeys.forEach(k => k.classList.remove('sp-pulse'));
};

console.log('[MKE] 07-spotlight loaded.');
})();
