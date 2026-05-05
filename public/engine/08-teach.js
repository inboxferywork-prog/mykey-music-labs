// ══════════════════════════════════════════════════════════════════
// engine/08-teach.js
// Teach screen — tab Kunci G / Kunci F + animasi lesson
// ══════════════════════════════════════════════════════════════════
// RULES:
//   - Selalu tampilkan DUA tab (Kunci G + Kunci F)
//   - Jika clef tidak punya lesson, tab tetap bisa diklik tapi tampil
//     pesan "Clef ini tidak digunakan dalam game ini"
//   - Saat tab kosong, kontrol lesson (◀ ▶) disembunyikan
//
// ANIMASI LESSON PHASES:
//   phase 0: BLINK — note oranye berkedip + note biru ghost
//   phase 1: SLIDE — note oranye meluncur ke posisi target (step-by-step)
//   phase 3: ARRIVED — note biru muncul + highlight tuts
//   phase 4: PRESS_PROMPT — tunggu user tekan tuts yang benar
//   phase 5: SAME — khusus type:'same' (posisi sama, ripple effect)
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { PIANO_TOTAL_WHITE, PIANO_WHITE_NAMES, PIANO_WHITE_SOLFEGE, COLORS, MIDDLE_C_IDX, STAFF } = MKE;

const TC = { TOP: 48, STEP: 13, LEFT: 50, RIGHT: 330 };
TC.NOTE_RX = TC.STEP * 1.02;
TC.NOTE_RY = TC.STEP * 0.75;
TC.C4_Y_TREBLE = TC.TOP + 10 * TC.STEP;

function tcNoteToY_G(idx) { return TC.C4_Y_TREBLE - (idx - MIDDLE_C_IDX) * TC.STEP; }
function tcNoteToY_F(idx) { return TC.TOP + (9 - idx) * TC.STEP; }
function tcNoteToY(idx) { return MKE._tc.currentClef === 'F' ? tcNoteToY_F(idx) : tcNoteToY_G(idx); }

// ── Namespace untuk teach state ────────────────────────────────────
MKE._tc = {
  currentClef: 'G',
  idx: 0,
  animRAF: null,
  active: false,         // flag: jika false, semua suara dari teach dibungkam
  anims: [],             // lesson list aktif (G atau F)
  pressTargetIdx: -1,
  pressTargetBlackIdx: -1,  // CHROMATIC: black key target di press prompt
  whiteKeys: [],
  blackKeys: [],            // CHROMATIC: black key DOM elements
};

function tcClearKeys() {
  MKE._tc.whiteKeys.forEach(k => {
    k.classList.remove('active','hit','hit-green','miss');
    k.style.background = ''; k.style.borderColor = '';
  });
  // CHROMATIC: clear black keys juga
  MKE._tc.blackKeys.forEach(k => {
    k.classList.remove('active','hit','hit-green','miss');
  });
}
function tcHighlightKey(idx, color) {
  const k = MKE._tc.whiteKeys[Math.min(PIANO_TOTAL_WHITE - 1, idx)];
  if (!k) return;
  if (color === 'orange')    k.classList.add('active');
  else if (color === 'blue') k.classList.add('hit');
  else if (color === 'green') k.classList.add('hit-green');
}
// CHROMATIC: highlight tuts hitam dengan warna tertentu (oranye/biru/hijau)
function tcHighlightBlackKey(bi, color) {
  if (typeof bi !== 'number' || bi < 0 || bi >= MKE._tc.blackKeys.length) return;
  const k = MKE._tc.blackKeys[bi];
  if (!k) return;
  if (color === 'orange')    k.classList.add('active');
  else if (color === 'blue') k.classList.add('hit');
  else if (color === 'green') k.classList.add('hit-green');
}

function buildTeachPiano() {
  const pianoEl = document.getElementById('teachPiano');
  if (!pianoEl) return;
  const wrap = pianoEl.parentElement;
  pianoEl.innerHTML = '';
  MKE._tc.whiteKeys.length = 0;
  const containerW = wrap.offsetWidth || 380;
  const ww = (containerW - 8) / 8;
  const totalW = 4 + PIANO_TOTAL_WHITE * ww + 4;
  pianoEl.style.width = totalW + 'px';
  wrap.style.overflowX = 'auto';

  for (let i = 0; i < PIANO_TOTAL_WHITE; i++) {
    const k = document.createElement('div');
    k.classList.add('white-key');
    k.style.left = (4 + i * ww) + 'px';
    k.style.width = (ww - 3) + 'px';
    k.style.pointerEvents = 'none';
    const w = document.createElement('div'); w.classList.add('key-label');
    if (i === MIDDLE_C_IDX) {
      const star = document.createElement('div');
      star.classList.add('middle-c-star-game'); star.textContent = '★';
      w.appendChild(star);
    }
    const s = document.createElement('div'); s.classList.add('key-solfege');
    s.textContent = MKE.state.showNoteLabels === false ? '' : MKE.getNoteLabel(i);
    const n = document.createElement('div'); n.classList.add('key-note');
    n.textContent = MKE.state.showNoteLabels === false
      ? ''
      : (PIANO_WHITE_NAMES[i] || '').replace(/[0-9]/g,'');
    w.appendChild(s); w.appendChild(n);
    k.appendChild(w);
    pianoEl.appendChild(k);
    MKE._tc.whiteKeys.push(k);

    // Tuts hanya aktif saat press prompt phase (diset oleh _enableTeachPress)
    k.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (MKE._tc.pressTargetIdx < 0) return;
      _handleTeachPress(i);
    });
  }

  // Tuts hitam — clickable saat lesson chromatic & phase press prompt
  MKE._tc.blackKeys.length = 0;
  MKE.PIANO_BLACK_SLOTS.forEach(([l, r, name], bi) => {
    const bk = document.createElement('div');
    bk.classList.add('black-key');
    const bw = ww * 0.58;
    bk.style.left = (4 + r * ww - bw/2) + 'px';
    bk.style.width = bw + 'px';
    bk.style.pointerEvents = 'none';   // default OFF, di-enable saat lesson chromatic
    bk.setAttribute('data-bidx', String(bi));
    // Container label kromatis (untuk label "F♯4" / "B♭3" saat lesson aktif)
    const lbl = document.createElement('div');
    lbl.classList.add('black-key-label');
    bk.appendChild(lbl);
    bk.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (MKE._tc.pressTargetBlackIdx < 0) return;
      _handleTeachPressBlack(bi);
    });
    pianoEl.appendChild(bk);
    MKE._tc.blackKeys.push(bk);
  });
}


