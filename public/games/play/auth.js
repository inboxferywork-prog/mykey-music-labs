// ══════════════════════════════════════════════════════════════════
// games/play/auth.js
// Auth + akses check — verifikasi user sebelum game dijalankan
//
// Export:
//   runAuthCheck(auth, db, gameId, savedRef)
//     Pasang onAuthStateChanged, fetch games.json, cek tier/akses,
//     lalu panggil bootGame() dengan options yang sesuai.
// ══════════════════════════════════════════════════════════════════

import { onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { bootGame, setLoadingText, showError } from './boot.js';
import { showTraktirModal, showGuestLoginModal } from './guest.js';
import { checkAssignedAccess } from './access.js';


/**
 * Entry point auth — dipanggil dari play.html setelah Firebase init.
 *
 * @param {object} auth      — Firebase Auth instance
 * @param {object} db        — Firestore instance
 * @param {string} gameId    — dari URL param ?game=
 * @param {string} savedRef  — referral code dari sessionStorage (boleh '')
 */
export function runAuthCheck(auth, db, gameId, savedRef) {

  // Deteksi ?ref= dari URL (assigned game dari guru)
  const urlParams    = new URLSearchParams(window.location.search);
  const assignedRef  = urlParams.get('ref') || '';

  let bootStarted = false;

  onAuthStateChanged(auth, async (user) => {
    if (bootStarted) return;
    bootStarted = true;

    try {
      setLoadingText('Memeriksa akses...');

      // ── Assigned game flow (?ref= ada di URL) ──────────────────
      if (assignedRef) {

        // Wajib login untuk assigned game
        if (!user) {
          // Simpan ref ke sessionStorage supaya tidak hilang setelah redirect
          sessionStorage.setItem('mykey_assigned_ref', assignedRef);
          const returnTo = encodeURIComponent(
            `games/play.html?game=${gameId}&ref=${assignedRef}`
          );
          window.location.href = `../login.html?redirect=${returnTo}`;
          return;
        }

        setLoadingText('Memeriksa akses latihan...');
        const result = await checkAssignedAccess(db, gameId, assignedRef, user);

        if (!result.allowed) return; // modal sudah ditampilkan oleh access.js

        // Akses diberikan — boot game tanpa cek tier
        window._currentUser = user;
        const snap   = await getDoc(doc(db, 'users', user.uid));
        const uData  = snap.exists() ? snap.data() : {};
        const isTeacher      = uData.role === 'teacher' && uData.isApproved === true;
        const teacherRefCode = isTeacher ? (uData.referralCode || '') : '';

        await bootGame(gameId, db, { isTeacher, teacherRefCode });
        return;
      }

      // ── Fetch + validasi games.json ─────────────────────────────
      const gRes  = await fetch('../games.json');
      const gData = await gRes.json();

      const catKeys = Array.isArray(gData._categories) && gData._categories.length > 0
        ? gData._categories.filter(c => c && typeof c.key === 'string').map(c => c.key)
        : ['notasi', 'interval', 'rhythm'];
      const allGames = catKeys.flatMap(k => Array.isArray(gData[k]) ? gData[k] : []);

      const gameMeta = allGames.find(g => g.id === gameId);

      if (!gameMeta) {
        showError(
          'Game tidak tersedia',
          `Game "${gameId}" tidak ditemukan di daftar game. Pastikan sudah ditambahkan di games.json.`
        );
        return;
      }

      // Bridge image → mascot
      if (gameMeta.image) {
        window.GAME_CONFIG = window.GAME_CONFIG || {};
        window.GAME_CONFIG.mascot = gameMeta.image;
      }

      const isFreeGame = gameMeta.access === 'free';

      // ── Guest mode (belum login) ────────────────────────────────
      if (!user) {
        if (savedRef) {
          await bootGame(gameId, db, { isGuestRef: true });
          return;
        }

        if (!isFreeGame) {
          showError(
            '🔑 Login Dibutuhkan',
            `"${gameMeta.name}" hanya bisa dimainkan setelah login. Kamu akan diarahkan ke halaman login.`
          );
          setTimeout(() => { window.location.href = '../login.html'; }, 2200);
          return;
        }

        // SESSION_GAMES: array JSON berisi id game yang sudah dimainkan guest
        const SESSION_KEY  = 'mykey_guest_games';
        const playedRaw    = sessionStorage.getItem(SESSION_KEY);
        const playedGames  = playedRaw ? JSON.parse(playedRaw) : [];
        const alreadyPlayed = playedGames.includes(gameId);

        if (!alreadyPlayed) {
          playedGames.push(gameId);
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(playedGames));
        }

        const playedCount = playedGames.length;

        if (playedCount <= 1 || alreadyPlayed) {
          // Game ke-1, atau kembali ke game yang sama → langsung main
          await bootGame(gameId, db);
        } else if (playedCount === 2) {
          // Game ke-2 → modal traktir (bisa skip)
          document.getElementById('play-loading').style.display = 'none';
          showTraktirModal(() => {
            document.getElementById('play-loading').style.display = 'flex';
            bootGame(gameId, db);
          });
        } else {
          // Game ke-3+ → modal login wajib (tidak bisa skip)
          document.getElementById('play-loading').style.display = 'none';
          showGuestLoginModal(gameId);
        }
        return;
      }

      // ── Logged-in: cek user data + tier ────────────────────────
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        window.location.href = '../login.html';
        return;
      }

      const uData = snap.data();

      const isTeacher      = uData.role === 'teacher' && uData.isApproved === true;
      const teacherRefCode = isTeacher ? (uData.referralCode || '') : '';

      if (gameMeta.access !== 'free') {
        const tier     = uData.membershipTier || 'free';
        const unlocked = uData.unlockedGames  || [];
        const FULL_ACCESS_TIERS = ['premium', 'monthly', 'weekly1', 'weekly2', 'icecream', 'companion_monthly'];
        const hasAccess =
          FULL_ACCESS_TIERS.includes(tier) ||
          (['paket3', 'paket1'].includes(tier) && unlocked.includes(gameId));

        if (!hasAccess) {
          showError(
            '🔒 Game Premium',
            `"${gameMeta.name}" membutuhkan upgrade. Kamu akan diarahkan ke halaman paket.`
          );
          setTimeout(() => { window.location.href = '../paket.html'; }, 2200);
          return;
        }
      }

      window._currentUser = user;

      await bootGame(gameId, db, { isTeacher, teacherRefCode });

    } catch (err) {
      console.error('[auth.js] Error:', err);
      showError('Terjadi kesalahan', err.message || 'Coba refresh halaman ini.');
    }
  });
}
