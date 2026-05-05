// ══════════════════════════════════════════════════════════════════
// engine/_entry.js  (MUST load LAST)
// Final initialization — inject styles, DOM, and splash flow
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;

// ══ SPLASH ENTRY — dipanggil saat user tap tombol di splash screen
MKE.splashEnter = function() {
  MKE.resumeAudio();
  const splash = document.getElementById('splashScreen');
  splash.classList.add('fade-out');
  setTimeout(() => {
    splash.style.display = 'none';
    document.getElementById('startScreen').classList.remove('hidden');
    MKE.startBgMusic();  // BG music mulai di start screen
  }, 400);

  // Request fullscreen (best-effort)
  const el = document.documentElement;
  try {
    if (el.requestFullscreen) el.requestFullscreen().catch(()=>{});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } catch(e) {}
};

// ══ BOOT ═══════════════════════════════════════════════════════════
function boot() {
  MKE.applyTheme();
  MKE.injectStyles();
  MKE.injectDOM();
  MKE.updateLevelButtons();

  // Warning: sequence kosong
  if (MKE.QUESTION_PAIRS.length === 0) {
    console.error('[MKE] ⚠ Sequence kosong! Cek CFG.sequence di games/*.js');
    const st = document.getElementById('startScreen');
    if (st) st.innerHTML = '<div style="padding:40px;color:#c00;text-align:center;"><h2>⚠ Game tidak siap</h2><p>Sequence note kosong. Cek file di folder <code>games/</code></p></div>';
    return;
  }

  // Warning: Level 1 disabled
  if (!MKE.CFG.levels.lv1.enabled) {
    console.warn('[MKE] Level 1 disabled — user harus pakai Level 2/3 langsung.');
  }

  console.log('[MKE] Boot complete. Ready to play:', MKE.CFG.title);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();
