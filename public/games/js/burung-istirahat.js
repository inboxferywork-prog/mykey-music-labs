// ══════════════════════════════════════════════════════════
// games/burung-istirahat.js
// Generator: MyKey Game Generator
// Dibuat   : 26/4/2026
// Tema     : forest
// Kunci    : G
// Not      : re, mi, fa, sol, do
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'burung-istirahat',
  mascotImage: '../images/games/burung-istirahat.jpg',
  id:         "burung-istirahat",
  title:      "burung istirahat",
  subtitle:   "Kunci G · re–mi–fa",
  // mascot: — diambil otomatis dari file tema
  headerClef: "🎼 Kunci G",
  clefMode:   "G",
  instrument: "piano",    // clarinet | piano | mallet

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"sol", idx:15, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"sol", idx:15, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
  ],

  // Kontrol level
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
    dualClef:   false,
  },

  // Reward dan unlock
  rewardEmoji:    "🌿",
  rewardTrophies: ["🌱","🍃","🌟","👑"],
  rewardComments: ["Ayo coba lagi! Pohon pun butuh tumbuh! 🌿","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
  unlockThreshold: 2,
};
