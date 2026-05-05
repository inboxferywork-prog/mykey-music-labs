// ══════════════════════════════════════════════════════════════════
// engine/12-part.js  — MyKey Engine v2 · Part Mode
// ══════════════════════════════════════════════════════════════════
// Part Mode adalah mode terpisah dari Level 1/3/4.
// Input  : window.SONG_CONFIG (dari piano-karaoke-generator v8)
// Tampilan: Grand Staff dinamis (1–6 slot, mengikuti jumlah note per bar)
// Flow   : Teach → Part A → Score A → Teach → Part B → Score B → … → Final
//
// TIDAK mengubah engine 00–11. Hanya menambah fungsi baru ke MKE.
//
// CARA PAKAI di index.html:
//   1. Load SONG_CONFIG (songs/*.js)
//   2. Load semua engine 00–11
//   3. Load 12-part.js (TERAKHIR, setelah _entry.js)
//   4. Panggil MKE.initPartMode() dari tombol di start screen
//
// SONG_CONFIG minimal yang dibutuhkan:
//   { barsPerPart, bars: [{notes:[{name,idx,clef,beats},...]},...] }
// ══════════════════════════════════════════════════════════════════

(function() {
'use strict';
const MKE = window.MKE;

// ── Guard: SONG_CONFIG harus ada ────────────────────────────────
if (!window.SONG_CONFIG) {
  console.warn('[MKE:Part] SONG_CONFIG tidak ditemukan — 12-part.js tidak aktif.');
  return;
}
const SC = window.SONG_CONFIG;

// ══ HELPER: DETEKSI BLACK KEY ══════════════════════════════════════
// Generator v8 tidak output field isBlack — deteksi dari nama note.
// Black key: mengandung '#' ATAU diakhiri 'b' tapi bukan nama putih solfège.
const _WHITE_NAMES = new Set([
  'do-','re-','mi-','fa-','sol-','la-','si-',
  'do','re','mi','fa','sol','la','si',
  "do'","re'","mi'","fa'","sol'","la'","si'",
  'R',
]);
function _isBlackNote(note) {
  if (note.isBlack !== undefined) return !!note.isBlack;  // eksplisit jika ada
  const n = (note.name || '').trim();
  if (!n || n === 'R') return false;
  if (n.includes('#')) return true;
  // Ends with 'b' tapi bukan nama putih (misal 'sib', 'lab', 'mib', dst)
  if (n.endsWith('b') && !_WHITE_NAMES.has(n)) return true;
  return false;
}

// ══ PART STATE ═════════════════════════════════════════════════════
// Semua state Part Mode disimpan di MKE.partState — terpisah dari
// MKE.state agar tidak bentrok dengan engine lama.
MKE.partState = {
  active:       false,   // true selama Part Mode berjalan
  parts:        [],      // array of { label, bars: [{notes:[...]}] }
  currentPart:  0,       // indeks part yang sedang dimainkan
  currentBar:   0,       // indeks bar dalam part (= grup tampilan)
  noteIdx:      0,       // indeks note dalam bar yang harus dijawab sekarang
  answered:     null,    // Set — slot index yang sudah benar di bar ini
  firstAttempt: true,    // apakah note ini belum pernah salah
  // Scoring per-part
  partStats:    [],      // [{label, correct, total, retries}]
  correct:      0,       // note benar first-try di part ini
  total:        0,       // total note di part ini
  retries:      0,       // total salah di part ini
  // Animasi
  animRAF:      null,
};

// ══ HELPER: BANGUN PARTS DARI SONG_CONFIG ══════════════════════════
function _buildParts() {
  const bars = SC.bars || [];
  const bpp  = SC.barsPerPart || 4;
  const parts = [];
  for (let i = 0; i < bars.length; i += bpp) {
    const slice = bars.slice(i, i + bpp);
    const label = `Part ${String.fromCharCode(65 + parts.length)}`; // A, B, C, …
    parts.push({ label, bars: slice });
  }
  return parts;
}

// ══ HELPER: TOTAL NOTE DALAM SATU PART ════════════════════════════
function _partTotalNotes(part) {
  return part.bars.reduce((s, b) => s + b.notes.length, 0);
}

// ══ HELPER: TOTAL BAR DI SEMUA PART ═══════════════════════════════
function _totalBarsInParts() {
  return MKE.partState.parts.reduce((s, p) => s + p.bars.length, 0);
}

// ══ SLOT POSITIONS DINAMIS ═════════════════════════════════════════
// Menghitung X positions untuk N note dalam 1 bar.
// Margin kiri lebih besar karena clef ghost ada di sana.
function _getSlots(noteCount) {
  const GS = MKE.GS;
  const leftMargin  = GS.LEFT_X + 18;   // beri ruang setelah clef ghost
  const rightMargin = GS.RIGHT_X - 10;
  const width = rightMargin - leftMargin;
  if (noteCount === 1) {
    return [(leftMargin + rightMargin) / 2];
  }
  return Array.from({ length: noteCount }, (_, i) =>
    leftMargin + (width / (noteCount - 1)) * i
  );
}

// ══ DRAW GRAND STAFF — PART MODE ══════════════════════════════════
// Fungsi baru, TIDAK mengganti drawGrandStaffL4().
// Dipanggil dari loop animasi Part Mode saja.
MKE.drawGrandStaffPart = function() {
  const canvas = document.getElementById('staffCanvas');
  if (!canvas) return;
  const c  = canvas.getContext('2d');
  const ps = MKE.partState;
  const st = MKE.state;        // untuk animationClock & showNoteLabels

  const part = ps.parts[ps.currentPart];
  if (!part) return;
  const bar = part.bars[ps.currentBar];
  if (!bar || !bar.notes || bar.notes.length === 0) return;

  const notes      = bar.notes;
  const noteCount  = notes.length;
  const slots      = _getSlots(noteCount);
  const activeIdx  = ps.noteIdx;
  const answered   = ps.answered || new Set();
  const GS         = MKE.GS;
  const COLORS     = MKE.COLORS;

  // ── Clear & background ──────────────────────────────────────────
  const w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.fillRect(0, 0, w, h);

  // ── Staff lines & clef (re-use internal helpers via closure) ────
  // _drawGSLines dan _drawGSClefs adalah private di 05-staff.js,
  // tapi kita expose lewat MKE.drawPartStaffInfra() di bawah.
  MKE.drawPartStaffInfra(c);

  // ── Bar label pojok kiri atas ───────────────────────────────────
  const totalBars = part.bars.length;
  c.save();
  c.font = "bold 11px 'Fredoka One', system-ui, sans-serif";
  c.fillStyle = '#64748B';
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.fillText(`${ps.label || part.label}  ·  Bar ${ps.currentBar + 1} / ${totalBars}`, 6, 6);
  c.restore();

  // ── Render setiap note ──────────────────────────────────────────
  notes.forEach((note, slotIdx) => {
    const x    = slots[slotIdx];
    const clef = note.clef || 'G';

    // note.idx = white key index (sama dengan targetIdx di engine lama)
    const noteIdx = note.idx != null ? note.idx : 11;
    const y = MKE.gsNoteToY(noteIdx, clef);

    // ── Warna berdasarkan state ──────────────────────────────────
    let color;
    const isAnswered = answered.has(slotIdx);
    const isActive   = slotIdx === activeIdx;

    if (isAnswered) {
      color = COLORS.noteCorrect;         // hijau
    } else if (isActive) {
      if (ps.feedbackWrong) {
        color = COLORS.noteWrong;         // merah sebentar
      } else {
        color = COLORS.note2;             // biru (target)
      }
    } else {
      color = COLORS.noteGhost;           // abu-abu (belum giliran)
    }

    // ── Gambar note ──────────────────────────────────────────────
    MKE.drawLedgerLinesGS(c, x, y, clef);
    MKE.drawNoteOnGS(c, x, y, color);

    // Accidental (chromatic)
    if (_isBlackNote(note) && note.name) {
      MKE.drawAccidentalAt(c, x - 18, y, note.name, color);
    }

    // ── Label ────────────────────────────────────────────────────
    if (isAnswered) {
      // Tampilkan nama note setelah dijawab benar
      _drawPartNoteLabel(c, x, y, noteIdx, color, clef, _isBlackNote(note), note.name);
    } else if (isActive) {
      // "?" berkedip
      const blink = Math.floor(st.animationClock / MKE.NOTE_LABEL.Q_BLINK_MS) % 2 === 0;
      if (blink) {
        const midY   = (clef === 'F') ? GS.BASS_MID : GS.TREBLE_MID;
        const labAbv = y <= midY;
        const ly     = labAbv ? y - GS.NOTE_RY - 10 : y + GS.NOTE_RY + 10;
        c.save();
        c.font = "bold 14px 'Fredoka One', system-ui, sans-serif";
        c.textAlign = 'center';
        c.textBaseline = labAbv ? 'bottom' : 'top';
        const tw = c.measureText('?').width;
        c.fillStyle = 'rgba(255,255,255,.92)';
        c.fillRect(x - tw/2 - 4, labAbv ? ly - 14 - 2 : ly - 2, tw + 8, 16);
        c.fillStyle = color;
        c.fillText('?', x, ly);
        c.restore();
      }
    }
    // Future (abu-abu) → tidak ada label, menjaga tantangan
  });
};

// ── Label note setelah dijawab benar ──────────────────────────────
function _drawPartNoteLabel(c, x, y, idx, color, clef, isBlack, noteName) {
  if (!MKE.state.showNoteLabels) return;
  const GS  = MKE.GS;
  let text;
  if (isBlack && noteName && MKE.getChromaticLabel) {
    text = MKE.getChromaticLabel(noteName);
  } else {
    text = MKE.getNoteLabel ? MKE.getNoteLabel(idx) : '';
  }
  if (!text) return;

  const midY   = (clef === 'F') ? GS.BASS_MID : GS.TREBLE_MID;
  const labAbv = y <= midY;
  const ly     = labAbv ? y - GS.NOTE_RY - 10 : y + GS.NOTE_RY + 10;

  c.save();
  c.font = "bold 10px 'Fredoka One', system-ui, sans-serif";
  c.textAlign = 'center';
  c.textBaseline = labAbv ? 'bottom' : 'top';
  const tw = c.measureText(text).width;
  c.fillStyle = 'rgba(255,255,255,.90)';
  c.fillRect(x - tw/2 - 3, labAbv ? ly - 12 - 2 : ly - 2, tw + 6, 12);
  c.fillStyle = color;
  c.fillText(text, x, ly);
  c.restore();
}

// ══ INFRASTRUKTUR STAFF (expose dari 05-staff.js) ══════════════════
// drawGrandStaffPart() butuh _drawGSLines dan _drawGSClefs yang
// private di 05-staff.js. Kita daftarkan sebagai MKE.drawPartStaffInfra
// di sini — implementasinya duplikat minimal tapi berdiri sendiri.
MKE.drawPartStaffInfra = function(c) {
  const GS     = MKE.GS;
  const COLORS = MKE.COLORS;

  // Staff lines
  c.strokeStyle = COLORS.staffLine;
  c.lineWidth = 1.3;
  c.globalAlpha = 0.72;
  for (let i = 0; i < 5; i++) {
    const y = GS.TREBLE_TOP + i * 2 * GS.STEP;
    c.beginPath(); c.moveTo(GS.LEFT_X, y); c.lineTo(GS.RIGHT_X, y); c.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = GS.BASS_TOP + i * 2 * GS.STEP;
    c.beginPath(); c.moveTo(GS.LEFT_X, y); c.lineTo(GS.RIGHT_X, y); c.stroke();
  }
  c.globalAlpha = 1;

  // Clef ghost
  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = COLORS.clefG;
  c.font = `bold ${Math.round(GS.STEP * 8.4)}px serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄞', GS.LEFT_X - 34, GS.TREBLE_TOP - GS.STEP * 1.4);
  c.restore();

  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = COLORS.clefF;
  c.font = `bold ${Math.round(GS.STEP * 5.5)}px serif`;
  c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillText('𝄢', GS.LEFT_X - 30, GS.BASS_TOP + GS.STEP * 0.2);
  c.restore();
};

// ══ INIT PART MODE ═════════════════════════════════════════════════
MKE.initPartMode = function() {
  const ps = MKE.partState;
  const st = MKE.state;

  ps.parts       = _buildParts();
  ps.currentPart = 0;
  ps.partStats   = [];
  ps.active      = true;

  if (ps.parts.length === 0) {
    console.error('[MKE:Part] SONG_CONFIG.bars kosong — tidak ada part yang bisa dimainkan.');
    return;
  }

  console.log(`[MKE:Part] ${ps.parts.length} part disiapkan dari ${(SC.bars||[]).length} bar.`);

  // Set lv4Unlocked agar initGame(4) tidak diblokir guard unlock
  // Part Mode tidak pakai sistem unlock — langsung aktif
  st.lv4Unlocked = true;

  // Tampilkan teach screen untuk Part 0
  _showTeachForPart(0);
};

// ══ TEACH SCREEN SEBELUM TIAP PART ════════════════════════════════
function _showTeachForPart(partIdx) {
  const ps   = MKE.partState;
  const part = ps.parts[partIdx];
  if (!part) return;

  ps.currentPart = partIdx;
  ps.label       = part.label;

  // Override tombol "Main Sekarang" di teach screen
  // agar memanggil startPart, bukan initGame(1)
  MKE.showTeachScreen();

  // Setelah DOM ter-inject, patch tombol Play di teach screen
  setTimeout(() => {
    // Tombol primary paling bawah di teach controls
    const btns = document.querySelectorAll('#teachScreen .teach-controls button.primary');
    btns.forEach(btn => {
      if (btn.textContent.includes('Main') || btn.getAttribute('onclick')?.includes('initGame')) {
        btn.setAttribute('onclick', `MKE.startPart(${partIdx})`);
        btn.textContent = `▶ Mulai ${part.label}`;
      }
    });
    // Update header teach dengan label part
    const header = document.querySelector('#teachScreen .teach-header h2');
    if (header) header.textContent = `Belajar · ${part.label}`;
  }, 50);
}

// ══ START PART (dipanggil dari tombol teach screen) ════════════════
MKE.startPart = function(partIdx) {
  const ps   = MKE.partState;
  const st   = MKE.state;
  const part = ps.parts[partIdx];
  if (!part) { console.error('[MKE:Part] Part', partIdx, 'tidak ditemukan.'); return; }

  ps.currentPart = partIdx;
  ps.currentBar  = 0;
  ps.noteIdx     = 0;
  ps.answered    = new Set();
  ps.firstAttempt = true;
  ps.feedbackWrong = false;
  ps.correct     = 0;
  ps.total       = _partTotalNotes(part);
  ps.retries     = 0;
  ps.label       = part.label;

  // Override SONG_CONFIG → LV4_GROUPS agar progress bar bekerja
  // (MKE.TOTAL_QUESTIONS dipakai untuk progress bar)
  MKE.TOTAL_QUESTIONS = ps.total;

  // Reset state engine yang dipakai bersama
  st.firstTryCorrect = 0;
  st.retryCount      = 0;
  st.currentQ        = 0;
  st.feedbackState   = null;
  st.currentLevel    = 4;   // gunakan Level 4 agar drawStaff tidak ikut campur
  st.currentGroup    = 0;
  st.groupNoteIdx    = 0;
  st._lv4Answered    = new Set();

  // Bangun song dots untuk part ini
  MKE.buildSongDots();

  // Tampilkan game screen
  document.getElementById('startScreen')?.classList.add('hidden');
  document.getElementById('scoreScreen')?.classList.add('hidden');
  document.getElementById('teachScreen')?.classList.add('hidden');
  document.getElementById('gameScreen')?.classList.remove('hidden');
  document.body.classList.add('game-active');

  // Update subtitle HUD
  const gameSub = document.getElementById('gameSub');
  if (gameSub) gameSub.textContent = `${part.label}  ·  ${part.bars.length} bar  ·  ${ps.total} note`;

  document.getElementById('totalQDisplay').textContent = ps.total;
  document.getElementById('firstTryDisplay').textContent = '0';

  // Timer HUD tidak dipakai di Part Mode
  const timerHud = document.getElementById('timerHud');
  if (timerHud) timerHud.style.display = 'none';

  MKE.updateSongLabel();
  MKE.buildPiano();

  if (MKE.CFG?.features?.microphone) MKE.showMicBtn();

  // Canvas height — sama dengan Level 4
  const staffCanvas = document.getElementById('staffCanvas');
  if (staffCanvas) staffCanvas.height = 250;

  // Mulai animasi loop (menggantikan drawStaff engine lama)
  _startPartAnimLoop();

  // Scroll piano ke note pertama bar pertama
  _scrollToActiveNote();

  // Countdown 3-2-1-GO lalu loadBar
  _runCountdown(() => _loadBar(0));
};

// ══ ANIMASI LOOP ═══════════════════════════════════════════════════
function _startPartAnimLoop() {
  const ps = MKE.partState;
  const st = MKE.state;

  // Hentikan loop engine lama jika ada
  if (st.animRAF) { cancelAnimationFrame(st.animRAF); st.animRAF = null; }
  if (ps.animRAF) { cancelAnimationFrame(ps.animRAF); ps.animRAF = null; }

  function loop(t) {
    st.animationClock = t;   // shared dengan NOTE_LABEL.Q_BLINK_MS
    MKE.drawGrandStaffPart();
    ps.animRAF = requestAnimationFrame(loop);
  }
  ps.animRAF = requestAnimationFrame(loop);
}

function _stopPartAnimLoop() {
  const ps = MKE.partState;
  if (ps.animRAF) { cancelAnimationFrame(ps.animRAF); ps.animRAF = null; }
}

// ══ LOAD BAR ═══════════════════════════════════════════════════════
function _loadBar(barIdx) {
  const ps   = MKE.partState;
  const st   = MKE.state;
  const part = ps.parts[ps.currentPart];

  if (barIdx >= part.bars.length) {
    // Semua bar dalam part ini selesai → end part
    _endPart();
    return;
  }

  ps.currentBar  = barIdx;
  ps.noteIdx     = 0;
  ps.answered    = new Set();
  ps.firstAttempt = true;
  ps.feedbackWrong = false;

  st.feedbackState = null;
  st.questionFirstAttempt = true;
  st.canClick = false;

  // Reset piano keys
  MKE.whiteKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
  MKE.gameBlackKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));

  // Update progress bar (currentQ = note global dalam part)
  const notesSeenSoFar = part.bars
    .slice(0, barIdx)
    .reduce((s, b) => s + b.notes.length, 0);
  st.currentQ = notesSeenSoFar;
  MKE.updateSongLabel();

  document.getElementById('retryNotice')?.classList.add('hidden-r');

  _scrollToActiveNote();

  setTimeout(() => { st.canClick = true; }, 200);
}

// ══ SCROLL PIANO KE NOTE AKTIF ════════════════════════════════════
function _scrollToActiveNote() {
  const ps   = MKE.partState;
  const part = ps.parts[ps.currentPart];
  if (!part) return;
  const bar  = part.bars[ps.currentBar];
  if (!bar || !bar.notes[ps.noteIdx]) return;
  const note = bar.notes[ps.noteIdx];
  if (note.idx != null) {
    setTimeout(() => MKE.scrollPianoToKey?.(note.idx), 80);
  }
}

// ══ HANDLE CLICK (white key) ═══════════════════════════════════════
// Dipanggil dari MKE.handleClick() yang sudah ada — perlu intercept.
// Cara: override MKE.handleClick setelah engine load.
const _originalHandleClick = MKE.handleClick;
MKE.handleClick = function(i) {
  if (!MKE.partState.active) {
    // Bukan Part Mode — jalankan handler engine lama
    _originalHandleClick.call(this, i);
    return;
  }
  _partHandleClick(i, false);
};

const _originalHandleChromaticClick = MKE.handleChromaticClick;
MKE.handleChromaticClick = function(noteName, bi) {
  if (!MKE.partState.active) {
    _originalHandleChromaticClick.call(this, noteName, bi);
    return;
  }
  _partHandleChromaticClick(noteName, bi);
};

// ══ PART CLICK HANDLER ════════════════════════════════════════════
function _partHandleClick(keyIdx, isBlack, blackNoteName) {
  const ps   = MKE.partState;
  const st   = MKE.state;
  if (!st.canClick) return;

  const part = ps.parts[ps.currentPart];
  const bar  = part.bars[ps.currentBar];
  const note = bar.notes[ps.noteIdx];
  if (!note) return;

  MKE.resumeAudio();
  st.canClick = false;

  // Tentukan apakah jawaban benar
  const targetIdx   = note.idx != null ? note.idx : 11;
  const targetBlack = _isBlackNote(note);

  let isCorrect = false;
  if (!targetBlack && !isBlack && keyIdx === targetIdx) {
    isCorrect = true;
  } else if (targetBlack && isBlack && keyIdx === note.idx) {
    // Bandingkan black key index (bi) — format-agnostic.
    // note.idx dari generator v8 = index ke PIANO_BLACK_SLOTS,
    // keyIdx di sini = bi yang dikirim handleChromaticClick.
    isCorrect = true;
  }

  if (isCorrect) {
    _partCorrect(keyIdx, isBlack);
  } else {
    _partWrong(keyIdx, isBlack);
  }
}

function _partHandleChromaticClick(noteName, bi) {
  const ps   = MKE.partState;
  const st   = MKE.state;
  if (!st.canClick) return;

  const part = ps.parts[ps.currentPart];
  const bar  = part.bars[ps.currentBar];
  const note = bar.notes[ps.noteIdx];
  if (!note) return;

  const targetBlack = _isBlackNote(note);

  if (targetBlack && bi === note.idx) {
    // Bandingkan black key index langsung — tidak bergantung format nama
    st.canClick = false;
    MKE.resumeAudio();
    _partCorrect(bi, true);
  } else {
    st.canClick = false;
    MKE.resumeAudio();
    _partWrong(bi, true);
  }
}

// ── Benar ──────────────────────────────────────────────────────────
function _partCorrect(keyIdx, isBlack) {
  const ps   = MKE.partState;
  const st   = MKE.state;
  const part = ps.parts[ps.currentPart];
  const bar  = part.bars[ps.currentBar];
  const ni   = ps.noteIdx;

  // Piano highlight
  if (!isBlack && MKE.whiteKeys[keyIdx]) {
    MKE.whiteKeys[keyIdx].classList.remove('active','hit','miss');
    MKE.whiteKeys[keyIdx].classList.add('hit-green');
  } else if (isBlack && MKE.gameBlackKeys[keyIdx]) {
    MKE.gameBlackKeys[keyIdx].classList.add('hit-green');
  }

  ps.answered.add(ni);
  ps.feedbackWrong = false;

  // Scoring
  if (ps.firstAttempt) {
    ps.correct++;
    st.firstTryCorrect++;
    // Update song dot
    const globalDotIdx = _noteGlobalIdx();
    MKE.updateSongDot(globalDotIdx, 'first');
  } else {
    const globalDotIdx = _noteGlobalIdx();
    MKE.updateSongDot(globalDotIdx, 'retry');
  }
  MKE.updateSongLabel();
  document.getElementById('firstTryDisplay').textContent = st.firstTryCorrect;

  // Audio + feedback
  const note = bar.notes[ni];
  const freq = isBlack
    ? MKE.PIANO_BLACK_FREQS[keyIdx]
    : MKE.PIANO_WHITE_FREQS[note.idx ?? 11];
  MKE.playCorrectJingle(freq);
  MKE.showFeedback('⭐', true);
  MKE.onCorrectAnswer?.();

  setTimeout(() => {
    ps.feedbackWrong = false;
    st.feedbackState = null;
    ps.firstAttempt  = true;   // reset untuk note berikutnya

    const nextNi = ni + 1;
    if (nextNi < bar.notes.length) {
      // Note berikutnya dalam bar yang sama
      ps.noteIdx = nextNi;
      MKE.whiteKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      MKE.gameBlackKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      // Tandai yang sudah dijawab tetap hijau di staff (answered set tidak di-clear)
      _scrollToActiveNote();
      st.canClick = true;
    } else {
      // Bar selesai → bar berikutnya
      MKE.whiteKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      MKE.gameBlackKeys?.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      _loadBar(ps.currentBar + 1);
    }
  }, 600);
}

// ── Salah ──────────────────────────────────────────────────────────
function _partWrong(keyIdx, isBlack) {
  const ps = MKE.partState;
  const st = MKE.state;

  // Flash merah di tuts yang ditekan
  if (!isBlack && MKE.whiteKeys[keyIdx]) {
    MKE.whiteKeys[keyIdx].classList.add('miss');
    setTimeout(() => MKE.whiteKeys[keyIdx]?.classList.remove('miss'), 400);
  } else if (isBlack && MKE.gameBlackKeys[keyIdx]) {
    MKE.gameBlackKeys[keyIdx].classList.add('miss');
    setTimeout(() => MKE.gameBlackKeys[keyIdx]?.classList.remove('miss'), 400);
  }

  if (ps.firstAttempt) ps.firstAttempt = false;
  ps.retries++;
  st.retryCount++;
  ps.feedbackWrong = true;

  MKE.playWrong();
  MKE.showFeedback('💨', false);
  MKE.onWrongAnswer?.();

  const pianoWrap = document.getElementById('pianoWrap');
  if (pianoWrap) {
    pianoWrap.classList.remove('piano-wrong');
    void pianoWrap.offsetWidth;
    pianoWrap.classList.add('piano-wrong');
    setTimeout(() => pianoWrap.classList.remove('piano-wrong'), 600);
  }

  setTimeout(() => {
    ps.feedbackWrong = false;
    st.feedbackState = null;
    st.canClick = true;
  }, 420);
}

// ── Global dot index untuk note aktif ─────────────────────────────
function _noteGlobalIdx() {
  const ps   = MKE.partState;
  const part = ps.parts[ps.currentPart];
  const notesBefore = part.bars
    .slice(0, ps.currentBar)
    .reduce((s, b) => s + b.notes.length, 0);
  return notesBefore + ps.noteIdx;
}

// ══ END PART ═══════════════════════════════════════════════════════
function _endPart() {
  const ps   = MKE.partState;
  const part = ps.parts[ps.currentPart];

  _stopPartAnimLoop();

  // Simpan stats part ini
  ps.partStats.push({
    label:   part.label,
    correct: ps.correct,
    total:   ps.total,
    retries: ps.retries,
  });

  // Hitung reward (re-use calcReward engine)
  const rw = MKE.calcReward(ps.correct, ps.total);

  _showPartScoreScreen(rw);
}

// ══ SCORE SCREEN PER PART ══════════════════════════════════════════
function _showPartScoreScreen(rw) {
  const ps      = MKE.partState;
  const part    = ps.parts[ps.currentPart];
  const isLast  = ps.currentPart >= ps.parts.length - 1;
  const cfg     = SC;

  // Re-use DOM score screen yang sudah ada
  const rwEmoji = (cfg.rewardEmoji || '⭐');
  const rwHtml  = rwEmoji.repeat(rw) +
    `<span class="reward-empty">${rwEmoji.repeat(3 - rw)}</span>`;

  document.getElementById('rewardDisplay').innerHTML = rwHtml;
  document.getElementById('trophy').textContent =
    (cfg.rewardTrophies || ['😢','🥉','🥈','🥇'])[rw] || '🏆';
  document.getElementById('levelBadge').textContent =
    `${part.label}  ·  ⭐ ${ps.correct} / ${ps.total}  ·  🔄 ${ps.retries}`;
  document.getElementById('statFirst').textContent = `⭐ ${ps.correct} benar`;
  document.getElementById('statRetry').textContent = `🔄 ${ps.retries} salah`;

  // Comment
  const comments = cfg.rewardComments || ['Yuk coba lagi!','Bagus!','Hebat!','Luar biasa!'];
  document.getElementById('comment').textContent = comments[rw] || '';

  // ── Override tombol score screen ───────────────────────────────
  const mainBtn   = document.getElementById('mainActionBtn');
  const teachBtn  = document.getElementById('teachAgainBtn');
  const certBtn   = document.getElementById('certBtn');
  const reportBtn = document.getElementById('reportBtn');
  const homeBtn   = document.getElementById('homeBtn');

  // Reset semua
  [mainBtn, teachBtn, certBtn, reportBtn].forEach(b => b?.classList.add('hidden-btn'));

  if (mainBtn) {
    mainBtn.classList.remove('hidden-btn');
    if (isLast) {
      mainBtn.textContent = '🔄 Ulangi Semua';
      mainBtn.onclick = () => MKE.initPartMode();
    } else {
      const nextPart = ps.parts[ps.currentPart + 1];
      mainBtn.textContent = `▶ Lanjut ${nextPart.label}`;
      mainBtn.onclick = () => _showTeachForPart(ps.currentPart + 1);
    }
  }

  if (teachBtn) {
    teachBtn.classList.remove('hidden-btn');
    teachBtn.textContent = '📖 Ulangi Part Ini';
    teachBtn.onclick = () => _showTeachForPart(ps.currentPart);
  }

  if (isLast && certBtn) {
    // Aktifkan sertifikat di part terakhir jika reward cukup
    const threshold = SC.unlockThreshold || 2;
    const allGood   = ps.partStats.every(s => MKE.calcReward(s.correct, s.total) >= threshold);
    if (allGood) {
      certBtn.classList.remove('hidden-btn');
      certBtn.disabled    = false;
      certBtn.style.opacity = '1';
      certBtn.textContent = '📜 Sertifikat';
      certBtn.onclick     = () => MKE.openCertModal?.();
    }
  }

  // Switch screen
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.remove('hidden');
  document.body.classList.remove('game-active');
  MKE.hideMicBtn?.();

  // Audio reward
  MKE.playEndFanfare?.(rw >= 2);

  if (isLast) _showFinalSummary();
}

// ══ FINAL SUMMARY (setelah semua part selesai) ════════════════════
function _showFinalSummary() {
  const ps = MKE.partState;
  const totalCorrect = ps.partStats.reduce((s, p) => s + p.correct, 0);
  const totalNotes   = ps.partStats.reduce((s, p) => s + p.total,   0);
  const totalRetries = ps.partStats.reduce((s, p) => s + p.retries, 0);

  // Update badge dengan ringkasan semua part
  const badge = document.getElementById('levelBadge');
  if (badge) {
    badge.textContent =
      `Selesai!  ⭐ ${totalCorrect} / ${totalNotes}  ·  🔄 ${totalRetries}`;
  }

  console.log('[MKE:Part] Semua part selesai:', ps.partStats);
}

// ══ COUNTDOWN ══════════════════════════════════════════════════════
function _runCountdown(onDone) {
  const overlay = document.getElementById('countdownOverlay');
  const numEl   = document.getElementById('countdownNum');
  if (!overlay || !numEl) { onDone(); return; }

  const seq = ['3','2','1','GO!'];
  let step = 0;
  overlay.classList.add('show');
  MKE.playStartFanfare?.();

  function doStep() {
    numEl.textContent = seq[step];
    numEl.style.animation = 'none';
    void numEl.offsetWidth;
    numEl.style.animation = 'countPop .85s ease forwards';
    MKE.playCountdownBeep?.(step === 3);
    step++;
    if (step < seq.length) {
      setTimeout(doStep, step < seq.length - 1 ? 900 : 700);
    } else {
      setTimeout(() => {
        overlay.classList.remove('show');
        onDone();
      }, 400);
    }
  }
  doStep();
}

// ══ GO HOME (override untuk Part Mode) ════════════════════════════
const _originalGoHome = MKE.goHome;
MKE.goHome = function() {
  if (MKE.partState.active) {
    _stopPartAnimLoop();
    MKE.partState.active = false;
    MKE.stopMic?.();
    MKE.hideMicBtn?.();
  }
  _originalGoHome.call(this);
};

console.log('[MKE] 12-part loaded. Part Mode siap.');
})();
