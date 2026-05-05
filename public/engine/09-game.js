// ══════════════════════════════════════════════════════════════════
// engine/09-game.js  — MyKey Engine v2
// Game logic: loadQuestion, handleClick, hints, timers
// ══════════════════════════════════════════════════════════════════
// v2 CHANGES:
//   - loadQuestion() branching untuk Level 4:
//       loadQuestion(groupIdx) → load grup 4 note
//       state.currentGroup & state.groupNoteIdx dikelola di sini
//       state._lv4Answered = Set berisi slot yang sudah dijawab benar
//   - handleClick() branching untuk Level 4:
//       Cek apakah i === target note aktif dalam grup
//       Benar → firstTryCorrect++ (jika firstAttempt), groupNoteIdx++
//       Salah → tidak ada penalty, canClick kembali true (harus benar dulu)
//       Selesai 4 note → loadQuestion(nextGroup)
//   - handleChromaticClick() branching untuk Level 4
//   - Level 2 references tetap ada tapi tidak aktif (lv2.enabled=false)
//   - Song dots untuk Level 4 = per-note flat (bukan per-grup)
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { PIANO_TOTAL_WHITE, PIANO_WHITE_SOLFEGE } = MKE;

// ══ SONG DOTS ══════════════════════════════════════════════════════
// ══ PROGRESS BAR ═══════════════════════════════════════════════════
MKE.buildSongDots = function() {
  MKE.state.questionDotStatus = Array(MKE.TOTAL_QUESTIONS).fill('pending');
  MKE._updateProgressBar();
};
MKE.updateSongDot = function(q, status) {
  MKE.state.questionDotStatus[q] = status;
  MKE._updateProgressBar();
};
MKE._updateProgressBar = function() {
  const fill = document.getElementById('progressBarFill');
  if (!fill) return;
  const status = MKE.state.questionDotStatus || [];
  const total  = MKE.TOTAL_QUESTIONS || 1;
  const done   = status.filter(s => s === 'first' || s === 'retry' || s === 'timeout').length;
  fill.style.width = Math.round((done / total) * 100) + '%';
};
const LV3_SECS_PER_Q = 8;  // detik per soal L3

MKE.stopLv3QTimer = function() {
  const st = MKE.state;
  if (st.lv3QTimer) { clearInterval(st.lv3QTimer); st.lv3QTimer = null; }
  const wrap  = document.getElementById('lv4TimerWrap');
  const track = document.getElementById('lv4TimerTrack');
  if (track) track.classList.remove('lv4-timer-shaking');
  if (wrap && st.currentLevel !== 4) wrap.style.visibility = 'hidden';  // ← jangan hide kalau L4
};

MKE.startLv3QTimer = function() {
  MKE.stopLv3QTimer();
  const st = MKE.state;
  if (st.currentLevel !== 3) return;

  const fill  = document.getElementById('lv4TimerFill');   // ← sama dengan L4
  const track = document.getElementById('lv4TimerTrack');
  const wrap  = document.getElementById('lv4TimerWrap');

  if (wrap)  { wrap.style.display = 'block'; wrap.style.visibility = 'visible'; }
  if (fill) {
    fill.style.transition = 'none';
    fill.style.width      = '100%';
    fill.style.background = 'linear-gradient(90deg,#22C55E,#16A34A)';
    void fill.offsetWidth;
    fill.style.transition = 'width 0.25s linear, background 0.5s ease';
  }

  let secsLeft = LV3_SECS_PER_Q;
  st.lv3QTimer = setInterval(() => {
    secsLeft--;
    const pct = Math.max(0, (secsLeft / LV3_SECS_PER_Q) * 100);
    if (fill) fill.style.width = pct + '%';

    if (pct <= 25 && fill) {
      fill.style.background = 'linear-gradient(90deg,#EF4444,#B91C1C)';
      if (track && !track.classList.contains('lv4-timer-shaking'))
        track.classList.add('lv4-timer-shaking');
    } else if (pct <= 50 && fill) {
      fill.style.background = 'linear-gradient(90deg,#F59E0B,#D97706)';
    }

    if (secsLeft <= 5 && secsLeft > 0) {
      MKE.resumeAudio();
      MKE.playUrgentTick();
    }

    if (secsLeft <= 0) {
      MKE.stopLv3QTimer();
      _lv3HandleQTimeout();
    }
  }, 1000);
};

function _lv3HandleQTimeout() {
  const st = MKE.state;
  if (st.currentLevel !== 3) return;
  st.canClick = false;
  MKE.stopLv3Hint();
  MKE.updateSongDot(st.currentQ, 'timeout');
  MKE.updateSongLabel();
  MKE.showFeedback('⏰', false);
  setTimeout(() => {
    MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    if (MKE.gameBlackKeys) MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    MKE.loadQuestion(st.currentQ + 1);
  }, 900);
}
MKE.updateSongLabel = function() {
  const sl = document.getElementById('songLabel');
  if (sl) sl.textContent = `${MKE.tr('solLabel')} ${MKE.state.currentQ} / ${MKE.TOTAL_QUESTIONS}`;
  const ftd = document.getElementById('firstTryDisplay');
  if (ftd) ftd.textContent = MKE.state.firstTryCorrect;
  const tqd = document.getElementById('totalQDisplay');
  if (tqd) tqd.textContent = MKE.TOTAL_QUESTIONS;
};

