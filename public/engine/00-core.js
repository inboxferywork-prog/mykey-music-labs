// ══════════════════════════════════════════════════════════════════
// engine/00-core.js  — MyKey Engine v2
// Config normalizer, constants, namespace, shared state
// ══════════════════════════════════════════════════════════════════
// v2 CHANGES:
//   - Level 2 dihapus dari flow utama (lv2.enabled default = false)
//   - Level 4 ditambahkan: sight-reading grand staff (4 note/grup)
//   - State baru: lv4Unlocked, groupNoteIdx, currentGroup, lv4Groups
//   - sessionStats diperluas ke level 4
//   - i18n: string baru untuk Level 4 dan unlock flow baru L1→L3→L4
// ══════════════════════════════════════════════════════════════════

window.MKE = window.MKE || {};
const MKE = window.MKE;

// ── Guard: config & theme wajib ada ──────────────────────────────
if (!window.GAME_CONFIG) {
  document.addEventListener('DOMContentLoaded', () => {
    document.body.innerHTML = '<div style="padding:40px;font-family:sans-serif;color:#c00;">⚠ GAME_CONFIG tidak ditemukan.<br>Load <code>games/*.js</code> SEBELUM engine.</div>';
  });
  throw new Error('GAME_CONFIG missing');
}
if (!window.GAME_THEME) window.GAME_THEME = {};