function scrollTeachPianoToKey(fromIdx, toIdx) {
  const pianoEl = document.getElementById('teachPiano');
  if (!pianoEl) return;
  const wrap = pianoEl.parentElement;
  const mid = Math.round((fromIdx + toIdx) / 2);
  const key = MKE._tc.whiteKeys[mid];
  if (!wrap || !key) return;
  MKE.smoothScrollTo(wrap, Math.max(0, key.offsetLeft + key.offsetWidth/2 - wrap.offsetWidth/2), 600);
}

function drawTeachBase(c, cv) {
  c.clearRect(0, 0, cv.width, cv.height);
  c.fillStyle = 'rgba(240,250,255,.55)';
  c.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 5; i++) {
    const y = TC.TOP + i * 2 * TC.STEP;
    c.beginPath();
    c.moveTo(TC.LEFT, y); c.lineTo(TC.RIGHT, y);
    c.strokeStyle = COLORS.staffLine; c.lineWidth = 1.6;
    c.globalAlpha = 0.75; c.stroke(); c.globalAlpha = 1;
    // Nomor garis (1 = bawah, 5 = atas) di samping kanan
    const lineNum = 5 - i;
    c.save();
    c.font = 'bold 11px system-ui, sans-serif';
    c.fillStyle = COLORS.staffLine;
    c.globalAlpha = 0.75;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(String(lineNum), TC.RIGHT + 6, y);
    c.restore();
  }
  if (MKE._tc.currentClef === 'G') {
    // Gambar treble clef
    c.save(); c.font = 'bold 58px serif'; c.fillStyle = COLORS.clefG;
    c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText('𝄞', TC.LEFT - 42, TC.TOP - 24);
    c.restore();
  } else {
    c.save(); c.font = 'bold 46px serif'; c.fillStyle = COLORS.clefF;
    c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText('𝄢', TC.LEFT - 32, TC.TOP + 4);
    c.restore();
  }
}

function drawNoteTc(c, x, y, color) {
  // Auto-detect arah stem: note di atas garis tengah (line 3) → stem turun dari kiri
  const middleY = TC.TOP + 4 * TC.STEP;
  const stemDown = y <= middleY;
  c.save();
  c.fillStyle = color; c.strokeStyle = '#0f172a'; c.lineWidth = 1.2;
  c.beginPath(); c.ellipse(x, y, TC.NOTE_RX, TC.NOTE_RY, -0.2, 0, Math.PI*2);
  c.fill(); c.stroke();
  c.strokeStyle = color; c.lineWidth = 2.2;
  c.beginPath();
  if (stemDown) {
    const sx = x - TC.NOTE_RX * 0.9;
    c.moveTo(sx, y + 2); c.lineTo(sx, y + 44);
  } else {
    const sx = x + TC.NOTE_RX * 0.9;
    c.moveTo(sx, y - 2); c.lineTo(sx, y - 44);
  }
  c.stroke();
  c.restore();
}
function drawLedgerTc(c, x, y) {
  c.save(); c.strokeStyle = COLORS.staffLine; c.lineWidth = 2;
  const topLine = TC.TOP, botLine = TC.TOP + 8 * TC.STEP;
  if (y < topLine - TC.STEP/2) {
    let ly = topLine - 2*TC.STEP;
    while (ly >= y - TC.STEP/2) {
      c.beginPath(); c.moveTo(x - TC.NOTE_RX - 4, ly); c.lineTo(x + TC.NOTE_RX + 4, ly); c.stroke();
      ly -= 2*TC.STEP;
    }
  } else if (y > botLine + TC.STEP/2) {
    let ly = botLine + 2*TC.STEP;
    while (ly <= y + TC.STEP/2) {
      c.beginPath(); c.moveTo(x - TC.NOTE_RX - 4, ly); c.lineTo(x + TC.NOTE_RX + 4, ly); c.stroke();
      ly += 2*TC.STEP;
    }
  }
  c.restore();
}

// ══ NOTE LABEL DI TEACH CANVAS ═════════════════════════════════════
// Posisi otomatis berdasarkan posisi note vs garis tengah staff.
// Jika note di luar staff (ada ledger lines), label digeser melewati
// semua ledger line agar tidak ketutupan.
// Toggle global pakai MKE.state.showNoteLabels — sama dengan staff.
function _avoidLedgerYTc(noteY, labelAbove) {
  const topLine = TC.TOP;
  const botLine = TC.TOP + 8 * TC.STEP;
  const PAD = 6;
  if (labelAbove) {
    let safeY = noteY - TC.NOTE_RY - 12;
    if (noteY < topLine - TC.STEP / 2) {
      let topMost = noteY;
      let ly = topLine - 2 * TC.STEP;
      while (ly >= noteY - TC.STEP / 2) {
        topMost = Math.min(topMost, ly);
        ly -= 2 * TC.STEP;
      }
      safeY = Math.min(safeY, topMost - TC.STEP / 2 - PAD);
    }
    return safeY;
  } else {
    let safeY = noteY + TC.NOTE_RY + 14;
    if (noteY > botLine + TC.STEP / 2) {
      let botMost = noteY;
      let ly = botLine + 2 * TC.STEP;
      while (ly <= noteY + TC.STEP / 2) {
        botMost = Math.max(botMost, ly);
        ly += 2 * TC.STEP;
      }
      safeY = Math.max(safeY, botMost + TC.STEP / 2 + PAD);
    }
    return safeY;
  }
}

