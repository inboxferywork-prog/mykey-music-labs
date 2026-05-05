// ══════════════════════════════════════════════════════════════════
// engine/05-staff.js  — MyKey Engine v2
// Staff canvas drawing — game screen & teach screen
// ══════════════════════════════════════════════════════════════════
// v2 CHANGES:
//   - Tambah GS (Grand Staff) constants untuk Level 4
//   - Tambah drawGrandStaffL4(group, activeNoteIdx, answeredMap)
//     Render grand staff: treble atas + bass bawah + brace kiri
//     4 slot note horizontal, masing-masing dengan state:
//       ghost  → abu-abu (belum giliran)
//       biru   → target aktif (harus dijawab sekarang)
//       hijau  → sudah dijawab benar
//   - drawStaff() tetap utuh untuk Level 1 & 3
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { COLORS, MIDDLE_C_IDX } = MKE;

// ══ SINGLE STAFF GEOMETRY (Level 1 & 3) ═══════════════════════════
const STAFF = {
  TOP_Y: 70,
  STEP: 13,
  LEFT_X: 50,
  RIGHT_X: 330,
};
STAFF.NOTE_RX = STAFF.STEP * 1.02;
STAFF.NOTE_RY = STAFF.STEP * 0.75;
STAFF.C4_Y_TREBLE = STAFF.TOP_Y + 10 * STAFF.STEP;
STAFF.MIDDLE_LINE_Y = STAFF.TOP_Y + 4 * STAFF.STEP;
MKE.STAFF = STAFF;

// ══ GRAND STAFF GEOMETRY (Level 4) ════════════════════════════════
// Budget canvas H=250px, layout:
//   MARGIN_TOP = 6*STEP  (~47px) — ruang ledger atas treble s/d A5
//   treble 5 garis       = 8*STEP
//   GAP middle C         = 4*STEP — proporsional, cukup untuk ledger C4
//   bass 5 garis         = 8*STEP
//   MARGIN_BOT = 6*STEP  (~47px) — ruang ledger bawah bass s/d E2
//   Total = 32*STEP → STEP=7.8 → 32×7.8 = 249.6 ≈ 250px
//
// Tidak ada brace kiri. Tidak ada barline kiri.
// Clef (ghosted, opacity ~0.22) digambar langsung di kiri masing-masing staff.
const GS = {
  STEP:    7.8,
  LEFT_X:  42,
  RIGHT_X: 372,
};
GS.MARGIN_TOP  = 6 * GS.STEP;                    // ~46.8px
GS.TREBLE_TOP  = GS.MARGIN_TOP;
GS.TREBLE_BOT  = GS.TREBLE_TOP + 8 * GS.STEP;
GS.GAP         = 4 * GS.STEP;                    // ~31px — ruang middle C
GS.BASS_TOP    = GS.TREBLE_BOT + GS.GAP;
GS.BASS_BOT    = GS.BASS_TOP + 8 * GS.STEP;
GS.NOTE_RX     = GS.STEP * 1.0;
GS.NOTE_RY     = GS.STEP * 0.72;

// Middle C (C4, idx=11): satu ledger di bawah bottom treble line
GS.C4_Y_TREBLE = GS.TREBLE_BOT + 2 * GS.STEP;
// Bass: Middle C = satu ledger di atas top bass line
GS.C4_Y_BASS   = GS.BASS_TOP - 2 * GS.STEP;

// Garis tengah masing-masing staff (untuk stem direction)
GS.TREBLE_MID  = GS.TREBLE_TOP + 4 * GS.STEP;
GS.BASS_MID    = GS.BASS_TOP   + 4 * GS.STEP;

// 4 slot X positions (rata di dalam staff)
const _gsWidth = GS.RIGHT_X - GS.LEFT_X;
GS.SLOTS = [0,1,2,3].map(i => GS.LEFT_X + (_gsWidth / 5) * (i + 1));

MKE.GS = GS;

// ══ STEM DIRECTION ═════════════════════════════════════════════════
MKE.shouldStemDown = function(noteY, middleY) {
  const ref = (typeof middleY === 'number') ? middleY : STAFF.MIDDLE_LINE_Y;
  return noteY <= ref;
};

