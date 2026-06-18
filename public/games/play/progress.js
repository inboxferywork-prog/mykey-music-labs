// ══════════════════════════════════════════════════════════════════
// games/play/progress.js
// Progress saving — MKE.endGame hook + Firestore write
//
// Export:
//   setupProgressObserver(user, gameId, db)
//
// CATATAN TEKNIS:
//   Engine tidak pakai class/display/opacity yang bisa di-observe.
//   Solusi: wrap MKE.endGame — dipanggil tepat saat level selesai.
// ══════════════════════════════════════════════════════════════════

import { doc, getDoc, setDoc }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/**
 * Wrap MKE.endGame untuk trigger saveProgress setiap level selesai.
 *
 * @param {object} user    — Firebase Auth user object
 * @param {string} gameId  — dari URL param ?game=
 * @param {object} db      — Firestore instance
 */
export function setupProgressObserver(user, gameId, db) {
  if (!user) return;
  if (!window.MKE?.endGame) {
    console.warn('[MyKey] MKE.endGame tidak ditemukan — progress tidak akan tersimpan.');
    return;
  }

  const _original = window.MKE.endGame;

  window.MKE.endGame = function(...args) {
    _original.apply(this, args);   // jalankan engine seperti biasa
    saveProgress(user, gameId, db); // lalu simpan progress
  };

  console.log('[MyKey] Progress observer aktif via MKE.endGame hook.');
}

/**
 * Simpan progress sesi saat ini ke Firestore.
 */
async function saveProgress(user, gameId, db) {
  const stats = window.MKE?.sessionStats;
  const cfg   = window.GAME_CONFIG;
  if (!stats || !cfg || !stats.startTime) return;

  try {
    const uid  = user.uid;
    const gId  = cfg.id || gameId;
    const ref  = doc(db, 'progress', uid, 'games', gId);

    const snap = await getDoc(ref);
    const prev = snap.exists() ? snap.data() : {};

    const levels = stats.levelData || {};
    let sessionBestStars = 0;
    const levelsPayload  = {};

    ;[1, 2, 3].forEach(lv => {
      const ld = levels[lv];
      if (!ld) return;
      if ((ld.rewards || 0) > sessionBestStars) sessionBestStars = ld.rewards;
      levelsPayload[String(lv)] = {
        rewards:         ld.rewards         || 0,
        firstTryCorrect: ld.firstTryCorrect || 0,
        totalQuestions:  ld.totalQuestions  || 0,
        retryCount:      ld.retryCount      || 0,
      };
    });

    const prevWeakness = prev.noteWeakness || {};
    const sessWeakness = stats.noteRetryMap || {};
    const newWeakness  = { ...prevWeakness };
    Object.entries(sessWeakness).forEach(([key, count]) => {
      newWeakness[key] = (newWeakness[key] || 0) + count;
    });

    const duration = typeof window.MKE?.sessionStatsDuration === 'function'
      ? window.MKE.sessionStatsDuration()
      : 0;

    const playedAt = new Date().toISOString();

    await setDoc(ref, {
      gameId,
      lastPlayed:    playedAt,
      bestStars:     Math.max(prev.bestStars || 0, sessionBestStars),
      totalSessions: (prev.totalSessions || 0) + 1,
      lastDuration:  duration,
      noteWeakness:  newWeakness,
      lastSession: {
        playedAt,
        duration,
        levels: levelsPayload,
      },
    });

    await setDoc(
      doc(db, 'users', uid),
      { lastGame: cfg.title || gId, lastActive: playedAt },
      { merge: true }
    );

    console.log('[MyKey] Progress tersimpan:', gId, newWeakness);
  } catch (err) {
    console.warn('[MyKey] Gagal simpan progress:', err);
  }
}
