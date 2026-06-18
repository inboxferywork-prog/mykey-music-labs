// ══════════════════════════════════════════════════════════
// games/itsy-bitsy-spider.js
// Generator: MyKey Game Generator v3
// Dibuat   : 5/5/2026
// Tema     : garden
// Kunci    : GF
// Not      : sol, la, si, do, re
// Mode     : Sequence
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'itsy-bitsy-spider',
  id:         "itsy-bitsy-spider",
  title:      "itsy bitsy spider",
  subtitle:   "Bass Clef Sol La Si Do - Treble Clef Do Re",
  mascotImage: '../images/games/itsy-bitsy-spider.png',
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "guitar",

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"si", idx:10, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"re", idx:5, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
  ],

  // Kontrol level — MyKey Engine v2
  barlines:   [3, 2, 4, 1, 3, 2, 4, 1, 3, 2, 4, 2, 3, 2, 4, 1],  // 16 bar → 16 grup L4

  // bpm, beatsPerBar, barsPerPart — tidak diset (pakai default engine)

  levels: {
    lv1: { enabled: true  },
    lv2: { enabled: false },
    lv3: { enabled: true  },
    lv4: { enabled: true  },
  },

  features: {
    spotlight:  true,
    microphone: true,
    bgMusic:    true,
    dualClef:   true,
    chromatic:  false,
  },

  rewardEmoji:    "⭐",
  rewardTrophies: ["🌱","🌟","🎖️","👑"],
  rewardComments: ["Ayo coba lagi! 💪","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
  unlockThreshold: 2,
};
