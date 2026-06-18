// ══════════════════════════════════════════════════════════════════
// engine/13-orientation.js — Portrait lock + landscape overlay
// MyKey Music Labs
// ══════════════════════════════════════════════════════════════════
// Cara kerja:
//   1. Screen Orientation API → lock portrait di Chrome Android
//   2. CSS @media landscape    → overlay "Putar HP" di semua browser
//   3. manifest.json           → lock portrait saat PWA di-install
//
// Load setelah _entry.js, sebelum 12-part.js
// ══════════════════════════════════════════════════════════════════

(function () {

  // ── 1. Inject overlay CSS ──────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    #landscapeOverlay {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: linear-gradient(160deg, #0EA5E9 0%, #0369A1 100%);
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      color: #fff;
      font-family: 'Fredoka One', cursive, sans-serif;
      text-align: center;
      padding: 40px 32px;
    }
    #landscapeOverlay .lo-icon {
      font-size: 72px;
      animation: loRotate 1.8s ease-in-out infinite alternate;
      filter: drop-shadow(0 4px 12px rgba(0,0,0,0.25));
    }
    #landscapeOverlay .lo-title {
      font-size: 24px;
      line-height: 1.4;
      text-shadow: 0 2px 0 rgba(0,0,0,0.15);
    }
    #landscapeOverlay .lo-sub {
      font-size: 15px;
      opacity: 0.82;
      line-height: 1.5;
    }
    @keyframes loRotate {
      from { transform: rotate(0deg);   }
      to   { transform: rotate(-90deg); }
    }
    @media (orientation: landscape) {
      #landscapeOverlay { display: flex; }
    }
  `;
  document.head.appendChild(style);

  // ── 2. Inject overlay DOM ──────────────────────────────────────
  const overlay = document.createElement('div');
  overlay.id = 'landscapeOverlay';
  overlay.innerHTML = `
    <div class="lo-icon">📱</div>
    <div class="lo-title">Putar HP ke Portrait</div>
    <div class="lo-sub">Game ini dimainkan<br>dalam mode tegak ya! 🎹</div>
  `;

  // Tunggu body siap
  if (document.body) {
    document.body.appendChild(overlay);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      document.body.appendChild(overlay);
    });
  }

  // ── 3. Screen Orientation API lock (Chrome Android) ───────────
  function _tryLockPortrait() {
    try {
      const so = screen.orientation;
      if (so && typeof so.lock === 'function') {
        so.lock('portrait-primary').catch(() => {
          // Gagal lock (desktop / Safari) — CSS overlay sudah handle
        });
      }
    } catch (e) {
      // API tidak tersedia — tidak apa-apa
    }
  }

  // Coba langsung saat script load
  _tryLockPortrait();

  // Coba ulang saat user pertama tap (beberapa browser butuh user gesture)
  document.addEventListener('click', function _firstTap() {
    _tryLockPortrait();
    document.removeEventListener('click', _firstTap);
  }, { once: true });

  console.log('[MKE] 13-orientation loaded.');

})();
