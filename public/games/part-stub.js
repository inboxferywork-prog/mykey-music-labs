// ══════════════════════════════════════════════════════════════════
// games/part-stub.js — Stub GAME_CONFIG untuk halaman Part Mode
// ══════════════════════════════════════════════════════════════════
// File ini WAJIB di-load sebelum engine (00-core.js) di setiap
// halaman Part Mode, karena engine mensyaratkan GAME_CONFIG ada.
//
// Isi config ini tidak dipakai untuk gameplay — Part Mode membaca
// dari SONG_CONFIG (output part-generator).
//
// URUTAN LOAD di index.html Part Mode:
//   1. themes/[tema].js
//   2. games/part-stub.js        ← file ini
//   3. songs/[nama-lagu].js      ← SONG_CONFIG dari part-generator
//   4. engine/00-core.js … _entry.js
//   5. engine/12-part.js
// ══════════════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  id:         'part-mode',
  title:      '',           // diambil dari SONG_CONFIG.title oleh 12-part.js
  subtitle:   '',
  mascot:     '🎹',
  clefMode:   'GF',         // grand staff — Part Mode selalu dual clef
  instrument: 'piano',
  sequence:   [],           // kosong — tidak dipakai Part Mode
  barlines:   [],

  levels: {
    lv1: { enabled: false },
    lv2: { enabled: false },
    lv3: { enabled: false },
    lv4: { enabled: true  }, // perlu true agar initGame(4) tidak diblok guard
  },

  features: {
    spotlight:  false,       // tidak relevan di Part Mode
    microphone: true,
    bgMusic:    true,
    dualClef:   true,
    chromatic:  true,        // aktifkan agar black keys ter-render
  },

  rewardEmoji:     '⭐',
  rewardTrophies:  ['😢', '🥉', '🥈', '🥇'],
  rewardComments:  ['Yuk coba lagi!', 'Bagus!', 'Hebat!', 'Luar biasa!'],
  unlockThreshold: 2,
};
