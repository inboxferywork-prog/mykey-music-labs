// ══════════════════════════════════════════════════════════════════
// engine/10-score.js  — MyKey Engine v2
// Game init, end game, score screen button logic
// ══════════════════════════════════════════════════════════════════
// v2 LOGIC TOMBOL DI SCORE SCREEN:
//
// [mainActionBtn]
//   Level 1 + rw>=2 → "🚀 Lanjut Level 3"  (initGame(3))
//   Level 1 + rw<2  → "🔄 Coba Lagi!"      (initGame(1))
//   Level 3 + rw>=2 → "🚀 Lanjut Level 4"  (initGame(4))
//   Level 3 + rw<2  → "🔄 Coba Lagi!"      (initGame(3))
//   Level 4 (apapun)→ "🔄 Coba Lagi!"      (initGame(4))
//
// [teachAgainBtn] — "📖 Ajari Lagi" → selalu muncul di L1/L3
//                   disembunyikan di L4 (tidak relevan saat sight-reading)
//
// [certBtn] — aktif di Level 4 dengan rw >= 2
//
// [reportBtn] — muncul di Level 3 & 4
//
// [homeBtn]  — selalu muncul
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;

// ══ UPDATE LEVEL BUTTONS DI START SCREEN ════════════════════════════
MKE.updateLevelButtons = function() {
  // v2: tidak ada lv2Btn di start screen (Level 2 disabled)
  // Tombol yang ada: lv1Btn (selalu aktif), lv3Btn, lv4Btn
  const btn3 = document.getElementById('lv3Btn');
  const btn4 = document.getElementById('lv4Btn');
  if (btn3) {
    if (MKE.state.lv3Unlocked) {
      btn3.classList.remove('btn-locked');
      btn3.innerHTML = '🎮 Level 2';
      btn3.disabled = false;
    } else {
      btn3.classList.add('btn-locked');
      btn3.innerHTML = '🔒 Level 2';
      btn3.disabled = true;
    }
  }
  if (btn4) {
    if (MKE.state.lv4Unlocked) {
      btn4.classList.remove('btn-locked');
      btn4.innerHTML = '🎼 Level 3';
      btn4.disabled = false;
    } else {
      btn4.classList.add('btn-locked');
      btn4.innerHTML = '🔒 Level 3';
      btn4.disabled = true;
    }
  }
};

