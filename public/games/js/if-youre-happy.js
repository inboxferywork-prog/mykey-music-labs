// ══════════════════════════════════════════════════════════
// games/if-youre-happy.js
// Generator: MyKey Game Generator v3
// Dibuat   : 3/5/2026
// Tema     : farm
// Kunci    : GF
// Not      : sol, do, si, re, mi, fa, la
// Mode     : Sequence
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  theme: 'if-youre-happy',
  id:         "if-youre-happy",
  title:      "if you're happy",
  subtitle:   "Bass SOL LA SI - Treble DO RE MI FA",
  mascotImage: '../images/games/if-youre-happy.jpg',
  headerClef: "🎼 Kunci G & F",
  clefMode:   "GF",
  instrument: "piano",

  // Urutan soal yang akan dipakai engine
  sequence: [
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"sol", idx:8, clef:"F" },
    { name:"sol", idx:8, clef:"F" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"fa", idx:14, clef:"G" },
    { name:"la", idx:9, clef:"F" },
    { name:"fa", idx:14, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"mi", idx:13, clef:"G" },
    { name:"re", idx:12, clef:"G" },
    { name:"do", idx:11, clef:"G" },
    { name:"si", idx:10, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"la", idx:9, clef:"F" },
    { name:"si", idx:10, clef:"F" },
    { name:"do", idx:11, clef:"G" },
  ],

  // Kontrol level — MyKey Engine v2
  barlines:   [2, 2, 3, 1, 2, 2, 3, 1, 2, 4, 4, 2, 4, 1],  // 14 bar → 14 grup L4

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
