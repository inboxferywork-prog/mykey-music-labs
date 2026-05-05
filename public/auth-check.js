// public/auth-check.js
// ─────────────────────────────────────────────────────────────────────────────
// Alur baru:
//   • Semua user yang valid → boleh akses games.html (landing page utama)
//   • Dashboard spesifik (student/teacher/admin) hanya bisa diakses SETELAH
//     login, dari navbar dropdown di games.html
//   • Halaman dashboard TETAP diproteksi role — tidak bisa diakses role lain
//   • Satu-satunya force-redirect: rejected teacher → logout
// ─────────────────────────────────────────────────────────────────────────────
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Halaman yang boleh diakses tanpa login (mode guest)
const GUEST_ALLOWED = ['games.html'];

onAuthStateChanged(auth, async (user) => {
  const currentFile = window.location.pathname.split('/').pop() || 'games.html';

  // ── Belum login ─────────────────────────────────────────────────────────
  if (!user) {
    // games.html boleh diakses sebagai guest
    if (GUEST_ALLOWED.includes(currentFile)) {
      window.__currentUser = null;
      window.__isGuest     = true;
      // Dispatch event agar games.html tahu auth sudah selesai dicek
      document.dispatchEvent(new CustomEvent('auth-ready', { detail: { guest: true } }));
      return;
    }
    window.location.href = 'login.html';
    return;
  }

  try {
    const userSnap = await getDoc(doc(db, 'users', user.uid));

    if (!userSnap.exists()) {
      console.error('[auth-check] Data user tidak ditemukan di Firestore');
      await signOut(auth);
      window.location.href = 'login.html';
      return;
    }

    const userData = userSnap.data();

    // ── Teacher yang di-reject → paksa logout ──────────────────────────────
    if (userData.role === 'teacher' && userData.isApproved === 'rejected') {
      await signOut(auth);
      window.location.href = 'login.html?msg=rejected';
      return;
    }

    // ── Proteksi halaman dashboard: cegah akses lintas-role ────────────────
    // Halaman dashboard HANYA bisa diakses oleh role yang bersangkutan.
    // Jika role salah → kembalikan ke games.html (bukan paksa ke dashboard mereka).

    if (currentFile === 'dashboard.html' && userData.role !== 'student') {
      window.location.href = 'games.html';
      return;
    }
    if (currentFile === 'teacher.html' && userData.role !== 'teacher') {
      window.location.href = 'games.html';
      return;
    }
    if (currentFile === 'admin.html' && userData.role !== 'admin') {
      window.location.href = 'games.html';
      return;
    }

    // ── Expose userData global (dipakai oleh games.html, dashboard, dll) ──
    window.__currentUser = { ...userData, uid: user.uid };
    window.__isGuest     = false;
    document.dispatchEvent(new CustomEvent('auth-ready', { detail: { guest: false, user: window.__currentUser } }));

    // ── Isi elemen UI umum jika ada di halaman ─────────────────────────────

    // Nama user
    const nameEl = document.getElementById('user-name');
    if (nameEl) nameEl.textContent = userData.name || user.displayName || 'User';

    // Referral code (teacher)
    const refEl = document.getElementById('referral-code');
    if (refEl && userData.referralCode) refEl.textContent = userData.referralCode;

    // Status approval (teacher.html)
    const approvalBadge = document.getElementById('approval-status');
    if (approvalBadge) {
      if (userData.isApproved === true) {
        approvalBadge.innerHTML = '<span style="color:#4ade80">✓ Akun Aktif</span>';
        document.querySelectorAll('.feature-locked').forEach(el => el.removeAttribute('disabled'));
      } else {
        approvalBadge.innerHTML = '<span style="color:#fbbf24">⏳ Menunggu Persetujuan Admin</span>';
      }
    }

  } catch (error) {
    console.error('[auth-check] Error:', error);
  }
});

// ── Logout global ────────────────────────────────────────────────────────────
window.logout = async function () {
  try {
    await signOut(auth);
    window.location.href = 'login.html';
  } catch (e) {
    console.error('[auth-check] Logout error:', e);
    alert('Gagal logout. Coba lagi.');
  }
};