// ══ CONFIG NORMALIZER ═════════════════════════════════════════════
(function normalizeConfig() {
  const raw = window.GAME_CONFIG;

  // Derive clefMode dari sequence jika belum di-set
  let clefMode;
  if (raw.clefMode) clefMode = raw.clefMode.toUpperCase();
  else {
    const clefs = [...new Set((raw.sequence || []).map(n => n.clef || 'G'))];
    if (clefs.length > 1)      clefMode = 'GF';
    else if (clefs[0] === 'F') clefMode = 'F';
    else                       clefMode = 'G';
  }
  raw.clefMode = clefMode;

  if (!raw.features) raw.features = {};
  raw.features.dualClef   = (clefMode === 'GF');
  raw.features.microphone = raw.features.microphone !== false;
  raw.features.spotlight  = raw.features.spotlight  !== false;
  raw.features.bgMusic    = raw.features.bgMusic    !== false;
  raw._initialTeachClef = (clefMode === 'F') ? 'F' : 'G';

  raw.pianoRange = raw.pianoRange || { mode:'scroll', startNote:'F2', whiteCount:26 };

  const VALID_INSTRUMENTS = ['clarinet','piano','flute','violin','trumpet','organ','guitar','harp','bell','mallet'];
  raw.instrument = (raw.instrument && VALID_INSTRUMENTS.includes(raw.instrument))
    ? raw.instrument
    : 'clarinet';

  // Reward defaults
  raw.rewardComments = raw.rewardComments || [
    'Yuk coba lagi, kamu pasti bisa!',
    'Bagus! 1 medali!',
    'Hebat! Hampir sempurna!',
    'Luar biasa! Semua medali!'
  ];
  raw.rewardTrophies = raw.rewardTrophies || ['🔄','🥉','🥈','🥇'];
  raw.rewardEmoji    = raw.rewardEmoji    || '🏅';

  // ── Level control — v2: lv2 default disabled, lv4 baru ──────────
  // Support shorthand: levels.lv1 = false → { enabled:false }
  raw.levels = raw.levels || {};
  [1, 2, 3, 4].forEach(n => {
    const key = 'lv' + n;
    const v = raw.levels[key];
    if (v === false)                       raw.levels[key] = { enabled: false };
    else if (v === true)                   raw.levels[key] = { enabled: true };
    else if (v === undefined || v === null) {
      // v2 default: Level 2 disabled, Level 4 enabled
      raw.levels[key] = { enabled: n !== 2 };
    }
    else if (typeof v === 'object' && v.enabled === undefined) v.enabled = (n !== 2);
  });

  // i18n fallback
  raw.i18n = raw.i18n || {};
  const defaults = {
    btnPlay:'Ayo Main!', btnLearn:'📖 Mau Belajar Dulu', btnTeachAgain:'📖 Ajari Lagi',
    btnWatchAgain:'👀 Lagi', btnPlayNow:'🎹 Main', btnBack:'🏠',
    btnRetry:'🔄 Coba Lagi!', btnDone:'🏠 Selesai', btnClose:'✖ Tutup', btnShare:'📤 Bagikan',
    btnReport:'📊 Laporan', btnBackLearn:'📖 Belajar lagi soal yang ini',
    btnNextLevel2:'🚀 Lanjut Level 2', btnNextLevel3:'🚀 Lanjut Level 2',
    btnNextLevel4:'🚀 Lanjut Level 3',  // ← v2 baru
    clefGLabel:'Kunci G', clefFLabel:'Kunci F',
    solLabel:'Not', statCorrect:'benar langsung', statRetryTimes:'kali retry',
    questionLabel:'👆 Tekan tuts untuk not <span style="color:#3B82F6;background:rgba(59,130,246,.10);border-radius:6px;padding:1px 7px;">🔵 biru</span>!',
    retryNotice:'Coba lagi! 💪',
    teachHeaderTitle:'📖 Halaman untuk Belajar',
    teachPressPrompt:'🎹 Tekan tuts note yang biru! 🎵',
    teachEmptyClef:'Clef ini tidak digunakan dalam game ini.',
    // v2: unlock messages L1→L3 (skip L2)
    commentUnlockLv2:'Hebat! Kamu bisa lanjut ke Level 2.',
    commentNeedRewardLv2:'Ayo dapatkan 3 medali untuk masuk ke Level 2!',
    commentUnlockLv3:'Hebat! Kamu bisa lanjut ke Level 2! 🎉',
    commentNeedRewardLv3:'Ayo dapatkan lebih banyak bintang untuk masuk Level 2!',
    commentCompleteLv3:'Keren! Sekarang coba baca melodi! 🎵',
    commentNeedRewardLv3Final:'Ayo dapatkan lebih banyak bintang!',
    // v2: Level 4 (display: Level 3) strings baru
    commentUnlockLv4:'Luar biasa! Kamu siap untuk Sight Reading! 🎼',
    commentNeedRewardLv4:'Ayo dapatkan lebih banyak bintang untuk masuk Level 3!',
    commentCompleteLv4:'Selamat! Kamu bisa membaca melodi! 🏆',
    commentNeedRewardLv4Final:'Ayo ulangi dan raih lebih banyak bintang!',
    lv4BonusStar: '🌟 SEMPURNA! Bonus Bintang!',
    lv4TimeoutHint: 'Coba lagi tanpa kehabisan waktu untuk bintang bonus!',
    lv4QuestionLabel:'🎼 Mainkan 4 not dari kiri ke kanan!',
    lv4GroupLabel:'Grup',
    certBtnActive:'🏅 Certificate', certBtnLocked:'🔒 Certificate',
    certHint:'🏅 Selesaikan sampai Level 3 untuk mendapatkan Certificate!',
    certTitle:'Siapa nama kamu?', certSub:'Nama kamu akan tercetak di Certificate 🎉',
    certPlaceholder:'Tulis nama kamu di sini...', certBtn:'✅ Cetak Certificate!',
    certAchievement:'CERTIFICATE OF ACHIEVEMENT', certGivenTo:'Diberikan kepada',
    certCompleted:'Telah menyelesaikan', certFooter:'mykey music labs',
    reportTitle:'Laporan Latihan', reportHeader:'Laporan Latihan Piano',
    reportSong:'Lagu', reportDate:'Tanggal', reportAt:'pukul',
    reportDuration:'Durasi', reportPerLevel:'Hasil per Level', reportCorrect:'Benar',
    reportRetry:'Retry', reportReward:'Reward', reportNeedPractice:'Perlu latihan lagi',
    reportPerfect:'✨ Sempurna tanpa retry!', reportFooter:'Dibuat dengan MyKey Music Labs',
    reportShareHint:'Pilih WA, Email, atau app lain saat share sheet muncul',
    shareCopied:'Tersalin!', shareCopyManual:'Salin manual',
    levelLabel:'Level', btnNeedHelp:'📖 Belajar lagi soal yang ini',
    labelSelectorTitle:'🎵 Tampilkan nama not:',
    labelSolfege:'Do Re Mi', labelAbc:'C D E F', labelOff:'Sembunyikan',
  };
  raw.i18n.id = Object.assign({}, defaults, raw.i18n.id || {});
})();

