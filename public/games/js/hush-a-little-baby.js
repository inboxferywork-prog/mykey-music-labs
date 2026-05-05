// ══════════════════════════════════════════════════════════
// games/hush-a-little-baby.js
// Generator: MyKey Game Generator v3
// Dibuat   : 2/5/2026
// Tema     : night
// Kunci    : GF
// Not      : sol, mi, fa, re, do
// Mode     : Sequence
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'hush-a-little-baby',
  mascotImage: '../images/games/hush-a-little-baby.jpg',
  id:         "hush-a-little-baby",
  title:      "hush a little baby",
  subtitle:   "Kunci G & F · sol–mi–fa",
  // mascot: — diambil dari file tema
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "clarinet",

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"sol", idx:8, clef:"F" },
    { name:"mi", idx:13, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"mi", idx:13, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
  ],

  // Kontrol level — MyKey Engine v2
  barlines:   [4, 3, 4, 3, 4, 3, 4, 3],  // 8 bar → 8 grup L4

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
  rewardTrophies: ["🌙","✨","🌟","👑"],
  rewardComments: ["Ayo coba lagi! ⭐","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
  unlockThreshold: 2,
};