// ══ LOAD QUESTION ══════════════════════════════════════════════════
// Level 1 & 3 : q = indeks pair
// Level 4     : q = indeks GRUP (0, 1, 2, …)
MKE.loadQuestion = function(q) {
  const st = MKE.state;

  // ── Level 4: load grup ─────────────────────────────────────────
  if (st.currentLevel === 4) {
    if (q >= MKE.LV4_GROUPS.length) { MKE.endGame(); return; }

    st.currentGroup  = q;
    st.groupNoteIdx  = 0;
    st.feedbackState = null;
    st._lv4Answered  = new Set();
    // currentQ = indeks note global (untuk song dots)
    st.currentQ = q * 4;

    // Reset piano keys
    MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
      MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    }

    // Update song dots untuk 4 note grup ini
    const group = MKE.LV4_GROUPS[q];
    group.forEach((_, si) => {
      const globalIdx = q * 4 + si;
      if (globalIdx < MKE.TOTAL_QUESTIONS) {
        MKE.updateSongDot(globalIdx, si === 0 ? 'current' : 'pending');
      }
    });
    MKE.updateSongLabel();
    document.getElementById('retryNotice')?.classList.add('hidden-r');

    // Scroll piano ke note pertama grup
    const firstNote = group[0];
    if (firstNote) {
      if (firstNote.targetBlack && typeof firstNote.targetBlackIdx === 'number') {
        setTimeout(() => MKE.scrollPianoToBlackKey(firstNote.targetBlackIdx), 80);
      } else {
        setTimeout(() => MKE.scrollPianoToKey(firstNote.targetIdx), 80);
      }
    }

    // Set target aktif (note pertama grup)
    _setLv4ActiveTarget();
    MKE.startLv4GroupTimer();
    st.canClick = true;
    return;
  }

  // ── Level 1 & 3: flow asli ────────────────────────────────────
  if (q >= MKE.TOTAL_QUESTIONS) { MKE.endGame(); return; }
  if (q >= MKE.TOTAL_QUESTIONS) { MKE.endGame(); return; }
  // Sembunyikan lv4TimerWrap kalau bukan L3
  if (st.currentLevel !== 3) {
    const _wrap = document.getElementById('lv4TimerWrap');
    if (_wrap && st.currentLevel !== 4) _wrap.style.display = 'none';
  }
  st.currentQ = q;
  st.feedbackState = null;
  st.questionFirstAttempt = true;

  const pair = MKE.ACTIVE_PAIRS[q];
  st.currentPair = pair;
  st.startIdx = pair.startIdx;
  st.targetIdx = pair.targetIdx;

  const prevClef = q > 0 && MKE.ACTIVE_PAIRS[q-1] ? MKE.ACTIVE_PAIRS[q-1].clef : pair.clef;
  const isClefChanged = prevClef !== pair.clef;
  if (isClefChanged) {
    const cn = document.getElementById('clefNotice');
    if (cn) {
      cn.textContent = pair.clef === 'G'
        ? '🎼 ' + MKE.tr('clefGLabel') + '!'
        : '🎼 ' + MKE.tr('clefFLabel') + '!';
      cn.style.color = pair.clef === 'G' ? MKE.COLORS.clefG : MKE.COLORS.clefF;
      // Posisi dinamis: hindari note biru (target)
      const canvas = document.getElementById('staffCanvas');
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const scaleY = rect.height / canvas.height;
        const noteY = rect.top + MKE.noteToY(pair.targetIdx, pair.clef || 'G') * scaleY;
        const viewMid = window.innerHeight / 2;
        // Jika note di separuh atas layar → banner di bawah note, jika bawah → banner di atas
        const bannerY = noteY < viewMid
          ? Math.min(noteY + 56, window.innerHeight - 60)
          : Math.max(noteY - 70, 20);
        cn.style.top = bannerY + 'px';
      }
      cn.style.opacity = '1';
      setTimeout(() => { cn.style.opacity = '0'; }, 2200);
    }
  }
  const cb = document.getElementById('clefBadge');
  if (cb) cb.textContent = pair.clef === 'G' ? MKE.tr('clefGLabel') : MKE.tr('clefFLabel');

  MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
  if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
    MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
  }
  // Level 1: tandai start key oranye
  if (st.currentLevel === 1) {
    if (pair.startBlack && typeof pair.startBlackIdx === 'number' && pair.startBlackIdx >= 0
        && MKE.gameBlackKeys[pair.startBlackIdx]) {
      MKE.gameBlackKeys[pair.startBlackIdx].classList.add('active');
    } else {
      const sk = Math.min(st.startIdx, PIANO_TOTAL_WHITE - 1);
      if (MKE.whiteKeys[sk]) MKE.whiteKeys[sk].classList.add('active');
    }
  }

  MKE.refreshPianoLabels();
  st.canClick = true;
  st.wrongHintUsed = 0;
  if (pair.targetBlack && typeof pair.targetBlackIdx === 'number' && pair.targetBlackIdx >= 0) {
    setTimeout(() => MKE.scrollPianoToBlackKey(pair.targetBlackIdx), 80);
  } else {
    setTimeout(() => MKE.scrollPianoToKey(st.targetIdx), 80);
  }

  MKE.updateSongDot(q, 'current');
  MKE.updateSongLabel();
  document.getElementById('retryNotice')?.classList.add('hidden-r');

  MKE.stopHintAnim();
  MKE.stopBackBtnBlink();
  MKE.scheduleHint();
  if (st.currentLevel === 2) MKE.scheduleLv2Hint();

  if (st.currentLevel === 1) {
    const spActive = (q < MKE.SP_MAX_Q && MKE.CFG.features.spotlight);
    MKE.micPause(spActive ? 15000 : 3000);
    const d = isClefChanged ? 1400 : 900;
    if (_lv1NoteTimer) { clearTimeout(_lv1NoteTimer); _lv1NoteTimer = null; }
    if (pair.targetBlack && typeof pair.targetBlackIdx === 'number' && pair.targetBlackIdx >= 0) {
      _lv1NoteTimer = setTimeout(() => { _lv1NoteTimer = null; MKE.playBlackNoteIdx(pair.targetBlackIdx); }, d);
    } else {
      _lv1NoteTimer = setTimeout(() => { _lv1NoteTimer = null; MKE.playNoteIdx(st.targetIdx); }, d);
    }
  }
  if (st.currentLevel === 3) {
    _lv3TriesLeft  = LV3_MAX_TRIES;
    _lv3WrongCount = 0;
    const useSpotlight = (q === 0 && MKE.CFG.features.spotlight);
    if (!useSpotlight) {
      MKE.startLv3QTimer();
      MKE.scheduleLv3Hint();
    } else {
      setTimeout(() => {
        if (MKE.state.currentLevel !== 3 || MKE.state.currentQ !== q) return;
        MKE.startLv3QTimer();
        MKE.scheduleLv3Hint();
      }, 7500);
    }
  }
};

// ── Helper Level 4: set target aktif ke note berikutnya ──────────
// Update st.targetIdx, st.currentPair, scroll piano, highlight tuts
function _setLv4ActiveTarget() {
  const st   = MKE.state;
  const group = MKE.LV4_GROUPS[st.currentGroup];
  if (!group) return;
  const ni   = st.groupNoteIdx;
  if (ni >= group.length) return;
  const note = group[ni];

  st.currentPair = note;
  st.targetIdx   = note.targetIdx;
  st.startIdx    = note.targetIdx;  // L4: start = target
  st.questionFirstAttempt = true;

  // Scroll piano ke note aktif
  if (note.targetBlack && typeof note.targetBlackIdx === 'number') {
    setTimeout(() => MKE.scrollPianoToBlackKey(note.targetBlackIdx), 60);
  } else {
    setTimeout(() => MKE.scrollPianoToKey(note.targetIdx), 60);
  }

  // Update dot untuk note ini
  const globalDotIdx = st.currentGroup * 4 + ni;
  if (globalDotIdx < MKE.TOTAL_QUESTIONS) {
    MKE.updateSongDot(globalDotIdx, 'current');
  }
  st.currentQ = globalDotIdx;
  MKE.updateSongLabel();
}