// ══ NOTE → Y (single staff) ════════════════════════════════════════
MKE.noteToY_G = function(idx) {
  return STAFF.C4_Y_TREBLE - (idx - MIDDLE_C_IDX) * STAFF.STEP;
};
MKE.noteToY_F = function(idx) {
  return STAFF.TOP_Y + (9 - idx) * STAFF.STEP;
};
MKE.noteToY = function(idx, clef) {
  return clef === 'F' ? MKE.noteToY_F(idx) : MKE.noteToY_G(idx);
};

// ══ NOTE → Y (grand staff — clef-aware) ═══════════════════════════
// Treble: C4_Y_TREBLE sebagai referensi
// Bass:   A3 (idx=9) = top line bass → Y = BASS_TOP
//         Rumus: BASS_TOP + (9 - idx) * STEP  (sama dengan noteToY_F tapi pakai GS constants)
MKE.gsNoteToY_G = function(idx) {
  return GS.C4_Y_TREBLE - (idx - MIDDLE_C_IDX) * GS.STEP;
};
MKE.gsNoteToY_F = function(idx) {
  return GS.BASS_TOP + (9 - idx) * GS.STEP;
};
MKE.gsNoteToY = function(idx, clef) {
  return clef === 'F' ? MKE.gsNoteToY_F(idx) : MKE.gsNoteToY_G(idx);
};

// ══ CLEF SYMBOLS ═══════════════════════════════════════════════════
// drawTrebleClef / drawBassClef: dipakai untuk Teach screen (opacity penuh).
// Untuk Level 4 grand staff, gunakan _drawGSClefs() yang ghosted.
MKE.drawTrebleClef = function(c, x, y, scale=0.72) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.font = 'bold 58px serif'; c.fillStyle = COLORS.clefG;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄞', 0, 0);
  c.restore();
};
MKE.drawBassClef = function(c, x, y, scale=0.72) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.font = 'bold 46px serif'; c.fillStyle = COLORS.clefF;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄢', 0, 0);
  c.restore();
};

// ══ ACCIDENTALS ════════════════════════════════════════════════════
MKE.drawSharp = function(c, x, y, color, scale=1.5) {
  const s = scale;
  c.save();
  c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 2.5*s, y - 7*s); c.lineTo(x - 2.5*s, y + 7*s);
  c.moveTo(x + 2.5*s, y - 7*s); c.lineTo(x + 2.5*s, y + 7*s);
  c.moveTo(x - 6*s, y - 2.5*s); c.lineTo(x + 6*s, y - 4*s);
  c.moveTo(x - 6*s, y + 4*s);   c.lineTo(x + 6*s, y + 2.5*s);
  c.stroke();
  c.restore();
};
MKE.drawFlat = function(c, x, y, color, scale=1.5) {
  const s = scale;
  c.save();
  c.strokeStyle = color; c.lineWidth = 2.4 * s;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - 3*s, y - 10*s); c.lineTo(x - 3*s, y + 5*s);
  c.stroke();
  c.beginPath();
  c.moveTo(x - 3*s, y + 5*s);
  c.quadraticCurveTo(x + 6*s, y + 2*s, x + 2*s, y - 3*s);
  c.quadraticCurveTo(x - 2*s, y - 5*s, x - 3*s, y - 1*s);
  c.closePath();
  c.fill();
  c.restore();
};
MKE.drawAccidentalAt = function(c, x, y, targetName, color) {
  if (!targetName) return;
  if (targetName.includes('#'))      MKE.drawSharp(c, x, y, color, 1.5);
  else if (targetName.includes('b')) MKE.drawFlat(c, x, y, color, 1.5);
};