// ══ INIT GAME ══════════════════════════════════════════════════════
MKE.initGame = function(level) {
  const st = MKE.state;

  // Guard: level enabled?
  if (!MKE.CFG.levels['lv'+level]?.enabled) {
    console.warn('[MKE v2] Level', level, 'is disabled in config.');
    return;
  }
  // Guard: unlocked?
  if (level === 2 && !st.lv2Unlocked) return;
  if (level === 3 && !st.lv3Unlocked) return;
  if (level === 4 && !st.lv4Unlocked) return;

  MKE._tc.active = false;
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }
  MKE.stopBgMusic();

  st.currentLevel = level;
  st.firstTryCorrect = 0;
  st.retryCount = 0;
  st.currentQ = 0;
  st.feedbackState = null;
  st.hintUsed = 0;
  st.wrongHintUsed = 0;
  st.noteAnswerCount = { fa:0, sol:0, la:0, si:0, do:0, re:0, mi:0 };
  st.noteRetryCount = {};
  // Level 4 state reset
  st.currentGroup  = 0;
  st.groupNoteIdx  = 0;
  st._lv4Answered  = new Set();
  st.streak          = 0;
  st.lv4TimeoutCount = 0;
  MKE.stopLv4GroupTimer?.();
  MKE.stopHintAnim();

  MKE.setActivePairs(level);
  MKE.sessionStatsStartLevel(level);

  // Show game screen
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.add('hidden');
  document.getElementById('teachScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.remove('hidden');
  document.body.classList.add('game-active');

  document.getElementById('totalQDisplay').textContent = MKE.TOTAL_QUESTIONS;
  document.getElementById('firstTryDisplay').textContent = '0';

  // Timer HUD: Level 3 saja. Level 4 tidak ada timer.
  const timerHud = document.getElementById('timerHud');
  if (timerHud) timerHud.style.display = 'none';  // L3 pakai progress bar per soal, bukan timerHud

  const gameSub = document.getElementById('gameSub');
  if (gameSub) {
    if (level === 4) {
      gameSub.textContent = `Level ${MKE._displayLevel(level)} · Sight Reading · ${MKE.LV4_GROUPS.length} grup`;
    } else {
      gameSub.textContent = `Level ${MKE._displayLevel(level)}${MKE.CFG.features.dualClef ? ' · Kunci G+F' : ''} · ${MKE.TOTAL_QUESTIONS} soal`;
    }
  }

  MKE.buildSongDots();
  MKE.updateSongLabel();
  MKE.buildPiano();

  // Mic: Level 3 & 4 (jika fitur aktif). Level 1 tanpa mic.
  if ((level === 3 || level === 4) && MKE.CFG.features.microphone) MKE.showMicBtn();
  else MKE.hideMicBtn();

  // Help button: Level 1 saja (Level 3 & 4 tanpa bantuan)
  const helpBtn = document.getElementById('helpBtn');
  if (helpBtn) {
    if (level === 1) helpBtn.classList.add('visible');
    else helpBtn.classList.remove('visible');
  }

  // Canvas height: Level 4 pakai grand staff 250px (32*STEP, STEP=7.8)
  // L1/L3 tetap 250px (sedikit lebih tinggi dari sebelumnya, konsisten)
  const staffCanvas = document.getElementById('staffCanvas');
  if (staffCanvas) {
    if (level === 4) {
      staffCanvas.height = 250;
    } else {
      staffCanvas.height = 250;
    }
  }

  // Staff animation loop
  if (st.animRAF) { cancelAnimationFrame(st.animRAF); st.animRAF = null; }
  function loop(t) {
    st.animationClock = t;
    MKE.drawStaff();
    st.animRAF = requestAnimationFrame(loop);
  }
  st.animRAF = requestAnimationFrame(loop);

  // Countdown 3-2-1-GO
  const overlay = document.getElementById('countdownOverlay');
  const numEl   = document.getElementById('countdownNum');
  const seq = ['3','2','1','GO!'];
  let step = 0;
  overlay.classList.add('show');
  MKE.playStartFanfare();
  function doStep() {
    numEl.textContent = seq[step];
    numEl.style.animation = 'none'; void numEl.offsetWidth;
    numEl.style.animation = 'countPop .85s ease forwards';
    MKE.playCountdownBeep(step === 3 ? 0 : 3 - step);
    if (step < seq.length - 1) { step++; setTimeout(doStep, 920); }
    else setTimeout(() => {
      overlay.classList.remove('show');
      // Timer: L3 pakai per-soal timer (startLv3QTimer), bukan global timer
      // if (st.currentLevel === 3) MKE.startTimer();  // ← dimatikan
      // Level 4: loadQuestion(0) = load grup pertama
      MKE.loadQuestion(0);
      // Spotlight
      if (MKE.CFG.features.spotlight) {
        if (st.currentLevel === 1) {
          st.canClick = false;
          MKE.runSpotlight();
        } else if (st.currentLevel === 3) {
          st.canClick = false;
          MKE.runSpotlightL3();
        }
        // Level 4: tidak ada spotlight — langsung main
      }
    }, 720);
  }
  setTimeout(doStep, 300);
};

