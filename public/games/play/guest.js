// ══════════════════════════════════════════════════════════════════
// games/play/guest.js
// Guest flow — traktir modal + ref-login modal + guest login modal
//
// Export:
//   showTraktirModal(onNanti)
//     Tampilkan modal traktir. onNanti dipanggil jika user klik "Nanti Dulu".
//
//   showGuestLoginModal(gameId)
//     Tampilkan modal login wajib untuk guest biasa (game ke-3+).
//     Tidak bisa di-skip.
//
//   setupRefGuestObserver(gameId)
//     Pasang MutationObserver ke #scoreScreen.
//     Setelah Level 2 selesai, tampilkan modal login wajib.
// ══════════════════════════════════════════════════════════════════

/**
 * Tampilkan modal traktir (guest main game berbeda di sesi yang sama).
 *
 * @param {Function} onNanti — callback jika user klik "Nanti Dulu"
 */
export function showTraktirModal(onNanti) {
  const overlay = document.getElementById('traktir-modal-overlay');
  if (!overlay) return;
  overlay.classList.add('open');

  window.traktirAmbil = function() {
    overlay.classList.remove('open');
    const dest = encodeURIComponent('konfirmasi.html?plan=weekly1');
    window.location.href = `../login.html?redirect=${dest}`;
  };

  window.traktirNanti = function() {
    overlay.classList.remove('open');
    if (typeof onNanti === 'function') onNanti();
  };
}

/**
 * Tampilkan modal login wajib untuk guest biasa (game ke-3+).
 * Tidak bisa di-skip — harus daftar atau masuk.
 *
 * @param {string} gameId — untuk redirect setelah register/login
 */
export function showGuestLoginModal(gameId) {
  // Pakai overlay yang sama dengan ref-login, konten sedikit berbeda
  const starsEl = document.getElementById('rl-stars');
  if (starsEl) starsEl.textContent = '🎹🎹🎹';

  const titleEl = document.querySelector('#ref-login-modal .rl-title');
  if (titleEl) titleEl.textContent = 'Mau lanjut main?';

  const descEl = document.querySelector('#ref-login-modal .rl-desc');
  if (descEl) descEl.innerHTML =
    'Kamu sudah main <strong>2 game gratis</strong>.<br>' +
    'Daftar gratis untuk lanjut main dan simpan progressmu!';

  const overlay = document.getElementById('ref-login-overlay');
  if (overlay) overlay.classList.add('open');

  window.refLoginDaftar = function() {
    window.location.href = `../register.html?game=${encodeURIComponent(gameId)}`;
  };

  window.refLoginMasuk = function() {
    const returnTo = encodeURIComponent(`games/play.html?game=${gameId}`);
    window.location.href = `../login.html?redirect=${returnTo}`;
  };
}


/**
 * Pasang MutationObserver ke #scoreScreen.
 * Menghitung berapa kali score screen muncul —
 * saat ke-2 (Level 2 selesai), tampilkan modal login wajib.
 *
 * @param {string} gameId — dari URL param ?game=
 */
export function setupRefGuestObserver(gameId) {
  const scoreScreen = document.getElementById('scoreScreen');
  if (!scoreScreen) return;

  let levelSelesaiCount = 0;

  const observer = new MutationObserver(() => {
    const isVisible =
      !scoreScreen.classList.contains('hidden') &&
      scoreScreen.style.opacity      !== '0'   &&
      scoreScreen.style.pointerEvents !== 'none';

    if (isVisible) {
      levelSelesaiCount++;
      if (levelSelesaiCount === 2) {
        setTimeout(() => _showRefLoginModal(scoreScreen, gameId), 600);
      }
    }
  });

  observer.observe(scoreScreen, {
    attributes:      true,
    attributeFilter: ['class', 'style'],
  });
}

/**
 * Tampilkan modal login wajib di atas score screen.
 * (private — dipanggil dari setupRefGuestObserver)
 *
 * @param {Element} scoreScreen — elemen #scoreScreen
 * @param {string}  gameId      — untuk redirect setelah register/login
 */
function _showRefLoginModal(scoreScreen, gameId) {
  // Hitung bintang dari score screen untuk ditampilkan di modal
  const starEls   = scoreScreen.querySelectorAll('.star-filled, .reward-star.filled, [data-filled="true"]');
  const starCount = starEls.length || 3;
  const starsEl   = document.getElementById('rl-stars');
  if (starsEl) {
    starsEl.textContent =
      '⭐'.repeat(starCount) +
      '☆'.repeat(Math.max(0, 3 - starCount));
  }
  const overlay = document.getElementById('ref-login-overlay');
  if (overlay) overlay.classList.add('open');

  // Pasang handler tombol — butuh gameId untuk redirect
  window.refLoginDaftar = function() {
    const ref    = sessionStorage.getItem('mykey_ref') || '';
    const refStr = ref ? `&ref=${encodeURIComponent(ref)}` : '';
    window.location.href = `../register.html?game=${encodeURIComponent(gameId)}${refStr}`;
  };

  window.refLoginMasuk = function() {
    const ref      = sessionStorage.getItem('mykey_ref') || '';
    const returnTo = encodeURIComponent(
      `games/play.html?game=${gameId}${ref ? '&ref=' + ref : ''}`
    );
    window.location.href = `../login.html?redirect=${returnTo}`;
  };
}