// ══ NOTE LABEL CONFIG ══════════════════════════════════════════════
MKE.NOTE_LABEL = {
  FONT:        "bold 12px 'Fredoka One', system-ui, sans-serif",
  PAD_ABOVE:   12,
  PAD_BELOW:   14,
  LEDGER_PAD:  6,
  BG_PAD_X:    4,
  BG_PAD_Y:    2,
  BG_RADIUS:   4,
  Q_FONT:      "bold 16px 'Fredoka One', system-ui, sans-serif",
  Q_HEIGHT:    16,
  Q_PAD:       8,
  Q_BG_PAD_X:  6,
  Q_BG_PAD_Y:  2,
  Q_BG_RADIUS: 6,
  Q_BLINK_MS:  600,
};

function _avoidLedgerY(noteY, labelAbove, topLine, botLine, step) {
  topLine = topLine !== undefined ? topLine : STAFF.TOP_Y;
  botLine = botLine !== undefined ? botLine : STAFF.TOP_Y + 8 * STAFF.STEP;
  step    = step    !== undefined ? step    : STAFF.STEP;
  const cfg = MKE.NOTE_LABEL;
  if (labelAbove) {
    let safeY = noteY - (step * 0.75) - cfg.PAD_ABOVE;
    if (noteY < topLine - step / 2) {
      let topMost = noteY;
      let ly = topLine - 2 * step;
      while (ly >= noteY - step / 2) { topMost = Math.min(topMost, ly); ly -= 2 * step; }
      safeY = Math.min(safeY, topMost - step / 2 - cfg.LEDGER_PAD);
    }
    return safeY;
  } else {
    let safeY = noteY + (step * 0.75) + cfg.PAD_BELOW;
    if (noteY > botLine + step / 2) {
      let botMost = noteY;
      let ly = botLine + 2 * step;
      while (ly <= noteY + step / 2) { botMost = Math.max(botMost, ly); ly += 2 * step; }
      safeY = Math.max(safeY, botMost + step / 2 + cfg.LEDGER_PAD);
    }
    return safeY;
  }
}

// ══ QUESTION MARK (blinking "?" untuk note target) ═════════════════
MKE.drawQuestionMark = function(c, x, y, color, stemDown) {
  if (typeof stemDown !== 'boolean') stemDown = MKE.shouldStemDown(y);
  const cfg = MKE.NOTE_LABEL;
  const labelAbove = stemDown;
  const blink = Math.floor(MKE.state.animationClock / cfg.Q_BLINK_MS) % 2 === 0;
  if (!blink) return;
  const ly = labelAbove
    ? _avoidLedgerY(y, true) - cfg.Q_HEIGHT / 2
    : _avoidLedgerY(y, false) + cfg.Q_HEIGHT / 2;
  c.save();
  c.font = cfg.Q_FONT;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const tw = c.measureText('?').width;
  const bgX = x - tw / 2 - cfg.Q_BG_PAD_X;
  const bgY = ly - cfg.Q_HEIGHT / 2 - cfg.Q_BG_PAD_Y;
  const bgW = tw + cfg.Q_BG_PAD_X * 2;
  const bgH = cfg.Q_HEIGHT + cfg.Q_BG_PAD_Y * 2;
  c.fillStyle = 'rgba(255,255,255,.92)';
  if (typeof c.roundRect === 'function') {
    c.beginPath(); c.roundRect(bgX, bgY, bgW, bgH, cfg.Q_BG_RADIUS); c.fill();
  } else {
    c.fillRect(bgX, bgY, bgW, bgH);
  }
  c.fillStyle = color;
  c.fillText('?', x, ly);
  c.restore();
};