// ══ END GAME ═══════════════════════════════════════════════════════
MKE.endGame = function() {
  const st = MKE.state;
  st.canClick = false;
  if (st.timerInterval) { clearInterval(st.timerInterval); st.timerInterval = null; }
  MKE.stopQTimer();
  MKE.stopLv3QTimer?.();
  MKE.stopLv4GroupTimer?.();
  MKE.stopLv3Hint();
  MKE.stopLv2BlinkHint();
  MKE.cleanupSpotlight();
  MKE.resumeAudio();

  const rw = MKE.calcReward(st.firstTryCorrect, MKE.TOTAL_QUESTIONS);
  const unlockNeed = MKE.CFG.unlockThreshold || 2;

  // v2 unlock flow: L1 → L3 → L4 (skip L2)
  if (st.currentLevel === 1 && rw >= unlockNeed && MKE.CFG.levels.lv3.enabled) st.lv3Unlocked = true;
  if (st.currentLevel === 3 && rw >= unlockNeed && MKE.CFG.levels.lv4?.enabled) st.lv4Unlocked = true;

  // Session stats
  const noteRetryDetail = Object.entries(st.noteRetryCount)
    .filter(([k, v]) => v > 0)
    .map(([k, v]) => {
      const [name, clef] = k.split('_');
      return { name, clef, count: v };
    });
  MKE.sessionStatsEndLevel(st.currentLevel, st.firstTryCorrect, st.retryCount, MKE.TOTAL_QUESTIONS, rw, noteRetryDetail);

  // Score screen content
  const rwHtml = MKE.CFG.rewardEmoji.repeat(rw) + `<span class="reward-empty">${MKE.CFG.rewardEmoji.repeat(3 - rw)}</span>`;
  document.getElementById('rewardDisplay').innerHTML = rwHtml;
  document.getElementById('trophy').textContent = MKE.CFG.rewardTrophies[rw] || '🏆';
  document.getElementById('levelBadge').textContent = `Level ${MKE._displayLevel(st.currentLevel)} · ⭐ ${st.firstTryCorrect}/${MKE.TOTAL_QUESTIONS} · 🔄 ${st.retryCount}`;
  document.getElementById('statFirst').textContent = `⭐ ${st.firstTryCorrect} ${MKE.tr('statCorrect')}`;
  document.getElementById('statRetry').textContent = `🔄 ${st.retryCount} ${MKE.tr('statRetryTimes')}`;

  // ══ SETUP BUTTONS ════════════════════════════════════════════════
  const mainBtn   = document.getElementById('mainActionBtn');
  const teachBtn  = document.getElementById('teachAgainBtn');
  const certBtn   = document.getElementById('certBtn');
  const certHint  = document.getElementById('certHint');
  const reportBtn = document.getElementById('reportBtn');
  const commentEl = document.getElementById('comment');

  const show = (el) => { if (el) el.classList.remove('hidden-btn'); };
  const hide = (el) => { if (el) el.classList.add('hidden-btn'); };

  // Reset
  hide(mainBtn); hide(teachBtn); hide(certBtn); hide(reportBtn);
  if (certHint) certHint.style.display = 'none';

  const canLv3 = MKE.CFG.levels.lv3?.enabled !== false;
  const canLv4 = MKE.CFG.levels.lv4?.enabled !== false;

  // ── mainActionBtn ─────────────────────────────────────────────
  if (st.currentLevel === 1) {
    if (rw >= unlockNeed && canLv3) {
      mainBtn.innerHTML = MKE.tr('btnNextLevel3');
      mainBtn.dataset.nextLv = '3';
      commentEl.textContent = MKE.tr('commentUnlockLv3');
      MKE.playRewardJingle();
    } else {
      mainBtn.innerHTML = MKE.tr('btnRetry');
      mainBtn.dataset.nextLv = '';
      commentEl.textContent = canLv3 ? MKE.tr('commentNeedRewardLv3') : MKE.CFG.rewardComments[rw];
      MKE.playEndFanfare(rw >= 2);
    }
    show(mainBtn);
  } else if (st.currentLevel === 3) {
    if (rw >= unlockNeed && canLv4) {
      mainBtn.innerHTML = MKE.tr('btnNextLevel4');
      mainBtn.dataset.nextLv = '4';
      commentEl.textContent = MKE.tr('commentUnlockLv4');
      MKE.playRewardJingle();
    } else {
      mainBtn.innerHTML = MKE.tr('btnRetry');
      mainBtn.dataset.nextLv = '';
      commentEl.textContent = canLv4 ? MKE.tr('commentNeedRewardLv4') : MKE.CFG.rewardComments[rw];
      MKE.playEndFanfare(rw >= 2);
    }
    show(mainBtn);
  } else {
    // Level 4
    mainBtn.innerHTML = MKE.tr('btnRetry');
    mainBtn.dataset.nextLv = '';

    // Bonus ⭐ ke-4: dapat kalau 0 timeout
    const perfectTimer = (st.lv4TimeoutCount === 0);
    if (perfectTimer && rw >= 1) {
      // Tampilkan 4 emoji (bukan 3) — rewrite rwHtml
      const bonusHtml = MKE.CFG.rewardEmoji.repeat(4);
      document.getElementById('rewardDisplay').innerHTML = bonusHtml;
      commentEl.textContent = MKE.tr('lv4BonusStar');
      MKE.playRewardJingle();
    } else if (rw === 3) {
      commentEl.textContent = MKE.tr('commentCompleteLv4');
      MKE.playRewardJingle();
    } else if (rw >= 2) {
      commentEl.textContent = MKE.CFG.rewardComments[rw];
      MKE.playEndFanfare(true);
    } else {
      commentEl.textContent = MKE.tr('commentNeedRewardLv4Final');
      if (st.lv4TimeoutCount > 0)
        commentEl.textContent += ' ' + MKE.tr('lv4TimeoutHint');
      MKE.playEndFanfare(false);
    }
    show(mainBtn);
  }

  // ── teachAgainBtn — sembunyikan di Level 4 ────────────────────
  if (st.currentLevel !== 4) show(teachBtn);
  else hide(teachBtn);

  // ── certBtn — aktif di Level 4 + rw >= 2 ─────────────────────
  show(certBtn);
  if (st.currentLevel === 4 && rw >= unlockNeed) {
    certBtn.disabled = false;
    certBtn.style.opacity = '1';
    certBtn.innerHTML = MKE.tr('certBtnActive');
    if (certHint) certHint.style.display = 'none';
  } else {
    certBtn.disabled = true;
    certBtn.style.opacity = '.55';
    certBtn.innerHTML = MKE.tr('certBtnLocked');
    if (certHint) { certHint.style.display = 'block'; certHint.textContent = MKE.tr('certHint'); }
  }

  // ── reportBtn — Level 3 & 4 ───────────────────────────────────
  if (st.currentLevel >= 3) show(reportBtn);
  else hide(reportBtn);

  // Switch screen
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.remove('hidden');
  document.body.classList.remove('game-active');
  MKE.hideMicBtn();
  document.getElementById('helpBtn')?.classList.remove('visible');

  // Reset canvas height ke default setelah keluar dari L4
  const staffCanvas = document.getElementById('staffCanvas');
  if (staffCanvas) staffCanvas.height = 240;

  MKE.updateLevelButtons();
};