// ══ HANDLE CLICK (white keys) ══════════════════════════════════════
MKE.handleClick = function(i) {
  const st = MKE.state;
  if (!st.canClick) return;
  if (typeof i !== 'number' || isNaN(i) || i < 0 || i >= PIANO_TOTAL_WHITE) return;
  if (!st.currentPair) return;
  if ((st.currentLevel === 2 || st.currentLevel === 3) && st.timeLeft <= 0) return;

  st.canClick = false;
  if (_lv1NoteTimer) { clearTimeout(_lv1NoteTimer); _lv1NoteTimer = null; }  // ← batalkan bunyi L1
  MKE.resumeAudio();
  MKE.stopHintAnim();
  MKE.stopQTimer();
  MKE.stopLv3QTimer();
  if (st.currentLevel === 3) MKE.stopLv3Hint();
  if (st.currentLevel === 2) MKE.stopLv2BlinkHint();

  const tk        = st.targetIdx;
  const noteName  = st.currentPair.targetName || '';
  const key       = MKE.whiteKeys[i];
  const targetIsBlack = !!(st.currentPair.targetBlack);

  // ── Level 4 ──────────────────────────────────────────────────────
  if (st.currentLevel === 4) {
    if (!targetIsBlack && i === tk) {
      _lv4HandleCorrect(i, false);
    } else {
      _lv4HandleWrong(i, false);
    }
    return;
  }

  // ── Level 1 & 3 (flow asli) ──────────────────────────────────────
  if (!targetIsBlack && i === tk) {
    key.classList.remove('active','hit','miss');
    key.classList.add('hit-green');
    st.feedbackState = { type:'correct' };
    const noteSolf = (PIANO_WHITE_SOLFEGE[i] || '').toLowerCase();
    if (st.noteAnswerCount.hasOwnProperty(noteSolf)) st.noteAnswerCount[noteSolf]++;

    if (st.currentLevel === 3) {
      if (st.questionFirstAttempt) st.firstTryCorrect++;
      MKE.updateSongDot(st.currentQ, st.questionFirstAttempt ? 'first' : 'retry');
      MKE.updateSongLabel();
      MKE.playCorrectJingle(MKE.PIANO_WHITE_FREQS[i]);
      MKE.showFeedback('⭐', true);
      _lv3WrongCount = 0;
      MKE.onCorrectAnswer();
      setTimeout(() => MKE.loadQuestion(st.currentQ + 1), 900);
      return;
    }
    // Level 1
    if (st.questionFirstAttempt) {
      st.firstTryCorrect++;
      MKE.updateSongDot(st.currentQ, 'first');
    } else {
      MKE.updateSongDot(st.currentQ, 'retry');
    }
    MKE.updateSongLabel();
    MKE.playCorrectJingle(MKE.PIANO_WHITE_FREQS[i]);
    MKE.showFeedback('⭐', true);
    MKE.onCorrectAnswer();
    setTimeout(() => MKE.loadQuestion(st.currentQ + 1), 900);

  } else {
    // WRONG — Level 1 & 3
    key.classList.remove('active','hit','hit-green');
    key.classList.add('miss');
    {
      const pair = st.currentPair;
      if (pair.targetBlack && typeof pair.targetBlackIdx === 'number'
          && MKE.gameBlackKeys[pair.targetBlackIdx]) {
        MKE.gameBlackKeys[pair.targetBlackIdx].classList.add('hit');
      } else if (tk < MKE.whiteKeys.length) {
        MKE.whiteKeys[tk].classList.add('hit');
      }
    }
    st.retryCount++;
    const rKey = noteName + '_' + (st.currentPair.clef || 'G');
    st.noteRetryCount[rKey] = (st.noteRetryCount[rKey] || 0) + 1;
    if (st.questionFirstAttempt) st.questionFirstAttempt = false;
    st.feedbackState = { type:'wrong', wrongIdx:i };
    MKE.playWrong();
    MKE.showFeedback('💨', false);
      const _pw = document.getElementById('pianoWrap');
        if (_pw) {
            _pw.classList.remove('piano-wrong');
            void _pw.offsetWidth;
            _pw.classList.add('piano-wrong');
          setTimeout(() => _pw.classList.remove('piano-wrong'), 600);
        }

    if (st.currentLevel === 3) {
      MKE.onWrongAnswer();
      _lv3WrongCount++;
      _lv3TriesLeft--;
      if (_lv3WrongCount >= LV3_HINT_WRONG_THRESHOLD) MKE.scheduleLv3Hint();

      if (_lv3TriesLeft <= 0) {
        // Habis 3× → dot timeout, pindah soal berikutnya
        MKE.updateSongDot(st.currentQ, 'timeout');
        MKE.updateSongLabel();
        setTimeout(() => MKE.loadQuestion(st.currentQ + 1), 900);
      } else {
        // Masih ada sisa percobaan → stay di soal yang sama (seperti L1)
        setTimeout(() => {
          MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
          if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
            MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
          }
          st.feedbackState = null;
          MKE.startLv3QTimer();            // restart timer per soal
          MKE.scheduleLv3Hint();
          st.canClick = true;
        }, 700);
      }
    } else {
      setTimeout(() => {
        MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
        if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
          MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
        }
        const pair = st.currentPair;
        if (pair.startBlack && typeof pair.startBlackIdx === 'number'
            && MKE.gameBlackKeys[pair.startBlackIdx]) {
          MKE.gameBlackKeys[pair.startBlackIdx].classList.add('active');
        } else {
          const sk2 = Math.min(st.startIdx, PIANO_TOTAL_WHITE - 1);
          if (MKE.whiteKeys[sk2]) MKE.whiteKeys[sk2].classList.add('active');
        }
        st.feedbackState = null;
        if (st.currentLevel === 1) {
          MKE.micPause(2500);
          if (pair.targetBlack && typeof pair.targetBlackIdx === 'number' && pair.targetBlackIdx >= 0) {
            setTimeout(() => MKE.playBlackNoteIdx(pair.targetBlackIdx), 450);
          } else {
            setTimeout(() => MKE.playNoteIdx(st.targetIdx), 450);
          }
        }
        MKE.scheduleHint();
        if (st.currentLevel === 2) MKE.scheduleLv2Hint();
        MKE.showWrongHint();
        st.canClick = true;
      }, 900);
    }
  }
};