// ══ NOTE LABEL ══════════════════════════════════════════════════════
MKE.drawNoteLabel = function(c, x, y, idx, color, stemDown, overrideText) {
  if (!MKE.state.showNoteLabels && !overrideText) return;
  if (typeof stemDown !== 'boolean') stemDown = MKE.shouldStemDown(y);
  const cfg = MKE.NOTE_LABEL;
  const labelAbove = stemDown;
  let text;
  if (overrideText !== undefined) {
    text = overrideText;
  } else {
    if (!MKE.state.showNoteLabels) return;
    text = MKE.getNoteLabel(idx);
  }
  if (!text) return;

  const ly = labelAbove
    ? _avoidLedgerY(y, true)
    : _avoidLedgerY(y, false);

  c.save();
  c.font = cfg.FONT;
  c.textAlign = 'center';
  c.textBaseline = labelAbove ? 'bottom' : 'top';

  // Accidental label (chromatic)
  const accMatch = text.match(/^(.+?)([♯♭])(.*)$/);
  if (accMatch) {
    const [, headPart, accSymbol, tailPart] = accMatch;
    const baseFont  = cfg.FONT;
    const accFont   = `bold 14px 'Fredoka One', system-ui, sans-serif`;
    c.font = baseFont;
    const wH = c.measureText(headPart).width;
    c.font = accFont;
    const wA = c.measureText(accSymbol).width;
    c.font = baseFont;
    const wT = tailPart ? c.measureText(tailPart).width : 0;
    const GAP = 1;
    const totalW = wH + GAP + wA + (tailPart ? GAP + wT : 0);
    const bgX = x - totalW/2 - cfg.BG_PAD_X;
    const bgY = labelAbove ? (ly - 12 - cfg.BG_PAD_Y) : (ly - cfg.BG_PAD_Y);
    const bgW = totalW + cfg.BG_PAD_X * 2;
    const bgH = 14 + cfg.BG_PAD_Y * 2;
    c.fillStyle = 'rgba(255,255,255,.92)';
    if (typeof c.roundRect === 'function') {
      c.beginPath(); c.roundRect(bgX, bgY, bgW, bgH, cfg.BG_RADIUS); c.fill();
    } else {
      c.fillRect(bgX, bgY, bgW, bgH);
    }
    c.fillStyle = color;
    let cursor = x - totalW / 2;
    c.font = baseFont; c.textBaseline = labelAbove ? 'bottom' : 'top';
    c.fillText(headPart, cursor + wH/2, ly); cursor += wH + GAP;
    c.font = accFont;
    const symY = labelAbove ? ly - 6 : ly + 6;
    c.textBaseline = 'middle';
    c.fillText(accSymbol, cursor, symY); cursor += wA;
    if (tailPart) {
      cursor += GAP; c.font = baseFont;
      c.textBaseline = labelAbove ? 'bottom' : 'top';
      c.fillText(tailPart, cursor, ly);
    }
    c.restore();
    return;
  }

  const m = c.measureText(text);
  const tw = m.width;
  const th = 12;
  const bgX = x - tw/2 - cfg.BG_PAD_X;
  const bgY = labelAbove ? (ly - th - cfg.BG_PAD_Y) : (ly - cfg.BG_PAD_Y);
  const bgW = tw + cfg.BG_PAD_X * 2;
  const bgH = th + cfg.BG_PAD_Y * 2;
  c.fillStyle = 'rgba(255,255,255,.92)';
  if (typeof c.roundRect === 'function') {
    c.beginPath(); c.roundRect(bgX, bgY, bgW, bgH, cfg.BG_RADIUS); c.fill();
  } else {
    c.fillRect(bgX, bgY, bgW, bgH);
  }
  c.fillStyle = color || '#0f172a';
  c.fillText(text, x, ly);
  c.restore();
};

// ══ NOTE DRAWING ════════════════════════════════════════════════════
MKE.drawNoteOnStaff = function(c, x, y, color, stemDown) {
  if (typeof stemDown !== 'boolean') stemDown = MKE.shouldStemDown(y);
  c.save();
  c.fillStyle = color;
  c.strokeStyle = '#0f172a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(x, y, STAFF.NOTE_RX, STAFF.NOTE_RY, -0.2, 0, Math.PI*2);
  c.fill(); c.stroke();
  c.strokeStyle = color; c.lineWidth = 2.2;
  c.beginPath();
  if (stemDown) {
    const sx = x - STAFF.NOTE_RX * 0.9;
    c.moveTo(sx, y + 2); c.lineTo(sx, y + 44);
  } else {
    const sx = x + STAFF.NOTE_RX * 0.9;
    c.moveTo(sx, y - 2); c.lineTo(sx, y - 44);
  }
  c.stroke();
  c.restore();
};