MKE.CFG = window.GAME_CONFIG;
MKE.THEME_CFG = window.GAME_THEME;

// ══ MASCOT IMAGE PATH RESOLVER ════════════════════════════════════
(function resolveMascotImagePath() {
  const cfg = MKE.CFG;
  if (cfg.mascotImage && typeof cfg.mascotImage === 'string') {
    // Trim saja — path ditulis relatif dari index.html (root project),
    // TIDAK perlu prefix '../' karena engine/ hanya di-load via <script> dari index.html
    cfg.mascotImage = cfg.mascotImage.trim();
  }
})();

// ══ DIAGNOSTIC LOG ═════════════════════════════════════════════════
console.log('[MyKey Engine v2]', {
  id:                  MKE.CFG.id,
  theme:               MKE.CFG.theme,
  mascot:              MKE.CFG.mascot,
  mascotImage:         MKE.CFG.mascotImage || '(tidak diset — fallback ke emoji)',
  mascotImageResolved: MKE.CFG.mascotImage ? 'OK, akan render <img>' : 'tidak ada',
  themeCfgName:        MKE.THEME_CFG.name || '(kosong — pakai CFG.theme)',
  levels:              MKE.CFG.levels,
});

// ══ PIANO CONSTANTS (26 tuts F2–C6) ═══════════════════════════════
MKE.PIANO_WHITE_NAMES = [
  'F2','G2','A2','B2',
  'C3','D3','E3','F3','G3','A3','B3',
  'C4','D4','E4','F4','G4','A4','B4',
  'C5','D5','E5','F5','G5','A5','B5','C6'
];
MKE.PIANO_WHITE_SOLFEGE = [
  'Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si','Do'
];
MKE.PIANO_TOTAL_WHITE = 26;
MKE.MIDDLE_C_IDX = 11;

MKE.PIANO_BLACK_SLOTS = [
  [0,1,'F#2'],[1,2,'G#2'],[2,3,'A#2'],
  [4,5,'C#3'],[5,6,'D#3'],
  [7,8,'F#3'],[8,9,'G#3'],[9,10,'A#3'],
  [11,12,'C#4'],[12,13,'D#4'],
  [14,15,'F#4'],[15,16,'G#4'],[16,17,'A#4'],
  [18,19,'C#5'],[19,20,'D#5'],
  [21,22,'F#5'],[22,23,'G#5'],[23,24,'A#5'],
];

MKE.PIANO_WHITE_FREQS = [
  87.31,98.00,110.00,123.47,
  130.81,146.83,164.81,174.61,196.00,220.00,246.94,
  261.63,293.66,329.63,349.23,392.00,440.00,493.88,
  523.25,587.33,659.26,698.46,783.99,880.00,987.77,1046.50
];
MKE.PIANO_BLACK_FREQS = [
  92.50,103.83,116.54,
  138.59,155.56,
  185.00,207.65,233.08,
  277.18,311.13,
  369.99,415.30,466.16,
  554.37,622.25,
  739.99,830.61,932.33,
];