// ══ HANDLE MAIN ACTION BUTTON ══════════════════════════════════════
MKE.handleMainAction = function() {
  const btn = document.getElementById('mainActionBtn');
  const nextLv = btn.dataset.nextLv;
  if (nextLv === '3') MKE.initGame(3);
  else if (nextLv === '4') MKE.initGame(4);
  else MKE.initGame(MKE.state.currentLevel);
};

// ══ GO HOME ════════════════════════════════════════════════════════
MKE.goHome = function() {
  const st = MKE.state;
  if (st.timerInterval) { clearInterval(st.timerInterval); st.timerInterval = null; }
  MKE.stopQTimer();
  MKE.stopLv3QTimer?.();
  MKE.stopLv4GroupTimer?.();
  MKE.stopLv3Hint();
  MKE.stopLv2BlinkHint();
  MKE.cleanupSpotlight();
  MKE.hideMicBtn();
  document.getElementById('helpBtn')?.classList.remove('visible');
  if (MKE._tc.animRAF) { cancelAnimationFrame(MKE._tc.animRAF); MKE._tc.animRAF = null; }

  document.body.classList.remove('game-active');
  document.getElementById('scoreScreen').classList.add('hidden');
  document.getElementById('teachScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.remove('hidden');

  // Reset canvas height
  const staffCanvas = document.getElementById('staffCanvas');
  if (staffCanvas) staffCanvas.height = 240;

  MKE.updateLevelButtons();
  MKE.startBgMusic();
};

console.log('[MKE v2] 10-score loaded.');
})();