// Varian untuk Grand Staff (pakai GS.NOTE_RX/RY, stem lebih pendek)
MKE.drawNoteOnGS = function(c, x, y, color, stemDown) {
  if (typeof stemDown !== 'boolean') {
    // Grand staff: gunakan middleY yang relevan (treble atau bass)
    const midY = (y < GS.BASS_TOP) ? GS.TREBLE_MID : GS.BASS_MID;
    stemDown = MKE.shouldStemDown(y, midY);
  }
  c.save();
  c.fillStyle = color;
  c.strokeStyle = '#0f172a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(x, y, GS.NOTE_RX, GS.NOTE_RY, -0.2, 0, Math.PI*2);
  c.fill(); c.stroke();
  c.strokeStyle = color; c.lineWidth = 2.0;
  c.beginPath();
  if (stemDown) {
    const sx = x - GS.NOTE_RX * 0.9;
    c.moveTo(sx, y + 2); c.lineTo(sx, y + 36);
  } else {
    const sx = x + GS.NOTE_RX * 0.9;
    c.moveTo(sx, y - 2); c.lineTo(sx, y - 36);
  }
  c.stroke();
  c.restore();
};

// ══ LEDGER LINES ════════════════════════════════════════════════════
MKE.drawLedgerLines = function(c, x, y) {
  c.save();
  c.strokeStyle = COLORS.staffLine;
  c.lineWidth = 2;
  const topLine = STAFF.TOP_Y;
  const botLine = STAFF.TOP_Y + 8 * STAFF.STEP;
  if (y < topLine - STAFF.STEP / 2) {
    let ly = topLine - 2 * STAFF.STEP;
    while (ly >= y - STAFF.STEP/2) {
      c.beginPath();
      c.moveTo(x - STAFF.NOTE_RX - 4, ly);
      c.lineTo(x + STAFF.NOTE_RX + 4, ly);
      c.stroke();
      ly -= 2 * STAFF.STEP;
    }
  } else if (y > botLine + STAFF.STEP / 2) {
    let ly = botLine + 2 * STAFF.STEP;
    while (ly <= y + STAFF.STEP/2) {
      c.beginPath();
      c.moveTo(x - STAFF.NOTE_RX - 4, ly);
      c.lineTo(x + STAFF.NOTE_RX + 4, ly);
      c.stroke();
      ly += 2 * STAFF.STEP;
    }
  }
  c.restore();
};

// Ledger lines untuk grand staff — gunakan GS constants dan staff-aware batas
MKE.drawLedgerLinesGS = function(c, x, y, clef) {
  c.save();
  c.strokeStyle = COLORS.staffLine;
  c.lineWidth = 1.8;
  const isTreeble = clef !== 'F';
  const topLine = isTreeble ? GS.TREBLE_TOP  : GS.BASS_TOP;
  const botLine = isTreeble ? GS.TREBLE_BOT  : GS.BASS_BOT;
  const step    = GS.STEP;
  // Ledger di atas staff
  if (y < topLine - step / 2) {
    let ly = topLine - 2 * step;
    while (ly >= y - step/2) {
      c.beginPath();
      c.moveTo(x - GS.NOTE_RX - 4, ly);
      c.lineTo(x + GS.NOTE_RX + 4, ly);
      c.stroke();
      ly -= 2 * step;
    }
  }
  // Ledger di bawah staff:
  // Hanya gambar pada posisi garis genap (2*step dari botLine).
  // C4 = botLine + 2*step → dapat ledger.
  // D4 = botLine + 1*step → BUKAN posisi garis, tidak dapat ledger.
  if (y >= botLine + 2 * step - step * 0.4) {
    let ly = botLine + 2 * step;
    while (ly <= y + step * 0.4) {
      c.beginPath();
      c.moveTo(x - GS.NOTE_RX - 4, ly);
      c.lineTo(x + GS.NOTE_RX + 4, ly);
      c.stroke();
      ly += 2 * step;
    }
  }
  // Middle C ledger dari sisi bass clef (C4 satu ledger di atas top bass line)
  if (!isTreeble && y <= GS.BASS_TOP - step * 0.6) {
    const mcY = GS.C4_Y_BASS;
    if (Math.abs(y - mcY) < step * 0.4) {
      c.beginPath();
      c.moveTo(x - GS.NOTE_RX - 4, mcY);
      c.lineTo(x + GS.NOTE_RX + 4, mcY);
      c.stroke();
    }
  }
  c.restore();
};