// ── Level 4 correct handler ───────────────────────────────────────
function _lv4HandleCorrect(keyIdx, isBlack) {
  const st    = MKE.state;
  const ni    = st.groupNoteIdx;
  const group = MKE.LV4_GROUPS[st.currentGroup];

  // Piano feedback
  if (!isBlack) {
    const key = MKE.whiteKeys[keyIdx];
    if (key) { key.classList.remove('active','hit','miss'); key.classList.add('hit-green'); }
  } else {
    const bk = MKE.gameBlackKeys[keyIdx];
    if (bk) bk.classList.add('hit-green');
  }

  st._lv4Answered.add(ni);
  st.feedbackState = { type:'correct' };

  // Scoring: firstTryCorrect per note
  if (st.questionFirstAttempt) {
    st.firstTryCorrect++;
    const globalDotIdx = st.currentGroup * 4 + ni;
    if (globalDotIdx < MKE.TOTAL_QUESTIONS) MKE.updateSongDot(globalDotIdx, 'first');
  } else {
    const globalDotIdx = st.currentGroup * 4 + ni;
    if (globalDotIdx < MKE.TOTAL_QUESTIONS) MKE.updateSongDot(globalDotIdx, 'retry');
  }
  MKE.updateSongLabel();

  // Audio
  if (isBlack) {
    MKE.playCorrectJingle(MKE.PIANO_BLACK_FREQS[keyIdx]);
  } else {
    MKE.playCorrectJingle(MKE.PIANO_WHITE_FREQS[st.targetIdx]);
  }
  MKE.showFeedback('⭐', true);
  MKE.onCorrectAnswer();

  // Lanjut ke note berikutnya dalam grup, atau grup berikutnya
  setTimeout(() => {
    // Bersihkan feedback state agar note aktif berikutnya biru (bukan hijau semua sama)
    st.feedbackState = null;
    const nextNi = ni + 1;
    if (nextNi < group.length) {
      // Masih ada note dalam grup
      st.groupNoteIdx = nextNi;
      MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
        MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
      }
      _setLv4ActiveTarget();
      st.canClick = true;
    } else {
      // Grup selesai → stop timer, load grup berikutnya
      MKE.stopLv4GroupTimer();
      MKE.loadQuestion(st.currentGroup + 1);
    }
  }, 600);
}

// ── Level 4 wrong handler ─────────────────────────────────────────
// Tidak ada penalty — hanya feedback visual ringan, lalu canClick kembali.
function _lv4HandleWrong(keyIdx, isBlack) {
  const st = MKE.state;
  const ni = st.groupNoteIdx;

  // Flash merah sebentar di tuts yang salah
  if (!isBlack) {
    const key = MKE.whiteKeys[keyIdx];
    if (key) { key.classList.add('miss'); setTimeout(() => key.classList.remove('miss'), 400); }
  } else {
    const bk = MKE.gameBlackKeys[keyIdx];
    if (bk) { bk.classList.add('miss'); setTimeout(() => bk.classList.remove('miss'), 400); }
  }

  // Tunjukkan tuts jawaban yang benar (biru)
  const _pair = st.currentPair;
  if (_pair) {
    if (_pair.targetBlack && typeof _pair.targetBlackIdx === 'number'
        && MKE.gameBlackKeys[_pair.targetBlackIdx]) {
      MKE.gameBlackKeys[_pair.targetBlackIdx].classList.add('hit');
    } else if (st.targetIdx < MKE.whiteKeys.length) {
      MKE.whiteKeys[st.targetIdx].classList.add('hit');
    }
  }

  // Tandai bahwa note ini sudah pernah salah (tidak dapat firstTryCorrect)
  if (st.questionFirstAttempt) st.questionFirstAttempt = false;

  // Feedback state: simpan slot agar drawGrandStaffL4 bisa flash merah di staff
  st.feedbackState = { type:'wrong', slot: ni };
  MKE.playWrong();
  MKE.showFeedback('💨', false);
  const _pwL4 = document.getElementById('pianoWrap');
  if (_pwL4) {
    _pwL4.classList.remove('piano-wrong');
    void _pwL4.offsetWidth;
    _pwL4.classList.add('piano-wrong');
    setTimeout(() => _pwL4.classList.remove('piano-wrong'), 600);
  }
  MKE.onWrongAnswer();

  // Kembalikan ke biru setelah 400ms, lalu bisa klik lagi
  // (hit class di-clear di sini agar highlight jawaban benar tidak terus-menerus)
  setTimeout(() => {
    if (_pair) {
      if (_pair.targetBlack && typeof _pair.targetBlackIdx === 'number'
          && MKE.gameBlackKeys[_pair.targetBlackIdx]) {
        MKE.gameBlackKeys[_pair.targetBlackIdx].classList.remove('hit');
      } else if (st.targetIdx < MKE.whiteKeys.length) {
        MKE.whiteKeys[st.targetIdx].classList.remove('hit');
      }
    }
    st.feedbackState = null;
    st.canClick = true;
  }, 420);
}