function drawNoteLabelTc(c, x, y, idx, color, overrideText) {
  if (MKE.state.showNoteLabels === false) return;
  let text;
  if (typeof overrideText === 'string') {
    text = overrideText;
  } else {
    if (typeof idx !== 'number' || idx < 0 || idx >= PIANO_TOTAL_WHITE) return;
    text = MKE.getNoteLabel(idx);
  }
  if (!text) return;
  const middleY = TC.TOP + 4 * TC.STEP;
  const labelAbove = y <= middleY;
  const ly = _avoidLedgerYTc(y, labelAbove);

  c.save();
  c.font = "bold 12px 'Fredoka One', system-ui, sans-serif";
  c.textAlign = 'center';
  c.textBaseline = labelAbove ? 'bottom' : 'top';

  // ── CHROMATIC: render letter + symbol ♯/♭ lebih besar dengan gap (sama seperti drawNoteLabel) ──
  const accidentalMatch = text.match(/^([^\u266F\u266D]+)([\u266F\u266D])(.*)$/);
  if (accidentalMatch) {
    const letterPart  = accidentalMatch[1];
    const accSymbol   = accidentalMatch[2];
    const tailPart    = accidentalMatch[3];
    const baseFontSize = 12;
    const accFontSize  = 17;
    const baseFont = "bold 12px 'Fredoka One', system-ui, sans-serif";
    const accFont  = "bold 17px 'Fredoka One', system-ui, sans-serif";
    const GAP = 3;
    c.font = baseFont;
    const wL = c.measureText(letterPart).width;
    const wT = tailPart ? c.measureText(tailPart).width : 0;
    c.font = accFont;
    const wA = c.measureText(accSymbol).width;
    const totalW = wL + GAP + wA + (tailPart ? GAP + wT : 0);
    const th = accFontSize + 2;
    const bgX = x - totalW/2 - 4;
    const bgY = labelAbove ? (ly - th - 2) : (ly - 2);
    const bgW = totalW + 8, bgH = th + 4;
    c.fillStyle = 'rgba(255,255,255,.92)';
    if (typeof c.roundRect === 'function') {
      c.beginPath(); c.roundRect(bgX, bgY, bgW, bgH, 4); c.fill();
    } else {
      c.fillRect(bgX, bgY, bgW, bgH);
    }
    const LIFT = -2;
    const symY = labelAbove
      ? (ly - baseFontSize/2 + LIFT)
      : (ly + baseFontSize/2 + LIFT);
    c.fillStyle = color || '#0f172a';
    c.textAlign = 'left';
    let cursor = x - totalW/2;
    c.font = baseFont;
    c.textBaseline = labelAbove ? 'bottom' : 'top';
    c.fillText(letterPart, cursor, ly);
    cursor += wL + GAP;
    c.font = accFont;
    c.textBaseline = 'middle';
    c.fillText(accSymbol, cursor, symY);
    cursor += wA;
    if (tailPart) {
      cursor += GAP;
      c.font = baseFont;
      c.textBaseline = labelAbove ? 'bottom' : 'top';
      c.fillText(tailPart, cursor, ly);
    }
    c.restore();
    return;
  }

  const m = c.measureText(text);
  const tw = m.width, th = 12;
  const bgX = x - tw/2 - 4;
  const bgY = labelAbove ? (ly - th - 2) : (ly - 2);
  const bgW = tw + 8, bgH = th + 4;
  c.fillStyle = 'rgba(255,255,255,.92)';
  if (typeof c.roundRect === 'function') {
    c.beginPath(); c.roundRect(bgX, bgY, bgW, bgH, 4); c.fill();
  } else {
    c.fillRect(bgX, bgY, bgW, bgH);
  }
  c.fillStyle = color || '#0f172a';
  c.fillText(text, x, ly);
  c.restore();
}

// Re-build label tuts piano teach (dipanggil saat user toggle mode label)
MKE.refreshTeachPianoLabels = function() {
  const keys = MKE._tc.whiteKeys || [];
  keys.forEach((k, i) => {
    const oldLabel = k.querySelector('.key-label');
    if (!oldLabel) return;
    const w = document.createElement('div');
    w.classList.add('key-label');
    if (i === MIDDLE_C_IDX) {
      const star = document.createElement('div');
      star.classList.add('middle-c-star-game'); star.textContent = '★';
      w.appendChild(star);
    }
    const s = document.createElement('div'); s.classList.add('key-solfege');
    s.textContent = MKE.state.showNoteLabels === false ? '' : MKE.getNoteLabel(i);
    const n = document.createElement('div'); n.classList.add('key-note');
    n.textContent = MKE.state.showNoteLabels === false
      ? ''
      : (PIANO_WHITE_NAMES[i] || '').replace(/[0-9]/g,'');
    w.appendChild(s); w.appendChild(n);
    k.replaceChild(w, oldLabel);
  });
};

function showPressPrompt(show, text) {
  const p = document.getElementById('pressPrompt');
  if (!p) return;
  if (show) { p.textContent = text || '🎹 Tekan tuts!'; p.classList.add('show'); }
  else p.classList.remove('show');
}

function _enableTeachPress(targetIdx, targetBlackIdx) {
  MKE._tc.pressTargetIdx = (typeof targetIdx === 'number') ? targetIdx : -1;
  MKE._tc.pressTargetBlackIdx = (typeof targetBlackIdx === 'number') ? targetBlackIdx : -1;
  MKE._tc.whiteKeys.forEach(k => {
    k.style.pointerEvents = 'auto';
    k.style.cursor = 'pointer';
  });
  // CHROMATIC: enable black keys juga kalau target chromatic
  if (MKE._tc.pressTargetBlackIdx >= 0) {
    MKE._tc.blackKeys.forEach(k => {
      k.style.pointerEvents = 'auto';
      k.style.cursor = 'pointer';
    });
  }
}
function _disableTeachPress() {
  MKE._tc.pressTargetIdx = -1;
  MKE._tc.pressTargetBlackIdx = -1;
  MKE._tc.whiteKeys.forEach(k => {
    k.style.pointerEvents = 'none';
    k.style.cursor = 'default';
  });
  MKE._tc.blackKeys.forEach(k => {
    k.style.pointerEvents = 'none';
    k.style.cursor = 'default';
  });
}

function _handleTeachPress(pressedIdx) {
  if (MKE._tc.pressTargetIdx < 0) return;
  // Kalau target sebenarnya black, klik white key SELALU SALAH (analog Lv1 game).
  if (MKE._tc.pressTargetBlackIdx >= 0) {
    MKE._tc.whiteKeys[pressedIdx].classList.add('miss');
    MKE.playWrong();
    setTimeout(() => MKE._tc.whiteKeys[pressedIdx].classList.remove('miss'), 600);
    return;
  }
  const target = MKE._tc.pressTargetIdx;
  _disableTeachPress();
  MKE.resumeAudio();
  if (pressedIdx === target) {
    MKE.playNoteIdx(pressedIdx);
    MKE._tc.whiteKeys[pressedIdx].classList.add('hit-green');
    showPressPrompt(false);
    if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
    // Redraw canvas: ganti note biru → hijau sekarang user sudah benar
    const cv = document.getElementById('teachStaffCanvas');
    if (cv) {
      const c = cv.getContext('2d');
      const sC = (TC.LEFT + TC.RIGHT) / 2;
      const xT = sC + 56;
      const yT = tcNoteToY(pressedIdx);
      drawTeachBase(c, cv);
      drawNoteTc(c, xT, yT, COLORS.noteCorrect);
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, pressedIdx, COLORS.noteCorrect);
    }
    setTimeout(() => {
      MKE._tc.whiteKeys[pressedIdx]?.classList.remove('hit-green');
      // Auto-advance ke lesson berikutnya
      if (MKE._tc.idx < MKE._tc.anims.length - 1) {
        MKE.showTeachLesson(MKE._tc.idx + 1);
      }
    }, 1100);
  } else {
    MKE.playWrong();
    MKE._tc.whiteKeys[pressedIdx].classList.add('miss');
    setTimeout(() => {
      MKE._tc.whiteKeys[pressedIdx].classList.remove('miss');
      _enableTeachPress(target);  // re-enable press
    }, 600);
  }
}