// ══ STAFF LINES (single) ════════════════════════════════════════════
MKE.drawStaffLines = function(c) {
  for (let i = 0; i < 5; i++) {
    const y = STAFF.TOP_Y + i * 2 * STAFF.STEP;
    c.beginPath();
    c.moveTo(STAFF.LEFT_X, y);
    c.lineTo(STAFF.RIGHT_X, y);
    c.strokeStyle = COLORS.staffLine;
    c.lineWidth = 1.6;
    c.globalAlpha = 0.75;
    c.stroke();
    c.globalAlpha = 1;
  }
};

// ══ GRAND STAFF LINES (Level 4) ═══════════════════════════════════
function _drawGSLines(c) {
  c.strokeStyle = COLORS.staffLine;
  c.lineWidth = 1.3;
  c.globalAlpha = 0.72;
  // Treble staff: 5 garis
  for (let i = 0; i < 5; i++) {
    const y = GS.TREBLE_TOP + i * 2 * GS.STEP;
    c.beginPath(); c.moveTo(GS.LEFT_X, y); c.lineTo(GS.RIGHT_X, y); c.stroke();
  }
  // Bass staff: 5 garis
  for (let i = 0; i < 5; i++) {
    const y = GS.BASS_TOP + i * 2 * GS.STEP;
    c.beginPath(); c.moveTo(GS.LEFT_X, y); c.lineTo(GS.RIGHT_X, y); c.stroke();
  }
  c.globalAlpha = 1;
}

// Clef ghosted untuk grand staff L4 — tidak ada brace, tidak ada barline kiri
function _drawGSClefs(c) {
  // Treble clef: ukuran proporsional 8*STEP, posisi curl G di garis ke-2 treble
  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = COLORS.clefG;
  c.font = `bold ${Math.round(GS.STEP * 8.4)}px serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄞', GS.LEFT_X - 34, GS.TREBLE_TOP - GS.STEP * 1.4);
  c.restore();

  // Bass clef: ukuran proporsional 5.5*STEP, posisi F-dot di garis ke-4 bass
  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = COLORS.clefF;
  c.font = `bold ${Math.round(GS.STEP * 5.5)}px serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄢', GS.LEFT_X - 30, GS.BASS_TOP + GS.STEP * 0.2);
  c.restore();
}

// ══ NOTE LABEL untuk Grand Staff ══════════════════════════════════
// Versi ringan: hanya nama note, tanpa ledger-avoidance kompleks
// karena grand staff sudah cukup padat.
// Posisi label: di bawah notehead (untuk note atas staff) atau di atas (note bawah).
function _drawGSNoteLabel(c, x, y, idx, color, clef, isBlack, blackName) {
  if (!MKE.state.showNoteLabels) return;
  const cfg = MKE.NOTE_LABEL;
  let text;
  if (isBlack && blackName) {
    text = MKE.getChromaticLabel(blackName);
  } else {
    text = MKE.getNoteLabel(idx);
  }
  if (!text) return;

  const midY = (clef === 'F') ? GS.BASS_MID : GS.TREBLE_MID;
  const labelAbove = y <= midY;
  // Offset sederhana (no ledger avoidance untuk GS — lebih compact)
  const ly = labelAbove ? y - GS.NOTE_RY - 10 : y + GS.NOTE_RY + 10;

  c.save();
  c.font = "bold 10px 'Fredoka One', system-ui, sans-serif";
  c.textAlign = 'center';
  c.textBaseline = labelAbove ? 'bottom' : 'top';
  const tw = c.measureText(text).width;
  c.fillStyle = 'rgba(255,255,255,.90)';
  c.fillRect(x - tw/2 - 3, labelAbove ? ly - 10 - 2 : ly - 2, tw + 6, 12);
  c.fillStyle = color;
  c.fillText(text, x, ly);
  c.restore();
}

