// ══════════════════════════════════════════════════════════════════
// engine/14-wakelock.js — Screen Wake Lock
// MyKey Music Labs
// ══════════════════════════════════════════════════════════════════
// Mencegah layar mati selama game aktif.
//
// Cara kerja:
//   - Wake lock di-acquire saat body mendapat class 'game-active'
//   - Wake lock dilepas saat 'game-active' dihapus (home screen)
//   - Re-acquire otomatis saat tab kembali visible (user balik dari minimize)
//
// Support:
//   - Chrome Android, Chrome desktop, Edge: ✅
//   - Safari iOS 16.4+: ✅
//   - Firefox: ❌ (tidak support, gagal diam-diam)
//
// Load setelah _entry.js
// ══════════════════════════════════════════════════════════════════

(function () {

  if (!('wakeLock' in navigator)) {
    console.log('[MKE] Wake Lock API tidak tersedia di browser ini.');
    return;
  }

  let _wakeLock = null;
  let _gameActive = false;

  // ── Acquire wake lock ──────────────────────────────────────────
  async function _acquire() {
    if (_wakeLock && !_wakeLock.released) return; // sudah aktif
    try {
      _wakeLock = await navigator.wakeLock.request('screen');
      console.log('[MKE] Wake lock aktif — layar tidak akan mati.');

      // Kalau wake lock dilepas sistem (misal tab di-hide), catat
      _wakeLock.addEventListener('release', () => {
        console.log('[MKE] Wake lock dilepas sistem.');
      });
    } catch (e) {
      // Gagal acquire — tidak apa-apa, game tetap jalan
      console.log('[MKE] Wake lock gagal:', e.message);
    }
  }

  // ── Release wake lock ──────────────────────────────────────────
  function _release() {
    if (_wakeLock && !_wakeLock.released) {
      _wakeLock.release();
      _wakeLock = null;
      console.log('[MKE] Wake lock dilepas — game selesai.');
    }
  }

  // ── Watch body class 'game-active' ────────────────────────────
  // Engine menambah class ini saat game mulai, menghapus saat selesai
  new MutationObserver(() => {
    const isActive = document.body.classList.contains('game-active');
    if (isActive && !_gameActive) {
      _gameActive = true;
      _acquire();
    } else if (!isActive && _gameActive) {
      _gameActive = false;
      _release();
    }
  }).observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  });

  // ── Re-acquire saat tab kembali visible ───────────────────────
  // (misal user buka app lain sebentar lalu balik)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && _gameActive) {
      _acquire();
    }
  });

  console.log('[MKE] 14-wakelock loaded.');

})();
