// ══════════════════════════════════════════════════════════
// games/komedi-putar.js
// Generator: MyKey Game Generator
// Dibuat   : 30/4/2026
// Tema     : candy
// Kunci    : GF
// Not      : do, re, mi, si, la
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'komedi-putar',
  id:         "komedi-putar",
  title:      "komedi putar",
  subtitle:   "Kunci G & F · do–re–mi",
  mascotImage: '../images/games/komedi-putar.jpg',
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "piano",    // clarinet|piano|flute|violin|trumpet|organ|guitar|harp|bell|mallet

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"F" },
  ],

  // Kontrol level — engine v2
  // Barlines: pembagian bar untuk grup L4 (1 bar = 1 grup sight-reading)
  // Kosongkan / hapus untuk fallback otomatis setiap 4 note
  barlines:   [4, 4, 4, 3],  // 4 bar → 4 grup L4

  levels: {
    lv1: { enabled: true  },
    lv2: { enabled: false },
    lv3: { enabled: true  },
    lv4: { enabled: true  },
  },

  // Fitur engine yang diaktifkan
  features: {
    spotlight:  true,
    microphone: true,
    bgMusic:    true,
    dualClef:   true,
  },

  // Reward dan unlock
  rewardEmoji:    "⭐",
  rewardTrophies: ["🌱","🌟","🎖️","👑"],
  rewardComments: ["Ayo coba lagi! Kamu pasti bisa! 💪","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
  unlockThreshold: 2,
};