// ══ MAIN: drawGrandStaffL4() ════════════════════════════════════════
// Dipanggil dari drawStaff() ketika currentLevel === 4.
//
// Parameter (semua diambil dari MKE.state):
//   group       : array of pair objects (panjang 1–4)
//   activeIdx   : indeks note dalam grup yang HARUS dijawab (0–3)
//   answeredMap : Set berisi indeks note yang sudah dijawab benar
//
// Warna per note:
//   hijau  → sudah dijawab (index ada di answeredMap)
//   biru   → note aktif sekarang (index === activeIdx)
//   abu    → belum giliran (index > activeIdx)
MKE.drawGrandStaffL4 = function(c, cv) {
  const st = MKE.state;
  const group = MKE.LV4_GROUPS[st.currentGroup];
  if (!group || group.length === 0) return;

  const activeIdx   = st.groupNoteIdx;
  const answeredMap = st._lv4Answered || new Set();

  const w = cv.width, h = cv.height;
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.fillRect(0, 0, w, h);

  // Draw grand staff infrastructure
  _drawGSLines(c);
  _drawGSClefs(c);

  // Render setiap note dalam grup
  group.forEach((notePair, slotIdx) => {
    const x    = GS.SLOTS[slotIdx];
    const clef = notePair.clef || 'G';
    const y    = MKE.gsNoteToY(notePair.targetIdx, clef);

    // Tentukan warna berdasarkan state
    let color;
    const isAnswered = answeredMap.has(slotIdx);
    const isActive   = slotIdx === activeIdx;
    const isFuture   = slotIdx > activeIdx && !isAnswered;

    if (isAnswered) {
      color = COLORS.noteCorrect;           // hijau
    } else if (isActive) {
      // Biru berkedip saat feedbackState === 'wrong' → merah sebentar
      if (st.feedbackState?.type === 'wrong' && st.feedbackState?.slot === slotIdx) {
        color = COLORS.noteWrong;           // merah (flash salah)
      } else {
        color = COLORS.note2;              // biru (aktif)
      }
    } else {
      color = COLORS.noteGhost;            // abu-abu (belum giliran)
    }

    // Gambar note
    MKE.drawLedgerLinesGS(c, x, y, clef);
    MKE.drawNoteOnGS(c, x, y, color);

    // Accidental jika chromatic
    if (notePair.targetBlack) {
      MKE.drawAccidentalAt(c, x - 22, y, notePair.targetName, color);
    }

    // Label note:
    //   - Sudah dijawab benar → tampilkan nama
    //   - Aktif belum dijawab → "?" berkedip
    //   - Future (abu-abu)    → tidak ada label (menjaga tantangan)
    if (isAnswered) {
      _drawGSNoteLabel(c, x, y, notePair.targetIdx, color, clef,
        notePair.targetBlack, notePair.targetName);
    } else if (isActive && !isFuture) {
      // "?" berkedip — gunakan Q_BLINK_MS
      const blink = Math.floor(st.animationClock / MKE.NOTE_LABEL.Q_BLINK_MS) % 2 === 0;
      if (blink) {
        const midY   = (clef === 'F') ? GS.BASS_MID : GS.TREBLE_MID;
        const labAbv = y <= midY;
        const ly     = labAbv ? y - GS.NOTE_RY - 10 : y + GS.NOTE_RY + 10;
        c.save();
        c.font = "bold 14px 'Fredoka One', system-ui, sans-serif";
        c.textAlign = 'center';
        c.textBaseline = labAbv ? 'bottom' : 'top';
        c.fillStyle = 'rgba(255,255,255,.92)';
        const tw = c.measureText('?').width;
        c.fillRect(x - tw/2 - 4, labAbv ? ly - 12 - 2 : ly - 2, tw + 8, 14);
        c.fillStyle = color;
        c.fillText('?', x, ly);
        c.restore();
      }
    }
  });

  // Label grup di pojok kiri atas canvas
  c.save();
  c.font = "bold 11px 'Fredoka One', system-ui, sans-serif";
  c.fillStyle = '#64748B';
  c.textAlign = 'left';
  c.textBaseline = 'top';
  const totalGroups = MKE.LV4_GROUPS.length;
  c.fillText(`${MKE.tr('lv4GroupLabel')} ${st.currentGroup + 1} / ${totalGroups}`, 6, 6);
  c.restore();
};