// CHROMATIC: handle press di tuts hitam saat lesson chromatic
function _handleTeachPressBlack(pressedBi) {
  if (MKE._tc.pressTargetBlackIdx < 0) return;
  const targetBi = MKE._tc.pressTargetBlackIdx;
  const targetWhiteIdx = MKE._tc.pressTargetIdx;
  _disableTeachPress();
  MKE.resumeAudio();
  if (pressedBi === targetBi) {
    MKE.playBlackNoteIdx(pressedBi);
    MKE._tc.blackKeys[pressedBi].classList.add('hit-green');
    showPressPrompt(false);
    if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
    // Redraw canvas: ganti note biru → hijau
    const anim = MKE._tc.anims[MKE._tc.idx];
    const cv = document.getElementById('teachStaffCanvas');
    if (cv && anim) {
      const c = cv.getContext('2d');
      const sC = (TC.LEFT + TC.RIGHT) / 2;
      const xT = anim.sameSpot ? sC : (sC + 56);
      const yT = tcNoteToY(anim.toIdx);
      drawTeachBase(c, cv);
      drawTargetNote(c, xT, yT, COLORS.noteCorrect);
      const toLabel = anim.toBlack ? MKE.getChromaticLabel(anim.toTargetName) : undefined;
      drawNoteLabelTc(c, xT, yT, anim.toIdx, COLORS.noteCorrect, toLabel);
    }
    setTimeout(() => {
      MKE._tc.blackKeys[pressedBi]?.classList.remove('hit-green');
      if (MKE._tc.idx < MKE._tc.anims.length - 1) {
        MKE.showTeachLesson(MKE._tc.idx + 1);
      }
    }, 1100);
  } else {
    MKE.playWrong();
    MKE._tc.blackKeys[pressedBi].classList.add('miss');
    setTimeout(() => {
      MKE._tc.blackKeys[pressedBi].classList.remove('miss');
      _enableTeachPress(targetWhiteIdx, targetBi);
    }, 600);
  }
}

