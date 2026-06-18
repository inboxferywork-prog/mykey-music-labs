// ══════════════════════════════════════════════════════════════════
// games/play/boot.js
// Boot sequence — load game, theme, engine, inject UI
//
// Export:
//   bootGame(gameId, db, options)
//     Load game .js + theme + 13 engine modules, inject back buttons,
//     pasang observer (guest ref, teacher share, progress saving).
//
//   helpers (dipakai juga oleh auth.js):
//     setLoadingText(msg)
//     showError(title, msg)
//     loadScript(url)
//     loadScriptOptional(url)
// ══════════════════════════════════════════════════════════════════

import { initTeacherShare }      from './teacher.js';
import { setupProgressObserver } from './progress.js';
import { setupRefGuestObserver } from './guest.js';


// ── Helpers ────────────────────────────────────────────────────────

export function setLoadingText(msg) {
  const el = document.getElementById('pl-sub');
  if (el) el.textContent = msg;
}

export function showError(title, msg) {
  document.getElementById('play-loading').style.display = 'none';
  const err = document.getElementById('play-error');
  err.style.display = 'flex';
  document.getElementById('pe-title').textContent = title;
  document.getElementById('pe-msg').textContent   = msg;
}

export function loadScript(url) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Gagal load: ' + url));
    document.head.appendChild(s);
  });
}

export function loadScriptOptional(url) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}


// ── Boot Game ──────────────────────────────────────────────────────

/**
 * Jalankan game setelah auth + akses sudah diverifikasi.
 *
 * @param {string} gameId
 * @param {object} db           — Firestore instance
 * @param {object} options
 * @param {boolean} options.isGuestRef      — guest via referral guru
 * @param {boolean} options.isTeacher       — user adalah teacher approved
 * @param {string}  options.teacherRefCode  — referral code teacher
 */
export async function bootGame(gameId, db, {
  isGuestRef     = false,
  isTeacher      = false,
  teacherRefCode = '',
} = {}) {

  // ── 1. Load game .js (set window.GAME_CONFIG) ──────────────────
  setLoadingText('Memuat game...');
  try {
    await loadScript(`js/${gameId}.js`);
  } catch (err) {
    showError('Error', 'File game tidak ditemukan: ' + gameId + '.js');
    return;
  }

  if (!window.GAME_CONFIG) {
    showError('Error', 'File game tidak valid — GAME_CONFIG tidak ditemukan.');
    return;
  }

  document.title = (window.GAME_CONFIG.title?.id || window.GAME_CONFIG.title || gameId) + ' — MyKey';

  // ── 2. Load theme .js (opsional) ───────────────────────────────
  const themeName = window.GAME_CONFIG.theme;
  if (themeName) {
    setLoadingText('Memuat tema ' + themeName + '...');
    const ok = await loadScriptOptional(`../themes/${themeName}.js`);
    if (!ok) {
      console.warn(`[boot.js] Theme "${themeName}.js" tidak ditemukan, fallback ke builtin.`);
    }
  }

  // ── 3. Bridge: copy GAME_THEME → GAME_CONFIG ───────────────────
  if (window.GAME_THEME && window.GAME_CONFIG) {
    const T = window.GAME_THEME, C = window.GAME_CONFIG;
    if (T.colors && !C.themeColors) C.themeColors = T.colors;
    if (T.deco   && !C.themeDeco)   C.themeDeco   = T.deco;
    if (T.mascot && !C.mascot)      C.mascot      = T.mascot;
  }

  // ── 4. Load 13 modul engine berurutan ──────────────────────────
  setLoadingText('Memuat engine...');
  const ENGINE_MODULES = [
    '../engine/00-core.js',
    '../engine/01-audio.js',
    '../engine/02-sequence.js',
    '../engine/03-theme.js',
    '../engine/04-dom.js',
    '../engine/05-staff.js',
    '../engine/06-piano.js',
    '../engine/07-spotlight.js',
    '../engine/08-teach.js',
    '../engine/09-game.js',
    '../engine/10-score.js',
    '../engine/11-cert-report.js',
    '../engine/_entry.js',  // HARUS TERAKHIR — memicu boot
    '../engine/13-orientation.js',
    '../engine/14-wakelock.js',
  ];

  try {
    for (const url of ENGINE_MODULES) {
      await loadScript(url);
    }
  } catch (err) {
    showError('Error engine', err.message);
    return;
  }

  // ── 5. Sembunyikan loading, inject UI, pasang observer ─────────
  requestAnimationFrame(() => {
    injectBackButtons();
    document.getElementById('play-loading').style.display = 'none';

    if (isGuestRef) {
      setupRefGuestObserver(gameId);
    }

    if (isTeacher && teacherRefCode) {
      initTeacherShare(gameId, teacherRefCode);
    }

    // 🔜 Audio system — initAudioSystem() dipanggil di sini
    // initAudioSystem(gameId);
  });

  // ── 6. Progress saving ─────────────────────────────────────────
  // setTimeout 0: pastikan _entry.js DOMContentLoaded selesai
  // dan MKE.endGame sudah siap di-hook.
  if (window._currentUser) {
    setTimeout(() => {
      setupProgressObserver(window._currentUser, gameId, db);
    }, 0);
  }
}


// ── Inject tombol "← Explore Games" ───────────────────────────────

function injectBackButtons() {
  const btnHTML = `
    <a class="back-to-games-btn" href="../games.html">
      <span class="btg-arrow">←</span>
      <span class="btg-label">Explore Games</span>
    </a>`;

  const splash = document.getElementById('splashScreen');
  if (splash && !document.getElementById('splash-back-wrap')) {
    const wrap = document.createElement('div');
    wrap.id = 'splash-back-wrap';
    wrap.innerHTML = btnHTML;
    splash.appendChild(wrap);
  }

  const start = document.getElementById('startScreen');
  if (start && !document.getElementById('start-back-wrap')) {
    if (getComputedStyle(start).position === 'static') {
      start.style.position = 'relative';
    }
    const wrap = document.createElement('div');
    wrap.id = 'start-back-wrap';
    wrap.innerHTML = btnHTML;
    start.appendChild(wrap);
  }

  const score = document.getElementById('scoreScreen');
  if (score && !document.getElementById('score-back-wrap')) {
    const card = score.querySelector('.score-card') || score;
    const wrap = document.createElement('div');
    wrap.id = 'score-back-wrap';
    wrap.innerHTML = btnHTML;
    card.appendChild(wrap);
  }
}
