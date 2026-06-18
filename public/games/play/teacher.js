// ══════════════════════════════════════════════════════════════════
// games/play/teacher.js
// Teacher share panel — tombol share + panel + copy + WA
//
// Dipanggil dari play.html setelah bootGame() selesai,
// hanya jika user adalah teacher yang sudah approved.
//
// Export:
//   initTeacherShare(gameId, refCode)  — tampilkan tombol share, isi link
//   toggleSharePanel()                 — buka/tutup panel (via onclick HTML)
//   spCopyLink()                       — salin link ke clipboard
//   spShareWA()                        — buka WA dengan pesan share
//   initOutsideClickHandler()          — pasang listener klik di luar panel
// ══════════════════════════════════════════════════════════════════

let _teacherShareLink = '';
let _gameId = '';

/**
 * Init teacher share — simpan gameId, bangun link, tampilkan tombol.
 * @param {string} gameId   — dari URL param ?game=
 * @param {string} refCode  — referralCode dari Firestore user doc
 */
export function initTeacherShare(gameId, refCode) {
  _gameId = gameId;
  const base = window.location.origin;
  _teacherShareLink = `${base}/games/play.html?game=${encodeURIComponent(gameId)}&ref=${encodeURIComponent(refCode)}`;

  // Isi preview link di panel
  const display = document.getElementById('sp-link-display');
  if (display) {
    display.innerHTML = `<span>${_teacherShareLink}</span>`;
  }

  // Tampilkan tombol share (fixed bottom-right)
  const btn = document.getElementById('teacher-share-btn');
  if (btn) btn.classList.add('visible');
}

/**
 * Buka / tutup panel share.
 * Di-expose ke window di play.html karena dipanggil dari onclick HTML.
 */
export function toggleSharePanel() {
  const panel = document.getElementById('teacher-share-panel');
  if (!panel) return;
  panel.classList.toggle('open');
}

/**
 * Salin link ke clipboard.
 * Di-expose ke window di play.html karena dipanggil dari onclick HTML.
 */
export function spCopyLink() {
  if (!_teacherShareLink) return;
  navigator.clipboard.writeText(_teacherShareLink).then(() => {
    const copyBtn = document.getElementById('sp-btn-copy');
    if (copyBtn) {
      copyBtn.textContent = '✅ Tersalin!';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = '📋 Salin';
        copyBtn.classList.remove('copied');
      }, 2000);
    }
  });
}

/**
 * Buka WhatsApp dengan pesan share game.
 * Di-expose ke window di play.html karena dipanggil dari onclick HTML.
 */
export function spShareWA() {
  if (!_teacherShareLink) return;
  const gameName = window.GAME_CONFIG?.title || _gameId;
  const pesan = encodeURIComponent(
    `Hei! Aku rekomendasikan game piano ini buat kamu berlatih 🎹\n\n` +
    `🎮 *${gameName}*\n\n` +
    `Langsung buka di sini — tidak perlu login dulu:\n${_teacherShareLink}\n\n` +
    `(Setelah 2 level, kamu akan diminta daftar gratis)`
  );
  window.open(`https://wa.me/?text=${pesan}`, '_blank');
}

/**
 * Pasang listener klik di luar panel — tutup panel otomatis.
 * Dipanggil sekali saat init di play.html.
 */
export function initOutsideClickHandler() {
  document.addEventListener('click', (e) => {
    const panel = document.getElementById('teacher-share-panel');
    const btn   = document.getElementById('teacher-share-btn');
    if (!panel || !btn) return;
    if (!panel.contains(e.target) && !btn.contains(e.target)) {
      panel.classList.remove('open');
    }
  });
}