function runTeachAnim(animIdx) {
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
  const anim = MKE._tc.anims[animIdx];
  if (!anim) return;
  const { fromIdx, toIdx, type, fromName, toName,
          fromBlack, fromBlackIdx, fromTargetName,
          toBlack, toBlackIdx, toTargetName } = anim;
  const cv = document.getElementById('teachStaffCanvas');
  if (!cv) return;
  const c = cv.getContext('2d');

  // ── CHROMATIC LESSON: render khusus dengan accidental + label ──
  // Phase chromatic:
  //   ph 0 BLINK     — ghost target biru transparan + accidental, source oranye blinking
  //   ph 1 SLIDE     — note bergerak (X dan Y) dari source ke target, audio per langkah
  //   ph 2 ARRIVED   — note di target HIJAU + label kromatis (sebelumnya biru)
  //   ph 3 PRESS     — tunggu user klik tuts target. Tuts oranye start TETAP terlihat
  //                    sampai user pencet target (sesuai feedback user).
  //
  // CATATAN: oranye start key **persist** dari phase 0 sampai phase 3 selesai.
  // Begitu user pencet target → tuts target jadi hijau, oranye di-clear oleh
  // _handleTeachPress / _handleTeachPressBlack.
  if (type === 'chromatic') {
    let phase = 0, phaseStart = null, loopCount = 0, lastSoundPlayed = false;
    const C_BLINK   = 2400;
    const C_SLIDE   = 1800;
    const C_ARRIVED = 1500;
    const sameSpot = (fromIdx === toIdx) && (!!fromBlack === !!toBlack);

    // Helper: highlight start key (oranye) — chromatic atau white
    function highlightStartOrange() {
      if (fromBlack && typeof fromBlackIdx === 'number') {
        tcHighlightBlackKey(fromBlackIdx, 'orange');
      } else {
        tcHighlightKey(fromIdx, 'orange');
      }
    }
    // Helper: highlight target key dengan warna (blue/green)
    function highlightTarget(color) {
      if (toBlack && typeof toBlackIdx === 'number') {
        tcHighlightBlackKey(toBlackIdx, color);
      } else {
        tcHighlightKey(toIdx, color);
      }
    }
    // Helper: render source note (oranye) + accidental
    function drawSourceNote(c, x, y) {
      drawNoteTc(c, x, y, COLORS.note1);
      drawLedgerTc(c, x, y);
      if (fromBlack) MKE.drawAccidentalAt(c, x - 26, y, fromTargetName, COLORS.note1);
    }
    // Helper: render target note dengan warna tertentu (biru/hijau) + accidental
    function drawTargetNote(c, x, y, color) {
      drawNoteTc(c, x, y, color);
      drawLedgerTc(c, x, y);
      if (toBlack) MKE.drawAccidentalAt(c, x - 26, y, toTargetName, color);
    }
    // Helper: render ghost target (biru transparan)
    function drawGhostTarget(c, x, y) {
      c.save(); c.globalAlpha = 0.22;
      drawTargetNote(c, x, y, COLORS.note2);
      c.restore();
    }

    function cFrame(ts) {
      if (!MKE._tc.active) { tcClearKeys(); return; }
      if (phaseStart === null) phaseStart = ts;
      const elapsed = ts - phaseStart;
      const sC = (TC.LEFT + TC.RIGHT) / 2;
      const xF = sameSpot ? sC : (sC - 56);
      const xT = sameSpot ? sC : (sC + 56);
      const yF = tcNoteToY(fromIdx);
      const yT = tcNoteToY(toIdx);

      drawTeachBase(c, cv);

      if (phase === 0) {
        // BLINK — ghost target + source blinking
        const blink = Math.floor(elapsed / 320) % 2 === 0;
        if (!sameSpot) drawGhostTarget(c, xT, yT);
        if (sameSpot) {
          // sameSpot: render ghost target
          drawGhostTarget(c, xT, yT);
        }
        if (blink) {
          if (!sameSpot) {
            drawSourceNote(c, xF, yF);
            const fromLabel = fromBlack ? MKE.getChromaticLabel(fromTargetName) : undefined;
            drawNoteLabelTc(c, xF, yF, fromIdx, COLORS.note1, fromLabel);
          }
          // Highlight oranye start (persist sepanjang animasi)
          highlightStartOrange();
        }
        // Note: tcClearKeys hanya saat blink off, supaya start key tetap "berkedip"
        // tapi di chromatic kita tidak clear — start key tetap terlihat oranye.
        // Selalu redraw oranye supaya tetap terlihat:
        if (!blink) {
          tcClearKeys();
          // Kembali highlight start oranye saat blink off (note "menghilang" tapi tuts oranye tetap)
          highlightStartOrange();
        }
        if (elapsed >= C_BLINK) {
          if (sameSpot) {
            // sameSpot: skip slide, langsung ke ARRIVED
            phase = 2; phaseStart = ts;
            highlightTarget('green');  // langsung hijau (no slide)
            if (toBlack) MKE.playBlackNoteIdx(toBlackIdx);
            else         MKE.playNoteIdx(toIdx);
            lastSoundPlayed = true;
          } else {
            phase = 1; phaseStart = ts;
            // Mainkan note source dulu (start of slide)
            if (fromBlack) MKE.playBlackNoteIdx(fromBlackIdx);
            else           MKE.playNoteIdx(fromIdx);
          }
        }
      } else if (phase === 1) {
        // SLIDE — note bergerak X+Y dari source ke target.
        // Source dan target beda warna: source ORANYE, target HIJAU saat sampai.
        const t = Math.min(1, elapsed / C_SLIDE);
        const eased = t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t;
        const cx = xF + (xT - xF) * eased;
        const cy = yF + (yT - yF) * eased;
        // Ghost target (biru transparan, tujuan akhir)
        drawGhostTarget(c, xT, yT);
        // Note bergerak: warna oranye sampai hampir tiba, lalu transisi
        // Sederhananya: tetap oranye selama slide.
        drawNoteTc(c, cx, cy, COLORS.note1);
        drawLedgerTc(c, cx, cy);
        // Accidental: kalau target chromatic, gambar accidental di "depan" note
        // bergerak saat sudah lebih dari 50% perjalanan (mendekati target).
        if (toBlack && eased > 0.5) {
          MKE.drawAccidentalAt(c, cx - 26, cy, toTargetName, COLORS.note1);
        }
        // Tuts: tetap highlight oranye start (persist sesuai req)
        // Tidak clear, tidak update — biarkan oranye terlihat sepanjang slide.
        highlightStartOrange();
        if (t >= 1) {
          phase = 2; phaseStart = ts;
          // Sampai di target → tuts target jadi HIJAU (tapi oranye start TETAP)
          highlightTarget('green');
          if (toBlack) MKE.playBlackNoteIdx(toBlackIdx);
          else         MKE.playNoteIdx(toIdx);
          lastSoundPlayed = true;
        }
      } else if (phase === 2) {
        // ARRIVED — note di target HIJAU + label kromatis
        drawTargetNote(c, xT, yT, COLORS.noteCorrect);
        const toLabel = toBlack ? MKE.getChromaticLabel(toTargetName) : undefined;
        drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect, toLabel);
        // Render source note tetap oranye di posisi awal (kalau beda spot)
        if (!sameSpot) {
          drawSourceNote(c, xF, yF);
          const fromLabel = fromBlack ? MKE.getChromaticLabel(fromTargetName) : undefined;
          drawNoteLabelTc(c, xF, yF, fromIdx, COLORS.note1, fromLabel);
        }
        // Tuts: oranye start + hijau target keduanya terlihat
        highlightStartOrange();
        highlightTarget('green');
        if (elapsed >= C_ARRIVED) {
          if (loopCount < 1) {
            // Loop sekali — ulangi animasi dari BLINK
            loopCount++;
            phase = 0; phaseStart = null; lastSoundPlayed = false;
            tcClearKeys();
          } else {
            // Setelah loop ke-2: tampilkan note oranye static + label arah
            phase = 7; phaseStart = ts;
            tcClearKeys();
            highlightStartOrange();
            highlightTarget('green');
          }
        }
      } else if (phase === 7) {
        // DIRECTION LABEL (chromatic) — note oranye + hijau static + teks arah
        drawTargetNote(c, xT, yT, COLORS.noteCorrect);
        const toLabel7 = toBlack ? MKE.getChromaticLabel(toTargetName) : undefined;
        drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect, toLabel7);
        if (!sameSpot) {
          drawSourceNote(c, xF, yF);
          const fromLabel7 = fromBlack ? MKE.getChromaticLabel(fromTargetName) : undefined;
          drawNoteLabelTc(c, xF, yF, fromIdx, COLORS.note1, fromLabel7);
        }
        highlightStartOrange();
        highlightTarget('green');
        // Teks arah
        const dirLabel7 = toIdx > fromIdx ? '↑ Naik' : toIdx < fromIdx ? '↓ Turun' : '↔ Sama';
        const dirColor7 = toIdx > fromIdx ? '#3B82F6' : toIdx < fromIdx ? '#EF4444' : '#10B981';
        const dirX7 = sameSpot ? xT : (xF + xT) / 2;
        const topY7 = Math.min(yF, yT);
        const dirY7 = topY7 - 28;
        c.save();
        c.font = "bold 16px 'Fredoka One', system-ui, sans-serif";
        c.textAlign = 'center'; c.textBaseline = 'bottom';
        const tw7 = c.measureText(dirLabel7).width;
        c.fillStyle = 'rgba(255,255,255,0.92)';
        if (typeof c.roundRect === 'function') {
          c.beginPath(); c.roundRect(dirX7 - tw7/2 - 8, dirY7 - 20, tw7 + 16, 24, 8); c.fill();
        } else {
          c.fillRect(dirX7 - tw7/2 - 8, dirY7 - 20, tw7 + 16, 24);
        }
        c.fillStyle = dirColor7;
        c.fillText(dirLabel7, dirX7, dirY7);
        c.restore();
        if (elapsed >= 1800) {
          phase = 3; phaseStart = ts;
          showPressPrompt(true, MKE.tr('teachPressPrompt'));
          _enableTeachPress(toIdx, toBlack ? toBlackIdx : -1);
        }
      } else if (phase === 3) {
        // PRESS PROMPT — note BIRU static + tuts target blink BIRU, tuts start TETAP oranye
        drawTargetNote(c, xT, yT, COLORS.note2);
        const toLabel = toBlack ? MKE.getChromaticLabel(toTargetName) : undefined;
        drawNoteLabelTc(c, xT, yT, toIdx, COLORS.note2, toLabel);
        highlightStartOrange();
        const kb = Math.floor(elapsed / 380) % 2 === 0;
        if (kb) {
          highlightTarget('blue');
        } else {
          // Saat blink off — clear hanya target key, jangan ganggu start
          if (toBlack && typeof toBlackIdx === 'number') {
            const bk = MKE._tc.blackKeys[toBlackIdx];
            if (bk) bk.classList.remove('hit');
          } else {
            const wk = MKE._tc.whiteKeys[toIdx];
            if (wk) wk.classList.remove('hit');
          }
        }
      }
      MKE._tc.animRAF = requestAnimationFrame(cFrame);
    }
    MKE._tc.animRAF = requestAnimationFrame(cFrame);
    return;  // skip diatonic logic below
  }

  const BLINK_DUR = type === 'same' ? 2200 : 2600;
  const SLIDE_DUR = 1800;
  const isDown = toIdx < fromIdx;
  const sign = isDown ? -1 : 1;
  const totalSteps = Math.abs(toIdx - fromIdx) || 1;
  let phase = 0, phaseStart = null, loopCount = 0, lastSoundIdx = -1;
  let stepsDone = 0, slideFrom = fromIdx;
  let slideTo = isDown ? Math.max(toIdx, fromIdx + sign) : Math.min(toIdx, fromIdx + sign);

  function frame(ts) {
    if (!MKE._tc.active) { tcClearKeys(); return; }
    if (phaseStart === null) phaseStart = ts;
    const elapsed = ts - phaseStart;
    const sC = (TC.LEFT + TC.RIGHT) / 2;
    const xF = sC - 56, xT = sC + 56;
    const yF = tcNoteToY(fromIdx), yT = tcNoteToY(toIdx);

    drawTeachBase(c, cv);

    if (phase === 0) {
      // BLINK
      const n1b = Math.floor(elapsed / 320) % 2 === 0;
      // Ghost note biru (tanpa label — biar tidak distraktif)
      c.save(); c.globalAlpha = .22;
      drawNoteTc(c, xT, yT, COLORS.note2);
      c.restore();
      drawLedgerTc(c, xT, yT);
      // Note oranye blinking
      if (n1b) {
        drawNoteTc(c, xF, yF, COLORS.note1);
        drawLedgerTc(c, xF, yF);
        drawNoteLabelTc(c, xF, yF, fromIdx, COLORS.note1);
        tcClearKeys();
        tcHighlightKey(fromIdx, 'orange');
      } else {
        tcClearKeys();
      }
      if (elapsed >= BLINK_DUR) {
        if (type === 'same') {
          phase = 6; phaseStart = ts; MKE.playNoteIdx(fromIdx);
        } else {
          phase = 1; phaseStart = ts;
          stepsDone = 0; slideFrom = fromIdx;
          slideTo = isDown ? Math.max(toIdx, fromIdx + sign) : Math.min(toIdx, fromIdx + sign);
          tcClearKeys();
          tcHighlightKey(fromIdx, 'orange');
          MKE.playNoteIdx(fromIdx);
          lastSoundIdx = fromIdx;
        }
      }
    } else if (phase === 1) {
      // SLIDE
      const t = Math.min(1, elapsed / SLIDE_DUR);
      const eased = t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t;
      const segFromX = xF + (xT - xF) * (stepsDone / totalSteps);
      const segToX   = xF + (xT - xF) * ((stepsDone + 1) / totalSteps);
      const cx = segFromX + (segToX - segFromX) * eased;
      const yCur = tcNoteToY(slideFrom) + (tcNoteToY(slideTo) - tcNoteToY(slideFrom)) * eased;
      // Ghost target
      c.save(); c.globalAlpha = .22;
      drawNoteTc(c, xT, yT, COLORS.note2); c.restore();
      drawLedgerTc(c, xT, yT);
      drawNoteTc(c, cx, yCur, COLORS.note1);
      drawLedgerTc(c, cx, yCur);
      // Label note yang sedang sliding (ikut posisi & idx terdekat)
      const labelIdx = eased < 0.5 ? slideFrom : slideTo;
      drawNoteLabelTc(c, cx, yCur, labelIdx, COLORS.note1);
      const curPitch = Math.round(slideFrom + (slideTo - slideFrom) * eased);
      if (curPitch !== lastSoundIdx && eased > 0.08 && eased < 0.92) {
        lastSoundIdx = curPitch;
        MKE.playNoteIdx(curPitch);
      }
      // CHANGED: tuts oranye START PERSIST — clear lalu re-highlight start (fromIdx)
      // bukan posisi note yang lagi sliding. Ini supaya user tahu start key
      // yang asli, dan oranye tetap visible sampai user pencet target.
      tcClearKeys();
      tcHighlightKey(fromIdx, 'orange');
      if (t >= 1) {
        if (stepsDone >= totalSteps - 1) {
          phase = 3; phaseStart = ts;
          // ARRIVED: tuts oranye start TETAP, tambah hijau di target
          tcClearKeys();
          tcHighlightKey(fromIdx, 'orange');
          tcHighlightKey(toIdx, 'green');  // CHANGED: biru → hijau saat sampai
          MKE.playNoteIdx(toIdx); lastSoundIdx = -1;
        } else {
          stepsDone++;
          slideFrom = slideTo;
          slideTo = isDown ? Math.max(toIdx, slideFrom + sign) : Math.min(toIdx, slideFrom + sign);
          phaseStart = ts;
          // Antar-step: tuts oranye start tetap, jangan ganti ke slideFrom
          tcClearKeys();
          tcHighlightKey(fromIdx, 'orange');
          MKE.playNoteIdx(slideFrom); lastSoundIdx = slideFrom;
        }
      }
    } else if (phase === 3) {
      // ARRIVED — note target HIJAU + label, tuts start TETAP oranye
      drawNoteTc(c, xT, yT, COLORS.noteCorrect);    // CHANGED: biru → hijau
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect);  // CHANGED: warna hijau
      // Tuts: oranye start + hijau target
      tcHighlightKey(fromIdx, 'orange');
      tcHighlightKey(toIdx, 'green');               // CHANGED: blue → green
      if (elapsed > 1200) {
        if (loopCount < 1) {
          loopCount++;
          phase = 0; phaseStart = null; lastSoundIdx = -1;
          stepsDone = 0;
          slideFrom = fromIdx;
          slideTo = isDown ? Math.max(toIdx, fromIdx + sign) : Math.min(toIdx, fromIdx + sign);
          tcClearKeys();
        } else {
          // Setelah loop ke-2 selesai: tampilkan note oranye static + label arah
          phase = 7; phaseStart = ts;
          tcClearKeys();
          tcHighlightKey(fromIdx, 'orange');
          tcHighlightKey(toIdx, 'green');
        }
      }
    } else if (phase === 7) {
      // DIRECTION LABEL — note oranye start static + note hijau target + teks arah
      // Ditampilkan ~1800ms sebelum masuk press prompt
      drawNoteTc(c, xF, yF, COLORS.note1);
      drawLedgerTc(c, xF, yF);
      drawNoteLabelTc(c, xF, yF, fromIdx, COLORS.note1);
      drawNoteTc(c, xT, yT, COLORS.noteCorrect);
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect);
      tcHighlightKey(fromIdx, 'orange');
      tcHighlightKey(toIdx, 'green');
      // Teks arah: ditempatkan di atas ujung stem yang lebih tinggi (atau di bawah jika
      // kedua note di bawah garis tengah) — aman dari notehead, stem, dan note name.
      const middleY = TC.TOP + 4 * TC.STEP;
      const dirLabel = toIdx > fromIdx ? '↑ Naik' : toIdx < fromIdx ? '↓ Turun' : '↔ Sama';
      const dirColor = toIdx > fromIdx ? '#3B82F6' : toIdx < fromIdx ? '#EF4444' : '#10B981';
      // Posisi X: antara note from dan note to, sedikit ke kanan tengah
      const dirX = (xF + xT) / 2;
      // Posisi Y: di atas KEDUA note (ambil Y terkecil = posisi teratas) - 28px
      const topY = Math.min(yF, yT);
      const dirY = topY - 28;
      c.save();
      c.font = "bold 16px 'Fredoka One', system-ui, sans-serif";
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      const tw = c.measureText(dirLabel).width;
      // Background pill
      c.fillStyle = 'rgba(255,255,255,0.92)';
      if (typeof c.roundRect === 'function') {
        c.beginPath(); c.roundRect(dirX - tw/2 - 8, dirY - 20, tw + 16, 24, 8); c.fill();
      } else {
        c.fillRect(dirX - tw/2 - 8, dirY - 20, tw + 16, 24);
      }
      c.fillStyle = dirColor;
      c.fillText(dirLabel, dirX, dirY);
      c.restore();
      if (elapsed > 1800) {
        phase = 4; phaseStart = ts;
        showPressPrompt(true, MKE.tr('teachPressPrompt'));
        _enableTeachPress(toIdx);
      }
    } else if (phase === 4) {
      // PRESS PROMPT — note BIRU static + tuts target blink BIRU, tuts start TETAP oranye
      drawNoteTc(c, xT, yT, COLORS.note2);
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, toIdx, COLORS.note2);
      const kb = Math.floor(elapsed / 380) % 2 === 0;
      // Start oranye PERSIST — selalu visible
      tcClearKeys();
      tcHighlightKey(fromIdx, 'orange');
      // Target BIRU blink supaya jelas yg harus dipencet
      if (kb) tcHighlightKey(toIdx, 'blue');       // CHANGED: blue → green
    } else if (phase === 6) {
      // SLIDE HORIZONTAL — oranye bergerak dari xF ke xT, lalu jadi hijau
      const t     = Math.min(1, elapsed / 1800);
      const eased = t < 0.5 ? 2*t*t : -1 + (4-2*t)*t;
      const cx    = xF + (xT - xF) * eased;   // hanya X yang berubah

      // Ghost biru di posisi target
      c.save(); c.globalAlpha = 0.22;
      drawNoteTc(c, xT, yT, COLORS.note2);
      c.restore();
      drawLedgerTc(c, xT, yT);

      // Note oranye bergerak ke kanan
      drawNoteTc(c, cx, yT, COLORS.note1);
      drawLedgerTc(c, cx, yT);

      // Tuts oranye start PERSIST (fromIdx = toIdx untuk type 'same')
      tcClearKeys();
      tcHighlightKey(fromIdx, 'orange');

      if (t >= 1) {
        phase = 5; phaseStart = ts;
        MKE.playNoteIdx(toIdx);
        // ARRIVED: tuts hijau (untuk same-spot, fromIdx === toIdx, tuts itu sama)
        tcClearKeys();
        tcHighlightKey(toIdx, 'green');             // CHANGED: blue → green
      }  
    } else if (phase === 5) {
      // SAME — note hijau static + tuts hijau, ripple effect, then direction label
      drawNoteTc(c, xT, yT, COLORS.noteCorrect);    // CHANGED: biru → hijau
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect);
      tcHighlightKey(toIdx, 'green');               // CHANGED: blue → green
      if (elapsed > 1500) {
        if (loopCount < 1) {
          loopCount++;
          phase = 0; phaseStart = null; lastSoundIdx = -1;
          tcClearKeys();
        } else {
          // Setelah loop ke-2: tampilkan direction label sebelum press prompt
          phase = 7; phaseStart = ts;
          tcClearKeys();
          tcHighlightKey(toIdx, 'green');
        }
      }
    } else if (phase === 7) {
      // DIRECTION LABEL (same) — satu note hijau + teks "↔ Sama"
      drawNoteTc(c, xT, yT, COLORS.noteCorrect);
      drawLedgerTc(c, xT, yT);
      drawNoteLabelTc(c, xT, yT, toIdx, COLORS.noteCorrect);
      tcHighlightKey(toIdx, 'green');
      const dirY7s = yT - 28;
      c.save();
      c.font = "bold 16px 'Fredoka One', system-ui, sans-serif";
      c.textAlign = 'center'; c.textBaseline = 'bottom';
      const tw7s = c.measureText('↔ Sama').width;
      c.fillStyle = 'rgba(255,255,255,0.92)';
      if (typeof c.roundRect === 'function') {
        c.beginPath(); c.roundRect(xT - tw7s/2 - 8, dirY7s - 20, tw7s + 16, 24, 8); c.fill();
      } else {
        c.fillRect(xT - tw7s/2 - 8, dirY7s - 20, tw7s + 16, 24);
      }
      c.fillStyle = '#10B981';
      c.fillText('↔ Sama', xT, dirY7s);
      c.restore();
      if (elapsed > 1800) {
        phase = 4; phaseStart = ts;
        showPressPrompt(true, MKE.tr('teachPressPrompt'));
        _enableTeachPress(toIdx);
      }
    }
    MKE._tc.animRAF = requestAnimationFrame(frame);
  }
  MKE._tc.animRAF = requestAnimationFrame(frame);
}

