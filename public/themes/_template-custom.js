// ══════════════════════════════════════════════════════════════════
// themes/_template-custom.js
// TEMPLATE — ganti nama file sesuai tema, misal: themes/underwater.js
// ══════════════════════════════════════════════════════════════════
// Theme ini DEMO cara buat tema custom sepenuhnya.
//
// TINGKAT KUSTOMISASI:
//
//   TINGKAT 1 — Nama saja (pakai hash auto-generate warna):
//     window.GAME_THEME = { name: 'underwater' };
//     → Engine hash nama "underwater" → generate warna HSL otomatis
//
//   TINGKAT 2 — Nama + emoji preset (cek EXTENDED_DECO di 03-theme.js):
//     window.GAME_THEME = { name: 'beach' };  // preset ada di engine
//     → Engine pakai emoji preset + warna hash
//
//   TINGKAT 3 — Nama + warna custom:
//     window.GAME_CONFIG.themeColors = {
//       accent, accentDark, bgTop, bgMid, bgBot
//     };
//     → Priority tertinggi, override builtin/hash
//
//   TINGKAT 4 — Full custom (warna + emoji):
//     window.GAME_CONFIG.themeColors = { ... };
//     window.GAME_CONFIG.themeDeco   = { splashEmojis, left, right, ... };
//
// ENGINE RESOLVER (03-theme.js) PRIORITY:
//   1. CFG.themeColors.accent ada? → pakai warna custom
//   2. nama ada di BUILTIN (ocean/forest/bakery/savanna/night)? → builtin
//   3. nama ada di EXTENDED_DECO (beach/space/candy/...)? → hash + emoji preset
//   4. fallback → hash nama → auto-generate warna netral
//
// VARIABLE GLOBAL:
//   - window.GAME_THEME                ← nama tema
//   - window.GAME_CONFIG.themeColors   ← warna override
//   - window.GAME_CONFIG.themeDeco     ← emoji override
//
// URUTAN LOAD YANG DIGUNAKAN play.html:
//   1. games/js/<id>.js   → set window.GAME_CONFIG
//   2. themes/<theme>.js  → set window.GAME_THEME + inject themeColors/themeDeco
//   3. engine/00-core.js  → baca semua, inisialisasi MKE.CFG & MKE.THEME_CFG
// ══════════════════════════════════════════════════════════════════

// 1. Set nama theme (wajib)
window.GAME_THEME = { name: 'underwater' };

// 2. Override warna & emoji lewat GAME_CONFIG
//    (GAME_CONFIG sudah di-set oleh games/js/nama-game.js yang load duluan)
if (window.GAME_CONFIG) {
  // ── Warna custom ──
  window.GAME_CONFIG.themeColors = {
    accent:     '#06B6D4',   // cyan
    accentDark: '#0E7490',
    bgTop:      '#CFFAFE',
    bgMid:      '#A5F3FC',
    bgBot:      '#67E8F9',
  };

  // ── Emoji decoration custom ──
  window.GAME_CONFIG.themeDeco = {
    splashEmojis: ['🐙','🐚','🪸','🐟','🫧','⭐'],
    left:         ['🌊','🐚','🪸'],
    right:        ['🐙','🐟','🫧'],
    floatingDeco: ['🫧','🐚','🌊','🐟','🪸'],
    cert:         ['🐙','🐚','🪸','🐟','🫧'],
    footer:       ['🌊','🎵','🐚','🎶','🐟','🎵','🫧','🎶'],
  };

  // ── Mascot (override mascot dari GAME_CONFIG kalau mau) ──
  if (!window.GAME_CONFIG.mascot) {
    window.GAME_CONFIG.mascot = '🐙';
  }
}

console.log('[theme] underwater registered (custom)');