// ══ HANDLE CHROMATIC CLICK (black keys) ════════════════════════════
MKE.handleChromaticClick = function(noteName, bi) {
  const st = MKE.state;
  if (!st.canClick) return;
  if (!st.currentPair || !noteName) return;
  if ((st.currentLevel === 2 || st.currentLevel === 3) && st.timeLeft <= 0) return;

  st.canClick = false;
  MKE.resumeAudio();
  MKE.stopHintAnim();
  MKE.stopQTimer();
  MKE.stopLv3QTimer();
  if (st.currentLevel === 3) MKE.stopLv3Hint();
  if (st.currentLevel === 2) MKE.stopLv2BlinkHint();

  const targetIsBlack = !!(st.currentPair.targetBlack);
  const targetBi      = st.currentPair.targetBlackIdx;
  const blackKey      = MKE.gameBlackKeys[bi];

  if (targetIsBlack && bi === targetBi) {
    // ── CORRECT ──────────────────────────────────────────────────
    if (st.currentLevel === 4) {
      _lv4HandleCorrect(bi, true);
      return;
    }
    if (blackKey) blackKey.classList.add('hit-green');
    st.feedbackState = { type: 'correct' };
    if (st.currentLevel === 3) {
      const fast = st._qElapsed <= 3;
      if (st.questionFirstAttempt && fast) st.firstTryCorrect++;
      MKE.updateSongDot(st.currentQ, (st.questionFirstAttempt && fast) ? 'first' : 'retry');
    } else {
      if (st.questionFirstAttempt) {
        st.firstTryCorrect++;
        MKE.updateSongDot(st.currentQ, 'first');
      } else {
        MKE.updateSongDot(st.currentQ, 'retry');
      }
    }
    MKE.updateSongLabel();
    MKE.playBlackNoteIdx(bi);
    MKE.showFeedback('⭐', true);
    if (st.currentLevel === 3) _lv3WrongCount = 0;
    MKE.onCorrectAnswer();
    setTimeout(() => MKE.loadQuestion(st.currentQ + 1), 900);

  } else {
    // ── WRONG ─────────────────────────────────────────────────────
    if (st.currentLevel === 4) {
      _lv4HandleWrong(bi, true);
      return;
    }
    if (blackKey) {
      blackKey.classList.add('miss');
      setTimeout(() => blackKey.classList.remove('miss'), 500);
    }
    // Tunjukkan tuts jawaban yang benar (berlaku semua level termasuk L3)
    {
      const pair = st.currentPair;
      if (pair.targetBlack && typeof pair.targetBlackIdx === 'number'
          && MKE.gameBlackKeys[pair.targetBlackIdx]) {
        MKE.gameBlackKeys[pair.targetBlackIdx].classList.add('hit');
      } else if (st.targetIdx < MKE.whiteKeys.length) {
        MKE.whiteKeys[st.targetIdx].classList.add('hit');
      }
    }
    st.retryCount++;
    if (st.questionFirstAttempt) st.questionFirstAttempt = false;
    st.feedbackState = { type: 'wrong', wrongIdx: -1, wrongBlackIdx: bi };
    MKE.playWrong();
    MKE.showFeedback('💨', false);
    const _pwC = document.getElementById('pianoWrap');
    if (_pwC) {
      _pwC.classList.remove('piano-wrong');
      void _pwC.offsetWidth;
      _pwC.classList.add('piano-wrong');
      setTimeout(() => _pwC.classList.remove('piano-wrong'), 600);
    }
    MKE.onWrongAnswer();
    if (st.currentLevel === 3) {
      _lv3WrongCount++;
      _lv3TriesLeft--;
      if (_lv3WrongCount >= LV3_HINT_WRONG_THRESHOLD) MKE.scheduleLv3Hint();

      if (_lv3TriesLeft <= 0) {
        MKE.updateSongDot(st.currentQ, 'timeout');
        MKE.updateSongLabel();
        setTimeout(() => MKE.loadQuestion(st.currentQ + 1), 900);
      } else {
        setTimeout(() => {
          MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
          if (MKE.gameBlackKeys && MKE.gameBlackKeys.length) {
            MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
          }
          st.feedbackState = null;
          MKE.startLv3QTimer();
          MKE.scheduleLv3Hint();
          st.canClick = true;
        }, 700);
      }
    } else {
      setTimeout(() => { st.canClick = true; }, 600);
    }
  }
};
// ══ STREAK SYSTEM ══════════════════════════════════════════════════
function _showStreakBalloon(msg, big) {
  const el = document.getElementById('streakBalloon');
  if (!el) return;
  el.innerHTML = msg;
  el.classList.remove('hide');
  el.classList.add('show');
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => {
    el.classList.remove('show');
    el.classList.add('hide');
  }, big ? 2800 : 1800);
}

MKE.onCorrectAnswer = function() {
  const st    = MKE.state;
  const total = MKE.TOTAL_QUESTIONS || 0;
  st.streak   = (st.streak || 0) + 1;

  if (total < 2) return;

  const pos    = st.currentQ + 1; // posisi 1-based soal yang baru saja benar
  const half   = Math.round(total / 2);
  const quarter= Math.round(total / 4);
  const threeQ = Math.round(total * 3 / 4);

  MKE.resumeAudio();

  if (pos === half) {
    // Tepat setengah → mallet arpeggio + confetti + balon besar
    MKE.playRewardJingle();
    _launchConfetti();
    _showStreakBalloon(`Separuh jalan! 🎉`, true);
  } else if (pos === quarter) {
    // 1/4 → bell sparkle + balon kecil
    const freq = MKE.PIANO_WHITE_FREQS[st.targetIdx] || 523.25;
    MKE.playCorrectJingle(freq);
    _showStreakBalloon(`Bagus! 🔥`, false);
  } else if (pos === threeQ) {
    // 3/4 → bell sparkle + balon kecil
    const freq = MKE.PIANO_WHITE_FREQS[st.targetIdx] || 523.25;
    MKE.playCorrectJingle(freq);
    _showStreakBalloon(`Hampir selesai! ✨`, false);
  }
};

MKE.onWrongAnswer = function() {
  MKE.state.streak = 0;
};


function _launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.classList.add('active');
  const ctx = canvas.getContext('2d');
  const COLORS = ['#F59E0B','#0EA5E9','#22C55E','#EF4444','#A855F7','#EC4899'];
  const pieces = Array.from({length: 72}, () => ({
    x:  Math.random() * canvas.width,
    y:  Math.random() * -canvas.height * 0.5,
    r:  Math.random() * 6 + 4,
    c:  COLORS[Math.floor(Math.random() * COLORS.length)],
    vx: (Math.random() - 0.5) * 3,
    vy: Math.random() * 4 + 2,
    rot: Math.random() * Math.PI * 2,
    rv: (Math.random() - 0.5) * 0.15,
  }));
  let frame = 0;
  const MAX_FRAMES = 90;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.rv;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r/2, p.r*2, p.r);
      ctx.restore();
    });
    frame++;
    if (frame < MAX_FRAMES) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.classList.remove('active');
    }
  }
  requestAnimationFrame(draw);
}

MKE.onCorrectAnswer = function() {
  const st = MKE.state;
  st.streak = (st.streak || 0) + 1;
};

MKE.onWrongAnswer = function() {
  MKE.state.streak = 0;
};
// ══ FEEDBACK POP ═══════════════════════════════════════════════════
MKE.showFeedback = function(emoji, good) {
  const pop = document.getElementById('feedbackPop');
  if (pop) {
    pop.textContent = emoji;
    pop.classList.remove('show');
    void pop.offsetWidth;
    pop.classList.add('show');
  }
  if (good) {
    const b = document.getElementById('burst');
    if (b) {
      b.classList.remove('active');
      void b.offsetWidth;
      b.classList.add('active');
      setTimeout(() => b.classList.remove('active'), 800);
    }
  }
};

// ══ HINT SYSTEM ════════════════════════════════════════════════════
let _hintAnimRAF = null;
let _hintVisible = false;
let _hintDir = '';
let _hintStartTime = 0;
let _backBtnBlinkTimer = null;
let _hintAudioTimer1 = null;
let _hintAudioTimer2 = null;
let _helpSpotlightTimer = null;
let _lv1NoteTimer = null;   // ← timer bunyi not target L1, bisa dibatalkan

function _getPianoHintY() {
  const wrap = document.getElementById('pianoWrap');
  if (!wrap) return null;
  const rect = wrap.getBoundingClientRect();
  return rect.top + rect.height * 0.60;
}
function _getPianoHintX() {
  const wrap = document.getElementById('pianoWrap');
  if (!wrap) return window.innerWidth / 2;
  const rect = wrap.getBoundingClientRect();
  return rect.left + rect.width / 2;
}