// ══ UPDATE UI ══════════════════════════════════════════════════════
function updateProgDots() {
  const wrap = document.getElementById('progDots'); if (!wrap) return;
  wrap.innerHTML = '';
  MKE._tc.anims.forEach((_, i) => {
    const d = document.createElement('div');
    d.classList.add('prog-dot');
    if (i === MKE._tc.idx)     d.classList.add('active');
    else if (i < MKE._tc.idx)  d.classList.add('done');
    wrap.appendChild(d);
  });
}

function showTeachSectionHeader() {
  const sh = document.getElementById('teachSectionHeader');
  if (!sh) return;
  const label = MKE._tc.currentClef === 'G' ? MKE.tr('clefGLabel') : MKE.tr('clefFLabel');
  sh.textContent = `📖 ${label}`;
}

function showEmptyClef() {
  const content = document.getElementById('teachContent');
  if (!content) return;
  content.innerHTML = `
    <div class="teach-empty-msg">
      <span class="big">🎼</span>
      ${MKE.tr('teachEmptyClef')}
    </div>
  `;
  document.getElementById('animTitle').textContent = '';
  document.getElementById('animCounter').textContent = '—';
  const pd = document.getElementById('progDots'); if (pd) pd.innerHTML = '';
  document.getElementById('teachPrev').style.visibility = 'hidden';
  document.getElementById('teachNext').style.visibility = 'hidden';
  document.getElementById('watchAgainBtn').style.visibility = 'hidden';
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
}

