// ══════════════════════════════════════════════════════════════════
// games/play/access.js
// Teacher-assigned game access control
//
// Export:
//   checkAssignedAccess(db, gameId, refParam, user)
//     Verifikasi akses assigned game via ?ref= URL param.
//     - Fetch assignedGames/[refParam] dari Firestore
//     - Auto-assign murid ke guru saat akses pertama
//     - Cek jumlah game berbeda yang sudah diakses dari guru ini
//       (limit: 2 game gratis, ke-3 wajib beli)
//     - Update data di Firestore kalau game baru
//     - Return { allowed: true } atau { allowed: false }
//
//   showAssignedPaywallModal(teacherName)
//     Tampilkan modal wajib beli (tidak bisa di-skip).
// ══════════════════════════════════════════════════════════════════

import { doc, getDoc, updateDoc, setDoc, arrayUnion, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";


// ── Konstanta ──────────────────────────────────────────────────────

/** Berapa game gratis yang boleh diakses murid dari satu guru */
const FREE_GAME_LIMIT = 2;


// ── Main export ────────────────────────────────────────────────────

/**
 * Cek apakah user boleh main assigned game ini.
 *
 * @param {object} db        — Firestore instance
 * @param {string} gameId    — dari URL param ?game=
 * @param {string} refParam  — dari URL param ?ref= (assignmentId)
 * @param {object} user      — Firebase Auth user (sudah login)
 * @returns {Promise<{allowed: boolean}>}
 */
export async function checkAssignedAccess(db, gameId, refParam, user) {

  // ── 1. Fetch assignment doc ────────────────────────────────────
  const assignRef  = doc(db, 'assignedGames', refParam);
  const assignSnap = await getDoc(assignRef);

  if (!assignSnap.exists()) {
    showAssignedErrorModal('Link latihan ini tidak valid atau sudah dihapus.');
    return { allowed: false };
  }

  const assignment     = assignSnap.data();
  const teacherId      = assignment.teacherId;
  const assignedGameId = assignment.gameId;

  // Verifikasi gameId di URL cocok dengan assignment
  if (assignedGameId !== gameId) {
    showAssignedErrorModal('Link latihan ini tidak sesuai dengan game yang diminta.');
    return { allowed: false };
  }

  // ── 2. Fetch user doc ──────────────────────────────────────────
  const userRef  = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    showAssignedErrorModal('Data akun tidak ditemukan. Coba login ulang.');
    return { allowed: false };
  }

  const uData           = userSnap.data();
  const existingTeacher = uData.assignedTeacher || null;
  const accessedGames   = uData.assignedGames   || [];

  // ── 3. Cek konflik guru ────────────────────────────────────────
  if (existingTeacher && existingTeacher !== teacherId) {
    showAssignedErrorModal('Link ini khusus untuk murid guru lain dan tidak bisa diakses dari akunmu.');
    return { allowed: false };
  }

  // ── 4. Cek apakah game ini sudah pernah diakses ────────────────
  const alreadyAccessed = accessedGames.includes(gameId);

  if (alreadyAccessed) {
    // Game sudah pernah diakses — langsung boleh main (tidak nambah count)
    await _ensureTeacherLink(db, user.uid, teacherId, existingTeacher);
    return { allowed: true };
  }

  // ── 5. Game baru — cek limit ───────────────────────────────────
  if (accessedGames.length >= FREE_GAME_LIMIT) {
    // Sudah 2 game gratis, ini ke-3 → wajib beli
    const teacherName = await _getTeacherName(db, teacherId);
    showAssignedPaywallModal(teacherName);
    return { allowed: false };
  }

  // ── 6. Game baru, masih dalam limit — catat & lanjut ──────────
  await _recordNewAccess(db, user.uid, teacherId, gameId, existingTeacher);
  return { allowed: true };
}


// ── Private helpers ────────────────────────────────────────────────

/**
 * Pastikan relasi murid ↔ guru sudah tercatat di Firestore.
 * Dipanggil saat murid kembali ke game yang sudah pernah diakses.
 * (no-op kalau sudah ada)
 */
async function _ensureTeacherLink(db, studentUid, teacherId, existingTeacher) {
  if (existingTeacher) return;

  try {
    await updateDoc(doc(db, 'users', studentUid), {
      assignedTeacher: teacherId,
    });
    await setDoc(doc(db, 'users', teacherId, 'students', studentUid), {
      uid: studentUid,
      joinedAt: serverTimestamp(),
    });
  } catch (e) {
    console.warn('[access.js] _ensureTeacherLink gagal:', e);
  }
}

/**
 * Catat akses game baru:
 * - Tambah gameId ke assignedGames[] user
 * - Auto-assign teacher (kalau belum)
 * - Tambah studentUid ke students[] teacher
 */
async function _recordNewAccess(db, studentUid, teacherId, gameId, existingTeacher) {
  const updates = {
    assignedGames: arrayUnion(gameId),
  };

  // Auto-assign teacher saat game pertama
  if (!existingTeacher) {
    updates.assignedTeacher = teacherId;
  }

  await updateDoc(doc(db, 'users', studentUid), updates);

  // Tambah murid ke subcollection students guru (idempotent — setDoc tidak error kalau sudah ada)
  if (!existingTeacher) {
    try {
      await setDoc(doc(db, 'users', teacherId, 'students', studentUid), {
        uid: studentUid,
        joinedAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn('[access.js] Gagal tulis students subcollection guru:', e);
    }
  }
}

/**
 * Ambil nama guru dari Firestore untuk ditampilkan di modal.
 */
async function _getTeacherName(db, teacherId) {
  try {
    const snap = await getDoc(doc(db, 'users', teacherId));
    if (snap.exists()) {
      const d = snap.data();
      return d.displayName || d.name || 'Gurumu';
    }
  } catch (e) {
    // Gagal fetch nama — pakai fallback
  }
  return 'Gurumu';
}


// ── Modal: Paywall (wajib beli) ────────────────────────────────────

/**
 * Tampilkan modal wajib beli saat murid mencoba akses game ke-3.
 * Tidak bisa di-skip.
 *
 * @param {string} teacherName — nama guru untuk pesan personal
 */
export function showAssignedPaywallModal(teacherName = 'Gurumu') {
  const overlay = document.getElementById('assigned-paywall-overlay');
  if (!overlay) return;

  const nameEl = overlay.querySelector('.apw-teacher-name');
  if (nameEl) nameEl.textContent = teacherName;

  overlay.classList.add('open');

  window.assignedPaywallBeli = function() {
    window.location.href = '../paket.html';
  };
}


// ── Modal: Error ───────────────────────────────────────────────────

/**
 * Tampilkan modal error untuk kasus link invalid / konflik guru.
 * User hanya bisa kembali ke games.html.
 *
 * @param {string} message — pesan error yang ditampilkan
 */
function showAssignedErrorModal(message) {
  const overlay = document.getElementById('assigned-error-overlay');
  if (overlay) {
    const msgEl = overlay.querySelector('.ae-msg');
    if (msgEl) msgEl.textContent = message;
    overlay.classList.add('open');

    window.assignedErrorBack = function() {
      window.location.href = '../games.html';
    };
    return;
  }

  // Fallback kalau overlay belum ada di HTML
  console.error('[access.js]', message);
}