// ══ COLORS — digunakan di staff & piano key highlight ═════════════
MKE.COLORS = {
  note1:        '#F59E0B',  // oranye (start/source)
  note2:        '#0EA5E9',  // biru (target)
  noteCorrect:  '#22C55E',  // hijau (jawaban benar)
  noteWrong:    '#EF4444',  // merah (jawaban salah)
  noteGhost:    '#CBD5E1',  // abu-abu (note belum giliran di L4)
  staffLine:    '#0369A1',
  clefG:        '#1E40AF',
  clefF:        '#92400E',
};

// ══ GLOBAL STATE ══════════════════════════════════════════════════
MKE.state = {
  currentLang: 'id',
  currentNoteLabel: 'solfege',
  showNoteLabels: true,
  currentLevel: 1,
  lv2Unlocked: false,
  lv3Unlocked: false,
  lv4Unlocked: false,          // ← v2 baru
  currentPair: null,
  startIdx: 0, targetIdx: 0,
  canClick: false,
  firstTryCorrect: 0, retryCount: 0, currentQ: 0,
  streak: 0,
  timeLeft: 78,
  timerInterval: null, qTimerInterval: null,
  questionFirstAttempt: true,
  questionDotStatus: [],
  _qElapsed: 0,
  hintUsed: 0, wrongHintUsed: 0, hintTimer: null,
  animationClock: 0, animRAF: null,
  feedbackState: null,
  noteAnswerCount: { fa:0, sol:0, la:0, si:0, do:0, re:0, mi:0 },
  noteRetryCount: {},
  _certStudentName: '',
  // ── Level 4 state ────────────────────────────────────────────────
  // currentGroup  : indeks grup soal aktif (0, 1, 2, …)
  // groupNoteIdx  : indeks note dalam grup (0–3) yang HARUS dijawab sekarang
  // lv4Groups     : array of arrays — sudah dibangun oleh 02-sequence.js
  currentGroup: 0,
  groupNoteIdx: 0,
  // ── Level 4 timer state ───────────────────────────────────────────
  lv4TimeoutCount: 0,   // jumlah grup yang timeout — 0 = eligible bonus ⭐
  lv4GroupTimer: null,  // interval timer per grup
};

// Session stats akumulasi lintas level (untuk report) — v2: +level 4
MKE.sessionStats = {
  startTime: null,
  levelData: { 1:null, 2:null, 3:null, 4:null },
  noteRetryMap: {},
};

MKE.sessionStatsReset = function() {
  MKE.sessionStats.startTime = null;
  MKE.sessionStats.levelData = { 1:null, 2:null, 3:null, 4:null };
  MKE.sessionStats.noteRetryMap = {};
};
MKE.sessionStatsStartLevel = function(level) {
  if (level === 1) MKE.sessionStats.startTime = Date.now();
  MKE.sessionStats.levelData[level] = {
    startTime: Date.now(), endTime: null,
    firstTryCorrect: 0, retryCount: 0, totalQuestions: 0,
    rewards: 0, noteRetryDetail: [],
  };
};
MKE.sessionStatsEndLevel = function(level, firstTry, retry, total, rewards, noteRetryDetail) {
  if (!MKE.sessionStats.levelData[level]) return;
  const ld = MKE.sessionStats.levelData[level];
  ld.endTime = Date.now();
  ld.firstTryCorrect = firstTry; ld.retryCount = retry;
  ld.totalQuestions = total; ld.rewards = rewards;
  ld.noteRetryDetail = noteRetryDetail || [];
  (noteRetryDetail || []).forEach(({name, clef, count}) => {
    const key = name + '_' + clef;
    MKE.sessionStats.noteRetryMap[key] = (MKE.sessionStats.noteRetryMap[key] || 0) + count;
  });
};
MKE.sessionStatsDuration = function() {
  const ss = MKE.sessionStats;
  if (!ss.startTime) return 0;
  const last = [1,2,3,4].reduce((t, lv) => {
    const ld = ss.levelData[lv];
    return (ld && ld.endTime) ? Math.max(t, ld.endTime) : t;
  }, ss.startTime);
  return Math.round((last - ss.startTime) / 1000);
};