function restoreTeachContent() {
  const content = document.getElementById('teachContent');
  if (!content) return;
  content.innerHTML = `
    <canvas id="teachStaffCanvas" width="380" height="230"></canvas>
    <div id="teachPianoWrap"><div id="teachPiano"></div></div>
    <div id="pressPrompt" class="press-prompt"></div>
  `;
  document.getElementById('teachPrev').style.visibility = 'visible';
  document.getElementById('teachNext').style.visibility = 'visible';
  document.getElementById('watchAgainBtn').style.visibility = 'visible';
}

// Flag: spotlight teach hanya ditampilkan SEKALI per sesi (dari startScreen → teachScreen)
// Reset ke false setiap kali user kembali ke startScreen.
let _teachSpotlightShown = false;

MKE.showTeachLesson = function(idx) {
  if (!MKE._tc.anims || MKE._tc.anims.length === 0) { showEmptyClef(); return; }
  restoreTeachContent();
  MKE._tc.idx = idx;
  const anim = MKE._tc.anims[idx];
  if (!anim) return;
  document.getElementById('animCounter').textContent = `Lesson ${idx+1} dari ${MKE._tc.anims.length}`;
  document.getElementById('animTitle').textContent = anim.title;
  const prev = document.getElementById('teachPrev');
  if (prev) { prev.style.opacity = idx === 0 ? '0.35' : '1'; prev.style.pointerEvents = idx === 0 ? 'none' : 'auto'; }
  updateProgDots();
  showTeachSectionHeader();
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
  tcClearKeys();
  buildTeachPiano();
  // Auto-scroll: kalau target chromatic, scroll ke target black key
  if (anim.toBlack && typeof anim.toBlackIdx === 'number') {
    setTimeout(() => {
      const bk = MKE._tc.blackKeys[anim.toBlackIdx];
      const pianoEl = document.getElementById('teachPiano');
      const wrap = pianoEl?.parentElement;
      if (wrap && bk) {
        MKE.smoothScrollTo(wrap, Math.max(0, bk.offsetLeft + bk.offsetWidth/2 - wrap.offsetWidth/2), 600);
      } else {
        scrollTeachPianoToKey(anim.fromIdx, anim.toIdx);
      }
    }, 80);
  } else {
    setTimeout(() => scrollTeachPianoToKey(anim.fromIdx, anim.toIdx), 80);
  }
  // Highlight start: kalau chromatic → black key oranye, else white key
  if (anim.fromBlack && typeof anim.fromBlackIdx === 'number') {
    tcHighlightBlackKey(anim.fromBlackIdx, 'orange');
  } else {
    tcHighlightKey(anim.fromIdx, 'orange');
  }

  // Spotlight teach — hanya di lesson 0, hanya sekali per sesi masuk dari startScreen
  if (idx === 0 && !_teachSpotlightShown) {
    _teachSpotlightShown = true;
    // Delay 350ms: tunggu canvas ter-render & piano ter-scroll sebelum spotlight muncul
    setTimeout(() => {
      MKE.runSpotlightTeach(anim, () => runTeachAnim(idx));
    }, 350);
  } else {
    runTeachAnim(idx);
  }
};