MKE.stopHintAnim = function() {
  if (_hintAnimRAF)        { cancelAnimationFrame(_hintAnimRAF); _hintAnimRAF = null; }
  if (MKE.state.hintTimer) { clearTimeout(MKE.state.hintTimer); MKE.state.hintTimer = null; }
  if (_hintAudioTimer1)    { clearTimeout(_hintAudioTimer1); _hintAudioTimer1 = null; }
  if (_hintAudioTimer2)    { clearTimeout(_hintAudioTimer2); _hintAudioTimer2 = null; }
  if (_helpSpotlightTimer) { clearTimeout(_helpSpotlightTimer); _helpSpotlightTimer = null; }
  _hintVisible = false;
  const el = document.getElementById('gameHintLabel');
  if (el) { el.className = 'game-hint-label hidden-gh'; el.innerHTML = ''; el.style.top = ''; el.style.left = ''; }
  if (typeof MKE.spIsHelpBtnActive === 'function' && MKE.spIsHelpBtnActive()) {
    MKE.cleanupSpotlight();
  }
};

MKE.startBackBtnBlink = function() {
  const btn = document.querySelector('.back-btn');
  if (!btn) return;
  btn.classList.add('hint-blink');
  if (_backBtnBlinkTimer) clearTimeout(_backBtnBlinkTimer);
  _backBtnBlinkTimer = setTimeout(MKE.stopBackBtnBlink, 6000);
};
MKE.stopBackBtnBlink = function() {
  const btn = document.querySelector('.back-btn');
  if (btn) btn.classList.remove('hint-blink');
  if (_backBtnBlinkTimer) { clearTimeout(_backBtnBlinkTimer); _backBtnBlinkTimer = null; }
};

function _updateHintDOM() {
  const el = document.getElementById('gameHintLabel'); if (!el) return;
  if (!_hintVisible) { el.className = 'game-hint-label hidden-gh'; el.innerHTML = ''; el.style.top = ''; el.style.left = ''; return; }
  const elapsed = performance.now() - _hintStartTime, SHOW = 2200;
  if (elapsed > SHOW) {
    _hintVisible = false;
    el.className = 'game-hint-label hidden-gh';
    el.innerHTML = ''; el.style.top = ''; el.style.left = '';
    return;
  }
  let txt, cls;
  if (_hintDir === 'up')        { txt = 'Naik ke kanan →'; cls = 'hint-up'; }
  else if (_hintDir === 'down') { txt = '← Turun ke kiri'; cls = 'hint-down'; }
  else                          { txt = '↓ Tuts yang sama!'; cls = 'hint-same'; }
  el.className = 'game-hint-label ' + cls;
  el.innerHTML = '<div class="gh-badge">' + txt + '</div>';
  const hintY = _getPianoHintY();
  const hintX = _getPianoHintX();
  if (hintY !== null) {
    el.style.position = 'fixed';
    el.style.left = hintX + 'px';
    el.style.top  = (hintY + 8) + 'px';
    el.style.transform = 'translateX(-50%)';
    el.style.zIndex = '60';
  }
}

function _getDir(sI, tI) { return tI > sI ? 'up' : tI < sI ? 'down' : 'same'; }

function _playTargetNoteHint() {
  const st = MKE.state;
  if (!st.canClick || st.currentLevel !== 1) return;
  MKE.resumeAudio();
  const pair = st.currentPair;
  if (!pair) return;
  if (pair.targetBlack && typeof pair.targetBlackIdx === 'number' && pair.targetBlackIdx >= 0) {
    MKE.playBlackNoteIdx(pair.targetBlackIdx);
  } else {
    MKE.playNoteIdx(st.targetIdx);
  }
}

MKE.showGameHint = function() {
  const st = MKE.state;
  if (st.currentLevel !== 1 || !st.canClick) return;
  st.hintUsed++;
  _hintDir = _getDir(st.startIdx, st.targetIdx);
  _hintVisible = true;
  _hintStartTime = performance.now();
  _updateHintDOM();
  MKE.startBackBtnBlink();
  function hf() {
    _updateHintDOM();
    if (!_hintVisible || performance.now() - _hintStartTime > 2200) {
      _hintVisible = false; _updateHintDOM(); _hintAnimRAF = null; return;
    }
    _hintAnimRAF = requestAnimationFrame(hf);
  }
  _hintAnimRAF = requestAnimationFrame(hf);
};

MKE.showWrongHint = function() {
  const st = MKE.state;
  if (st.currentLevel !== 1) return;
  st.wrongHintUsed++;
  _hintDir = _getDir(st.startIdx, st.targetIdx);
  _hintVisible = true;
  _hintStartTime = performance.now();
  _updateHintDOM();
  MKE.startBackBtnBlink();
  function hf() {
    _updateHintDOM();
    if (!_hintVisible || performance.now() - _hintStartTime > 2200) {
      _hintVisible = false; _updateHintDOM(); _hintAnimRAF = null; return;
    }
    _hintAnimRAF = requestAnimationFrame(hf);
  }
  _hintAnimRAF = requestAnimationFrame(hf);
};

MKE.scheduleHint = function() {
  const st = MKE.state;
  if (st.hintTimer)        clearTimeout(st.hintTimer);
  if (_hintAudioTimer1)    { clearTimeout(_hintAudioTimer1); _hintAudioTimer1 = null; }
  if (_hintAudioTimer2)    { clearTimeout(_hintAudioTimer2); _hintAudioTimer2 = null; }
  if (_helpSpotlightTimer) { clearTimeout(_helpSpotlightTimer); _helpSpotlightTimer = null; }

  if (st.currentLevel !== 1) return;

  st.hintTimer = setTimeout(() => {
    if (st.canClick && st.currentLevel === 1) MKE.showGameHint();
  }, 7000);
  _hintAudioTimer1 = setTimeout(() => { _playTargetNoteHint(); }, 9000);
  _hintAudioTimer2 = setTimeout(() => { _playTargetNoteHint(); }, 11000);
  _helpSpotlightTimer = setTimeout(() => {
    if (st.canClick && st.currentLevel === 1) MKE.runSpotlightHelpBtn();
  }, 15000);
};

// ── Level 2 hint (masih ada di code, tidak aktif jika lv2 disabled)
let _lv2HintTimer = null;
const LV2_HINT_DELAY = 7000;
let _lv2BlinkRAF = null, _lv2BlinkKeys = [], _lv2BlinkIdxs = [];

function _restoreKeyLabelLv2(keyEl, keyIdx) {
  const label = keyEl?.querySelector('.key-label'); if (!label) return;
  const st = MKE.state;
  const startIdx = st.startIdx ?? -1;
  const mode = (keyIdx === Math.min(startIdx, PIANO_TOTAL_WHITE - 1)) ? 'full' : 'dot';
  keyEl.replaceChild(MKE.makeKeyLabel(keyIdx, mode), label);
}
function _setQuestionLabelLv2(keyEl) {
  const s = keyEl?.querySelector('.key-solfege'); if (!s) return;
  s.textContent = '?'; s.style.opacity = '1'; s.style.fontWeight = '800'; s.style.color = '#fff';
}

