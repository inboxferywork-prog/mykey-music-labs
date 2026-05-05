// ══════════════════════════════════════════════════════════
// games/the-wheels-on-the-bus.js
// Generator: MyKey Game Generator v3
// Dibuat   : 2/5/2026
// Tema     : rainbow
// Kunci    : GF
// Not      : sol, la, si, do, mi, re
// Mode     : Sequence
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'the-wheels-on-the-bus',
  mascotImage: '../images/games/the-wheels-on-the-bus.jpg',
  id:         "the-wheels-on-the-bus",
  title:      "the wheels on the bus",
  subtitle:   "Kunci G & F · sol–la–si",
  // mascot: — diambil dari file tema
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "piano",

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"sol", idx:8, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"sol", idx:15, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"si", idx:10, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:15, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"sol", idx:15, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
  ],

  // Kontrol level — MyKey Engine v2
  barlines:   [4, 4, 3, 3, 4, 4, 3, 4, 3],  // 9 bar → 9 grup L4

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