MKE.switchTeachClef = function(clef) {
  MKE._tc.currentClef = clef;
  MKE._tc.anims = MKE.TEACH_LESSONS[clef] || [];
  document.getElementById('tabBtnG').classList.toggle('active', clef === 'G');
  document.getElementById('tabBtnF').classList.toggle('active', clef === 'F');
  MKE._tc.idx = 0;
  showTeachSectionHeader();
  if (MKE._tc.anims.length === 0) showEmptyClef();
  else MKE.showTeachLesson(0);
};

MKE.teachNext = function() {
  if (MKE._tc.anims.length === 0) return;
  if (MKE._tc.idx < MKE._tc.anims.length - 1) MKE.showTeachLesson(MKE._tc.idx + 1);
  else MKE.initGame(1);
};
MKE.teachPrev = function() {
  if (MKE._tc.idx > 0) MKE.showTeachLesson(MKE._tc.idx - 1);
};
MKE.watchAgain = function() {
  if (MKE._tc.anims.length > 0) MKE.showTeachLesson(MKE._tc.idx);
};

MKE.showTeachScreen = function(preselectClef, preselectIdx) {
  if (MKE.state.animRAF) { cancelAnimationFrame(MKE.state.animRAF); MKE.state.animRAF = null; }
  if (MKE.state.timerInterval) { clearInterval(MKE.state.timerInterval); MKE.state.timerInterval = null; }
  MKE.stopQTimer();
  MKE.stopMic();
  MKE.hideMicBtn();
  MKE.stopBgMusic();

  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('teachScreen').classList.remove('hidden');
  document.body.classList.remove('game-active');

  MKE._tc.active = true;
  const clef = preselectClef || MKE.CFG._initialTeachClef || 'G';
  MKE.switchTeachClef(clef);
  if (typeof preselectIdx === 'number') MKE.showTeachLesson(preselectIdx);

  MKE.startBgMusic();
};

MKE.backToStart = function() {
  MKE._tc.active = false;
  _teachSpotlightShown = false;  // reset agar spotlight muncul lagi next visit
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
  _disableTeachPress();   // CHROMATIC: pastikan press state cleared
  tcClearKeys();
  document.getElementById('teachScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.remove('hidden');
  MKE.startBgMusic();
};

// ══ NEED HELP: dari game → lesson yang paling mirip soal aktif ═════
MKE.goToLessonForCurrentQ = function() {
  const pair = MKE.ACTIVE_PAIRS[MKE.state.currentQ];
  if (!pair) return;
  const ref = MKE.findRelevantLesson(pair.clef, pair.startIdx, pair.targetIdx, pair);
  // Cleanup game state — stopHintAnim() membersihkan semua timer hint
  // (termasuk _helpSpotlightTimer) agar spotlight helpBtn tidak muncul di teach screen
  if (MKE.state.timerInterval) { clearInterval(MKE.state.timerInterval); MKE.state.timerInterval = null; }
  MKE.stopQTimer();
  MKE.stopHintAnim();
  MKE.stopMic();
  MKE.hideMicBtn();
  MKE.cleanupSpotlight();
  // Dari game: skip spotlight teach — user sudah tahu konteks halaman ini
  _teachSpotlightShown = true;
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('teachScreen').classList.remove('hidden');
  MKE._tc.active = true;
  MKE.switchTeachClef(ref.clef);
  MKE.showTeachLesson(ref.idx);
};

console.log('[MKE] 08-teach loaded.');
})();
