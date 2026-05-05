// ══════════════════════════════════════════════════════════
// games/old-macdonald.js
// Generator: MyKey Game Generator v3
// Dibuat   : 2/5/2026
// Tema     : garden
// Kunci    : GF
// Not      : do, sol, la, mi, re
// Mode     : Sequence
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'old-macdonald',
  mascotImage: '../images/games/old-macdonald.jpg',
  id:         "old-macdonald",
  title:      "old macdonald",
  subtitle:   "Kunci G & F · do–sol–la",
  // mascot: — diambil dari file tema
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "piano",

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"do", idx:11, clef:"F" },
    { name:"do", idx:11, clef:"F" },
    { name:"do", idx:11, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"mi", idx:13, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
  ],

  // Kontrol level — MyKey Engine v2
  barlines:   [4, 3, 4, 3],  // 4 bar → 4 grup L4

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
