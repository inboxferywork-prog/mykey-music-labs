// ══════════════════════════════════════════════════════════
// games/lobby-hotel.js
// Dibuat: 19/4/2026
// Tema  : bakery | Kunci: F | Not: do, si, la
//
// FIELD RUNTIME (opsional, di-handle MyKey Import Tool):
//   mascotImage: '../images/games/[id].jpg'   ← path gambar relatif dari public/
//     - Kalau di-set, engine pakai gambar ini di splash, start card, header,
//       dan dekorasi kiri-kanan (gantikan emoji + dekorasi tema).
//     - Auto-inject lewat tool import saat upload thumbnail.
//   theme: '[id-game]'                     ← unik per-game (bukan builtin)
//     - 5 builtin: ocean, forest, bakery, savanna, night (pakai emoji deko hardcoded).
//     - Nama lain = engine auto-generate palet warna unik dari hash nama theme.
//     - Tool import otomatis override theme builtin → id game agar setiap
//       game tampil warna berbeda. Theme custom user dibiarkan apa adanya.
// ══════════════════════════════════════════════════════════

window.GAME_CONFIG = {
  id:         'lobby-hotel',
  title:      'Lobby Hotel',
  subtitle:   'Kunci F · do–si–la',
  theme:      'bakery',
  mascot:     '🌟',
  // mascotImage: '../images/games/lobby-hotel.png',  ← contoh, uncomment kalau punya gambar
  instrument: 'mallet',
  clefMode:   'F',

  tagline:        'Mainkan <em>Lobby Hotel</em>! 🌟',
  startCardTitle: 'Lobby Hotel! 🌟',
  headerClef:     '🎼 Kunci F',

  sequence: [
    { name:'do', idx:11, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'la', idx:9, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'do', idx:11, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'do', idx:11, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'la', idx:9, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'la', idx:9, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'do', idx:11, clef:'F' },
    { name:'si', idx:10, clef:'F' },
    { name:'do', idx:11, clef:'F' },
  ],

  pianoRange: { mode:'scroll', startNote:'F2', whiteCount:26 },
  levels: {
    lv1: { type:'spotlight_guided' },
    lv2: { type:'pair_navigate' },
    lv3: { type:'single_identify', timerSec:3 },
  },

  rewardEmoji:    '🥐',
  rewardTrophies: ["🍞","🥐","🧁","🎂"],
  rewardComments: ["Ayo coba lagi! Roti pun perlu dipanggang lagi! 🥐","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],

  features: {
    spotlight:true, dualClef:false, grandStaff:false, microphone:false, chordMode:false,
  },
  certificate: { enabled:true, teacherPin:false, printReport:false },

  i18n: { id:{
      tagline:'Mainkan <em>Lobby Hotel</em>! 🌟',startCardTitle:'Lobby Hotel! 🌟',
      subtitle:'Kunci F · do–si–la',headerClef:'🎼 Kunci F',
      btnTeach:'📖 Mau Belajar Dulu',btnTeachAgain:'📖 Ajari Lagi',btnBackLearn:'📖 Belajar lagi soal yang ini',
      teachHeaderTitle:'📖 Halaman untuk Belajar',teachPressPrompt:'🎹 Tekan tuts note yang biru! 🎵',
      retryNotice:'Coba lagi! 💪',questionLabel:'👆 Tekan tuts untuk not <span style="color:#3B82F6;background:rgba(59,130,246,.10);border-radius:6px;padding:1px 7px;">🔵 biru</span>!',
      btnRetry:'🔄 Coba Lagi!',btnDone:'Selesai',levelLabel:'Level',findNote:'Temukan tuts note biru!',solLabel:'soal',
      clefGLabel:'Kunci G',clefFLabel:'Kunci F',certBtnActive:'Certificate',certBtnLocked:'🔒 Certificate',
      certHint:'🏅 Selesaikan sampai Level 3 untuk mendapatkan Certificate!',
      btnReport:'Bagikan Laporan',btnShare:'Bagikan',btnClose:'Tutup',
      statCorrect:'benar langsung',statRetryTimes:'kali retry',
      btnNextLevel2:'Lanjut Level 2',btnNextLevel3:'Lanjut Level 3',
      commentUnlockLv2:'Hebat! Kamu bisa lanjut ke Level 2.',commentNeedRewardLv2:'Ayo dapatkan 3 rewards untuk masuk ke Level 2!',
      commentUnlockLv3:'Hebat! Kamu bisa lanjut ke Level 3.',commentNeedRewardLv3:'Ayo dapatkan 3 rewards untuk masuk ke Level 3!',
      commentCompleteLv3:'Selamat! Kamu sudah menyelesaikan Level 3.',commentNeedRewardLv3Final:'Ayo dapatkan 3 rewards untuk menyelesaikan Level 3!',
      certTitle:'Siapa nama kamu?',certSub:'Nama kamu akan tercetak di Certificate 🎉',certPlaceholder:'Tulis nama kamu di sini...',
      certBtn:'✅ Cetak Certificate!',certBtnLocked2:'🔒 Certificate',certPrinting:'🎉 Selamat! Sedang dicetak...',
      certAchievement:'🌟 CERTIFICATE OF ACHIEVEMENT 🌟',certGivenTo:'Diberikan kepada',certCompleted:'Telah menyelesaikan',certFooter:'mykey music labs · Piano Anak',
      reportTitle:'Laporan Latihan',reportHeader:'Laporan Latihan Piano',reportSong:'Lagu',reportDate:'Tanggal',reportAt:'pukul',
      reportDuration:'Durasi',reportPerLevel:'Hasil per Level',reportCorrect:'Benar langsung',reportRetry:'Retry',
      reportReward:'Reward',reportNeedPractice:'Note yang perlu latihan',reportPerfect:'Tidak ada retry! Sempurna!',
      reportFooter:'Dikirim dari MyKey Music Labs',reportShareHint:'Pilih WA, Email, atau app lain saat share sheet muncul',
      shareCopied:'Tersalin! Tempel ke WA / Email',shareCopyManual:'Pilih semua teks → salin manual',
      rewardComments:["Ayo coba lagi! Roti pun perlu dipanggang lagi! 🥐","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
    }, en:{
      tagline:'Play <em>Lobby Hotel</em>! 🌟',startCardTitle:'Lobby Hotel! 🌟',
      subtitle:'Bass Clef · do–si–la',headerClef:'🎼 Bass Clef',
      btnTeach:'📖 Let Me Learn First',btnTeachAgain:'📖 Teach Me Again',btnBackLearn:'📖 Learn this note again',
      teachHeaderTitle:'📖 Learning Page',teachPressPrompt:'🎹 Press the blue key! 🎵',
      retryNotice:'Try again! 💪',questionLabel:'👆 Press the key for the <span style="color:#3B82F6;background:rgba(59,130,246,.10);border-radius:6px;padding:1px 7px;">🔵 blue</span> note!',
      btnRetry:'🔄 Try Again!',btnDone:'Done',levelLabel:'Level',findNote:'Find the blue key!',solLabel:'questions',
      clefGLabel:'Treble Clef',clefFLabel:'Bass Clef',certBtnActive:'Certificate',certBtnLocked:'🔒 Certificate',
      certHint:'🏅 Complete Level 3 to earn your Certificate!',
      btnReport:'Share Report',btnShare:'Share',btnClose:'Close',
      statCorrect:'correct first try',statRetryTimes:'retries',
      btnNextLevel2:'Next: Level 2',btnNextLevel3:'Next: Level 3',
      commentUnlockLv2:'Great! You can move on to Level 2.',commentNeedRewardLv2:'Get 3 rewards to unlock Level 2!',
      commentUnlockLv3:'Great! You can move on to Level 3.',commentNeedRewardLv3:'Get 3 rewards to unlock Level 3!',
      commentCompleteLv3:'Congratulations! You completed Level 3.',commentNeedRewardLv3Final:'Get 3 rewards to complete Level 3!',
      certTitle:'What is your name?',certSub:'Your name will be printed on the Certificate 🎉',certPlaceholder:'Type your name here...',
      certBtn:'✅ Print Certificate!',certBtnLocked2:'🔒 Certificate',certPrinting:'🎉 Congratulations! Printing...',
      certAchievement:'🌟 CERTIFICATE OF ACHIEVEMENT 🌟',certGivenTo:'Awarded to',certCompleted:'Has completed',certFooter:'mykey music labs · Piano Kids',
      reportTitle:'Practice Report',reportHeader:'Piano Practice Report',reportSong:'Song',reportDate:'Date',reportAt:'at',
      reportDuration:'Duration',reportPerLevel:'Results by Level',reportCorrect:'Correct first try',reportRetry:'Retry',
      reportReward:'Reward',reportNeedPractice:'Notes that need practice',reportPerfect:'No retries! Perfect!',
      reportFooter:'Sent from MyKey Music Labs',reportShareHint:'Choose WA, Email, or another app when the share sheet appears',
      shareCopied:'Copied! Paste into WA / Email',shareCopyManual:'Select all text → copy manually',
      rewardComments:["Ayo coba lagi! Roti pun perlu dipanggang lagi! 🥐","Bagus! 1 medali! 🏅","Hebat! Hampir sempurna! 🏅🏅","Luar biasa! Semua medali! 🏅🏅🏅"],
    } },

  teachAnims: {
    G: [
      { fromIdx:11, toIdx:11, title:'Not Do', type:'same', dir:'none', steps:0, clef:'G', fromName:'do', toName:'do' },
    ],
    F: [
      { fromIdx:11, toIdx:11, title:'Not do — posisi awal', type:'same', dir:'none', steps:0, clef:'F', fromName:'do', toName:'do' },
      { fromIdx:11, toIdx:10, title:'do → si (turun 1)', type:'diatonic', dir:'down', steps:1, clef:'F', fromName:'do', toName:'si' },
      { fromIdx:10, toIdx:9, title:'si → la (turun 1)', type:'diatonic', dir:'down', steps:1, clef:'F', fromName:'si', toName:'la' },
      { fromIdx:9, toIdx:10, title:'la → si (naik 1)', type:'diatonic', dir:'up', steps:1, clef:'F', fromName:'la', toName:'si' },
      { fromIdx:10, toIdx:11, title:'si → do (naik 1)', type:'diatonic', dir:'up', steps:1, clef:'F', fromName:'si', toName:'do' },
    ],
  },
};