// ══ REWARD CALCULATION (override-able) ═════════════════════════════
MKE.calcReward = function(firstTry, total) {
  total = total || MKE.TOTAL_QUESTIONS || 1;
  if (firstTry >= Math.round(total * .88)) return 3;
  if (firstTry >= Math.round(total * .68)) return 2;
  if (firstTry >= Math.round(total * .42)) return 1;
  return 0;
};

// ══ i18n HELPER ═══════════════════════════════════════════════════
MKE.tr = function(key) {
  const i18n = MKE.CFG.i18n || {};
  const langData = i18n[MKE.state.currentLang] || i18n.id || {};
  if (langData[key] !== undefined) return langData[key];
  return ((i18n.id || {})[key] !== undefined) ? i18n.id[key] : key;
};

MKE.getNoteLabel = function(idx) {
  if (MKE.state.currentNoteLabel === 'abc') return MKE.PIANO_WHITE_NAMES[idx] || '';
  return MKE.PIANO_WHITE_SOLFEGE[idx] || '';
};

// ══ CHROMATIC LABEL FORMATTER ═════════════════════════════════════
MKE.LETTER_TO_SOLFEGE = { C:'Do', D:'Re', E:'Mi', F:'Fa', G:'Sol', A:'La', B:'Si' };
MKE.getChromaticLabel = function(targetName) {
  if (!targetName || typeof targetName !== 'string') return '';
  if (MKE.state.showNoteLabels === false) return '';
  const m = targetName.match(/^([A-G])([#b])(\d)$/);
  if (!m) return '';
  const letter = m[1], acc = m[2], oct = m[3];
  const symbol = acc === '#' ? '\u266F' : '\u266D';
  if (MKE.state.currentNoteLabel === 'abc') {
    return letter + symbol + oct;
  }
  const sol = MKE.LETTER_TO_SOLFEGE[letter] || letter;
  return sol + symbol;
};

// ══ NOTE LABEL CONTROL ════════════════════════════════════════════
MKE.setNoteLabelMode = function(mode) {
  if (mode === 'off') {
    MKE.state.showNoteLabels = false;
  } else if (mode === 'solfege' || mode === 'abc') {
    MKE.state.currentNoteLabel = mode;
    MKE.state.showNoteLabels = true;
  } else {
    return;
  }
  const selector = (typeof document !== 'undefined') ? document.getElementById('labelSelector') : null;
  if (selector) {
    const btns = selector.querySelectorAll('.label-selector-btn');
    if (btns && btns.forEach) {
      btns.forEach(b => {
        const m = b.getAttribute('data-mode');
        if (m === mode) b.classList.add('active');
        else b.classList.remove('active');
      });
    }
  }
  if (typeof MKE.refreshPianoLabels === 'function' &&
      MKE.whiteKeys && MKE.whiteKeys.length) {
    MKE.refreshPianoLabels();
  }
  if (MKE._tc && MKE._tc.active && typeof MKE.refreshTeachPianoLabels === 'function') {
    MKE.refreshTeachPianoLabels();
  }
  if (typeof MKE.drawStaff === 'function') MKE.drawStaff();
};

MKE.syncLabelSelectorUI = function() {
  const mode = MKE.state.showNoteLabels === false
    ? 'off'
    : (MKE.state.currentNoteLabel || 'solfege');
  const selector = document.getElementById('labelSelector');
  if (!selector) return;
  const btns = selector.querySelectorAll('.label-selector-btn');
  btns.forEach(b => {
    if (b.getAttribute('data-mode') === mode) b.classList.add('active');
    else b.classList.remove('active');
  });
};

// ══ DISPLAY LEVEL HELPER ════════════════════════════════════════════
// Internal engine pakai level 1/3/4. Display ke user: 3→2, 4→3.
MKE._displayLevel = function(n) {
  if (n === 3) return 2;
  if (n === 4) return 3;
  return n;
};

console.log('[MKE v2] 00-core loaded. Title:', MKE.CFG.title, '| Clef:', MKE.CFG.clefMode);
