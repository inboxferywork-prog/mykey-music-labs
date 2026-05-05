// ══════════════════════════════════════════════════════════
// games/beruang-tidur.js
// Generator: MyKey Game Generator
// Dibuat   : 26/4/2026
// Tema     : forest
// Kunci    : F
// Not      : la, sol, si, fa, do
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'beruang-tidur',
  mascotImage: '../images/games/beruang-tidur.jpg',
  id:         "beruang-tidur",
  title:      "beruang tidur",
  subtitle:   "Kunci F · la–sol–si",
  // mascot: — diambil otomatis dari file tema
  headerClef: "🎼 Kunci F",
  clefMode:   "F",
  instrument: "piano",    // clarinet | piano | mallet

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"fa", idx:7, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"fa", idx:7, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"F" },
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