MKE.stopLv2BlinkHint = function() {
  if (_lv2HintTimer) { clearTimeout(_lv2HintTimer); _lv2HintTimer = null; }
  if (_lv2BlinkRAF)  { cancelAnimationFrame(_lv2BlinkRAF); _lv2BlinkRAF = null; }
  _lv2BlinkKeys.forEach((k, i) => {
    if (!k?.style) return;
    k.style.background = ''; k.style.borderColor = ''; k.style.boxShadow = ''; k.style.opacity = '';
    _restoreKeyLabelLv2(k, _lv2BlinkIdxs[i]);
  });
  _lv2BlinkKeys = []; _lv2BlinkIdxs = [];
};

MKE.scheduleLv2Hint = function() {
  MKE.stopLv2BlinkHint();
  _lv2HintTimer = setTimeout(() => {
    const st = MKE.state;
    if (!st.canClick || st.currentLevel !== 2) return;
    const t = Math.min(st.targetIdx, PIANO_TOTAL_WHITE - 1);
    const rawIdxs = [
      t > 0 ? t - 1 : t + 2, t,
      t < PIANO_TOTAL_WHITE - 1 ? t + 1 : t - 2,
    ];
    _lv2BlinkIdxs = [...new Set(rawIdxs.map(x => Math.max(0, Math.min(PIANO_TOTAL_WHITE - 1, x))))].slice(0, 3);
    _lv2BlinkKeys = _lv2BlinkIdxs.map(i => MKE.whiteKeys[i]).filter(Boolean);
    const STEP_MS = 420;
    let stepIdx = 0, lastStepTime = null, prevKey = null, prevKeyIdx = -1;
    function blink(ts) {
      if (!st.canClick || st.currentLevel !== 2) { MKE.stopLv2BlinkHint(); return; }
      if (lastStepTime === null) lastStepTime = ts;
      if (ts - lastStepTime >= STEP_MS) {
        if (prevKey?.style) {
          prevKey.style.background = ''; prevKey.style.borderColor = '';
          prevKey.style.boxShadow = ''; prevKey.style.opacity = '';
          _restoreKeyLabelLv2(prevKey, prevKeyIdx);
        }
        stepIdx = (stepIdx + 1) % _lv2BlinkKeys.length;
        lastStepTime = ts; prevKey = null;
      }
      const activeKey = _lv2BlinkKeys[stepIdx];
      if (activeKey && activeKey !== prevKey) {
        activeKey.style.background  = 'linear-gradient(180deg,rgba(253,186,116,.95),#F97316)';
        activeKey.style.borderColor = '#EA580C';
        activeKey.style.boxShadow   = '0 6px 0 #C2410C,0 0 16px rgba(249,115,22,.7)';
        activeKey.style.opacity     = '1';
        _setQuestionLabelLv2(activeKey);
        prevKey = activeKey; prevKeyIdx = _lv2BlinkIdxs[stepIdx];
      }
      _lv2BlinkRAF = requestAnimationFrame(blink);
    }
    _lv2BlinkRAF = requestAnimationFrame(blink);
  }, LV2_HINT_DELAY);
};

// ── Level 3 hint ──────────────────────────────────────────────────
let _lv3HintTimer = null, _lv3BlinkRAF = null, _lv3BlinkKeys = [], _lv3BlinkIdxs = [];
const LV3_HINT_DELAY = 4000; // fallback timer tetap ada
const LV3_HINT_WRONG_THRESHOLD = 1; // hint muncul setelah salah 1× di soal yang sama
const LV3_MAX_TRIES = 3;             // max percobaan per soal sebelum pindah
let _lv3WrongCount = 0; // counter salah per soal
let _lv3TriesLeft  = LV3_MAX_TRIES;  // sisa percobaan soal aktif
const LV3_STEP_MS    = 420;

function _restoreKeyLabel(keyEl, keyIdx) {
  const label = keyEl?.querySelector('.key-label'); if (!label) return;
  keyEl.replaceChild(MKE.makeKeyLabel(keyIdx, 'lv3'), label);
}
function _setQuestionLabel(keyEl) {
  const s = keyEl?.querySelector('.key-solfege'); if (!s) return;
  s.textContent = '?'; s.style.opacity = '1'; s.style.fontWeight = '800'; s.style.color = '#fff';
}

MKE.stopLv3Hint = function() {
  if (_lv3HintTimer) { clearTimeout(_lv3HintTimer); _lv3HintTimer = null; }
  if (_lv3BlinkRAF)  { cancelAnimationFrame(_lv3BlinkRAF); _lv3BlinkRAF = null; }
  _lv3BlinkKeys.forEach((k, i) => {
    if (!k?.style) return;
    k.style.background = ''; k.style.borderColor = ''; k.style.boxShadow = ''; k.style.opacity = '';
    _restoreKeyLabel(k, _lv3BlinkIdxs[i]);
  });
  _lv3BlinkKeys = []; _lv3BlinkIdxs = [];
};

MKE.scheduleLv3Hint = function() {
  MKE.stopLv3Hint();
  _lv3HintTimer = setTimeout(() => {
    const st = MKE.state;
    if (!st.canClick || st.currentLevel !== 3) return;
    const t = Math.min(st.targetIdx, PIANO_TOTAL_WHITE - 1);
    const rawIdxs = [
      t > 0 ? t - 1 : t + 2, t,
      t < PIANO_TOTAL_WHITE - 1 ? t + 1 : t - 2,
    ];
    _lv3BlinkIdxs = [...new Set(rawIdxs.map(x => Math.max(0, Math.min(PIANO_TOTAL_WHITE - 1, x))))].slice(0, 3);
    _lv3BlinkKeys = _lv3BlinkIdxs.map(i => MKE.whiteKeys[i]).filter(Boolean);
    // Mic aktif tapi user belum bisa jawab → tampilkan tap hint banner langsung
    if (MKE.micActive && MKE.micActive() && typeof MKE.showTapHint === 'function') {
      MKE.showTapHint();
    }
    let stepIdx = 0, lastStepTime = null, prevActiveKey = null, prevActiveKeyIdx = -1;
    function blink(ts) {
      if (!st.canClick || st.currentLevel !== 3) { MKE.stopLv3Hint(); return; }
      if (lastStepTime === null) lastStepTime = ts;
      if (ts - lastStepTime >= LV3_STEP_MS) {
        if (prevActiveKey?.style) {
          prevActiveKey.style.background = ''; prevActiveKey.style.borderColor = '';
          prevActiveKey.style.boxShadow = ''; prevActiveKey.style.opacity = '';
          _restoreKeyLabel(prevActiveKey, prevActiveKeyIdx);
        }
        stepIdx = (stepIdx + 1) % _lv3BlinkKeys.length;
        lastStepTime = ts; prevActiveKey = null;
      }
      const activeKey = _lv3BlinkKeys[stepIdx];
      if (activeKey && activeKey !== prevActiveKey) {
        activeKey.style.background  = 'linear-gradient(180deg,rgba(253,186,116,.95),#F97316)';
        activeKey.style.borderColor = '#EA580C';
        activeKey.style.boxShadow   = '0 6px 0 #C2410C,0 0 16px rgba(249,115,22,.7)';
        activeKey.style.opacity     = '1';
        _setQuestionLabel(activeKey);
        prevActiveKey = activeKey; prevActiveKeyIdx = _lv3BlinkIdxs[stepIdx];
      }
      _lv3BlinkRAF = requestAnimationFrame(blink);
    }
    _lv3BlinkRAF = requestAnimationFrame(blink);
  }, LV3_HINT_DELAY);
};

