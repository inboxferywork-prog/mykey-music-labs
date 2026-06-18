/**
 * mykey-bridge.js — Shared auth + progress utilities untuk semua MyKey apps.
 *
 * Digunakan oleh app mandiri (apps/sightplay/, dst.) agar:
 *   1. Auth check konsisten — redirect ke login jika belum login.
 *   2. Progress saving ke Firestore dengan schema yang sama untuk semua app.
 *   3. Assignment tracking via parameter ?ref=ASSIGNMENT_ID.
 *
 * Path relatif dari apps/sightplay/index.html : ../../shared/mykey-bridge.js
 * Path relatif dari apps/*/index.html         : ../../shared/mykey-bridge.js
 */

import { auth, db } from '../firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import {
  doc, getDoc, setDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

// ── Tier yang punya akses penuh ke semua konten premium ──────────────────────
const FULL_ACCESS_TIERS = ['monthly', 'weekly1', 'weekly2', 'icecream', 'companion_monthly'];

/**
 * Baca ?ref= dari URL dan kembalikan nilainya (string) atau '' jika tidak ada.
 */
export function getRefParam() {
  return new URLSearchParams(window.location.search).get('ref') || '';
}

/**
 * Cek apakah user bisa mengakses game dengan access level tertentu.
 * @param {string} gameAccess  — 'free' | 'member'
 * @param {object} userData    — object dari Firestore users/{uid}
 * @returns {boolean}
 */
export function canAccess(gameAccess, userData) {
  if (gameAccess === 'free') return true;
  if (!userData) return false;
  if (FULL_ACCESS_TIERS.includes(userData.membershipTier || 'free')) return true;
  const referred = userData.referredGames || [];
  return referred.some(id => window.location.search.includes(id));
}

/**
 * Inisialisasi auth check untuk app mandiri.
 *
 * - Jika user belum login → redirect ke login page dengan ?redirect= ke URL saat ini.
 * - Jika user sudah login → resolve dengan { uid, userData }.
 * - Opsional: panggil onReady(uid, userData) setelah auth selesai.
 *
 * @param {object} [options]
 * @param {string} [options.loginUrl]   — path ke halaman login (default: '../../login.html')
 * @param {Function} [options.onReady]  — callback(uid, userData) setelah auth berhasil
 * @returns {Promise<{uid: string, userData: object}>}
 */
export function initAuth({ loginUrl = '../../login.html', onReady } = {}) {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        const dest = encodeURIComponent(window.location.href);
        window.location.href = `${loginUrl}?redirect=${dest}`;
        return;
      }

      let userData = {};
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) userData = snap.data();
      } catch (e) {
        console.warn('[mykey-bridge] Gagal load userData:', e);
      }

      if (onReady) onReady(user.uid, userData);
      resolve({ uid: user.uid, userData });
    });
  });
}

/**
 * Simpan progress sesi ke Firestore: progress/{uid}/games/{gameId}
 *
 * Schema kompatibel dengan teacher.html progress modal:
 *   - totalSessions  : counter sesi (increment)
 *   - lastPlayed     : ISO timestamp
 *   - category       : key kategori (contoh: 'sightplay')
 *   - songTitle      : judul lagu untuk tampilan di dashboard guru
 *   - tempoScale     : tempo yang dipakai (0.5 = Easy, 1.0 = Normal, dst.)
 *
 * Catatan: sightplay tidak punya sistem bintang (bestStars), jadi field itu
 * tidak diisi. Teacher dashboard menampilkan totalSessions + lastPlayed.
 *
 * @param {string} uid
 * @param {string} gameId       — ID unik game (contoh: 'sightplay-roti-panas')
 * @param {string} category     — key kategori (contoh: 'sightplay')
 * @param {object} data         — { songTitle, tempoScale }
 */
export async function saveProgress(uid, gameId, category, data = {}) {
  if (!uid || !gameId) return;
  try {
    const ref   = doc(db, 'progress', uid, 'games', gameId);
    const snap  = await getDoc(ref);
    const prev  = snap.exists() ? snap.data() : {};

    await setDoc(ref, {
      gameId,
      category,
      songTitle:     data.songTitle    || gameId,
      tempoScale:    data.tempoScale   ?? 1.0,
      totalSessions: (prev.totalSessions || 0) + 1,
      lastPlayed:    new Date().toISOString(),
      updatedAt:     serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.warn('[mykey-bridge] Gagal simpan progress:', e);
  }
}

/**
 * Catat bahwa assignment (dari guru) sudah dimainkan.
 * Menulis ke Firestore: assignedGames/{refId}/plays/{uid}
 *
 * @param {string} refId  — assignment ID dari ?ref= URL param
 * @param {string} uid
 * @param {string} gameId
 */
export async function recordAssignmentPlay(refId, uid, gameId) {
  if (!refId || !uid) return;
  try {
    const ref = doc(db, 'assignedGames', refId, 'plays', uid);
    await setDoc(ref, {
      uid,
      gameId,
      playedAt: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.warn('[mykey-bridge] Gagal record assignment play:', e);
  }
}