// ══ MAIN: drawStaff() ═══════════════════════════════════════════════
MKE.drawStaff = function() {
  const canvas = document.getElementById('staffCanvas');
  if (!canvas) return;
  const c = canvas.getContext('2d');

  // Level 4: delegasi ke grand staff renderer
  if (MKE.state.currentLevel === 4) {
    MKE.drawGrandStaffL4(c, canvas);
    return;
  }

  const w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.fillRect(0, 0, w, h);

  MKE.drawStaffLines(c);

  const st = MKE.state;
  const pair = st.currentPair;
  const activeClef = pair ? pair.clef : 'G';

  if (activeClef === 'G') MKE.drawTrebleClef(c, STAFF.LEFT_X - 42, STAFF.TOP_Y - 24);
  else                    MKE.drawBassClef(c, STAFF.LEFT_X - 32, STAFF.TOP_Y + 4);

  if (!pair) return;

  const sC = (STAFF.LEFT_X + STAFF.RIGHT_X) / 2;
  const xS = sC - 56, xT = sC + 56;
  const isCorrect = st.feedbackState?.type === 'correct';

  if (st.currentLevel === 3) {
    // Level 3: hanya target di tengah
    const yT = MKE.noteToY(st.targetIdx, activeClef);
    let color = COLORS.note2;
    if (isCorrect) color = COLORS.noteCorrect;
    else if (st.feedbackState?.type === 'wrong') color = COLORS.noteWrong;
    MKE.drawNoteOnStaff(c, sC, yT, color);
    MKE.drawLedgerLines(c, sC, yT);
    if (pair.targetBlack) MKE.drawAccidentalAt(c, sC - 26, yT, pair.targetName, color);
    if (isCorrect) {
      if (pair.targetBlack) {
        MKE.drawNoteLabel(c, sC, yT, st.targetIdx, color, undefined, MKE.getChromaticLabel(pair.targetName));
      } else {
        MKE.drawNoteLabel(c, sC, yT, st.targetIdx, color);
      }
    } else if (st.feedbackState?.type !== 'wrong') {
      MKE.drawQuestionMark(c, sC, yT, color);
    }
  } else {
    // Level 1: oranye + biru
    const yS = MKE.noteToY(st.startIdx, activeClef);
    const yT = MKE.noteToY(st.targetIdx, activeClef);
    MKE.drawNoteOnStaff(c, xS, yS, COLORS.note1);
    MKE.drawLedgerLines(c, xS, yS);
    if (pair.startBlack) MKE.drawAccidentalAt(c, xS - 26, yS, pair.startTargetName, COLORS.note1);
    if (st.currentLevel === 1 || isCorrect) {
      if (pair.startBlack) {
        MKE.drawNoteLabel(c, xS, yS, st.startIdx, COLORS.note1, undefined, MKE.getChromaticLabel(pair.startTargetName));
      } else {
        MKE.drawNoteLabel(c, xS, yS, st.startIdx, COLORS.note1);
      }
    }
    let targetColor = COLORS.note2;
    if (isCorrect) targetColor = COLORS.noteCorrect;
    MKE.drawNoteOnStaff(c, xT, yT, targetColor);
    MKE.drawLedgerLines(c, xT, yT);
    if (pair.targetBlack) MKE.drawAccidentalAt(c, xT - 26, yT, pair.targetName, targetColor);
    if (isCorrect) {
      if (pair.targetBlack) {
        MKE.drawNoteLabel(c, xT, yT, st.targetIdx, targetColor, undefined, MKE.getChromaticLabel(pair.targetName));
      } else {
        MKE.drawNoteLabel(c, xT, yT, st.targetIdx, targetColor);
      }
    } else {
      MKE.drawQuestionMark(c, xT, yT, targetColor);
    }
  }
};

console.log('[MKE v2] 05-staff loaded.');
})();