// ══ TIMERS ════════════════════════════════════════════════════════
MKE.stopQTimer = function() {
  if (MKE.state.qTimerInterval) { clearInterval(MKE.state.qTimerInterval); MKE.state.qTimerInterval = null; }
};
MKE.startQTimer = function() {
  MKE.stopQTimer();
  if (MKE.state.currentLevel !== 3) return;
  MKE.state._qElapsed = 0;
  MKE.state.qTimerInterval = setInterval(() => { MKE.state._qElapsed++; }, 1000);
};
MKE.startTimer = function() {
  const st = MKE.state;
  // Level 2: 78s. Level 3: 4s per soal. Level 4: tidak ada timer.
  const lv3Total = MKE.LV3_PAIRS.length * 4;
  st.timeLeft = (st.currentLevel === 3) ? lv3Total : 78;
  const tc = document.getElementById('timeCircle');
  if (tc) { tc.textContent = st.timeLeft; tc.classList.remove('urgent'); }
  st.timerInterval = setInterval(() => {
    st.timeLeft--;
    if (tc) tc.textContent = st.timeLeft;
    if (st.timeLeft <= 10 && tc) {
      tc.classList.add('urgent');
      MKE.resumeAudio();
      MKE.playUrgentTick();
    }
    if (st.timeLeft <= 0) {
      clearInterval(st.timerInterval);
      st.timerInterval = null;
      MKE.endGame();
    }
  }, 1000);
};
// ══ LEVEL 4 GROUP TIMER ═══════════════════════════════════════════
const LV4_SECS_PER_NOTE = 8;  // detik per note dalam grup

MKE.stopLv4GroupTimer = function() {
  const st = MKE.state;
  if (st.lv4GroupTimer) { clearInterval(st.lv4GroupTimer); st.lv4GroupTimer = null; }
  const wrap  = document.getElementById('lv4TimerWrap');
  const track = document.getElementById('lv4TimerTrack');
  if (track) track.classList.remove('lv4-timer-shaking');
  if (wrap)  wrap.style.display = 'none';
};

MKE.startLv4GroupTimer = function() {
  if (MKE.CFG.features.lv4Timer === false) return;  // toggle off
  MKE.stopLv4GroupTimer();

  const st    = MKE.state;
  const group = MKE.LV4_GROUPS[st.currentGroup];
  if (!group) return;

  const totalSecs  = group.length * LV4_SECS_PER_NOTE;
  let   secsLeft   = totalSecs;

  const fill  = document.getElementById('lv4TimerFill');
  const track = document.getElementById('lv4TimerTrack');
  const wrap  = document.getElementById('lv4TimerWrap');

  if (wrap)  wrap.style.display  = 'block';
  if (fill) {
    fill.style.transition = 'none';
    fill.style.width      = '100%';
    fill.style.background = 'linear-gradient(90deg,#22C55E,#16A34A)';
    void fill.offsetWidth; // force reflow
    fill.style.transition = 'width 0.25s linear, background 0.5s ease';
  }

  st.lv4GroupTimer = setInterval(() => {
    secsLeft--;
    const pct = Math.max(0, (secsLeft / totalSecs) * 100);
    if (fill) fill.style.width = pct + '%';

    // Warna: hijau → kuning → merah
    if (pct <= 25 && fill) {
      fill.style.background = 'linear-gradient(90deg,#EF4444,#B91C1C)';
      if (track && !track.classList.contains('lv4-timer-shaking'))
        track.classList.add('lv4-timer-shaking');
    } else if (pct <= 50 && fill) {
      fill.style.background = 'linear-gradient(90deg,#F59E0B,#D97706)';
    }

    // Tick sound di 5 detik terakhir
    if (secsLeft <= 5 && secsLeft > 0) {
      MKE.resumeAudio();
      MKE.playUrgentTick();
    }

    if (secsLeft <= 0) {
      MKE.stopLv4GroupTimer();
      _lv4HandleTimeout();
    }
  }, 1000);
};

// Timeout: tampil jawaban sisa note 2 detik, lalu lanjut grup berikutnya
function _lv4HandleTimeout() {
  const st    = MKE.state;
  const group = MKE.LV4_GROUPS[st.currentGroup];
  if (!group) return;

  st.canClick = false;
  st.lv4TimeoutCount++;

  // Tandai note yang belum dimainkan sebagai 'missed' (dot abu)
  for (let ni = st.groupNoteIdx; ni < group.length; ni++) {
    const globalIdx = st.currentGroup * 4 + ni;
    if (globalIdx < MKE.TOTAL_QUESTIONS) {
      MKE.updateSongDot(globalIdx, 'timeout');
    }
  }
  MKE.updateSongLabel();

  // Highlight semua note yang belum dimainkan di piano (warna merah)
  for (let ni = st.groupNoteIdx; ni < group.length; ni++) {
    const note = group[ni];
    if (!note) continue;
    if (note.targetBlack && typeof note.targetBlackIdx === 'number') {
      const bk = MKE.gameBlackKeys[note.targetBlackIdx];
      if (bk) bk.classList.add('miss');
    } else {
      const wk = MKE.whiteKeys[note.targetIdx];
      if (wk) wk.classList.add('miss');
    }
  }
  MKE.showFeedback('⏰', false);

  // 2 detik tampil jawaban → lanjut grup berikutnya
  setTimeout(() => {
    MKE.whiteKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    if (MKE.gameBlackKeys) MKE.gameBlackKeys.forEach(k => k.classList.remove('active','hit','miss','hit-green'));
    MKE.loadQuestion(st.currentGroup + 1);
  }, 2000);
}
console.log('[MKE v2] 09-game loaded.');
})();
