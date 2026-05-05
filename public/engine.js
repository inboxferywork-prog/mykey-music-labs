// ══════════════════════════════════════════════════════════
// engine.js — MyKey Music Engine
// File ini TIDAK perlu diedit untuk membuat game baru.
// Edit hanya: games/nama-game.js
//
// CARA PAKAI:
//   Di index.html, load game config SEBELUM engine.js:
//   <script src="games/nama-game.js"></script>
//   <script src="engine.js"></script>
// ══════════════════════════════════════════════════════════

// ══ SECTION: AUDIO ENGINE ══
// ══════════════════════ AUDIO ══════════════════════
const audioCtx=new (window.AudioContext||window.webkitAudioContext)();
function resumeAudio(){if(audioCtx.state==='suspended')audioCtx.resume();}
function playTone(freq,type='sine',dur=.3,vol=.2,delay=0){
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+dur);
}
// Bright piano/mallet tone for savanna feel
function playMallet(freq,dur=0.9,vol=0.22,delay=0){
  resumeAudio();const t=audioCtx.currentTime+delay;
  const mg=audioCtx.createGain();
  mg.gain.setValueAtTime(0,t);
  mg.gain.linearRampToValueAtTime(vol,t+0.015);
  mg.gain.exponentialRampToValueAtTime(vol*0.35,t+0.08);
  mg.gain.exponentialRampToValueAtTime(0.001,t+dur);
  mg.connect(audioCtx.destination);
  [{m:1,a:1},{m:2,a:.40},{m:3,a:.15},{m:5,a:.06}].forEach(({m,a})=>{
    const o=audioCtx.createOscillator(),g2=audioCtx.createGain();
    o.type='sine';o.frequency.setValueAtTime(freq*m,t);
    g2.gain.setValueAtTime(a,t);
    o.connect(g2);g2.connect(mg);o.start(t);o.stop(t+dur);
  });
  const knock=audioCtx.createOscillator(),kg=audioCtx.createGain();
  knock.type='triangle';knock.frequency.setValueAtTime(freq*3,t);knock.frequency.exponentialRampToValueAtTime(freq*0.9,t+0.03);
  kg.gain.setValueAtTime(0.25,t);kg.gain.exponentialRampToValueAtTime(0.001,t+0.05);
  knock.connect(kg);kg.connect(audioCtx.destination);knock.start(t);knock.stop(t+0.06);
}
function playWrong(){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(220,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(80,audioCtx.currentTime+.28);g.gain.setValueAtTime(.12,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.28);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.28);}
function playCountdownBeep(n){playTone(n===0?880:400,'square',.12,.14);if(n===0){playTone(1100,'square',.09,.08,.1);playTone(1320,'square',.12,.08,.2);}}
function playStartFanfare(){[392,523,659,784].forEach((f,i)=>playTone(f,'square',.10,.14,i*.09));}
function playEndFanfare(good){if(good){[523,659,784,1047].forEach((f,i)=>playTone(f,'triangle',.16,.14,i*.09));}else{[440,392,349,330].forEach((f,i)=>playTone(f,'triangle',.16,.10,i*.11));}}
function playUrgentTick(){playTone(680,'square',.05,.05);}
function playRewardJingle(){
  resumeAudio();const t=audioCtx.currentTime;
  [[392,.0],[523,.12],[659,.24],[784,.36],[659,.5],[784,.62],[1047,.74]].forEach(([f,d])=>{
    playMallet(f,0.5,0.22,d);
  });
}
// C3-C4 frequencies (one octave below original)
// Susunan baru: F3 G3 A3 B3 C4 D4 E4 F4 (idx 0=F3 .. 7=F4)
// NOTE_FREQS replaced by PIANO_WHITE_FREQS (G2-A5)
function playNoteIdx(idx,delay=0){
  if(idx<0)return;resumeAudio();
  const freq=PIANO_WHITE_FREQS[Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,idx))];
  playClarinet(freq,1.1,0.22,delay);
}
function playBlackNoteIdx(bi,delay=0){
  if(bi<0)return;resumeAudio();
  const freq=PIANO_BLACK_FREQS[Math.max(0,Math.min(PIANO_BLACK_SLOTS.length-1,bi))];
  playClarinet(freq,0.9,0.18,delay);
}
// Clarinet-like tone: strong odd harmonics (1st, 3rd, 5th)
function playClarinet(freq,dur=1.1,vol=0.22,delay=0){
  if(audioCtx.state==='suspended') return;
  resumeAudio();const t=audioCtx.currentTime+delay;
  const mg=audioCtx.createGain();
  mg.gain.setValueAtTime(0,t);
  mg.gain.linearRampToValueAtTime(vol,t+0.025);
  mg.gain.setValueAtTime(vol,t+dur*0.7);
  mg.gain.exponentialRampToValueAtTime(0.001,t+dur);
  mg.connect(audioCtx.destination);
  // Odd harmonics characteristic of clarinet
  [{m:1,a:1},{m:3,a:.55},{m:5,a:.28},{m:7,a:.12},{m:9,a:.05}].forEach(({m,a})=>{
    const o=audioCtx.createOscillator(),g2=audioCtx.createGain();
    o.type='sine';o.frequency.setValueAtTime(freq*m,t);
    g2.gain.setValueAtTime(a,t);
    o.connect(g2);g2.connect(mg);o.start(t);o.stop(t+dur);
  });
  // Soft attack click (reed character)
  const click=audioCtx.createOscillator(),cg=audioCtx.createGain();
  click.type='square';click.frequency.setValueAtTime(freq*2,t);
  cg.gain.setValueAtTime(0.06,t);cg.gain.exponentialRampToValueAtTime(0.001,t+0.04);
  click.connect(cg);cg.connect(audioCtx.destination);click.start(t);click.stop(t+0.05);
}

// ══════════════════════ SEQUENCE ══════════════════════
// SONG_SEQUENCE: Dual Clef (G=Treble, F=Bass)
// Susunan piano baru: F3=0,G3=1,A3=2,B3=3,C4=4,D4=5,E4=6,F4=7
// ══ END: AUDIO ENGINE ══

// ══ SECTION: CONFIG NORMALIZER ══
// Satu tempat tunggal untuk derive semua feature flags dari config.
// Backward-compat: config lama (features.dualClef) tetap jalan.
// Config baru pakai clefMode: 'G' | 'F' | 'GF'
//
// clefMode  │ dualClef │ initialClef │ tabF visible
// ──────────┼──────────┼─────────────┼─────────────
// 'G'       │ false    │ 'G'         │ hidden
// 'F'       │ false    │ 'F'         │ hidden
// 'GF'      │ true     │ 'G'         │ visible
// (legacy features.dualClef:true) → diperlakukan sbg 'GF'
// ══════════════════════════════════════════════════════════════════
(function normalizeConfig(){
  const raw = window.GAME_CONFIG;

  // 1. Derive clefMode dari sumber manapun
  let clefMode;
  if(raw.clefMode){
    clefMode = raw.clefMode.toUpperCase(); // 'G' | 'F' | 'GF'
  } else if(raw.features && raw.features.dualClef){
    clefMode = 'GF';  // backward-compat: config lama
  } else {
    // Auto-detect dari sequence jika tidak ada flag apapun
    const clefs = [...new Set((raw.sequence||[]).map(n=>n.clef||'G'))];
    if(clefs.length > 1)      clefMode = 'GF';
    else if(clefs[0] === 'F') clefMode = 'F';
    else                      clefMode = 'G';
  }

  // 2. Tulis kembali ke GAME_CONFIG — canonical fields
  raw.clefMode = clefMode;

  // 3. Sync features object (agar semua bagian engine bisa baca keduanya)
  if(!raw.features) raw.features = {};
  raw.features.dualClef   = (clefMode === 'GF');
  raw.features.grandStaff = raw.features.grandStaff || false;
  raw.features.microphone = raw.features.microphone || false;
  raw.features.chordMode  = raw.features.chordMode  || false;
  raw.features.spotlight  = raw.features.spotlight  !== false; // default true

  // 4. Derive initialTeachClef
  raw._initialTeachClef = (clefMode === 'F') ? 'F' : 'G';

  // 5. pianoRange: selalu scroll universal (paksa jika belum di-set)
  if(!raw.pianoRange || raw.pianoRange.mode !== 'scroll'){
    raw.pianoRange = {mode:'scroll', startNote:'F2', whiteCount:26};
  }

  // 6. Tema: prioritas (1) explicit raw.theme, (2) raw.id, (3) 'auto-' + timestamp.
  //    PERUBAHAN PENTING: default lama 'ocean' membuat semua game tanpa theme
  //    explicit tampil biru + dekorasi laut (lumba-lumba, kerang). Sekarang
  //    default = id game → engine.js auto-generate palet warna unik dari hash
  //    nama via _generateThemeColors().
  //
  //    Tetap ada 5 builtin (ocean/forest/bakery/savanna/night) — kalau user
  //    eksplisit set salah satu, engine pakai tema itu apa adanya.
  const VALID_THEMES = ['ocean','forest','bakery','savanna','night'];
  const explicitTheme = (raw.theme || '').toLowerCase().trim();
  if(explicitTheme){
    // User set theme explicit — hormati
    raw.theme = explicitTheme;
  } else if(raw.id){
    // Default: pakai id game (auto-unique color)
    raw.theme = String(raw.id).toLowerCase().trim();
  } else {
    // Fallback terakhir: random-ish nama biar tidak biru
    raw.theme = 'auto-' + Date.now();
  }

  // 6b. Override khusus: kalau ada mascotImage tapi theme termasuk builtin
  //     yang punya emoji deko hardcoded (lumba-lumba dkk), force pakai id.
  //     Logikanya: kalau user upload gambar mascot, jelas dia tidak mau
  //     emoji laut nge-override gambarnya.
  if(raw.mascotImage && VALID_THEMES.includes(raw.theme) && raw.id){
    raw.theme = String(raw.id).toLowerCase().trim();
  }

  // 7. Resolve mascotImage path
  //    Path di config ditulis relatif dari `public/` (mis. 'images/games/x.jpg')
  //    karena games.html juga pakai konvensi yang sama. Tapi engine dijalankan
  //    dari `public/games/play.html`, jadi path relatif harus di-prefix '../'.
  //    Path absolut (/, http://, data:) dibiarkan apa adanya.
  if(raw.mascotImage && typeof raw.mascotImage === 'string'){
    const p = raw.mascotImage.trim();
    const isAbsolute = /^(\/|https?:\/\/|data:)/.test(p);
    if(!isAbsolute && !p.startsWith('../')){
      raw.mascotImage = '../' + p;
    } else {
      raw.mascotImage = p;
    }
  }

})();
// ══ END: CONFIG NORMALIZER ══

// ── Ambil data dari GAME_CONFIG ──────────────────────────────────

// ══ SECTION: RUNTIME SETUP (CFG, PAIRS, etc.) ══
const CFG=window.GAME_CONFIG;

// ── Diagnostic log — bantu debug kalau mascot/theme tidak sesuai harapan ──
// Aktif di production juga. Cukup buka DevTools → Console untuk melihat.
console.log('[MyKey Engine]', {
  id:          CFG.id,
  theme:       CFG.theme,
  mascot:      CFG.mascot,
  mascotImage: CFG.mascotImage || '(tidak diset — fallback ke emoji)',
  mascotImageResolved: CFG.mascotImage ? 'OK, akan render <img>' : 'tidak ada',
});

// ── Language & Note Label — declared early, used throughout ──────
// ── LANG TOGGLE: EN standby — aktifkan saat i18n EN sudah lengkap di semua config ──
// Untuk mengaktifkan: ubah SHOW_LANG_TOGGLE=true dan uncomment langToggleGroup di HTML
const SHOW_LANG_TOGGLE = true;
let currentLang = SHOW_LANG_TOGGLE ? (localStorage.getItem('aya_lang') || 'id') : 'id';
let currentNoteLabel = (localStorage.getItem('aya_notelabel') || 'solfege');
const SONG_SEQUENCE=CFG.sequence;
const SEQUENCE_NAMES=SONG_SEQUENCE.map(n=>n.name);
const SEQUENCE_IDX=SONG_SEQUENCE.map(n=>n.idx);
const SEQUENCE_CLEF=SONG_SEQUENCE.map(n=>n.clef);
const TOTAL_QUESTIONS_BASE=SEQUENCE_IDX.length;
let TOTAL_QUESTIONS=TOTAL_QUESTIONS_BASE;
let ACTIVE_PAIRS=[];

const QUESTION_PAIRS=[];
QUESTION_PAIRS.push({startIdx:SEQUENCE_IDX[0],targetIdx:SEQUENCE_IDX[0],startName:SEQUENCE_NAMES[0],targetName:SEQUENCE_NAMES[0],clef:SEQUENCE_CLEF[0]});
for(let i=0;i<SEQUENCE_IDX.length-1;i++){
  if(SEQUENCE_CLEF[i]===SEQUENCE_CLEF[i+1]){
    QUESTION_PAIRS.push({startIdx:SEQUENCE_IDX[i],targetIdx:SEQUENCE_IDX[i+1],startName:SEQUENCE_NAMES[i],targetName:SEQUENCE_NAMES[i+1],clef:SEQUENCE_CLEF[i+1]});
  } else {
    // Clef berubah: mulai dari note pertama clef baru sebagai guide
    QUESTION_PAIRS.push({startIdx:SEQUENCE_IDX[i+1],targetIdx:SEQUENCE_IDX[i+1],startName:SEQUENCE_NAMES[i+1],targetName:SEQUENCE_NAMES[i+1],clef:SEQUENCE_CLEF[i+1]});
  }
}

// Level 3: hanya TARGET note dari tiap pair Level 2
const LV3_PAIRS=QUESTION_PAIRS.map((p)=>({startIdx:p.targetIdx,targetIdx:p.targetIdx,startName:p.targetName,targetName:p.targetName,clef:p.clef}));
ACTIVE_PAIRS=QUESTION_PAIRS;

function calcReward(firstTryCount){
  const total=TOTAL_QUESTIONS;
  if(firstTryCount>=Math.round(total*.88)) return 3;
  if(firstTryCount>=Math.round(total*.68)) return 2;
  if(firstTryCount>=Math.round(total*.42)) return 1;
  return 0;
}
const REWARD_COMMENTS=CFG.rewardComments;
const LESSON_THEME=CFG.title;
const REWARD_TROPHIES=CFG.rewardTrophies;
const REWARD_EMOJI=CFG.rewardEmoji;

// ── Piano scrolling: selalu scroll (universal F2-C6) ──
// CFG.pianoRange sudah dinormalisasi oleh CONFIG NORMALIZER
const PIANO_SCROLL_MODE = (CFG.pianoRange.mode === 'scroll');
const PIANO_WHITE_COUNT  = CFG.pianoRange.whiteCount || 26;

// ── Feature flags — semua derive dari CONFIG NORMALIZER ──
const FEAT_SPOTLIGHT     = CFG.features.spotlight;    // sudah default true
const FEAT_DUAL_CLEF     = CFG.features.dualClef;     // true hanya jika clefMode:'GF'
const CLEF_MODE          = CFG.clefMode;              // 'G' | 'F' | 'GF'
const INITIAL_TEACH_CLEF = CFG._initialTeachClef;    // 'G' atau 'F'


// ══════════════════════ SESSION STATS ══════════════════════
// Akumulasi data lintas level untuk report ke guru
const sessionStats = {
  startTime: null,       // Date.now() saat Level 1 dimulai
  levelData: {           // data per level
    1: null,
    2: null,
    3: null,
  },
  // noteRetryMap: {noteName_clef: count} — akumulasi semua level
  noteRetryMap: {},
};

function sessionStatsReset(){
  sessionStats.startTime = null;
  sessionStats.levelData = {1:null, 2:null, 3:null};
  sessionStats.noteRetryMap = {};
}

function sessionStatsStartLevel(level){
  if(level===1) sessionStats.startTime = Date.now();
  sessionStats.levelData[level] = {
    startTime: Date.now(),
    endTime: null,
    firstTryCorrect: 0,
    retryCount: 0,
    totalQuestions: 0,
    rewards: 0,
    // noteRetryDetail: [{name, clef, count}]
    noteRetryDetail: [],
  };
}

function sessionStatsEndLevel(level, firstTry, retry, total, rewards, noteRetryDetail){
  if(!sessionStats.levelData[level]) return;
  const ld = sessionStats.levelData[level];
  ld.endTime        = Date.now();
  ld.firstTryCorrect = firstTry;
  ld.retryCount     = retry;
  ld.totalQuestions = total;
  ld.rewards        = rewards;
  ld.noteRetryDetail = noteRetryDetail || [];
  // Akumulasi ke noteRetryMap
  (noteRetryDetail||[]).forEach(({name, clef, count})=>{
    const key = name+'_'+clef;
    sessionStats.noteRetryMap[key] = (sessionStats.noteRetryMap[key]||0) + count;
  });
}

function sessionStatsDuration(){
  if(!sessionStats.startTime) return 0;
  const last = [1,2,3].reduce((t,lv)=>{
    const ld=sessionStats.levelData[lv];
    return (ld&&ld.endTime) ? Math.max(t,ld.endTime) : t;
  }, sessionStats.startTime);
  return Math.round((last - sessionStats.startTime)/1000); // detik
}

// ══ SECTION: STATE ══ (line ~1720)

// ══ SECTION: STATE ══
// ══════════════════════ STATE ══════════════════════
let teachWhiteKeys=[];
let teachBlackKeyEls=[];

let currentLevel=1;
let lv2Unlocked=false;
let lv3Unlocked=false;
let noteAnswerCount={fa:0,sol:0,la:0,si:0,do:0,re:0,mi:0};
let noteRetryCount={};  // key: 'noteName_clef', value: retry count
let currentPair=null;
let startIdx=0,targetIdx=0,canClick=false;
let firstTryCorrect=0,retryCount=0,currentQ=0;
let timeLeft=78,timerInterval=null,qTimerInterval=null,qTimeLeft=3;
let animationClock=0,animRAF=null;
let feedbackState=null;
let questionFirstAttempt=true;
let questionDotStatus=[];
let hintUsed=0,wrongHintUsed=0,hintTimer=null,hintVisible=false,hintDir='',hintAnimRAF=null,hintStartTime=0;
let _certStudentName='';

// ══ END: STATE ══


// ══ SECTION: STAFF CANVAS ══
// ══════════════════════ STAFF CANVAS ══════════════════════
const canvas=document.getElementById('staffCanvas');
const ctx=canvas.getContext('2d');
const STAFF_TOP_Y=72,STEP=19;
const STAFF_LEFT_X=50,STAFF_RIGHT_X=330;
const NOTE_RX=STEP*1.02,NOTE_RY=STEP*0.75;
// Bass Clef: C3 one space below staff bottom
const C3_Y_BASS=STAFF_TOP_Y+5*STEP;
// Treble Clef: C4 (Middle C) on ledger line below staff
// Staff bottom line = E4 = STAFF_TOP_Y+8*STEP
// C4 = 2 diatonic steps below E4 = STAFF_TOP_Y+10*STEP
const C4_Y_TREBLE=STAFF_TOP_Y+10*STEP;
// noteToY_F: Bass clef anchor A3=idx9 at top staff line (Y=STAFF_TOP_Y)
// Staff lines: G2(1),B2(3),D3(5),F3(7),A3(9) from bottom to top
function noteToY_F(idx){return STAFF_TOP_Y+(9-idx)*STEP;}
function noteToY_G(idx){return C4_Y_TREBLE-(idx-MIDDLE_C_IDX)*STEP;} // C4=idx11=MIDDLE_C_IDX
function noteToY(idx,clef){
  const cl=clef||(ACTIVE_PAIRS[currentQ]?ACTIVE_PAIRS[currentQ].clef:'G'); // always G
  return cl==='G'?noteToY_G(idx):noteToY_F(idx);
}
function getStaffLineYs(){return Array.from({length:5},(_,i)=>STAFF_TOP_Y+i*2*STEP);}
const STAFF_LINE_COLOR='#0369A1',KUNCI_G_COLOR='#1E40AF',NOTE1_COLOR='#F59E0B',NOTE2_COLOR='#0EA5E9';
const NOTE2_GAME_COLOR='#0EA5E9';  /* biru laut = note target/tanda tanya */
const NOTE_CORRECT_COLOR='#22C55E'; /* hijau = jawaban benar */
// SOLFEGE_NAME + solfegeToLabel — defined below with _SOLFEGE_LOW

// ══════════════════════ GAME HINT ══════════════════════
function getQuestionDir(sI,tI){return tI>sI?'up':tI<sI?'down':'same';}
function stopHintAnim(){
  if(hintAnimRAF){cancelAnimationFrame(hintAnimRAF);hintAnimRAF=null;}
  if(hintTimer){clearTimeout(hintTimer);hintTimer=null;}
  hintVisible=false;
  const el=document.getElementById('gameHintLabel');
  if(el){el.className='game-hint-label hidden-gh';el.innerHTML='';}
}
let _backBtnBlinkTimer=null;
function startBackBtnBlink(){
  const btn=document.querySelector('.back-btn');if(!btn)return;
  btn.classList.add('hint-blink');
  if(_backBtnBlinkTimer)clearTimeout(_backBtnBlinkTimer);
  _backBtnBlinkTimer=setTimeout(()=>stopBackBtnBlink(),6000);
}
function stopBackBtnBlink(){
  const btn=document.querySelector('.back-btn');if(btn)btn.classList.remove('hint-blink');
  if(_backBtnBlinkTimer){clearTimeout(_backBtnBlinkTimer);_backBtnBlinkTimer=null;}
}
function _updateGameHintDOM(){
  const el=document.getElementById('gameHintLabel');if(!el)return;
  if(!hintVisible){el.className='game-hint-label hidden-gh';el.innerHTML='';return;}
  const elapsed=performance.now()-hintStartTime,SHOW=2200;
  if(elapsed>SHOW){hintVisible=false;el.className='game-hint-label hidden-gh';el.innerHTML='';return;}
  let txt,cls;
  if(hintDir==='up'){txt='Naik ke kanan →';cls='hint-up';}
  else if(hintDir==='down'){txt='← Turun ke kiri';cls='hint-down';}
  else{txt='↓ Tuts yang sama!';cls='hint-same';}
  if(el.className!=='game-hint-label '+cls){
    el.className='game-hint-label '+cls;
    el.innerHTML='<div class="gh-badge">'+txt+'</div>';
  }
}
function showGameHint(){
  if(currentLevel!==1||hintUsed>=2||!canClick)return;
  hintUsed++;hintDir=getQuestionDir(startIdx,targetIdx);hintVisible=true;hintStartTime=performance.now();
  if(hintAnimRAF)cancelAnimationFrame(hintAnimRAF);_updateGameHintDOM();
  startBackBtnBlink();
  const SHOW=2200;
  function hf(){_updateGameHintDOM();if(!hintVisible||performance.now()-hintStartTime>SHOW){hintVisible=false;_updateGameHintDOM();hintAnimRAF=null;return;}hintAnimRAF=requestAnimationFrame(hf);}
  hintAnimRAF=requestAnimationFrame(hf);
}
function scheduleHint(){
  if(hintTimer)clearTimeout(hintTimer);
  if(currentLevel!==1||hintUsed>=2)return;
  hintTimer=setTimeout(()=>{if(canClick&&hintUsed<2)showGameHint();},7000);
}
function showWrongHint(){
  if(currentLevel!==1||wrongHintUsed>=2)return;
  wrongHintUsed++;hintDir=getQuestionDir(startIdx,targetIdx);hintVisible=true;hintStartTime=performance.now();
  if(hintAnimRAF)cancelAnimationFrame(hintAnimRAF);_updateGameHintDOM();
  startBackBtnBlink();
  const SHOW=2200;
  function hf(){_updateGameHintDOM();if(!hintVisible||performance.now()-hintStartTime>SHOW){hintVisible=false;_updateGameHintDOM();hintAnimRAF=null;return;}hintAnimRAF=requestAnimationFrame(hf);}
  hintAnimRAF=requestAnimationFrame(hf);
}

// ══════════════════════ BASS CLEF DRAWING ══════════════════════
// Uses Unicode 𝄢 (U+1D122) rendered in serif font — same as reference file

// ── Accidental symbols (sharp/flat) on staff canvas ─────────────
function drawSharp(c,x,y,color,scale=1){
  const s=scale,lw=1.5*s,vgap=4*s,hlen=6*s,vlen=12*s;
  c.save();c.strokeStyle=color;c.lineWidth=lw;
  // Two vertical lines
  c.beginPath();c.moveTo(x-2*s,y-vlen/2);c.lineTo(x-2*s,y+vlen/2);c.stroke();
  c.beginPath();c.moveTo(x+2*s,y-vlen/2);c.lineTo(x+2*s,y+vlen/2);c.stroke();
  // Two horizontal bars (slightly tilted up)
  c.lineWidth=2.5*s;
  c.beginPath();c.moveTo(x-hlen/2,y-vgap/2-1*s);c.lineTo(x+hlen/2,y-vgap/2+1*s);c.stroke();
  c.beginPath();c.moveTo(x-hlen/2,y+vgap/2-1*s);c.lineTo(x+hlen/2,y+vgap/2+1*s);c.stroke();
  c.restore();
}
function drawFlat(c,x,y,color,scale=1){
  const s=scale;
  c.save();c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1.5*s;
  // Vertical stem
  c.beginPath();c.moveTo(x-3*s,y-8*s);c.lineTo(x-3*s,y+4*s);c.stroke();
  // Rounded bump
  c.beginPath();
  c.moveTo(x-3*s,y);
  c.bezierCurveTo(x-3*s,y-3*s, x+5*s,y-3*s, x+5*s,y+1*s);
  c.bezierCurveTo(x+5*s,y+5*s, x-3*s,y+5*s, x-3*s,y+4*s);
  c.fill();c.restore();
}
function drawNatural(c,x,y,color,scale=1){
  const s=scale;
  c.save();c.strokeStyle=color;c.lineWidth=1.5*s;
  c.beginPath();c.moveTo(x-3*s,y-8*s);c.lineTo(x-3*s,y+2*s);c.stroke();
  c.beginPath();c.moveTo(x+3*s,y-2*s);c.lineTo(x+3*s,y+8*s);c.stroke();
  c.lineWidth=2*s;
  c.beginPath();c.moveTo(x-3*s,y-4*s);c.lineTo(x+3*s,y-2*s);c.stroke();
  c.beginPath();c.moveTo(x-3*s,y+2*s);c.lineTo(x+3*s,y+4*s);c.stroke();
  c.restore();
}

function drawBassClefSymbol(c,x,y,color,scale){
  scale=scale||1;
  c.save();c.fillStyle=color||KUNCI_G_COLOR;c.globalAlpha=.88;
  c.font=`bold ${Math.round(72*scale)}px serif`;c.textAlign='left';c.textBaseline='top';
  c.fillText('\uD834\uDD22',x,y);
  c.restore();
}
function tcDrawBassClefSymbol(c,x,y,color,scale){
  drawBassClefSymbol(c,x,y,color,scale);
}
// Treble Clef (Kunci G) - teknik sama persis dengan bass clef
function drawTrebleClefSymbol(c,x,y,color,scale){
  scale=scale||1;
  c.save();c.fillStyle=color||'#1E40AF';c.globalAlpha=.88;
  c.font=`bold ${Math.round(96*scale)}px serif`;
  c.textAlign='left';c.textBaseline='top';
  c.fillText('\uD834\uDD1E',x,y);
  c.restore();
}
function tcDrawTrebleClefSymbol(c,x,y,color,scale){
  drawTrebleClefSymbol(c,x,y,color,scale);
}
function drawLedgerLine(xPos,y){
  ctx.beginPath();ctx.moveTo(xPos-NOTE_RX-8,y);ctx.lineTo(xPos+NOTE_RX+8,y);
  ctx.strokeStyle=STAFF_LINE_COLOR;ctx.globalAlpha=.5;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1;
}
function ledgerIfNeeded(xPos,y){
  const sB=STAFF_TOP_Y+8*STEP,sT=STAFF_TOP_Y;
  if(y>sB+2*STEP-1){for(let ly=sB+2*STEP;ly<=y+1;ly+=2*STEP)drawLedgerLine(xPos,ly);}
  if(y<sT-2*STEP+1){for(let ly=sT-2*STEP;ly>=y-1;ly-=2*STEP)drawLedgerLine(xPos,ly);}
}
function drawNote(xPos,y,color){
  ledgerIfNeeded(xPos,y);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=8;
  ctx.beginPath();ctx.ellipse(xPos,y,NOTE_RX,NOTE_RY,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function drawNoteHighlights(xPos,y,color){
  const lineYs=getStaffLineYs();
  const pulse=(Math.sin(animationClock/320)+1)/2;
  const alpha=.10+(.14*pulse),glow=5+(5*pulse),thickness=3+(2*pulse);
  const targets=[];const ex=lineYs.find(ly=>Math.abs(ly-y)<0.5);
  if(ex!==undefined){targets.push(ex);}else{let lo=null,hi=null;lineYs.forEach(ly=>{if(ly<y)lo=ly;if(ly>y&&hi===null)hi=ly;});if(lo!==null)targets.push(lo);if(hi!==null)targets.push(hi);}
  targets.forEach(ly=>{ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=thickness;ctx.lineCap='round';ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.beginPath();ctx.moveTo(xPos-54,ly);ctx.lineTo(xPos+54,ly);ctx.stroke();ctx.restore();});
}
function drawArrow(x1,y1,x2,y2){
  if(Math.abs(x2-x1)<2&&Math.abs(y2-y1)<2)return;
  const dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;
  const off=NOTE_RX+8,nx=x2-dx/len*off,ny=y2-dy/len*off;
  const grad=ctx.createLinearGradient(x1,y1,nx,ny);grad.addColorStop(0,NOTE1_COLOR);grad.addColorStop(1,NOTE2_GAME_COLOR);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(nx,ny);ctx.strokeStyle=grad;ctx.lineWidth=2.2;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);
  const ang=Math.atan2(ny-y1,nx-x1);ctx.save();ctx.translate(nx,ny);ctx.rotate(ang);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-11,-6);ctx.lineTo(-11,6);ctx.closePath();ctx.fillStyle=NOTE2_GAME_COLOR;ctx.fill();ctx.restore();
}
function drawStaff(){
  const W=canvas.width,H=canvas.height;
  const lineYs=getStaffLineYs();
  const sC=(STAFF_LEFT_X+STAFF_RIGHT_X)/2;
  const xS=sC-56,xT=sC+56;
  // For Level 3: show only the target note centered
  const xOnlyNote=sC;
  const _ac2=ACTIVE_PAIRS[currentQ]?ACTIVE_PAIRS[currentQ].clef:'F';
  const y1=noteToY(startIdx,_ac2),y2=noteToY(targetIdx,_ac2),midLine=STAFF_TOP_Y+4*STEP;
  // _staffClef harus dideklarasi SEBELUM lineYs.forEach
  const _staffClef=currentPair?currentPair.clef:(ACTIVE_PAIRS[currentQ]?ACTIVE_PAIRS[currentQ].clef:'G');
  ctx.clearRect(0,0,W,H);
  // Warna background canvas mengikuti tema: ambil dari CSS variable, fallback ke tema-spesifik
  const _canvasBg=(()=>{
    const cssBg=getComputedStyle(document.documentElement).getPropertyValue('--theme-canvas-bg').trim();
    if(cssBg)return cssBg;
    const _bgMap={ocean:'#dbeafe',forest:'#dcfce7',bakery:'#fef3c7',savanna:'#fef9c3',night:'#ede9fe'};
    return _bgMap[CFG.theme]||getComputedStyle(document.documentElement).getPropertyValue('--gen-bg-top').trim()||'#dbeafe';
  })();
  ctx.fillStyle=_canvasBg;ctx.fillRect(0,0,W,H);
  lineYs.forEach((y,i)=>{
    ctx.beginPath();ctx.moveTo(STAFF_LEFT_X,y);ctx.lineTo(STAFF_RIGHT_X,y);
    ctx.strokeStyle=STAFF_LINE_COLOR;ctx.lineWidth=2;ctx.globalAlpha=.75;ctx.stroke();ctx.globalAlpha=1;
    ctx.save();ctx.font='bold 10px Fredoka One,Arial';ctx.fillStyle=_staffClef==='F'?'#92400E':KUNCI_G_COLOR;ctx.globalAlpha=0.72;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(5-i,STAFF_RIGHT_X+5,y);ctx.restore();
  });
  if(_staffClef==='G'){
    ctx.save();ctx.font='bold 11px Fredoka One,Arial';ctx.fillStyle='#1E40AF';ctx.textAlign='left';ctx.globalAlpha=.85;ctx.fillText(tr('clefGLabel'),STAFF_LEFT_X,STAFF_TOP_Y-12);ctx.restore();
    drawTrebleClefSymbol(ctx,STAFF_LEFT_X-44,STAFF_TOP_Y-24,'#1E40AF',0.72);
  } else {
    ctx.save();ctx.font='bold 11px Fredoka One,Arial';ctx.fillStyle='#92400E';ctx.textAlign='left';ctx.globalAlpha=.85;ctx.fillText(tr('clefFLabel'),STAFF_LEFT_X,STAFF_TOP_Y-12);ctx.restore();
    drawBassClefSymbol(ctx,STAFF_LEFT_X-36,STAFF_TOP_Y+6,'#92400E',0.72);
  }

  if(currentLevel===3){
    // Level 3: only show target note centered, no start note, no arrow
    const xC=sC;
    if(!feedbackState){
      ctx.save();ctx.globalAlpha=.88;drawNote(xC,y2,NOTE2_GAME_COLOR);ctx.restore();
      ctx.save();ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(xC,y2,NOTE_RX+5,NOTE_RY+5,0,0,Math.PI*2);ctx.strokeStyle=NOTE2_GAME_COLOR;ctx.lineWidth=1.8;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);ctx.restore();
      drawNoteHighlights(xC,y2,NOTE2_GAME_COLOR);
      ledgerIfNeeded(xC,y2);
      const qY=y2>midLine?y2-28:y2+40;ctx.font='bold 22px Fredoka One,Arial';ctx.fillStyle=NOTE2_GAME_COLOR;ctx.textAlign='center';ctx.fillText('?',xC,qY);
    } else if(feedbackState.type==='correct'){
      const HIT=NOTE_CORRECT_COLOR;drawNoteHighlights(xC,y2,HIT);drawNote(xC,y2,HIT);ledgerIfNeeded(xC,y2);
      const lblY=y2>midLine?y2-26:y2+38;ctx.save();ctx.font='bold 16px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.globalAlpha=1;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName):'',xC,lblY);ctx.restore();
      ctx.font='bold 20px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.fillText('✓',xC,y2>midLine?y2-44:y2+56);
    } else if(feedbackState.type==='wrong'){
      const wrongIdx=feedbackState.wrongIdx,CORRECT=NOTE2_GAME_COLOR,WRONG='#EF4444';
      drawNote(xC,y2,CORRECT);ledgerIfNeeded(xC,y2);
      ctx.save();ctx.font='bold 14px Fredoka One,Arial';ctx.fillStyle=CORRECT;ctx.textAlign='center';ctx.globalAlpha=.85;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName||''):'',xC,y2>midLine?y2-26:y2+38);ctx.restore();
      if(wrongIdx>=0){const yWrong=noteToY(wrongIdx);ledgerIfNeeded(xC,yWrong);ctx.save();ctx.shadowColor=WRONG;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(xC,yWrong,NOTE_RX,NOTE_RY,0,0,Math.PI*2);ctx.fillStyle=WRONG;ctx.fill();ctx.restore();ctx.font='bold 18px Fredoka One,Arial';ctx.fillStyle=WRONG;ctx.textAlign='center';ctx.fillText('✗',xC,yWrong>midLine?yWrong-26:yWrong+38);}
    }
    return; // skip rest of drawStaff for level 3
  }
  if(startIdx===targetIdx){
    drawNoteHighlights(xS,y1,NOTE1_COLOR);drawNote(xS,y1,NOTE1_COLOR);
    ctx.save();ctx.font='bold 15px Fredoka One,Arial';ctx.fillStyle=NOTE1_COLOR;ctx.textAlign='center';ctx.globalAlpha=.92;
    ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].startName||''):'',xS,y1>midLine?y1-26:y1+38);ctx.restore();
    if(!feedbackState){
      ctx.save();ctx.globalAlpha=.88;drawNote(xT,y2,NOTE2_GAME_COLOR);ctx.restore();
      ctx.save();ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(xT,y2,NOTE_RX+5,NOTE_RY+5,0,0,Math.PI*2);ctx.strokeStyle=NOTE2_GAME_COLOR;ctx.lineWidth=1.8;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);ctx.restore();
      drawNoteHighlights(xT,y2,NOTE2_GAME_COLOR);
      const qY=y2>midLine?y2-28:y2+40;ctx.font='bold 22px Fredoka One,Arial';ctx.fillStyle=NOTE2_GAME_COLOR;ctx.textAlign='center';ctx.fillText('?',xT,qY);
    } else if(feedbackState.type==='correct'){
      const HIT=NOTE_CORRECT_COLOR;drawNoteHighlights(xT,y2,HIT);drawNote(xT,y2,HIT);
      const lblY=y2>midLine?y2-26:y2+38;ctx.save();ctx.font='bold 16px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.globalAlpha=1;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName||''):'',xT,lblY);ctx.restore();
      ctx.font='bold 20px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.fillText('✓',xT,y2>midLine?y2-44:y2+56);
    } else if(feedbackState.type==='wrong'){
      const wrongIdx=feedbackState.wrongIdx,yWrong=noteToY(wrongIdx);
      const WRONG='#EF4444',CORRECT=NOTE2_GAME_COLOR;
      ctx.save();ctx.globalAlpha=.75;drawNote(xT,y2,CORRECT);ctx.restore();
      ctx.save();ctx.font='bold 14px Fredoka One,Arial';ctx.fillStyle=CORRECT;ctx.textAlign='center';ctx.globalAlpha=.85;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName||''):'',xT,y2>midLine?y2-26:y2+38);ctx.restore();
      ledgerIfNeeded(xT,yWrong);ctx.save();ctx.shadowColor=WRONG;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(xT,yWrong,NOTE_RX,NOTE_RY,0,0,Math.PI*2);ctx.fillStyle=WRONG;ctx.fill();ctx.restore();
      ctx.font='bold 18px Fredoka One,Arial';ctx.fillStyle=WRONG;ctx.textAlign='center';ctx.fillText('✗',xT,yWrong>midLine?yWrong-26:yWrong+38);
      ctx.save();ctx.font='bold 13px Fredoka One,Arial';ctx.fillStyle=WRONG;ctx.textAlign='center';ctx.globalAlpha=.88;ctx.fillText(getNoteLabelLow(wrongIdx)||'',xT,yWrong>midLine?yWrong-42:yWrong+54);ctx.restore();
      if(Math.abs(yWrong-y2)>4){ctx.save();const dy=y2-yWrong,dLen=Math.abs(dy);ctx.beginPath();ctx.moveTo(xT,yWrong+(dy/dLen)*(NOTE_RY+6));ctx.lineTo(xT,y2-(dy/dLen)*(NOTE_RY+6));ctx.strokeStyle=WRONG;ctx.lineWidth=1.8;ctx.globalAlpha=0.55;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
    }
    return;
  }
  drawNoteHighlights(xS,y1,NOTE1_COLOR);drawNote(xS,y1,NOTE1_COLOR);
  ctx.save();ctx.font='bold 15px Fredoka One,Arial';ctx.fillStyle=NOTE1_COLOR;ctx.textAlign='center';ctx.globalAlpha=.92;
  ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].startName||''):'',xS,y1>midLine?y1-26:y1+38);ctx.restore();
  if(startIdx!==targetIdx)drawArrow(xS,y1,xT,y2);
  if(!feedbackState){
    ctx.save();ctx.globalAlpha=.88;drawNote(xT,y2,NOTE2_GAME_COLOR);ctx.restore();
    ctx.save();ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(xT,y2,NOTE_RX+5,NOTE_RY+5,0,0,Math.PI*2);ctx.strokeStyle=NOTE2_GAME_COLOR;ctx.lineWidth=1.8;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);ctx.restore();
    drawNoteHighlights(xT,y2,NOTE2_GAME_COLOR);
    const qY=y2>midLine?y2-28:y2+40;ctx.font='bold 22px Fredoka One,Arial';ctx.fillStyle=NOTE2_GAME_COLOR;ctx.textAlign='center';ctx.fillText('?',xT,qY);
  } else if(feedbackState.type==='correct'){
    const HIT=NOTE_CORRECT_COLOR;drawNoteHighlights(xT,y2,HIT);drawNote(xT,y2,HIT);
    const lblY=y2>midLine?y2-26:y2+38;ctx.save();ctx.font='bold 16px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.globalAlpha=1;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName||''):'',xT,lblY);ctx.restore();
    ctx.font='bold 20px Fredoka One,Arial';ctx.fillStyle=HIT;ctx.textAlign='center';ctx.fillText('✓',xT,y2>midLine?y2-44:y2+56);
  } else if(feedbackState.type==='wrong'){
    const wrongIdx=feedbackState.wrongIdx,yWrong=noteToY(wrongIdx);
    const WRONG='#EF4444',CORRECT=NOTE2_GAME_COLOR;
    ctx.save();ctx.globalAlpha=.75;drawNote(xT,y2,CORRECT);ctx.restore();
    ctx.save();ctx.font='bold 14px Fredoka One,Arial';ctx.fillStyle=CORRECT;ctx.textAlign='center';ctx.globalAlpha=.85;ctx.fillText(ACTIVE_PAIRS[currentQ]?solfegeToLabel(ACTIVE_PAIRS[currentQ].targetName||''):'',xT,y2>midLine?y2-26:y2+38);ctx.restore();
    ledgerIfNeeded(xT,yWrong);ctx.save();ctx.shadowColor=WRONG;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(xT,yWrong,NOTE_RX,NOTE_RY,0,0,Math.PI*2);ctx.fillStyle=WRONG;ctx.fill();ctx.restore();
    ctx.font='bold 18px Fredoka One,Arial';ctx.fillStyle=WRONG;ctx.textAlign='center';ctx.fillText('✗',xT,yWrong>midLine?yWrong-26:yWrong+38);
    ctx.save();ctx.font='bold 13px Fredoka One,Arial';ctx.fillStyle=WRONG;ctx.textAlign='center';ctx.globalAlpha=.88;ctx.fillText(getNoteLabelLow(wrongIdx)||'',xT,yWrong>midLine?yWrong-42:yWrong+54);ctx.restore();
    if(Math.abs(yWrong-y2)>4){ctx.save();const dy=y2-yWrong,dLen=Math.abs(dy);ctx.beginPath();ctx.moveTo(xT,yWrong+(dy/dLen)*(NOTE_RY+6));ctx.lineTo(xT,y2-(dy/dLen)*(NOTE_RY+6));ctx.strokeStyle=WRONG;ctx.lineWidth=1.8;ctx.globalAlpha=.55;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
  }
  if(hintVisible){
    const el2=performance.now()-hintStartTime,SHOW2=2200;
    if(el2<=SHOW2){
      let alpha2=1;
      if(el2<250)alpha2=el2/250;else if(el2>SHOW2-350)alpha2=Math.max(0,(SHOW2-el2)/350);
      const pulse2=Math.sin(el2/280)*0.12+0.88;
      let htxt,hcolor;
      if(hintDir==='up'){htxt='Naik ↑';hcolor='#F97316';}
      else if(hintDir==='down'){htxt='Turun ↓';hcolor='#3B82F6';}
      else{htxt='Sama ●';hcolor='#A855F7';}
      const higherNoteY=Math.min(y1,y2);
      let hintY;
      if(higherNoteY>110){hintY=129;}else if(higherNoteY>72){hintY=53;}else{hintY=20;}
      ctx.save();ctx.globalAlpha=alpha2*pulse2;ctx.font='bold 14px Fredoka One,Arial';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.strokeStyle='rgba(255,255,255,0.92)';ctx.lineWidth=4;ctx.lineJoin='round';
      ctx.strokeText(htxt,(STAFF_LEFT_X+STAFF_RIGHT_X)/2-56,hintY);ctx.fillStyle=hcolor;ctx.fillText(htxt,(STAFF_LEFT_X+STAFF_RIGHT_X)/2-56,hintY);ctx.restore();
    }
  }
}

// ══ END: STAFF CANVAS ══


// ══ SECTION: PIANO BUILD ══
// ══════════════════════ PIANO ══════════════════════
const pianoEl=document.getElementById('piano');
const whiteKeys=[],gameBlackKeys=[];
// Black key positions as center offset in units of ww (white key width)
// center_x = 4 + pos*ww  →  left_x = center_x - bw/2
// F#3: kiri G3 (seolah ada F3 di luar), G#3: antara G3-A3, A#3: antara A3-B3
// C#4: antara C4-D4, D#4: antara D4-E4, F#4: antara F4-G4
// ══════════════════════════════════════════════════════════════
// UNIVERSAL PIANO: F2–C6 (26 white keys, 18 black keys up to A#5)
// White key index 0=F2 .. 25=C6
// Black key index 0=F#2 .. 17=A#5
// ══════════════════════════════════════════════════════════════
const PIANO_WHITE_NAMES=[
  'F2','G2','A2','B2',
  'C3','D3','E3','F3','G3','A3','B3',
  'C4','D4','E4','F4','G4','A4','B4',
  'C5','D5','E5','F5','G5','A5','B5','C6'
];
const PIANO_WHITE_SOLFEGE=[
  'Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si',
  'Do','Re','Mi','Fa','Sol','La','Si','Do'
];
const PIANO_TOTAL_WHITE=26;
// Black key slots: [leftWhiteIdx, rightWhiteIdx, name] — up to A#5
const PIANO_BLACK_SLOTS=[
  [0,1,'F#2'],[1,2,'G#2'],[2,3,'A#2'],
  [4,5,'C#3'],[5,6,'D#3'],
  [7,8,'F#3'],[8,9,'G#3'],[9,10,'A#3'],
  [11,12,'C#4'],[12,13,'D#4'],
  [14,15,'F#4'],[15,16,'G#4'],[16,17,'A#4'],
  [18,19,'C#5'],[19,20,'D#5'],
  [21,22,'F#5'],[22,23,'G#5'],[23,24,'A#5'],
];
// Frequencies for all 26 white keys (Hz)
const PIANO_WHITE_FREQS=[
  87.31,98.00,110.00,123.47,
  130.81,146.83,164.81,174.61,196.00,220.00,246.94,
  261.63,293.66,329.63,349.23,392.00,440.00,493.88,
  523.25,587.33,659.26,698.46,783.99,880.00,987.77,1046.50
];
// Frequencies for all 18 black keys (Hz)
const PIANO_BLACK_FREQS=[
  92.50,103.83,116.54,
  138.59,155.56,
  185.00,207.65,233.08,
  277.18,311.13,
  369.99,415.30,466.16,
  554.37,622.25,
  739.99,830.61,932.33
];
// Middle C (C4) = white index 11
const MIDDLE_C_IDX=11;
// C4 in staff canvas — anchor for noteToY
// (unchanged from before)
// ══ SECTION: NOTE LABELS ══ (line ~2087)
// ── Note Label System ─────────────────────────────────────────
// getNoteLabel(idx): label untuk white key di index idx
const _SOLFEGE_LOW=['do','re','mi','fa','sol','la','si'];
const SOLFEGE_NAME=_SOLFEGE_LOW;
// Map solfege name → display label
function solfegeToLabel(name){
  const idx=_SOLFEGE_LOW.indexOf(name.toLowerCase());
  if(idx<0)return name;
  if(currentNoteLabel==='abc'){
    const abcMap=['C','D','E','F','G','A','B'];
    return abcMap[idx%7]||name;
  }
  return name.charAt(0).toUpperCase()+name.slice(1);
}
function getNoteLabel(idx){
  if(currentNoteLabel==='abc') return PIANO_WHITE_NAMES[idx]||'';
  return PIANO_WHITE_SOLFEGE[idx]||'';
}
function getNoteLabelLow(idx){
  if(currentNoteLabel==='abc') return (PIANO_WHITE_NAMES[idx]||'').replace(/[0-9]/g,'');
  return (PIANO_WHITE_SOLFEGE[idx]||'').toLowerCase();
}
const SOLFEGE=['Do','Re','Mi','Fa','Sol','La','Si'];
const KEY_NOTE_NAMES=PIANO_WHITE_NAMES;
const KEY_SOLFEGE_NAMES=PIANO_WHITE_SOLFEGE;
// ══ END: NOTE LABELS ══


function makeGameKeyLabel(i,mode,activeClef){
  const w=document.createElement('div');w.classList.add('key-label');

  // Middle C (C4) = MIDDLE_C_IDX
  if(i===MIDDLE_C_IDX){
    const star=document.createElement('div');star.classList.add('middle-c-star-game');star.textContent='★';
    w.appendChild(star);
  }

  const s=document.createElement('div');s.classList.add('key-solfege');
  const n=document.createElement('div');n.classList.add('key-note');
  if(mode==='dot'){s.textContent='•';s.style.opacity='.35';n.textContent='';}
  else if(mode==='lv3'){
    // Hanya label C4 di idx 4
    if(i===MIDDLE_C_IDX){s.textContent=getNoteLabel(MIDDLE_C_IDX);n.textContent='';}
    else{s.textContent='';n.textContent='';}
  }
  else{
    s.textContent=getNoteLabel(i);
    // Tampilkan nama huruf di bawah solfege
    n.textContent=PIANO_WHITE_NAMES[i]?PIANO_WHITE_NAMES[i].replace(/[0-9]/g,''):'';
  }
  w.appendChild(s);w.appendChild(n);return w;
}
function buildPiano(){
  pianoEl.innerHTML='';whiteKeys.length=0;gameBlackKeys.length=0;
  const wrap=pianoEl.parentElement;
  const containerW=wrap.offsetWidth||380;
  // Lebar 1 tuts = containerW/7 (ukuran konsisten seperti LaguLimaJari)
  const ww=(containerW-8)/7;
  const totalW=4+PIANO_TOTAL_WHITE*ww+4;
  pianoEl.style.width=totalW+'px';
  wrap.style.overflowX='auto'; // selalu scroll-ready
  wrap.style.webkitOverflowScrolling='touch';
  const activeClef=currentPair?currentPair.clef:'G';
  // Build white keys
  for(let i=0;i<PIANO_TOTAL_WHITE;i++){
    const k=document.createElement('div');
    k.classList.add('white-key');
    k.style.left=(4+i*ww)+'px';
    k.style.width=(ww-3)+'px';
    k.appendChild(makeGameKeyLabel(i,'full',activeClef));
    k.setAttribute('data-idx',String(i));
    k.setAttribute('data-type','white');
    const handleKeyPress=(e)=>{
      e.preventDefault();
      const idx=parseInt(k.getAttribute('data-idx'),10);
      if(!isNaN(idx))handleClick(idx);
    };
    k.addEventListener('pointerdown',handleKeyPress);
    pianoEl.appendChild(k);
    whiteKeys.push(k);
  }
  // Build black keys — all 16, all clickable
  PIANO_BLACK_SLOTS.forEach(([l,r,name],bi)=>{
    const k=document.createElement('div');
    k.classList.add('black-key');
    k.style.pointerEvents='auto'; // AKTIF — bisa diklik
    k.style.cursor='pointer';
    const bw=ww*.58, x=4+r*ww-bw/2;
    k.style.left=x+'px';
    k.style.width=bw+'px';
    k.setAttribute('data-bidx',String(bi));
    k.setAttribute('data-type','black');
    k.setAttribute('data-name',name);
    // Black key label: nama akidental kecil
    const lbl=document.createElement('div');
    lbl.style.cssText='position:absolute;bottom:6px;left:0;right:0;text-align:center;font-family:Fredoka One,cursive;font-size:clamp(5px,1.4vw,8px);color:rgba(255,255,255,.7);pointer-events:none;';
    lbl.textContent=name.replace(/[0-9]/g,'');
    k.appendChild(lbl);
    const handleBlackPress=(e)=>{
      e.preventDefault();
      e.stopPropagation();
      const bi2=parseInt(k.getAttribute('data-bidx'),10);
      if(!isNaN(bi2))handleBlackClick(bi2);
    };
    k.addEventListener('pointerdown',handleBlackPress);
    pianoEl.appendChild(k);
    gameBlackKeys.push(k);
  });
}
// Smooth scroll helper cubic easing
function smoothScrollTo(el,targetLeft,duration=900){
  const startLeft=el.scrollLeft,dist=targetLeft-startLeft;
  if(Math.abs(dist)<2)return;
  const startTime=performance.now();
  function step(now){
    const t=Math.min(1,(now-startTime)/duration);
    const e=t<0.5?4*t*t*t:(t-1)*(2*t-2)*(2*t-2)+1;
    el.scrollLeft=startLeft+dist*e;
    if(t<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
// Auto-scroll piano ke tuts target di tengah
function scrollPianoToKey(keyIdx){
  if(keyIdx<0||keyIdx>=PIANO_TOTAL_WHITE)return;
  const wrap=pianoEl.parentElement,key=whiteKeys[keyIdx];
  if(!wrap||!key)return;
  smoothScrollTo(wrap,Math.max(0,key.offsetLeft+key.offsetWidth/2-wrap.offsetWidth/2),900);
}
function refreshPianoLabels(){
  // Get active clef from current pair or default to 'G'
  const activeClef = currentPair ? currentPair.clef : 'G';
  if(currentLevel===3){
    whiteKeys.forEach((k,i)=>{
      const label=k.querySelector('.key-label');if(!label)return;
      k.replaceChild(makeGameKeyLabel(i,'lv3',activeClef),label);
    });
  } else if(currentLevel===2){
    const anchorKey=Math.min(startIdx,6);
    whiteKeys.forEach((k,i)=>{
      const label=k.querySelector('.key-label');if(!label)return;
      k.replaceChild(makeGameKeyLabel(i,i===anchorKey?'anchor':'dot',activeClef),label);
    });
  } else {
    whiteKeys.forEach((k,i)=>{
      const label=k.querySelector('.key-label');if(!label)return;
      k.replaceChild(makeGameKeyLabel(i,'full',activeClef),label);
    });
  }
}
buildPiano();
window.addEventListener('resize',()=>{buildPiano();refreshPianoLabels();buildTeachPiano();});
// ══ END: PIANO BUILD ══


// ══ SECTION: GAME LOGIC ══
// ══════════════════════ SONG DOT PROGRESS ══════════════════════
function buildSongDots(){
  const wrap=document.getElementById('songDots');wrap.innerHTML='';
  questionDotStatus=Array(TOTAL_QUESTIONS).fill('pending');
  for(let i=0;i<TOTAL_QUESTIONS;i++){
    const d=document.createElement('div');d.classList.add('song-dot');d.id='dot'+i;d.textContent='·';wrap.appendChild(d);
  }
}
function updateSongDot(q,status){
  questionDotStatus[q]=status;
  const d=document.getElementById('dot'+q);if(!d)return;
  const dotName=ACTIVE_PAIRS[q]?ACTIVE_PAIRS[q].targetName:'·';
  d.classList.remove('done-first','done-retry','current');
  if(status==='current'){d.classList.add('current');d.textContent='·';}
  else if(status==='first'){d.classList.add('done-first');d.textContent=dotName;}
  else if(status==='retry'){d.classList.add('done-retry');d.textContent=dotName;}
  else{d.textContent='·';}
}
function updateSongLabel(){
  document.getElementById('songLabel').textContent=`${tr('solLabel').charAt(0).toUpperCase()+tr('solLabel').slice(1)} ${currentQ} / ${TOTAL_QUESTIONS}`;
  document.getElementById('firstTryDisplay').textContent=firstTryCorrect;
}

// ══════════════════════ GAME LOGIC ══════════════════════
function loadQuestion(q){
  if(q>=TOTAL_QUESTIONS){endGame();return;}
  currentQ=q;feedbackState=null;questionFirstAttempt=true;
  const pair=ACTIVE_PAIRS[q];
  currentPair=pair;
  startIdx=pair.startIdx;targetIdx=pair.targetIdx;
  // Susunan piano F3-F4 berlaku untuk semua clef, tidak perlu swap
  // Detect clef change and show notice
  const prevClef2=q>0&&ACTIVE_PAIRS[q-1]?ACTIVE_PAIRS[q-1].clef:pair.clef;
  if(prevClef2!==pair.clef){
    const cn=document.getElementById('clefNotice');
    if(cn){
      cn.textContent=pair.clef==='G'?'🎼 Kunci G!':'🎼 Kunci F!';
      cn.style.color=pair.clef==='G'?'#1E40AF':'#92400E';
      cn.style.opacity='1';
      setTimeout(()=>{const cn2=document.getElementById('clefNotice');if(cn2)cn2.style.opacity='0';},2200);
    }
  }
  // Update clef badge
  const cb=document.getElementById('clefBadge');
  if(cb){
    const isG=pair.clef==='G';
    cb.textContent=pair.clef==='G'?(CFG.features&&CFG.features.dualClef?'Kunci G':''):'Kunci F';
    cb.style.background='rgba(30,64,175,.12)';
    cb.style.borderColor='rgba(30,64,175,.28)';
    cb.style.color='#1E40AF';
    cb.style.animation='none';void cb.offsetWidth;cb.style.animation='clefFlash .5s ease';
  }
  whiteKeys.forEach(k=>k.classList.remove('active','hit','miss','hit-green'));
  if(currentLevel!==3){
    const sk=Math.min(startIdx,PIANO_TOTAL_WHITE-1);if(sk<whiteKeys.length)whiteKeys[sk].classList.add('active');
  }
  refreshPianoLabels();canClick=true;wrongHintUsed=0;
  // Auto-scroll piano ke tuts target
  setTimeout(()=>scrollPianoToKey(targetIdx),80);
  updateSongDot(q,'current');updateSongLabel();
  document.getElementById('retryNotice').classList.add('hidden-r');
  stopHintAnim();stopBackBtnBlink();scheduleHint();
  if(currentLevel===1){micPause(2200);setTimeout(()=>playNoteIdx(targetIdx),750);}
  if(currentLevel===3){startQTimer();scheduleLv3Hint();}
  // Spotlight walkthrough: soal 0,1,2 di Level 1
  if(currentLevel===1 && q < SP_MAX_Q){
    canClick = false;  // freeze sementara
    setTimeout(runSpotlight, 900);  // beri waktu layout/canvas render
  }

}
// ══ SECTION: LEVEL3 HINT ══ (line ~2325)
// ══════════════════════ LEVEL 3 HINT: 3-KEY BLINK ══════════════════════
let _lv3HintTimer=null,_lv3BlinkRAF=null,_lv3BlinkKeys=[];
const LV3_HINT_DELAY=4000; // ms sebelum hint muncul

function stopLv3Hint(){
  if(_lv3HintTimer){clearTimeout(_lv3HintTimer);_lv3HintTimer=null;}
  if(_lv3BlinkRAF){cancelAnimationFrame(_lv3BlinkRAF);_lv3BlinkRAF=null;}
  _lv3BlinkKeys.forEach(k=>{
    if(k&&k.style){
      k.style.background='';k.style.borderColor='';k.style.boxShadow='';k.style.opacity='';
    }
  });
  _lv3BlinkKeys=[];
}

function scheduleLv3Hint(){
  stopLv3Hint();
  _lv3HintTimer=setTimeout(()=>{
    if(!canClick||currentLevel!==3)return;
    // Pilih 3 tuts: target + satu di kiri + satu di kanan (clamp ke 0-7)
    const t=Math.min(targetIdx,PIANO_TOTAL_WHITE-1);
    const candidates=[];
    // Selalu sertakan target
    candidates.push(t);
    // Tambah tetangga kiri dan kanan (satu masing-masing)
    if(t>0)candidates.push(t-1);
    else candidates.push(t+2); // kalau paling kiri, ambil 2 ke kanan
    if(t<PIANO_TOTAL_WHITE-2)candidates.push(t+1);
    else candidates.push(t-2);
    // Unik dan clamp
    const keys3=[...new Set(candidates.map(x=>Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,x))))].slice(0,3);
    _lv3BlinkKeys=keys3.map(i=>whiteKeys[i]).filter(Boolean);

    // Animasi blink dengan requestAnimationFrame
    const BLINK_PERIOD=600; // ms satu siklus kedip
    const ORANGE_ON='linear-gradient(180deg,rgba(253,186,116,.9),#F97316)';
    const ORANGE_BORDER='#EA580C';
    const ORANGE_SHADOW='0 6px 0 #C2410C,0 0 14px rgba(249,115,22,.55)';

    function blink(ts){
      if(!canClick||currentLevel!==3){stopLv3Hint();return;}
      const phase=Math.floor(ts/BLINK_PERIOD)%2;
      _lv3BlinkKeys.forEach(k=>{
        if(!k)return;
        if(phase===0){
          k.style.background=ORANGE_ON;
          k.style.borderColor=ORANGE_BORDER;
          k.style.boxShadow=ORANGE_SHADOW;
          k.style.opacity='1';
        } else {
          k.style.background='';
          k.style.borderColor='';
          k.style.boxShadow='';
          k.style.opacity='0.55';
        }
      });
      _lv3BlinkRAF=requestAnimationFrame(blink);
    }
    _lv3BlinkRAF=requestAnimationFrame(blink);
  },LV3_HINT_DELAY);
}


// ── Black key click: play sound + visual (tidak mengganti jawaban) ──
function handleBlackClick(bi){
  if(!canClick)return;
  resumeAudio();
  playBlackNoteIdx(bi);
  const k=gameBlackKeys[bi];
  if(k){
    k.style.background='linear-gradient(180deg,#4B4B4B,#2D2D2D)';
    setTimeout(()=>{k.style.background='';},200);
  }
}

function handleClick(i){
  if(!canClick)return;
  if(typeof i!=='number'||isNaN(i)||i<0||i>=PIANO_TOTAL_WHITE)return;
  if(!currentPair||currentPair.targetIdx===undefined)return;
  if((currentLevel===2||currentLevel===3)&&timeLeft<=0)return;
  canClick=false;resumeAudio();stopHintAnim();stopQTimer();
  if(currentLevel===3)stopLv3Hint();
  const tk=targetIdx;
  if(typeof tk!=='number'||isNaN(tk)||tk<0||tk>=PIANO_TOTAL_WHITE)return;
  const noteName=PIANO_WHITE_SOLFEGE[tk]||'';

  if(i===tk){
    whiteKeys[i].classList.add('hit');whiteKeys[i].classList.add('hit-green');feedbackState={type:'correct',wrongIdx:null};

    // Track note answer count
    const noteSolf=(PIANO_WHITE_SOLFEGE[i]||'do').toLowerCase();
    if(noteAnswerCount.hasOwnProperty(noteSolf))noteAnswerCount[noteSolf]++;
    // Level 3: custom scoring based on elapsed time
    if(currentLevel===3){
      const fast=_qElapsed<=3;
      if(questionFirstAttempt&&fast){firstTryCorrect++;}
      updateSongDot(currentQ,(questionFirstAttempt&&fast)?'first':'retry');
      updateSongLabel();playNoteIdx(i);showFeedback(fast?'⭐':'🌟',true);
      showGameSolfegePop(i,noteName);revealKeyLabel(i,noteName);
      stopQTimer();setTimeout(()=>loadQuestion(currentQ+1),900);
      return;
    }
    // Level 1 & 2
    if(questionFirstAttempt){firstTryCorrect++;updateSongDot(currentQ,'first');}
    else{updateSongDot(currentQ,'retry');}
    updateSongLabel();playNoteIdx(i);showFeedback('⭐',true);
    if(currentLevel===2)showGameSolfegePop(i,noteName);
    setTimeout(()=>loadQuestion(currentQ+1),900);
  } else {
    whiteKeys[i].classList.add('miss');
    // Level 3: do NOT reveal the correct key with 'hit' color
    if(currentLevel!==3&&tk<whiteKeys.length)whiteKeys[tk].classList.add('hit');
    retryCount++;if(questionFirstAttempt)questionFirstAttempt=false;
    // Track which note had retry
    if(currentPair){
      const rKey=currentPair.targetName+'_'+currentPair.clef;
      noteRetryCount[rKey]=(noteRetryCount[rKey]||0)+1;
    }
    feedbackState={type:'wrong',wrongIdx:i};playWrong();showFeedback('💨',false);

    if(currentLevel===3){
      // Level 3: no retry, move straight to next question
      setTimeout(()=>loadQuestion(currentQ+1),700);
    } else {
      setTimeout(()=>{
        whiteKeys.forEach(k=>k.classList.remove('active','hit','miss','hit-green'));
        const sk2=Math.min(startIdx,PIANO_TOTAL_WHITE-1);if(sk2<whiteKeys.length)whiteKeys[sk2].classList.add('active');
        feedbackState=null;document.getElementById('retryNotice').classList.remove('hidden-r');
        if(currentLevel===1){micPause(1800);setTimeout(()=>playNoteIdx(targetIdx),300);}
        scheduleHint();showWrongHint();canClick=true;
      },900);
    }
  }
}
function showFeedback(emoji,good){
  const pop=document.getElementById('feedbackPop');pop.textContent=emoji;pop.classList.remove('show');void pop.offsetWidth;pop.classList.add('show');
  if(good){const b=document.getElementById('burst');b.classList.remove('active');void b.offsetWidth;b.classList.add('active');setTimeout(()=>b.classList.remove('active'),800);}
}
// Show floating solfege pop above game piano key (similar to teach screen)
function showGameSolfegePop(keyIdx,name){
  const piano=document.getElementById('piano');if(!piano)return;
  const k=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,keyIdx));if(k>=whiteKeys.length)return;
  const key=whiteKeys[k];
  const pop=document.createElement('div');pop.classList.add('key-solfege-pop');pop.textContent=name;
  const keyLeft=parseFloat(key.style.left)||0,keyW=parseFloat(key.style.width)||40;
  pop.style.cssText=`left:${keyLeft+keyW/2}px;bottom:100%;margin-bottom:4px;position:absolute;`;
  piano.style.position='relative';piano.appendChild(pop);
  setTimeout(()=>{if(pop.parentNode)pop.parentNode.removeChild(pop);},950);
}
// For Level 3: reveal full label on the pressed key temporarily
function revealKeyLabel(keyIdx,name){
  if(keyIdx<0||keyIdx>=whiteKeys.length)return;
  const key=whiteKeys[keyIdx];
  const label=key.querySelector('.key-label');if(!label)return;
  const s=label.querySelector('.key-solfege');const n=label.querySelector('.key-note');
  if(s)s.textContent=name;
  if(n)n.textContent=KEY_NOTE_NAMES[keyIdx]||'';
  // Revert back to lv3 mode after animation
  setTimeout(()=>{
    const l2=key.querySelector('.key-label');if(!l2)return;
    const s2=l2.querySelector('.key-solfege');const n2=l2.querySelector('.key-note');
    if(s2)s2.textContent=keyIdx===0?'Do':'';
    if(n2)n2.textContent=keyIdx===0?'C4':'';
  },1200);
}
function stopQTimer(){
  if(qTimerInterval){clearInterval(qTimerInterval);qTimerInterval=null;}
  const qh=document.getElementById('qTimerHud');if(qh)qh.style.display='none';
}
// Level 3: track elapsed time per question for scoring only (not displayed, not forcing next)
let _qElapsed=0; // seconds elapsed on current question
function startQTimer(){
  stopQTimer();
  if(currentLevel!==3)return;
  _qElapsed=0;
  // Silent interval — just counts elapsed seconds for scoring
  qTimerInterval=setInterval(()=>{ _qElapsed++; },1000);
}
// Returns a score penalty factor: 1.0 if answered within 3s, decreases beyond
function getQTimerBonus(){
  return _qElapsed<=3?1:Math.max(0,1-((_qElapsed-3)*0.1));
}
function startTimer(){
  // level 2: 78s total, level 3: 3s per question
  const lv3Total=LV3_PAIRS.length*3;
  timeLeft=(currentLevel===3)?lv3Total:78;
  const tc=document.getElementById('timeCircle');tc.textContent=timeLeft;tc.classList.remove('urgent');
  timerInterval=setInterval(()=>{timeLeft--;tc.textContent=timeLeft;if(timeLeft<=10){tc.classList.add('urgent');resumeAudio();playUrgentTick();}if(timeLeft<=0){clearInterval(timerInterval);timerInterval=null;endGame();}},1000);
}
function endGame(){
  canClick=false;if(timerInterval){clearInterval(timerInterval);timerInterval=null;}stopQTimer();stopLv3Hint();resumeAudio();
  const rw=calcReward(firstTryCorrect);
  if(currentLevel===1&&rw===3)lv2Unlocked=true;
  if(currentLevel===2&&rw===3)lv3Unlocked=true;
  // Save to session stats
  {
    const noteRetryDetail = Object.entries(noteRetryCount)
      .filter(([k,v])=>v>0)
      .map(([k,v])=>({name:k.split('_')[0], clef:k.split('_')[1]||'G', count:v}))
      .sort((a,b)=>b.count-a.count);
    sessionStatsEndLevel(currentLevel, firstTryCorrect, retryCount, TOTAL_QUESTIONS, rw, noteRetryDetail);
  }
  const rwHtml=REWARD_EMOJI.repeat(rw)+'<span class="reward-empty">'+REWARD_EMOJI.repeat(3-rw)+'</span>';
  document.getElementById('rewardDisplay').innerHTML=rwHtml;
  document.getElementById('comment').textContent=REWARD_COMMENTS[rw];
  document.getElementById('trophy').textContent=REWARD_TROPHIES[rw];
  document.getElementById('levelBadge').textContent=`${tr('levelLabel')} ${currentLevel} · ⭐ ${tr('statCorrect')}: ${firstTryCorrect}/${TOTAL_QUESTIONS} · 🔄 ${tr('reportRetry')}: ${retryCount}`;
  document.getElementById('statFirst').textContent=`⭐ ${firstTryCorrect} ${tr('statCorrect')}`;
  document.getElementById('statRetry').textContent=`🔄 ${retryCount} ${tr('statRetryTimes')}`;
  const mainActionBtn=document.getElementById('mainActionBtn');
  const teachBtn=document.getElementById('teachAgainBtn');
  const homeBtn=document.getElementById('homeBtn');
  // Setup main action button based on level and rewards
  if(currentLevel===1&&rw===3){
    mainActionBtn.innerHTML='🚀 '+tr('btnNextLevel2');
    mainActionBtn.classList.remove('hidden');mainActionBtn.disabled=false;mainActionBtn.style.opacity='';mainActionBtn.style.cursor='pointer';
    playRewardJingle();
    document.getElementById('comment').textContent=tr('commentUnlockLv2');
  } else if(currentLevel===1&&rw<3){
    mainActionBtn.innerHTML=tr('btnRetry');mainActionBtn.dataset.state='retry';
    mainActionBtn.classList.remove('hidden');mainActionBtn.disabled=false;mainActionBtn.style.opacity='';mainActionBtn.style.cursor='pointer';
    document.getElementById('comment').textContent=tr('commentNeedRewardLv2');
    playEndFanfare(rw>=2);
  } else if(currentLevel===2&&rw===3){
    mainActionBtn.innerHTML='🚀 '+tr('btnNextLevel3');
    mainActionBtn.classList.remove('hidden');mainActionBtn.disabled=false;mainActionBtn.style.opacity='';mainActionBtn.style.cursor='pointer';
    playRewardJingle();
    document.getElementById('comment').textContent=tr('commentUnlockLv3');
  } else if(currentLevel===2&&rw<3){
    mainActionBtn.innerHTML=tr('btnRetry');mainActionBtn.dataset.state='retry';
    mainActionBtn.classList.remove('hidden');mainActionBtn.disabled=false;mainActionBtn.style.opacity='';mainActionBtn.style.cursor='pointer';
    document.getElementById('comment').textContent=tr('commentNeedRewardLv3');
    playEndFanfare(rw>=2);
  } else if(currentLevel===3){
    mainActionBtn.innerHTML=tr('btnRetry');mainActionBtn.dataset.state='retry';
    mainActionBtn.classList.remove('hidden');mainActionBtn.disabled=false;mainActionBtn.style.opacity='';mainActionBtn.style.cursor='pointer';
    if(rw===3){
      document.getElementById('comment').textContent=tr('commentCompleteLv3');
      playRewardJingle();
    } else {
      document.getElementById('comment').textContent=tr('commentNeedRewardLv3Final');
      playEndFanfare(rw>=2);
    }
  }
  // Handle Level 3 certificate and teach buttons
  const certBtn=document.getElementById('certBtn');
  if(currentLevel===3){
    if(teachBtn){teachBtn.style.display='none';}
    const certHint=document.getElementById('certHint');
    if(certHint){certHint.style.display='none';}
    if(certBtn){
      certBtn.style.display='';
      if(rw===3){
        certBtn.innerHTML='🏅 '+tr('certBtnActive');
        certBtn.classList.remove('cert-disabled');
        certBtn.disabled=false;certBtn.style.opacity='';certBtn.style.cursor='pointer';
        certBtn.onclick=openCertModal;
        const rBtn=document.getElementById('reportBtn');
        if(rBtn){rBtn.style.display='';rBtn.innerHTML='📊 '+tr('btnReport');}
        mainActionBtn.classList.add('hidden');
      } else {
        certBtn.innerHTML=tr('certBtnLocked');
        certBtn.classList.add('cert-disabled');
        certBtn.disabled=true;certBtn.style.opacity='';certBtn.style.cursor='not-allowed';
        certBtn.onclick=null;
        mainActionBtn.classList.remove('hidden');
      }
    }
  } else {
    const rBtnHide=document.getElementById('reportBtn');
    if(rBtnHide) rBtnHide.style.display='none';
    const certHint=document.getElementById('certHint');
    if(certBtn){
      certBtn.style.display='';
      certBtn.innerHTML=tr('certBtnLocked');
      certBtn.classList.add('cert-disabled');
      certBtn.disabled=true;certBtn.style.opacity='';certBtn.style.cursor='not-allowed';
      certBtn.onclick=null;
    }
    if(certHint){
      certHint.style.display='';
      certHint.textContent=tr('certHint');
    }
    if(teachBtn){
      if(rw===3){teachBtn.style.display='none';}
      else{teachBtn.style.display='';teachBtn.disabled=false;teachBtn.style.opacity='';teachBtn.style.cursor='pointer';}
    }
  }
  if(homeBtn){homeBtn.classList.remove('hidden');homeBtn.disabled=false;homeBtn.style.opacity='';homeBtn.style.cursor='pointer';}
  updateLv2Lock();updateProgress100();
  setTimeout(()=>{const ss=document.getElementById('scoreScreen');ss.classList.remove('hidden');ss.style.opacity='1';ss.style.pointerEvents='all';startBgMusic();},500);
}
// Handle main action button click - route to appropriate action based on level and rewards
function handleMainAction(){
  const mainActionBtn=document.getElementById('mainActionBtn');
  if(mainActionBtn&&mainActionBtn.disabled)return;
  const rw=calcReward(firstTryCorrect);
  if(currentLevel===1&&rw===3)goToLevel(2);
  else if(currentLevel===2&&rw===3)goToLevel(3);
  else replayLevel();
}
function updateProgress100(){for(let i=0;i<TOTAL_QUESTIONS;i++){if(questionDotStatus[i]==='pending')updateSongDot(i,'pending');}}
function updateLv2Lock(){
  const btn=document.getElementById('lv2StartBtn');
  if(lv2Unlocked){btn.classList.remove('locked');btn.innerHTML='▶ '+tr('levelLabel')+' 2';}
  else{btn.classList.add('locked');btn.innerHTML='🔒 '+tr('levelLabel')+' 2';}
  const btn3=document.getElementById('lv3StartBtn');
  if(lv3Unlocked){btn3.classList.remove('locked');btn3.innerHTML='▶ '+tr('levelLabel')+' 3';}
  else{btn3.classList.add('locked');btn3.innerHTML='🔒 '+tr('levelLabel')+' 3';}
}

// ══ END: LEVEL3 HINT ══

// ══ END: GAME LOGIC ══


// ══ SECTION: GAME FLOW (initGame, goHome, etc.) ══

function stopTeachAudio(){
  // Bersihkan spotlight jika aktif
  if(_spActive) cleanupSpotlight();
  // Hentikan RAF animasi teach
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  // Disable semua interaksi tuts teach
  _disableTeachPress();
  tcClearKeys();
  tcHidePianoArrow();
  // Putus semua suara yang sedang/akan bunyi:
  // suspend + resume audioCtx agar oscillator yang sudah di-schedule ikut terpotong
  if(audioCtx && audioCtx.state !== 'suspended'){
    audioCtx.suspend().then(()=>{ audioCtx.resume(); });
  }
}
function initGame(level){
  if(level===2 && !lv2Unlocked)return;
  if(level===3 && !lv3Unlocked)return;
  stopTeachAudio();
  stopBgMusic();
  // Reset session stats saat mulai dari Level 1
  if(level===1) sessionStatsReset();
  // Reset noteAnswerCount dan noteRetryCount
  noteAnswerCount={};
  noteRetryCount={};
  CFG.sequence.forEach(n=>{
    noteAnswerCount[n.name]=0;
    const key=n.name+'_'+n.clef;
    if(!noteRetryCount[key]) noteRetryCount[key]=0;
  });
  sessionStatsStartLevel(level);
  currentLevel=level;firstTryCorrect=0;retryCount=0;currentQ=0;feedbackState=null;
  hintUsed=0;wrongHintUsed=0;stopHintAnim();
  // Set active pairs
  if(level===3){ACTIVE_PAIRS=LV3_PAIRS;TOTAL_QUESTIONS=LV3_PAIRS.length;}
  else{ACTIVE_PAIRS=QUESTION_PAIRS;TOTAL_QUESTIONS=QUESTION_PAIRS.length;}
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.add('hidden');
  document.getElementById('scoreScreen').style.opacity='0';
  document.getElementById('scoreScreen').style.pointerEvents='none';
  document.getElementById('teachScreen').classList.add('hidden');
  document.body.classList.add('game-active');
  // Re-apply theme background ke game wrap agar selalu konsisten dengan tema
  const _gw=document.querySelector('.game-wrap');
  if(_gw){
    const _bg=getComputedStyle(document.documentElement).getPropertyValue('--theme-body-grad').trim();
    if(_bg)_gw.style.background=_bg;
  }
  // ── gameTitle: support mascotImage (gambar) atau mascot (emoji) ──
  const _gtEl=document.getElementById('gameTitle');
  if(_gtEl){
    if(CFG.mascotImage){
      _gtEl.innerHTML=`<img src="${CFG.mascotImage}" class="mke-mascot-img mke-mascot-img-sm" alt=""> `+CFG.title;
    } else {
      _gtEl.textContent=CFG.mascot+' '+CFG.title;
    }
  }
  const clefLabel=FEAT_DUAL_CLEF?tr('headerClef'):(tr('subtitle')||CFG.subtitle||'');
  const subText=level===3?`${tr('levelLabel')} 3 · ${clefLabel} · ${LV3_PAIRS.length} ${tr('solLabel')}`:`${tr('levelLabel')} ${level} · ${clefLabel} · ${tr('findNote')}`;
  document.getElementById('gameSub').textContent=subText;
  document.getElementById('timerHud').style.display=(level===2||level===3)?'flex':'none';
  const qth=document.getElementById('qTimerHud');if(qth)qth.style.display='none';
  document.getElementById('firstTryDisplay').textContent='0';
  const tqd=document.getElementById('totalQDisplay');if(tqd)tqd.textContent=TOTAL_QUESTIONS;
  const ql=document.querySelector('.question-label');
  if(ql) ql.innerHTML=tr('questionLabel');
  buildSongDots();updateSongLabel();
  showMicBtn();
  if(animRAF){cancelAnimationFrame(animRAF);animRAF=null;}
  function frame(t){animationClock=t;drawStaff();animRAF=requestAnimationFrame(frame);}
  animRAF=requestAnimationFrame(frame);
  const overlay=document.getElementById('countdownOverlay'),numEl=document.getElementById('countdownNum');
  const seq=['3','2','1','GO!'];let step=0;
  function startCountdown(){
    overlay.classList.add('show');playStartFanfare();
    function doStep(){
      numEl.textContent=seq[step];numEl.style.animation='none';void numEl.offsetWidth;numEl.style.animation='countPop .85s ease forwards';
      playCountdownBeep(step===3?0:3-step);
      if(step<seq.length-1){step++;setTimeout(doStep,920);}
      else{setTimeout(()=>{overlay.classList.remove('show');if(currentLevel===2||currentLevel===3)startTimer();loadQuestion(0);buildPiano();scrollPianoToKey(MIDDLE_C_IDX);},720);}
    }
    setTimeout(doStep,300);
  }
  startCountdown();
}
function replayLevel(){goToLevel(currentLevel);}
function goNextLevel(){
  const btn=document.getElementById('nextLevelBtn');
  if(btn&&btn.disabled)return;
  goToLevel(2);
}
function goNextLevel3(){
  const btn=document.getElementById('nextLevel3Btn');
  if(btn&&btn.disabled)return;
  goToLevel(3);
}
function goToLevel(lv){
  const ss=document.getElementById('scoreScreen');ss.classList.add('hidden');ss.style.opacity='0';ss.style.pointerEvents='none';initGame(lv);
}
function goHome(){
  if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
  stopQTimer();stopLv3Hint();
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  hideMicBtn();
  document.body.classList.remove('game-active');
  const ss=document.getElementById('scoreScreen');ss.classList.add('hidden');ss.style.opacity='0';ss.style.pointerEvents='none';
  document.getElementById('teachScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.remove('hidden');
  updateLv2Lock();
  startBgMusic();
}

// ══ SECTION: TEACH SCREEN ══ (line ~2746)

// ══ SECTION: TEACH SCREEN ══
// ══════════════════════ TEACH SCREEN ══════════════════════
const TC_STAFF_TOP=72,TC_STEP=19;
const TC_C3_Y_BASS=TC_STAFF_TOP+5*TC_STEP;
const TC_C4_Y_TREBLE=TC_STAFF_TOP+10*TC_STEP;
const TC_NOTE_RX=TC_STEP*1.02,TC_NOTE_RY=TC_STEP*0.75;
const TC_LEFT=50,TC_RIGHT=330;
let teachCurrentClef='G'; // clef untuk lesson aktif
// tcNoteToY_F: Bass clef anchor A3=idx9 at top staff line
function tcNoteToY_F(idx){return TC_STAFF_TOP+(9-idx)*TC_STEP;}
function tcNoteToY_G(idx){return TC_C4_Y_TREBLE-(idx-MIDDLE_C_IDX)*TC_STEP;} // C4=idx11
function tcNoteToY(idx){return teachCurrentClef==='G'?tcNoteToY_G(idx):tcNoteToY_F(idx);}
function tcGetLineYs(){return Array.from({length:5},(_,i)=>TC_STAFF_TOP+i*2*TC_STEP);}
// teachBlackSlots removed — now uses PIANO_BLACK_SLOTS
// TEACH arrays: pakai PIANO_WHITE_SOLFEGE dan PIANO_WHITE_NAMES
const TEACH_SOLFEGE=PIANO_WHITE_SOLFEGE;
const TEACH_NOTE_NAMES=PIANO_WHITE_NAMES;
const SOLFEGE_IDX=['do','re','mi','fa','sol','la','si'];

// ── Teach animations: dari GAME_CONFIG ────────────────────────────
const TEACH_ANIMS_G=(CFG.teachAnims&&CFG.teachAnims.G)||[
  {fromIdx:10,toIdx:10,title:'Not Do',type:'same',dir:'none',steps:0,clef:'G',fromName:'do',toName:'do'},
];
const TEACH_ANIMS_F=(CFG.teachAnims&&CFG.teachAnims.F)||[
  {fromIdx:10,toIdx:10,title:'Not Do',type:'same',dir:'none',steps:0,clef:'F',fromName:'do',toName:'do'},
];
function buildTeachAnims(clef){
  return clef==='G'?TEACH_ANIMS_G:TEACH_ANIMS_F;
}
let TEACH_ANIMS=buildTeachAnims('G');
let teachCurrentClefTab='G'; // tab aktif di teach screen
let teachIdx=0,teachAnimRAF=null;
// teachWhiteKeys and teachBlackKeyEls declared above (near state vars)

function buildTeachPiano(){
  const piano=document.getElementById('teachPiano');piano.innerHTML='';teachWhiteKeys.length=0;teachBlackKeyEls.length=0;
  const wrap=piano.parentElement;
  const containerW=wrap.offsetWidth||380;
  const ww=(containerW-8)/7;  // ukuran tuts konsisten = 1/7 lebar container
  const totalW=4+PIANO_TOTAL_WHITE*ww+4;
  piano.style.width=totalW+'px';
  wrap.style.overflowX='auto';
  wrap.style.webkitOverflowScrolling='touch';
  for(let i=0;i<PIANO_TOTAL_WHITE;i++){
    const k=document.createElement('div');k.classList.add('white-key');k.style.left=(4+i*ww)+'px';k.style.width=(ww-3)+'px';k.style.pointerEvents='none';
    const w=document.createElement('div');w.classList.add('key-label');
    // Middle C (C4) = MIDDLE_C_IDX = 11
    if(i===MIDDLE_C_IDX){
      const star=document.createElement('div');star.classList.add('middle-c-star');star.textContent='★';w.appendChild(star);
    }
    const s=document.createElement('div');s.classList.add('key-solfege');s.textContent=getNoteLabel(i);
    const n=document.createElement('div');n.classList.add('key-note');
    n.textContent=PIANO_WHITE_NAMES[i]?PIANO_WHITE_NAMES[i].replace(/[0-9]/g,''):'';
    w.appendChild(s);w.appendChild(n);k.appendChild(w);piano.appendChild(k);teachWhiteKeys.push(k);
  }
  PIANO_BLACK_SLOTS.forEach(([l,r,name])=>{
    const k=document.createElement('div');k.classList.add('black-key');
    const bw=ww*.58,x=4+r*ww-bw/2;k.style.left=x+'px';k.style.width=bw+'px';
    piano.appendChild(k);teachBlackKeyEls.push(k);
  });
}
function scrollTeachPianoToKey(fromIdx, toIdx){
  const idxA=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,fromIdx));
  const idxB=toIdx!==undefined?Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,toIdx)):idxA;
  const piano=document.getElementById('teachPiano');
  const wrap=piano.parentElement;
  const keyA=teachWhiteKeys[idxA],keyB=teachWhiteKeys[idxB];
  if(!wrap||!keyA)return;
  const leftA=keyA.offsetLeft+keyA.offsetWidth/2;
  const leftB=keyB?keyB.offsetLeft+keyB.offsetWidth/2:leftA;
  const mid=(leftA+leftB)/2;
  const target=Math.max(0,mid-wrap.offsetWidth/2);
  smoothScrollTo(wrap,target,900);
}
function tcHighlightKey(idx,color){
  const k=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,idx));if(k<teachWhiteKeys.length){
    const key=teachWhiteKeys[k];
    if(color==='orange'){key.style.background='linear-gradient(180deg,rgba(253,186,116,.9),#F97316)';key.style.borderColor='#EA580C';key.style.boxShadow='0 6px 0 #C2410C,0 8px 14px rgba(249,115,22,.3)';}
    else if(color==='green'){key.style.background='linear-gradient(180deg,rgba(134,239,172,.9),#22C55E)';key.style.borderColor='#16A34A';key.style.boxShadow='0 6px 0 #15803D';}
    else if(color==='blue'){key.style.background='linear-gradient(180deg,rgba(147,197,253,.9),#3B82F6)';key.style.borderColor='#2563EB';key.style.boxShadow='0 6px 0 #1D4ED8,0 8px 14px rgba(59,130,246,.3)';}
  }
}
function tcClearKeys(){teachWhiteKeys.forEach(k=>{k.style.background='';k.style.borderColor='';k.style.boxShadow='';k.style.transform='';k.style.transition='';});teachBlackKeyEls.forEach(k=>k.classList.remove('bk-orange','bk-green'));}
function tcDrawNote(ctx2,x,y,color){ctx2.save();ctx2.shadowColor=color;ctx2.shadowBlur=8;ctx2.beginPath();ctx2.ellipse(x,y,TC_NOTE_RX,TC_NOTE_RY,0,0,Math.PI*2);ctx2.fillStyle=color;ctx2.fill();ctx2.restore();}
function tcDrawLabel(ctx2,x,y,text,color,midLine){ctx2.save();ctx2.font='bold 14px Fredoka One,Arial';ctx2.fillStyle=color;ctx2.textAlign='center';ctx2.globalAlpha=.92;ctx2.fillText(text,x,y>midLine?y-26:y+38);ctx2.restore();}
function tcLedgerIfNeeded(ctx2,x,y){const sB=TC_STAFF_TOP+8*TC_STEP,sT=TC_STAFF_TOP;if(y>sB+2*TC_STEP-1){for(let ly=sB+2*TC_STEP;ly<=y+1;ly+=2*TC_STEP)tcDrawLedger(ctx2,x,ly);}if(y<sT-2*TC_STEP+1){for(let ly=sT-2*TC_STEP;ly>=y-1;ly-=2*TC_STEP)tcDrawLedger(ctx2,x,ly);}}
function tcDrawLedger(ctx2,x,y){ctx2.beginPath();ctx2.moveTo(x-TC_NOTE_RX-8,y);ctx2.lineTo(x+TC_NOTE_RX+8,y);ctx2.strokeStyle=STAFF_LINE_COLOR;ctx2.globalAlpha=.4;ctx2.lineWidth=2;ctx2.stroke();ctx2.globalAlpha=1;}
function tcDrawConnector(ctx2,x,yNote,color){
  const ch=ctx2.canvas.height;ctx2.save();ctx2.strokeStyle=color;ctx2.globalAlpha=.42;ctx2.lineWidth=1.8;ctx2.setLineDash([5,4]);
  ctx2.beginPath();ctx2.moveTo(x,yNote+TC_NOTE_RY+6);ctx2.lineTo(x,ch-6);ctx2.stroke();ctx2.setLineDash([]);
  ctx2.globalAlpha=.48;ctx2.fillStyle=color;
  ctx2.beginPath();ctx2.moveTo(x,ch-2);ctx2.lineTo(x-6,ch-12);ctx2.lineTo(x+6,ch-12);ctx2.closePath();ctx2.fill();ctx2.restore();
}
function showSolfegePop(keyIdx,name){
  const piano=document.getElementById('teachPiano');if(!piano)return;
  const k=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,keyIdx));if(k>=teachWhiteKeys.length)return;
  const key=teachWhiteKeys[k];
  const pop=document.createElement('div');pop.classList.add('key-solfege-pop');pop.textContent=name;
  const keyLeft=parseFloat(key.style.left)||0,keyW=parseFloat(key.style.width)||40;
  pop.style.cssText=`left:${keyLeft+keyW/2}px;bottom:100%;margin-bottom:4px;position:absolute;`;
  piano.style.position='relative';piano.appendChild(pop);
  setTimeout(()=>{if(pop.parentNode)pop.parentNode.removeChild(pop);},950);
}
function showHintText(vis){const el=document.getElementById('teachHintText');if(!el)return;vis?el.classList.remove('hidden-hint'):el.classList.add('hidden-hint');}
function showPressPrompt(vis,text){
  const el=document.getElementById('teachPressPrompt');if(!el)return;
  if(text)el.textContent=text;
  if(vis){el.classList.remove('hidden-prompt');showHintText(false);}else{el.classList.add('hidden-prompt');}
}
// tcSafeDirLabelY dihapus - posisi label kini relatif terhadap notehead
function tcDrawDirectionLabel(ctx2,dir,xTarget,yTarget,alpha,extraNoteYs){
  if(dir==='none'||!dir)return;
  const midLine=TC_STAFF_TOP+4*TC_STEP;
  // Ikuti posisi nama note, lalu tambah jarak konsisten 20px
  const nameLabelY=yTarget>midLine?yTarget-26:yTarget+38;
  const dirY=yTarget>midLine?nameLabelY-22:nameLabelY+22;
  ctx2.save();if(alpha!==undefined)ctx2.globalAlpha=alpha;
  let txt,color;
  if(dir==='up'){txt='Naik ↑';color=NOTE1_COLOR;}
  else if(dir==='down'){txt='Turun ↓';color=NOTE1_COLOR;}
  else{txt='Sama!';color=NOTE1_COLOR;}
  ctx2.font='bold 14px Fredoka One,Arial';
  ctx2.strokeStyle='rgba(255,255,255,0.88)';ctx2.lineWidth=4;ctx2.lineJoin='round';
  ctx2.textAlign='center';ctx2.textBaseline='middle';
  ctx2.strokeText(txt,xTarget,dirY);
  ctx2.fillStyle=color;ctx2.fillText(txt,xTarget,dirY);
  ctx2.restore();
}
let _arrowEl=null;
function tcShowPianoArrow(fromKeyIdx,dir,toKeyIdx){
  tcHidePianoArrow();
  const slot=document.getElementById('teachDirSlot');if(!slot)return;
  const el=document.createElement('div');el.classList.add('teach-dir-arrow');
  el.classList.add(dir==='up'?'dir-up':dir==='down'?'dir-down':'dir-same');
  const badge=document.createElement('div');badge.classList.add('dir-badge');
  badge.textContent=dir==='up'?'Naik ke kanan →':dir==='down'?'← Turun ke kiri':'↓ Tuts yang sama!';
  el.appendChild(badge);
  slot.appendChild(el);_arrowEl=el;
}
function tcHidePianoArrow(){
  const slot=document.getElementById('teachDirSlot');
  if(slot)slot.innerHTML='';
  _arrowEl=null;
}

let _teachPressActive=false,_teachPressToIdx=0,_teachPressToName='',_teachPressDir='none',_teachPressDrawFinal=null;
function drawFinalSuccess(){
  const cv2=document.getElementById('teachStaffCanvas');if(!cv2)return;
  const c2=cv2.getContext('2d'),lineYs2=tcGetLineYs();
  const sC2=(TC_LEFT+TC_RIGHT)/2,xT2=sC2+56;
  const yTo2=tcNoteToY(_teachPressToIdx),midLine2=TC_STAFF_TOP+4*TC_STEP;
  c2.clearRect(0,0,cv2.width,cv2.height);c2.fillStyle='#e8f4fd';c2.fillRect(0,0,cv2.width,cv2.height);
  lineYs2.forEach((y,i)=>{c2.beginPath();c2.moveTo(TC_LEFT,y);c2.lineTo(TC_RIGHT,y);c2.strokeStyle=STAFF_LINE_COLOR;c2.lineWidth=1.8;c2.globalAlpha=.7;c2.stroke();c2.globalAlpha=1;
    c2.save();c2.font='bold 10px Fredoka One,Arial';c2.fillStyle=teachCurrentClef==='F'?'#92400E':KUNCI_G_COLOR;c2.globalAlpha=0.72;c2.textAlign='left';c2.textBaseline='middle';c2.fillText(5-i,TC_RIGHT+5,y);c2.restore();});
  if(teachCurrentClef==='G'){
    c2.save();c2.font='bold 11px Fredoka One,Arial';c2.fillStyle='#1E40AF';c2.textAlign='left';c2.globalAlpha=.85;c2.fillText(tr('clefGLabel'),TC_LEFT,TC_STAFF_TOP-8);c2.restore();
    tcDrawTrebleClefSymbol(c2,TC_LEFT-44,TC_STAFF_TOP-22,'#1E40AF',0.72);
  } else {
    c2.save();c2.font='bold 11px Fredoka One,Arial';c2.fillStyle='#92400E';c2.textAlign='left';c2.globalAlpha=.85;c2.fillText(tr('clefFLabel'),TC_LEFT,TC_STAFF_TOP-8);c2.restore();
    tcDrawBassClefSymbol(c2,TC_LEFT-36,TC_STAFF_TOP+6,'#92400E',0.72);
  }
  tcDrawNote(c2,xT2,yTo2,NOTE_CORRECT_COLOR);tcDrawLabel(c2,xT2,yTo2,_teachPressToName,'#16A34A',midLine2);
  tcLedgerIfNeeded(c2,xT2,yTo2);tcDrawConnector(c2,xT2,yTo2,NOTE_CORRECT_COLOR);
  tcDrawDirectionLabel(c2,_teachPressDir,xT2,yTo2,undefined,[tcNoteToY(TEACH_ANIMS[teachIdx]?TEACH_ANIMS[teachIdx].fromIdx:_teachPressToIdx)]);
  c2.font='bold 16px Fredoka One,Arial';c2.fillStyle=NOTE_CORRECT_COLOR;c2.textAlign='left';c2.fillText('✓',xT2+TC_NOTE_RX+7,yTo2+4);
}
function _handleTeachPress(e){
  e.preventDefault();if(!_teachPressActive)return;_teachPressActive=false;
  teachWhiteKeys.forEach(k=>{k.style.pointerEvents='none';k.style.cursor='default';k.removeEventListener('pointerdown',_handleTeachPress);});
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  resumeAudio();
  const pressedIdx=teachWhiteKeys.indexOf(e.currentTarget),correctK=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,_teachPressToIdx));
  const pressedKey=teachWhiteKeys[pressedIdx]||null;
  if(pressedIdx===correctK){
    playNoteIdx(pressedIdx);if(pressedKey)pressedKey.classList.add('hit');pressedKey.classList.add('hit-green');
    showPressPrompt(false);showHintText(false);tcHidePianoArrow();showSolfegePop(pressedIdx,_teachPressToName);
    setTimeout(()=>{if(pressedKey){pressedKey.classList.remove('hit');pressedKey.classList.remove('hit-green');}tcHighlightKey(_teachPressToIdx,'green');
      if(_teachPressDrawFinal)_teachPressDrawFinal();
      document.getElementById('playNowBtn').classList.remove('hidden-btn');
      document.getElementById('watchAgainBtn').classList.remove('hidden-btn');},700);
  } else {
    playWrong();if(pressedKey)pressedKey.classList.add('miss');
    setTimeout(()=>{if(pressedKey)pressedKey.classList.remove('miss');_enableTeachPress();},600);
  }
}
function _enableTeachPress(){
  _teachPressActive=true;
  teachWhiteKeys.forEach(k=>{k.style.pointerEvents='auto';k.style.cursor='pointer';k.removeEventListener('pointerdown',_handleTeachPress);k.addEventListener('pointerdown',_handleTeachPress);});
}
function _disableTeachPress(){
  _teachPressActive=false;
  teachWhiteKeys.forEach(k=>{k.style.pointerEvents='none';k.style.cursor='default';k.removeEventListener('pointerdown',_handleTeachPress);});
}

function runTeachAnim(animIdx){
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  _disableTeachPress();
  const anim=TEACH_ANIMS[animIdx];
  const{fromIdx,toIdx,steps,type,dir,fromName,toName}=anim;
  const cv=document.getElementById('teachStaffCanvas');if(!cv)return;
  const c=cv.getContext('2d');
  const W=cv.width;
  const lineYs=tcGetLineYs();
  tcClearKeys();
  document.getElementById('playNowBtn').classList.add('hidden-btn');
  document.getElementById('watchAgainBtn').classList.add('hidden-btn');
  showPressPrompt(false);showHintText(false);tcHidePianoArrow();

  const BLINK_DUR=type==='same'?2200:2600,NOTE2_BLINK_END=BLINK_DUR-900;
  const SLIDE_DUR=2200,SAME_TRAVEL=2600,RIPPLE_DUR=500;
  const isDown=toIdx<fromIdx,sign=isDown?-1:1;
  const totalSteps=Math.abs(toIdx-fromIdx)||1;
  let phase=0,phaseStart=null,loopCount=0,jumpFlash=0,lastSoundIdx=-1;
  let stepsDone=0,slideFrom=fromIdx,slideTo=isDown?Math.max(toIdx,fromIdx+sign):Math.min(toIdx,fromIdx+sign);
  let xFRef=(TC_LEFT+TC_RIGHT)/2-56,xTRef=(TC_LEFT+TC_RIGHT)/2+56;

  function segX(done,t){
    if(totalSteps<=1)return xFRef+(xTRef-xFRef)*t;
    const frac=done/totalSteps,frac2=(done+1)/totalSteps;
    return xFRef+(xTRef-xFRef)*(frac+(frac2-frac)*t);
  }

  _teachPressToIdx=toIdx;_teachPressToName=toName;_teachPressDir=dir;
  _teachPressDrawFinal=drawFinalSuccess;

  function frame(ts){
    if(phaseStart===null)phaseStart=ts;
    const elapsed=ts-phaseStart;
    const sC=(TC_LEFT+TC_RIGHT)/2,xF=sC-56,xT=sC+56;
    xFRef=xF;xTRef=xT;
    const yF=tcNoteToY(fromIdx),yTo_=tcNoteToY(toIdx),midLine=TC_STAFF_TOP+4*TC_STEP;
    const note2ColStd=NOTE2_COLOR; // selalu biru seperti di game

    function drawBase(){
      c.clearRect(0,0,W,cv.height);c.fillStyle='#dbeafe';c.fillRect(0,0,W,cv.height);
      lineYs.forEach((y,i)=>{c.beginPath();c.moveTo(TC_LEFT,y);c.lineTo(TC_RIGHT,y);c.strokeStyle=STAFF_LINE_COLOR;c.lineWidth=1.8;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
        c.save();c.font='bold 10px Fredoka One,Arial';c.fillStyle=teachCurrentClef==='F'?'#92400E':KUNCI_G_COLOR;c.globalAlpha=0.72;c.textAlign='left';c.textBaseline='middle';c.fillText(5-i,TC_RIGHT+5,y);c.restore();});
      if(teachCurrentClef==='G'){c.save();c.font='bold 11px Fredoka One,Arial';c.fillStyle='#1E40AF';c.textAlign='left';c.globalAlpha=.85;c.fillText(tr('clefGLabel'),TC_LEFT,TC_STAFF_TOP-8);c.restore();tcDrawTrebleClefSymbol(c,TC_LEFT-44,TC_STAFF_TOP-22,'#1E40AF',0.72);}
      else{c.save();c.font='bold 11px Fredoka One,Arial';c.fillStyle='#92400E';c.textAlign='left';c.globalAlpha=.85;c.fillText(tr('clefFLabel'),TC_LEFT,TC_STAFF_TOP-8);c.restore();tcDrawBassClefSymbol(c,TC_LEFT-36,TC_STAFF_TOP+6,'#92400E',0.72);}
    }

    if(phase===0){
      const inSubB=elapsed>=NOTE2_BLINK_END,subBElapsed=elapsed-NOTE2_BLINK_END;
      drawBase();
      if(type==='same'){
        const n1b=Math.floor(elapsed/320)%2===0;
        c.save();c.globalAlpha=.18;tcDrawNote(c,xT,yTo_,note2ColStd);c.restore();tcLedgerIfNeeded(c,xT,yTo_);
        if(n1b){tcDrawNote(c,xF,yF,NOTE1_COLOR);tcLedgerIfNeeded(c,xF,yF);tcHighlightKey(fromIdx,'orange');}
        else{const kf=Math.min(PIANO_TOTAL_WHITE-1,fromIdx);if(kf<teachWhiteKeys.length)teachWhiteKeys[kf].style.background='';}
        if(inSubB&&subBElapsed>200&&loopCount===0)showHintText(true);
        if(elapsed>=BLINK_DUR){tcClearKeys();phase=5;phaseStart=ts;showHintText(false);playNoteIdx(fromIdx);lastSoundIdx=fromIdx;}
      } else {
        if(!inSubB){
          const n1b=Math.floor(elapsed/320)%2===0;
          c.save();c.globalAlpha=.18;tcDrawNote(c,xT,yTo_,note2ColStd);c.restore();tcLedgerIfNeeded(c,xT,yTo_);
          if(n1b){tcDrawNote(c,xF,yF,NOTE1_COLOR);tcLedgerIfNeeded(c,xF,yF);tcHighlightKey(fromIdx,'orange');}
          else{const kf=Math.min(PIANO_TOTAL_WHITE-1,fromIdx);if(kf<teachWhiteKeys.length)teachWhiteKeys[kf].style.background='';}
        } else {
          const n1b=Math.floor(subBElapsed/280)%2===0;
          c.save();c.globalAlpha=.90;tcDrawNote(c,xT,yTo_,note2ColStd);c.restore();
          tcDrawLabel(c,xT,yTo_,toName,note2ColStd,midLine);tcLedgerIfNeeded(c,xT,yTo_);tcHighlightKey(toIdx,'blue');
          if(n1b){tcDrawNote(c,xF,yF,NOTE1_COLOR);tcLedgerIfNeeded(c,xF,yF);}
          tcDrawLabel(c,xF,yF,fromName,NOTE1_COLOR,midLine);
          if(n1b)tcHighlightKey(fromIdx,'orange');else{const k=Math.min(PIANO_TOTAL_WHITE-1,fromIdx);if(k<teachWhiteKeys.length)teachWhiteKeys[k].style.background='';}
          if(subBElapsed>200&&loopCount===0)showHintText(true);
        }
        if(elapsed>=BLINK_DUR){
          tcClearKeys();phase=1;phaseStart=ts;showHintText(false);
          stepsDone=0;slideFrom=fromIdx;
          slideTo=isDown?Math.max(toIdx,fromIdx+sign):Math.min(toIdx,fromIdx+sign);
          tcHighlightKey(fromIdx,'orange');playNoteIdx(fromIdx);lastSoundIdx=fromIdx;
        }
      }
    } else if(phase===1){
      const noteT=Math.min(1,elapsed/SLIDE_DUR);
      const eased=noteT<0.5?2*noteT*noteT:-1+(4-2*noteT)*noteT;
      drawBase();
      c.save();c.globalAlpha=.22;tcDrawNote(c,xT,yTo_,note2ColStd);c.restore();tcLedgerIfNeeded(c,xT,yTo_);
      const cx_=segX(stepsDone,eased);
      const cy_=tcNoteToY(slideFrom)+(tcNoteToY(slideTo)-tcNoteToY(slideFrom))*eased;
      const curPitch=Math.round(slideFrom+(slideTo-slideFrom)*eased);
      const safePitch=isDown?Math.max(toIdx,Math.min(fromIdx,curPitch)):Math.min(toIdx,Math.max(fromIdx,curPitch));
      if(safePitch!==lastSoundIdx&&eased>0.08&&eased<0.95){lastSoundIdx=safePitch;playNoteIdx(safePitch);}
      const _slideIdx=Math.max(0,Math.min(PIANO_TOTAL_WHITE-1,eased<0.5?slideFrom:slideTo));
      const curName=PIANO_WHITE_SOLFEGE[_slideIdx]||'';
      tcDrawNote(c,cx_,cy_,NOTE1_COLOR);tcDrawLabel(c,cx_,cy_,curName,NOTE1_COLOR,midLine);
      tcLedgerIfNeeded(c,cx_,cy_);
      const isLastSeg=(stepsDone>=totalSteps-1);
      tcClearKeys();
      if(eased<0.5)tcHighlightKey(slideFrom,'orange');
      else tcHighlightKey(slideTo,'orange');
      if(noteT>=1){
        if(isLastSeg){phase=3;phaseStart=ts;jumpFlash=1;lastSoundIdx=-1;tcClearKeys();tcHighlightKey(toIdx,'blue');playNoteIdx(toIdx);}
        else{stepsDone++;slideFrom=slideTo;const nextTo=isDown?Math.max(toIdx,slideFrom+sign):Math.min(toIdx,slideFrom+sign);slideTo=nextTo;phaseStart=ts;lastSoundIdx=slideFrom;tcHighlightKey(slideFrom,'orange');playNoteIdx(slideFrom);}
      }
    } else if(phase===3){
      jumpFlash=Math.max(0,1-(elapsed/450));drawBase();
      if(jumpFlash>0){c.save();c.globalAlpha=jumpFlash;c.beginPath();c.ellipse(xT,yTo_,TC_NOTE_RX+8+jumpFlash*16,TC_NOTE_RY+5+jumpFlash*12,0,0,Math.PI*2);c.strokeStyle='#e8b030';c.lineWidth=3+jumpFlash*3;c.stroke();c.restore();}
      if(elapsed>300){const ca=Math.min(1,(elapsed-300)/200);c.save();c.globalAlpha=ca*.42;c.strokeStyle=NOTE2_COLOR;c.lineWidth=1.8;c.setLineDash([5,4]);c.beginPath();c.moveTo(xT,yTo_+TC_NOTE_RY+6);c.lineTo(xT,cv.height-6);c.stroke();c.setLineDash([]);c.globalAlpha=ca*.5;c.fillStyle=NOTE2_COLOR;c.beginPath();c.moveTo(xT,cv.height-2);c.lineTo(xT-6,cv.height-12);c.lineTo(xT+6,cv.height-12);c.closePath();c.fill();c.restore();}
      tcDrawNote(c,xT,yTo_,NOTE2_COLOR);tcLedgerIfNeeded(c,xT,yTo_);
      tcDrawDirectionLabel(c,dir,xT,yTo_,undefined,[yF]);tcDrawLabel(c,xT,yTo_,toName,NOTE2_COLOR,midLine);
      tcHighlightKey(toIdx,'blue');
      if(elapsed>850){
        if(loopCount<1){
          loopCount++;
          setTimeout(()=>{tcClearKeys();showHintText(false);phase=0;phaseStart=null;lastSoundIdx=-1;stepsDone=0;slideFrom=fromIdx;slideTo=isDown?Math.max(toIdx,fromIdx+sign):Math.min(toIdx,fromIdx+sign);},450);
        } else {
          phase=4;phaseStart=ts;
          showPressPrompt(true,type==='same'?'Tuts yang sama! Tekan lagi! 🎹':'🎹 Tekan tuts note yang biru! 🎵');
          tcShowPianoArrow(fromIdx,dir,toIdx);_enableTeachPress();teachAnimRAF=requestAnimationFrame(frame);return;
        }
      }
    } else if(phase===4){
      const kb=Math.floor(elapsed/380)%2===0;drawBase();
      tcDrawNote(c,xT,yTo_,NOTE2_COLOR);tcDrawLabel(c,xT,yTo_,toName,NOTE2_COLOR,midLine);tcLedgerIfNeeded(c,xT,yTo_);
      tcDrawConnector(c,xT,yTo_,NOTE2_COLOR);tcDrawDirectionLabel(c,dir,xT,yTo_,undefined,[yF]);
      const _maxK=PIANO_TOTAL_WHITE-1;
      if(kb)tcHighlightKey(toIdx,'blue');else{const k=Math.min(_maxK,toIdx);if(k<teachWhiteKeys.length)teachWhiteKeys[k].style.background='';}
      if(!kb){const fk=Math.min(_maxK,fromIdx);if(fk<teachWhiteKeys.length&&fk!==Math.min(_maxK,toIdx))tcHighlightKey(fromIdx,'orange');}
      else{const fk=Math.min(_maxK,fromIdx);if(fk<teachWhiteKeys.length&&fk!==Math.min(_maxK,toIdx))teachWhiteKeys[fk].style.background='';}
    } else if(phase===5){
      drawBase();
      if(elapsed<SAME_TRAVEL){
        const tT=Math.min(1,elapsed/SAME_TRAVEL),e2=tT<0.5?2*tT*tT:-1+(4-2*tT)*tT;
        const cx=xF+(xT-xF)*e2;
        tcDrawNote(c,cx,yF,NOTE1_COLOR);tcLedgerIfNeeded(c,cx,yF);
        if(e2>0.5)tcHighlightKey(toIdx,'blue');else tcHighlightKey(fromIdx,'orange');
      } else if(elapsed<SAME_TRAVEL+RIPPLE_DUR){
        const rp=Math.min(1,(elapsed-SAME_TRAVEL)/RIPPLE_DUR);
        const ripR1=rp*24,ripR2=Math.max(0,rp*24-8);
        tcDrawNote(c,xT,yTo_,NOTE2_COLOR);tcLedgerIfNeeded(c,xT,yTo_);
        tcDrawLabel(c,xT,yTo_,toName,NOTE2_COLOR,midLine);tcDrawDirectionLabel(c,'same',xT,yTo_,rp);
        c.save();c.strokeStyle='#e8b030';c.globalAlpha=(1-rp)*.7;c.lineWidth=2+rp*2;
        if(ripR1>0){c.beginPath();c.arc(xT,yTo_,TC_NOTE_RX+ripR1,0,Math.PI*2);c.stroke();}
        if(ripR2>0){c.globalAlpha=(1-rp)*.4;c.beginPath();c.arc(xT,yTo_,TC_NOTE_RX+ripR2,0,Math.PI*2);c.stroke();}
        c.restore();tcHighlightKey(toIdx,'blue');
      } else {
        tcDrawNote(c,xT,yTo_,NOTE2_COLOR);tcLedgerIfNeeded(c,xT,yTo_);
        tcDrawLabel(c,xT,yTo_,toName,NOTE2_COLOR,midLine);tcDrawDirectionLabel(c,'same',xT,yTo_);
        tcDrawConnector(c,xT,yTo_,NOTE2_COLOR);
        tcHighlightKey(toIdx,'blue');
        if(elapsed>SAME_TRAVEL+RIPPLE_DUR+700){
          if(loopCount<1){
            loopCount++;setTimeout(()=>{tcClearKeys();phase=0;phaseStart=null;lastSoundIdx=-1;},400);
          } else {
            phase=4;phaseStart=ts;
            showPressPrompt(true,'Tuts yang sama! Tekan lagi! 🎹');
            tcShowPianoArrow(fromIdx,'same',toIdx);_enableTeachPress();teachAnimRAF=requestAnimationFrame(frame);return;
          }
        }
      }
    }
    teachAnimRAF=requestAnimationFrame(frame);
  }
  teachAnimRAF=requestAnimationFrame(frame);
}

function updateProgDots(){
  const wrap=document.getElementById('progDots');if(!wrap)return;
  wrap.innerHTML='';
  TEACH_ANIMS.forEach((_,i)=>{
    const d=document.createElement('div');d.classList.add('prog-dot');
    if(i===teachIdx)d.classList.add('active');
    else if(i<teachIdx)d.classList.add('done');
    wrap.appendChild(d);
  });
}
function switchTeachClef(clef){
  teachCurrentClef=clef;
  teachCurrentClefTab=clef;
  // Auto-scroll teach piano ke posisi relevant
  const scrollTarget = clef==='F' ? 7 : MIDDLE_C_IDX; // F: G3=8, G: C4=11
  const teachWrap = document.getElementById('teachPiano');
  if(teachWrap && teachWrap.parentElement){
    const wp = teachWrap.parentElement;
    const key = teachWhiteKeys[scrollTarget];
    if(key) smoothScrollTo(wp, Math.max(0, key.offsetLeft - wp.offsetWidth/3), 600);
  }
  TEACH_ANIMS=buildTeachAnims(clef);
  // Update tab button styles
  const btnG=document.getElementById('tabBtnG');
  const btnF=document.getElementById('tabBtnF');
  if(btnG&&btnF){
    if(clef==='G'){
      btnG.style.background='linear-gradient(135deg,#1E40AF,#2563EB)';btnG.style.color='#fff';
      btnF.style.background='rgba(255,255,255,.22)';btnF.style.color='rgba(255,255,255,.75)';
    } else {
      btnF.style.background='linear-gradient(135deg,#92400E,#78350F)';btnF.style.color='#fff';
      btnG.style.background='rgba(255,255,255,.22)';btnG.style.color='rgba(255,255,255,.75)';
    }
  }
  // Update piano labels based on clef
  buildTeachPiano();
  showTeachLesson(0);
}
function showTeachLesson(idx){
  teachIdx=idx;
  const anim=TEACH_ANIMS[idx];
  document.getElementById('animCounter').textContent=`Lesson ${idx+1} dari ${TEACH_ANIMS.length}`;
  document.getElementById('animTitle').textContent=anim.title;
  document.getElementById('teachPrev').style.opacity=idx===0?'0.35':'1';
  document.getElementById('teachPrev').style.pointerEvents=idx===0?'none':'auto';
  document.getElementById('teachNext').textContent='▶';
  updateProgDots();
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  tcClearKeys();
  buildTeachPiano();
  setTimeout(()=>scrollTeachPianoToKey(anim.fromIdx, anim.toIdx),80);
  tcHighlightKey(anim.fromIdx,'orange');
  runTeachAnim(idx);
}
function teachNext(){
  if(teachIdx<TEACH_ANIMS.length-1){showTeachLesson(teachIdx+1);}
  else{initGame(1);}
}
function teachPrev(){if(teachIdx>0)showTeachLesson(teachIdx-1);}
function watchAgain(){showTeachLesson(teachIdx);}
function backToStart(){
  if(teachMicActive) stopTeachMic();
  if(teachAnimRAF){cancelAnimationFrame(teachAnimRAF);teachAnimRAF=null;}
  tcClearKeys();
  document.getElementById('teachScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.remove('hidden');
  startBgMusic();
}
// Find the teach lesson most relevant to current question's movement
function getRelevantLesson(){
  if(!ACTIVE_PAIRS[currentQ])return 0;
  const p=ACTIVE_PAIRS[currentQ];
  const diff=p.targetIdx-p.startIdx;
  // Match by direction and steps to TEACH_ANIMS
  for(let i=0;i<TEACH_ANIMS.length;i++){
    const a=TEACH_ANIMS[i];
    const aDiff=a.toIdx-a.fromIdx;
    // Match same direction and same step count
    if(diff===0&&a.type==='same')return i;
    if(diff!==0&&Math.sign(diff)===Math.sign(aDiff)&&Math.abs(diff)===Math.abs(aDiff))return i;
  }
  // Fallback: match direction only
  for(let i=0;i<TEACH_ANIMS.length;i++){
    const a=TEACH_ANIMS[i];
    const aDiff=a.toIdx-a.fromIdx;
    if(diff===0&&a.type==='same')return i;
    if(diff>0&&aDiff>0)return i;
    if(diff<0&&aDiff<0)return i;
  }
  return 0;
}
function showTeachScreenContextual(){
  const lessonIdx=getRelevantLesson();
  showTeachScreen(lessonIdx);
}
function showTeachScreen(startLesson){
  if(animRAF){cancelAnimationFrame(animRAF);animRAF=null;}
  if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
  stopQTimer();
  stopBgMusic();
  // Stop game mic jika aktif, tapi jangan hide — teach punya mic sendiri
  if(micActive) stopMic();
  hideMicBtn(); // sembunyikan game mic button
  // Reset teach mic button state
  if(teachMicActive) stopTeachMic();
  document.body.classList.remove('game-active');
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('scoreScreen').classList.add('hidden');
  document.getElementById('scoreScreen').style.opacity='0';
  document.getElementById('scoreScreen').style.pointerEvents='none';
  document.getElementById('teachScreen').classList.remove('hidden');
  // Reset to G clef by default when opening teach screen
  if(typeof startLesson!=='number'){
    teachCurrentClef='G';TEACH_ANIMS=buildTeachAnims('G');
    setTimeout(()=>switchTeachClef('G'),50);
  }
  teachIdx=0;showTeachLesson(typeof startLesson==='number'?startLesson:0);
}


// ══ END: TEACH SCREEN ══


// ══ SECTION: REPORT WA ══
// ══════════════════════ REPORT KE GURU ══════════════════════
// Tidak ada nomor WA hardcode — share via Web Share API (native share sheet)
// Fallback: copy teks ke clipboard

function fmtDuration(sec){
  const m = Math.floor(sec/60), s = sec%60;
  return m > 0 ? m+'m '+s+'d' : s+'d';
}

function fmtReward(n){
  return '🏅'.repeat(n) + (n<3 ? '○'.repeat(3-n) : '');
}

function buildReportLines(){
  const cfg = CFG;
  const now = new Date();
  const tgl = now.getDate()+'/'+(now.getMonth()+1)+'/'+now.getFullYear();
  const jam = now.getHours().toString().padStart(2,'0')+':'+now.getMinutes().toString().padStart(2,'0');
  const dur = sessionStatsDuration();
  const lines = [];

  lines.push('🎹 *'+tr('reportHeader')+'*');
  lines.push(tr('reportSong')+': *'+cfg.title+'*');
  lines.push(tr('reportDate')+': '+tgl+' '+tr('reportAt')+' '+jam);
  lines.push(tr('reportDuration')+': *'+fmtDuration(dur)+'*');
  lines.push('');
  lines.push('📊 *'+tr('reportPerLevel')+'*');

  [1,2,3].forEach(lv=>{
    const ld = sessionStats.levelData[lv];
    if(!ld) return;
    const lvDur = ld.endTime ? Math.round((ld.endTime-ld.startTime)/1000) : 0;
    const pct = ld.totalQuestions > 0 ? Math.round(ld.firstTryCorrect/ld.totalQuestions*100) : 0;
    lines.push('▶ '+tr('levelLabel')+' '+lv+' '+fmtReward(ld.rewards));
    lines.push('  ✅ '+tr('reportCorrect')+': '+ld.firstTryCorrect+'/'+ld.totalQuestions+' ('+pct+'%)');
    lines.push('  🔄 '+tr('reportRetry')+': '+ld.retryCount+'x  ⏱ '+fmtDuration(lvDur));
  });

  const allRetries = Object.entries(sessionStats.noteRetryMap)
    .filter(([k,v])=>v>0)
    .sort((a,b)=>b[1]-a[1]);

  if(allRetries.length > 0){
    lines.push('');
    lines.push('🔄 *'+tr('reportNeedPractice')+'*');
    allRetries.forEach(([key,count])=>{
      const [name,clef] = key.split('_');
      const clefLabel = clef==='F' ? tr('clefFLabel') : tr('clefGLabel');
      const bar = '█'.repeat(Math.min(count,10)) + '░'.repeat(Math.max(0,10-count));
      lines.push('  '+name.charAt(0).toUpperCase()+name.slice(1)+
        ' ['+clefLabel+'] — '+count+'x   '+bar);
    });
  } else {
    lines.push('');
    lines.push('✨ '+tr('reportPerfect'));
  }

  lines.push('');
  lines.push('_'+tr('reportFooter')+'_');
  return lines;
}

function buildReportHTML(){
  const cfg = CFG;
  const now = new Date();
  const tgl = now.getDate()+'/'+(now.getMonth()+1)+'/'+now.getFullYear();
  const jam = now.getHours().toString().padStart(2,'0')+':'+now.getMinutes().toString().padStart(2,'0');
  const dur = sessionStatsDuration();

  const allRetries = Object.entries(sessionStats.noteRetryMap)
    .filter(([k,v])=>v>0)
    .sort((a,b)=>b[1]-a[1]);
  const maxRetry = allRetries.length > 0 ? allRetries[0][1] : 1;

  let html = '<div style="font-size:12px;color:#333;line-height:1.6;">';
  html += '<b style="font-size:14px;">'+cfg.title+'</b><br>';
  html += tgl+' '+jam+' · '+tr('reportDuration')+': <b>'+fmtDuration(dur)+'</b><br><br>';

  html += '<table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:10px;">';
  html += '<tr style="background:#f0f9ff;"><th style="padding:4px;text-align:left;">'+tr('levelLabel')+'</th><th>'+tr('reportReward')+'</th><th>'+tr('reportCorrect')+'</th><th>'+tr('reportRetry')+'</th><th>'+tr('reportDuration')+'</th></tr>';
  [1,2,3].forEach(lv=>{
    const ld = sessionStats.levelData[lv];
    if(!ld) return;
    const lvDur = ld.endTime ? Math.round((ld.endTime-ld.startTime)/1000) : 0;
    const pct = ld.totalQuestions>0 ? Math.round(ld.firstTryCorrect/ld.totalQuestions*100) : 0;
    html += '<tr style="border-bottom:1px solid #e5e7eb;">';
    html += '<td style="padding:4px;">'+tr('levelLabel')+' '+lv+'</td>';
    html += '<td style="text-align:center;">'+fmtReward(ld.rewards)+'</td>';
    html += '<td style="text-align:center;">'+ld.firstTryCorrect+'/'+ld.totalQuestions+' ('+pct+'%)</td>';
    html += '<td style="text-align:center;">'+ld.retryCount+'x</td>';
    html += '<td style="text-align:center;">'+fmtDuration(lvDur)+'</td>';
    html += '</tr>';
  });
  html += '</table>';

  if(allRetries.length > 0){
    html += '<b style="font-size:12px;">🔄 '+tr('reportNeedPractice')+':</b><br>';
    html += '<div style="margin-top:6px;">';
    allRetries.forEach(([key,count])=>{
      const [name,clef] = key.split('_');
      const clefLabel = clef==='F'?tr('clefFLabel'):tr('clefGLabel');
      const pct = Math.round(count/maxRetry*100);
      const barColor = clef==='F' ? '#B45309' : '#2563EB';
      html += '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">';
      html += '<span style="min-width:44px;font-weight:600;font-size:12px;">'+
        name.charAt(0).toUpperCase()+name.slice(1)+'</span>';
      html += '<span style="font-size:10px;color:#6b7280;min-width:48px;">'+clefLabel+'</span>';
      html += '<div style="flex:1;background:#e5e7eb;border-radius:4px;height:14px;position:relative;">';
      html += '<div style="background:'+barColor+';width:'+pct+'%;height:100%;border-radius:4px;"></div>';
      html += '</div>';
      html += '<span style="font-weight:700;font-size:12px;min-width:24px;text-align:right;">'+count+'x</span>';
      html += '</div>';
    });
    html += '</div>';
  } else {
    html += '<div style="color:#16a34a;font-weight:600;">✨ '+tr('reportPerfect')+'</div>';
  }

  html += '</div>';
  return html;
}

function openReportModal(){
  document.getElementById('reportModal').classList.remove('hidden');
  document.getElementById('reportPreview').innerHTML = buildReportHTML();
}

function closeReportModal(){
  document.getElementById('reportModal').classList.add('hidden');
}

async function shareReport(){
  const lines = buildReportLines();
  const text = lines.join('\n');
  const btn = document.getElementById('reportShareBtn');

  // Web Share API — native share sheet (WA, Email, Telegram, dll)
  if(navigator.share){
    try{
      await navigator.share({
        title: '🎹 Laporan Latihan Piano — '+CFG.title,
        text:  text,
      });
      // Share berhasil — tidak perlu feedback tambahan
      return;
    } catch(e){
      // User cancel atau error → fallback ke copy
      if(e.name === 'AbortError') return; // user sengaja cancel, tidak perlu apa-apa
    }
  }

  // Fallback: copy ke clipboard
  try{
    await navigator.clipboard.writeText(text);
    _showShareFeedback(btn, '✅ '+tr('shareCopied'));
  } catch(e){
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);'+
      'width:80vw;max-width:360px;height:180px;z-index:99999;border-radius:12px;'+
      'padding:12px;font-size:13px;font-family:monospace;border:2px solid #22C55E;';
    document.body.appendChild(ta);
    ta.focus();ta.select();
    _showShareFeedback(btn, '📋 '+tr('shareCopyManual'));
    setTimeout(()=>{ if(ta.parentNode) ta.parentNode.removeChild(ta); }, 8000);
  }
}

function _showShareFeedback(btn, msg){
  if(!btn) return;
  const orig = btn.innerHTML;
  btn.innerHTML = msg;
  btn.style.background = 'linear-gradient(135deg,#22C55E,#15803D)';
  btn.style.boxShadow  = '0 4px 0 #166534';
  btn.disabled = true;
  setTimeout(()=>{
    btn.innerHTML = orig;
    btn.style.background = '';
    btn.style.boxShadow  = '';
    btn.disabled = false;
  }, 3000);
}

// ══ END: REPORT WA ══


// ══ SECTION: CERTIFICATE ══
// ══════════════════════ CERT MODAL ══════════════════════
function openCertModal(){
  _certStudentName='';
  const box=document.getElementById('certModalBox');box.classList.remove('thankyou');
  document.getElementById('certModalTitle').textContent=tr('certTitle');
  document.getElementById('certModalSub').style.display='';
  document.getElementById('certModalBtns').style.display='';
  document.getElementById('certNameInput').value='';
  document.getElementById('certModal').classList.remove('hidden');
  setTimeout(()=>document.getElementById('certNameInput').focus(),200);
}
function closeCertModal(){document.getElementById('certModal').classList.add('hidden');}
function submitCertName(){
  const name=document.getElementById('certNameInput').value.trim();
  _certStudentName=name;
  const box=document.getElementById('certModalBox');box.classList.add('thankyou');
  setTimeout(()=>{closeCertModal();generateCertificate();},900);
}

function generateCertificate(){
  const c=document.createElement('canvas');
  const W=520,H=820;c.width=W;c.height=H;
  const g=c.getContext('2d');
  // Bakery warm background
  const bgGrad=g.createLinearGradient(0,0,0,H);
  bgGrad.addColorStop(0,'#E0F2FE');bgGrad.addColorStop(0.4,'#BAE6FD');bgGrad.addColorStop(1,'#7DD3FC');
  g.fillStyle=bgGrad;g.fillRect(0,0,W,H);
  // Polka-dot bakery pattern overlay
  g.save();g.globalAlpha=0.035;
  for(let px=22;px<W;px+=38){for(let py=22;py<H;py+=38){
    g.beginPath();g.arc(px,py,7,0,Math.PI*2);g.fillStyle='#0EA5E9';g.fill();
  }}g.restore();
  // Outer frame - candy stripe colors
  g.strokeStyle='#0EA5E9';g.lineWidth=9;g.strokeRect(14,14,W-28,H-28);
  g.strokeStyle='#38BDF8';g.lineWidth=3;g.strokeRect(22,22,W-44,H-44);
  g.strokeStyle='#67E8F9';g.lineWidth=1.5;g.strokeRect(29,29,W-58,H-58);
  // Rainbow header strip
  const hStrip=g.createLinearGradient(0,0,W,0);
  hStrip.addColorStop(0,'#0284C7');hStrip.addColorStop(0.2,'#0EA5E9');
  hStrip.addColorStop(0.4,'#38BDF8');hStrip.addColorStop(0.6,'#22C55E');
  hStrip.addColorStop(0.8,'#67E8F9');hStrip.addColorStop(1,'#3B82F6');
  g.fillStyle=hStrip;g.fillRect(30,30,W-60,10);
  // Sprinkle row sesuai tema
  const _certDecoMap={ocean:['🐚','🌊','🐠','🦀','🐬'],forest:['🌿','🍃','🦋','🌸','🌺'],bakery:['🍞','🥐','🧁','🎂','🍰'],savanna:['🌿','🦒','🌳','🐘','🌅'],night:['⭐','🌙','✨','💫','🌟']};
  // Tema tidak dikenal → netral musik
  const _certDeco=_certDecoMap[CFG.theme]||['🎵','🎶','🎹','🎼','🎸'];
  _certDeco.forEach((em,i)=>{
    g.font='24px serif';g.globalAlpha=0.50;g.textAlign='center';g.fillText(em,66+i*98,62);
  });g.globalAlpha=1;
  // Big bread emoji
  g.font='80px serif';g.textAlign='center';g.fillText('🎹',W/2,118);
  // Title gradient
  g.font='bold 40px Fredoka One,Arial';
  const titleGrad=g.createLinearGradient(W/2-160,0,W/2+160,0);
  titleGrad.addColorStop(0,'#0284C7');titleGrad.addColorStop(0.5,'#0EA5E9');titleGrad.addColorStop(1,'#38BDF8');
  g.fillStyle=titleGrad;g.textAlign='center';g.fillText(CFG.title,W/2,168);
  // Certificate label
  g.font='bold 15px Fredoka One,Arial';g.fillStyle='rgba(7,89,133,.55)';
  g.fillText(tr('certAchievement'),W/2,196);
  // Divider
  const divGrad=g.createLinearGradient(80,0,W-80,0);
  divGrad.addColorStop(0,'rgba(14,165,233,0)');divGrad.addColorStop(0.3,'#0EA5E9');
  divGrad.addColorStop(0.7,'#0EA5E9');divGrad.addColorStop(1,'rgba(14,165,233,0)');
  g.strokeStyle=divGrad;g.lineWidth=1.5;g.beginPath();g.moveTo(80,212);g.lineTo(W-80,212);g.stroke();
  g.font='bold 14px Fredoka One,Arial';g.fillStyle='rgba(7,89,133,.60)';g.fillText(tr('certGivenTo'),W/2,238);
  // Student name
  if(_certStudentName){
    g.font='bold 30px Fredoka One,Arial';
    const nameGrad=g.createLinearGradient(W/2-130,0,W/2+130,0);
    nameGrad.addColorStop(0,'#0284C7');nameGrad.addColorStop(1,'#0EA5E9');
    g.fillStyle=nameGrad;g.textAlign='center';g.fillText(_certStudentName,W/2,278);
    g.strokeStyle='rgba(14,165,233,.45)';g.lineWidth=1.5;
    const nw=Math.min(g.measureText(_certStudentName).width+40,W-120);
    g.beginPath();g.moveTo(W/2-nw/2,286);g.lineTo(W/2+nw/2,286);g.stroke();
  } else {
    g.strokeStyle='rgba(249,115,22,.4)';g.lineWidth=1.8;
    g.beginPath();g.moveTo(140,278);g.lineTo(W-140,278);g.stroke();
    g.font='bold 14px Fredoka One,Arial';g.fillStyle='rgba(249,115,22,.42)';g.fillText('Nama Murid',W/2,272);
  }
  g.font='bold 16px Fredoka One,Arial';g.fillStyle='#0369A1';g.textAlign='center';
  g.fillText(tr('certCompleted')+' '+LESSON_THEME,W/2,322);
  g.font='bold 22px Fredoka One,Arial';
  const songGrad=g.createLinearGradient(W/2-140,0,W/2+140,0);
  songGrad.addColorStop(0,'#0284C7');songGrad.addColorStop(1,'#0EA5E9');
  g.fillStyle=songGrad;g.fillText('"'+CFG.title+'"',W/2,352);
  g.font='bold 13px Fredoka One,Arial';g.fillStyle='#0369A1';
  const clefStr=FEAT_DUAL_CLEF?'Treble & Bass Clef':'Treble Clef';
  g.fillText((CFG.subtitle||'')+'  \u00B7  Level '+currentLevel+'  \u00B7  '+clefStr,W/2,376);
  // Reward row
  const rw=calcReward(firstTryCorrect);
  g.font='48px serif';g.textAlign='center';
  const rwSpacing=62;
  for(let r=0;r<3;r++){g.globalAlpha=r<rw?1.0:0.12;g.fillText('\uD83C\uDFC5',W/2+(r-1)*rwSpacing,430);}
  g.globalAlpha=1;
  g.font='bold 14px Fredoka One,Arial';
  g.fillStyle=rw===3?'#22C55E':rw===2?'#F97316':'#92400E';
  g.fillText(REWARD_COMMENTS[rw],W/2,454);
  // Stats box
  g.save();g.shadowColor='rgba(249,115,22,.12)';g.shadowBlur=18;g.shadowOffsetY=4;
  roundRectFill(g,60,468,W-120,122,18,'rgba(255,253,245,.95)');g.restore();
  const statStripe=g.createLinearGradient(60,0,W-60,0);
  statStripe.addColorStop(0,'#0284C7');statStripe.addColorStop(0.25,'#0EA5E9');
  statStripe.addColorStop(0.5,'#22C55E');statStripe.addColorStop(0.75,'#38BDF8');
  statStripe.addColorStop(1,'#67E8F9');
  roundRectFill(g,60,468,W-120,8,18,null,statStripe);
  g.strokeStyle='rgba(249,115,22,.22)';g.lineWidth=1.5;roundRectStroke(g,60,468,W-120,122,18);
  g.textAlign='center';
  roundRectFill(g,78,484,175,92,12,'rgba(14,165,233,.08)');
  g.strokeStyle='rgba(14,165,233,.25)';g.lineWidth=1;roundRectStroke(g,78,484,175,92,12);
  g.font='bold 40px Fredoka One,Arial';g.fillStyle='#0EA5E9';g.fillText(String(firstTryCorrect),78+87,526);
  g.font='bold 12px Fredoka One,Arial';g.fillStyle='#0369A1';g.fillText('\u2B50 Benar Langsung',78+87,544);
  g.font='bold 10px Nunito,Arial';g.fillStyle='#0369A1';g.fillText('dari '+TOTAL_QUESTIONS+' soal',78+87,558);
  const rx=W-78-175;
  roundRectFill(g,rx,484,175,92,12,'rgba(59,130,246,.08)');
  g.strokeStyle='rgba(59,130,246,.22)';g.lineWidth=1;roundRectStroke(g,rx,484,175,92,12);
  g.font='bold 40px Fredoka One,Arial';g.fillStyle='#3B82F6';g.fillText(String(retryCount),rx+87,526);
  g.font='bold 12px Fredoka One,Arial';g.fillStyle='#1E40AF';g.fillText('\uD83D\uDD04 Jumlah Retry',rx+87,544);
  g.font='bold 10px Nunito,Arial';g.fillStyle='#1E40AF';g.fillText('kali coba ulang',rx+87,558);
  // Note stats
  g.font='bold 13px Fredoka One,Arial';g.textAlign='center';g.fillStyle='#0369A1';
  g.fillText('\uD83C\uDFB5 Jawaban per Solmisasi',W/2,614);
  const noteStats=['do','re','mi','fa','sol'];
  let statY=634;const statsPerRow=3;
  for(let row=0;row<Math.ceil(noteStats.length/statsPerRow);row++){
    const si2=row*statsPerRow,ei2=Math.min(si2+statsPerRow,noteStats.length);
    let statLine='';
    for(let j=si2;j<ei2;j++){
      const note=noteStats[j];const count=noteAnswerCount[note]||0;
      statLine+=note.charAt(0).toUpperCase()+note.slice(1)+': '+count;
      if(j<ei2-1)statLine+='  \u00B7  ';
    }
    g.font='bold 12px Fredoka One,Arial';g.fillStyle='#0369A1';g.fillText(statLine,W/2,statY);statY+=18;
  }
  const now=new Date();const pad=n=>String(n).padStart(2,'0');
  const days=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const months=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  g.textAlign='center';g.font='bold 13px Fredoka One,Arial';g.fillStyle='#0369A1';
  g.fillText(days[now.getDay()]+', '+now.getDate()+' '+months[now.getMonth()]+' '+now.getFullYear(),W/2,698);
  // Stamp seal
  const sx=W-108,sy=736,sr=46;
  g.save();g.beginPath();g.arc(sx,sy,sr,0,Math.PI*2);
  g.fillStyle='rgba(14,165,233,.10)';g.fill();
  g.strokeStyle='#0EA5E9';g.lineWidth=2.5;g.stroke();
  g.beginPath();g.arc(sx,sy,sr-7,0,Math.PI*2);g.strokeStyle='rgba(14,165,233,.35)';g.lineWidth=1;g.stroke();
  g.font='bold 10px Fredoka One,Arial';g.fillStyle='#0EA5E9';g.textAlign='center';g.textBaseline='middle';
  g.fillText('MyKey',sx,sy-4);g.fillText('Music Labs',sx,sy+8);g.fillText('LULUS',sx,sy-18);g.restore();
  // Footer
  g.font='bold 12px Fredoka One,Arial';g.fillStyle='rgba(146,64,14,.45)';g.textAlign='center';
  g.fillText('mykey music labs  \u00B7  '+CFG.title+'  \u00B7  '+tr('certFooter').split('·').pop().trim(),W/2,H-28);
  // Bottom deco row sesuai tema
  const _footDecoMap={ocean:['🌊','🎵','🐚','🎶','🐠','🎵','🦀','🎶'],forest:['🌿','🎵','🍃','🎶','🦋','🎵','🌺','🎶'],bakery:['🍞','🎵','🥐','🎶','🧁','🎵','🎂','🎶'],savanna:['🌿','🎵','🦒','🎶','🌳','🎵','🐘','🎶'],night:['⭐','🎵','🌙','🎶','✨','🎵','💫','🎶']};
  // Tema tidak dikenal → netral musik
  const _footDeco=_footDecoMap[CFG.theme]||['🎵','🎶','🎹','🎵','🎼','🎶','🎸','🎵'];
  _footDeco.forEach((t,i)=>{g.globalAlpha=0.65;g.fillText(t,62+i*50,H-56);});
  g.globalAlpha=1;
  // Download
  const safeId=(CFG.id||'game').replace(/[^a-z0-9]/gi,'_');
  const fn='Certificate_'+safeId+'_Lv'+currentLevel+'_'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'.png';
  const link=document.createElement('a');link.download=fn;link.href=c.toDataURL('image/png');link.click();
}
function roundRectFill(g,x,y,w,h,r,fill,gradient){
  g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  if(fill!==null&&fill!==undefined){g.fillStyle=gradient||fill;g.fill();}
}
function roundRectStroke(g,x,y,w,h,r){
  g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();g.stroke();
}

// ══ END: CERTIFICATE ══


// ══ SECTION: I18N ══
// ══════════════════════ INIT UI FROM CONFIG ══════════════════════

function tr(key){
  // Get translated string from CFG.i18n[currentLang] or fallback to i18n.id
  const i18n = CFG.i18n || {};
  const langData = i18n[currentLang] || i18n['id'] || {};
  return langData[key] !== undefined ? langData[key] : (i18n['id']||{})[key] || key;
}

function setLang(lang){
  currentLang = lang;
  localStorage.setItem('aya_lang', lang);
  const btnId = document.getElementById('btnLangId');
  const btnEn = document.getElementById('btnLangEn');
  if(btnId) btnId.classList.toggle('active', lang==='id');
  if(btnEn) btnEn.classList.toggle('active', lang==='en');
  applyI18n();
}

function setNoteLabel(mode){
  currentNoteLabel = mode;
  localStorage.setItem('aya_notelabel', mode);
  // Update toggle buttons
  const btnS = document.getElementById('btnLabelSolfege');
  const btnA = document.getElementById('btnLabelAbc');
  if(btnS) btnS.classList.toggle('active', mode==='solfege');
  if(btnA) btnA.classList.toggle('active', mode==='abc');
  // Rebuild piano labels
  if(typeof refreshPianoLabels === 'function') refreshPianoLabels();
  if(typeof buildTeachPiano === 'function') buildTeachPiano();
  // Update header chips
  const chipsEl = document.getElementById('headerChips');
  if(chipsEl){
    chipsEl.innerHTML='';
    const uniqueNames=[...new Set(CFG.sequence.map(n=>n.name))];
    uniqueNames.forEach(name=>{
      const chip=document.createElement('div');
      chip.className='note-chip';
      chip.textContent=solfegeToLabel(name);
      chipsEl.appendChild(chip);
    });
  }
}

function applyI18n(){
  // ── Start screen ───────────────────────────────────────────────────────
  const htag=document.getElementById('headerTagline');
  if(htag) htag.innerHTML=tr('tagline')||(CFG.i18n&&CFG.i18n.id&&CFG.i18n.id.tagline)||'';

  const sct=document.getElementById('startCardTitle');
  if(sct) sct.textContent=tr('startCardTitle')||CFG.startCardTitle||'';

  const ths=document.getElementById('teachHeaderSub');
  if(ths) ths.textContent=tr('subtitle')||CFG.subtitle||'';

  const hclef=document.getElementById('headerClef');
  if(hclef) hclef.textContent=tr('headerClef')||CFG.headerClef||'';

  // Level buttons pada start screen
  const lv1Btn=document.querySelector('.lv-btn.lv1');
  if(lv1Btn) lv1Btn.innerHTML='▶ '+tr('levelLabel')+' 1';
  updateLv2Lock(); // re-render lv2+lv3 dengan bahasa yang benar

  // Tombol Belajar di start screen
  const btnTeach=document.querySelector('.btn.btn-teach:not(#teachAgainBtn)');
  if(btnTeach) btnTeach.innerHTML=tr('btnTeach');

  // ── Teach screen ────────────────────────────────────────────────────────
  const btnTeachAgain=document.getElementById('teachAgainBtn');
  if(btnTeachAgain) btnTeachAgain.innerHTML=tr('btnTeachAgain');

  const backBtn=document.querySelector('.back-btn');
  if(backBtn) backBtn.innerHTML=tr('btnBackLearn');

  const teachTitle=document.querySelector('.teach-header-title');
  if(teachTitle) teachTitle.innerHTML=tr('teachHeaderTitle');

  const teachPrompt=document.getElementById('teachPressPrompt');
  if(teachPrompt) teachPrompt.innerHTML=tr('teachPressPrompt');

  // Tab Kunci G / F di teach screen
  const tabG=document.getElementById('tabBtnG');
  if(tabG) tabG.innerHTML='\u{1D11E} '+tr('clefGLabel');
  const tabF=document.getElementById('tabBtnF');
  if(tabF) tabF.innerHTML='\u{1D122} '+tr('clefFLabel');

  // ── Game screen ─────────────────────────────────────────────────────────
  const retryN=document.getElementById('retryNotice');
  if(retryN) retryN.innerHTML=tr('retryNotice');

  const ql=document.querySelector('.question-label');
  if(ql) ql.innerHTML=tr('questionLabel');

  const homeBtn=document.getElementById('homeBtn');
  if(homeBtn) homeBtn.innerHTML='🏠 '+tr('btnDone');

  // ── Score screen ─────────────────────────────────────────────────────────
  const mainBtn=document.getElementById('mainActionBtn');
  if(mainBtn && mainBtn.dataset.state==='retry') mainBtn.innerHTML=tr('btnRetry');

  // certBtn teks (aktif/locked) — di-set ulang kalau score screen terbuka
  const certBtn=document.getElementById('certBtn');
  if(certBtn){
    if(certBtn.disabled) certBtn.innerHTML=tr('certBtnLocked');
    else certBtn.innerHTML='🏅 '+tr('certBtnActive');
  }

  // certHint
  const certHint=document.getElementById('certHint');
  if(certHint && certHint.style.display!=='none') certHint.textContent=tr('certHint');

  // reportBtn
  const reportBtn=document.getElementById('reportBtn');
  if(reportBtn) reportBtn.innerHTML='📊 '+tr('btnReport');

  // statPills
  const statFirst=document.getElementById('statFirst');
  if(statFirst && statFirst.textContent){
    const n=statFirst.textContent.replace(/[^0-9]/g,'');
    if(n) statFirst.textContent='⭐ '+n+' '+tr('statCorrect');
  }
  const statRetry=document.getElementById('statRetry');
  if(statRetry && statRetry.textContent){
    const n=statRetry.textContent.replace(/[^0-9]/g,'');
    if(n) statRetry.textContent='🔄 '+n+' '+tr('statRetryTimes');
  }

  // ── Cert modal ───────────────────────────────────────────────────────────
  const certModalTitle=document.getElementById('certModalTitle');
  if(certModalTitle) certModalTitle.textContent=tr('certTitle');
  const certModalSub=document.getElementById('certModalSub');
  if(certModalSub) certModalSub.textContent=tr('certSub');
  const certInput=document.getElementById('certNameInput');
  if(certInput) certInput.placeholder=tr('certPlaceholder');
  const certOk=document.getElementById('certModalOk');
  if(certOk) certOk.innerHTML=tr('certBtn');

  // ── Report modal ─────────────────────────────────────────────────────────
  const reportModalTitle=document.getElementById('reportModalTitle');
  if(reportModalTitle) reportModalTitle.textContent=tr('reportTitle');
  const reportShareBtn=document.getElementById('reportShareBtn');
  if(reportShareBtn) reportShareBtn.innerHTML='📤 '+tr('btnShare');
  const reportHint=document.getElementById('reportShareHint');
  if(reportHint) reportHint.textContent=tr('reportShareHint');
  const reportCloseBtn=document.querySelector('#reportModal .cert-modal-cancel');
  if(reportCloseBtn) reportCloseBtn.innerHTML='✖ '+tr('btnClose');
}


// ══ END: I18N ══


// ══════════════════════════════════════════════════════════
// THEME HELPERS — auto-generate unlimited themes from name
// ══════════════════════════════════════════════════════════

function _hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h = h & h;
  }
  return Math.abs(h);
}

function _hsl2hex(hh, ss, ll) {
  hh = ((hh % 360) + 360) % 360;
  ss /= 100; ll /= 100;
  const c = (1 - Math.abs(2*ll - 1)) * ss;
  const x = c * (1 - Math.abs((hh/60) % 2 - 1));
  const m = ll - c/2;
  let r=0,g=0,b=0;
  if(hh<60){r=c;g=x;}else if(hh<120){r=x;g=c;}
  else if(hh<180){g=c;b=x;}else if(hh<240){g=x;b=c;}
  else if(hh<300){r=x;b=c;}else{r=c;b=x;}
  return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}

function _generateThemeColors(themeName) {
  const h   = _hashStr(themeName.toLowerCase());
  const hue = h % 360;
  const sat = 65 + (h % 22);
  const lit = 78 + (h % 14);
  const aL  = 52 + (h % 28);

  const accent     = _hsl2hex(hue, sat+8,  aL);
  const accentDark = _hsl2hex(hue, sat+12, aL-20);
  const bgTop      = _hsl2hex(hue+15, sat-18, lit);
  const bgMid      = _hsl2hex(hue-10, sat-8,  lit-14);
  const bgBot      = _hsl2hex(hue+30, sat-22, lit-26);
  const rgb        = accent.replace('#','').match(/.{2}/g).map(x=>parseInt(x,16)).join(',');
  const isDark     = lit < 68;

  return {
    '--gen-accent':     accent,
    '--gen-accent-dark':accentDark,
    '--gen-bg-top':     bgTop,
    '--gen-bg-mid':     bgMid,
    '--gen-bg-bot':     bgBot,
    '--gen-floor-main': _hsl2hex(hue+45, sat+5, 73),
    '--gen-floor-alt':  _hsl2hex(hue+60, sat-12, 87),
    '--gen-text':       isDark ? '#F1F5F9' : '#1F2937',
    '--gen-card-bg':    isDark ? 'rgba(30,30,40,0.95)' : 'rgba(255,253,245,0.97)',
    '--gen-accent-rgb': rgb,
    '--theme-body-grad':`linear-gradient(180deg,${bgTop} 0%,${bgMid} 35%,${bgBot} 65%,${accent} 100%)`,
    '--theme-card-bg':   isDark ? 'rgba(30,30,40,0.95)' : 'rgba(255,253,245,0.97)',
    '--theme-card-border':`rgba(${rgb},.25)`,
    '--theme-accent':    accent,
    '--theme-accent-dark':accentDark,
    '--theme-text':      isDark ? '#F1F5F9' : '#1F2937',
    '--theme-floor-bg':  `repeating-linear-gradient(90deg,${_hsl2hex(hue+45,sat+5,73)} 0,${_hsl2hex(hue+45,sat+5,73)} 20px,${_hsl2hex(hue+60,sat-12,87)} 20px,${_hsl2hex(hue+60,sat-12,87)} 40px)`,
    '--theme-floor-border': accentDark,
    '--theme-score-bg':  `linear-gradient(180deg,${bgTop},${bgMid},${accent})`,
    '--theme-start-bg':  `linear-gradient(160deg,${bgTop},${bgMid},${bgBot})`,
    '--theme-splash-bg': `linear-gradient(180deg,${bgBot},${bgMid},${bgTop})`,
    '--theme-splash-text': isDark ? '#F8FAFC' : '#1a1a2e',
    '--theme-splash-btn-bg': `linear-gradient(135deg,${bgTop},${accent})`,
    '--theme-splash-btn-text': isDark ? '#ffffff' : '#1a1a2e',
    '--theme-splash-btn-shadow': accentDark,
    '--theme-wave-bg':  `linear-gradient(180deg,rgba(255,255,255,0),rgba(${rgb},.45))`,
  };
}

// Extended emoji deco untuk tema custom (nama → set emoji)
const _EXTENDED_DECO = {
  beach:   {splash:['🏖️','🐚','🌊','🍹','🦀','🐬'], left:['🌊','🐚','🦀'], right:['🐬','🏖️','🌴']},
  space:   {splash:['🌌','🪐','🚀','⭐','🌠','👽'], left:['⭐','🌌','🌠'],  right:['🪐','🚀','👽']},
  candy:   {splash:['🍭','🍬','🍫','🍩','🦄','🌈'], left:['🍭','🍬','🍩'], right:['🦄','🌈','🍫']},
  jungle:  {splash:['🐒','🌴','🦜','🐆','🍃','🌿'], left:['🌴','🍃','🌿'], right:['🐒','🦜','🐆']},
  winter:  {splash:['❄️','⛄','🏔️','🧣','🎄','❄️'],  left:['❄️','⛄','🏔️'],  right:['🎄','🧣','❄️']},
  rainbow: {splash:['🌈','☁️','🌤️','🦋','🌸','✨'],  left:['🌸','🌈','☁️'],  right:['🦋','✨','🌤️']},
  volcano: {splash:['🌋','🔥','💎','⚡','🪨','🌊'], left:['🌋','🔥','🪨'], right:['💎','⚡','🌊']},
  garden:  {splash:['🌻','🌷','🐝','🍀','🦋','🌿'], left:['🌻','🌷','🍀'], right:['🐝','🦋','🌿']},
  city:    {splash:['🏙️','🚕','🌃','💡','🎷','🎺'], left:['🏙️','💡','🚕'], right:['🎷','🎺','🌃']},
  farm:    {splash:['🐄','🌾','🚜','🐓','🌻','🐑'], left:['🌾','🐄','🚜'], right:['🐓','🌻','🐑']},
};

// ══ END: THEME HELPERS ══

// ══ SECTION: THEME SYSTEM ══
// ══════════════════════ THEME ══════════════════════
// Set via CFG.theme di file data
function applyTheme(){
  const theme = CFG.theme; // sudah lowercase dari normalizer

  // ── Daftar 5 tema bawaan ────────────────────────────────────────────────
  const KNOWN_THEMES = ['ocean','forest','bakery','savanna','night'];
  const isKnownTheme = KNOWN_THEMES.includes(theme);

  // ── Tema custom: auto-generate dari nama, atau CFG.themeCSS manual ──────
  if(!isKnownTheme){
    if(CFG.themeCSS){
      // Override manual via config
      const styleEl = document.createElement('style');
      styleEl.id = 'custom-theme-css';
      if(!document.getElementById('custom-theme-css'))
        document.head.appendChild(styleEl);
      styleEl.textContent = CFG.themeCSS;
    } else {
      // Auto-generate warna dari nama tema
      const colors = _generateThemeColors(theme);
      Object.entries(colors).forEach(([k,v]) =>
        document.documentElement.style.setProperty(k, v));
    }
  }

  document.body.setAttribute('data-theme', theme);

  // meta theme-color untuk browser toolbar
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const themeMetaColors = {
    ocean:   '#0a4f8a',
    forest:  '#166534',
    bakery:  '#C2410C',
    savanna: '#92400E',
    night:   '#312E81',
  };
  if(metaTheme) metaTheme.content = themeMetaColors[theme] || '#4C1D95';

  // ── SVG Scene per tema untuk splash screen ─────────────────────────────
  const SPLASH_SCENES = {
    ocean: `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#083f7a" stop-opacity=".0"/>
          <stop offset="60%" stop-color="#0a5a96" stop-opacity=".55"/>
          <stop offset="100%" stop-color="#0e7ab0" stop-opacity=".9"/>
        </linearGradient>
        <radialGradient id="sceneGlow" cx="50%" cy="80%" r="55%">
          <stop offset="0%" stop-color="rgba(56,189,248,.30)"/>
          <stop offset="100%" stop-color="rgba(56,189,248,.00)"/>
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <ellipse cx="160" cy="238" rx="160" ry="18" fill="rgba(200,160,80,.22)"/>
      <path d="M20 220 Q30 200 40 210 Q50 195 60 205 Q65 220 50 224 Z" fill="rgba(14,165,233,.35)" stroke="rgba(56,189,248,.4)" stroke-width="1"/>
      <path d="M258 222 Q268 205 278 215 Q285 200 295 210 Q298 222 285 226 Z" fill="rgba(14,165,233,.30)" stroke="rgba(56,189,248,.35)" stroke-width="1"/>
      <path d="M35 225 Q32 210 38 198 Q42 188 38 175" fill="none" stroke="rgba(34,197,94,.55)" stroke-width="3" stroke-linecap="round"/>
      <path d="M282 226 Q279 212 284 200 Q290 188 285 174" fill="none" stroke="rgba(34,197,94,.55)" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="70" cy="120" rx="9" ry="5" fill="rgba(251,146,60,.75)"/>
      <path d="M79 120 L87 115 L87 125 Z" fill="rgba(251,146,60,.75)"/>
      <circle cx="67" cy="119" r="1.5" fill="#1a0a2e"/>
      <ellipse cx="232" cy="85" rx="7" ry="4" fill="rgba(167,243,208,.70)"/>
      <path d="M239 85 L245 81 L245 89 Z" fill="rgba(167,243,208,.70)"/>
      <circle cx="229" cy="84" r="1.2" fill="#1a0a2e"/>
      <circle cx="100" cy="140" r="4" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.2"/>
      <circle cx="210" cy="110" r="3" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1"/>
      <circle cx="155" cy="60" r="2.5" fill="none" stroke="rgba(255,255,255,.20)" stroke-width="1"/>
      <rect x="78" y="178" width="164" height="46" rx="10" fill="#062040" stroke="rgba(56,189,248,.6)" stroke-width="1.5"/>
      <ellipse cx="160" cy="220" rx="75" ry="12" fill="url(#sceneGlow)"/>
      <rect x="84" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="106" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="128" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="150" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="172" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="194" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="216" y="182" width="19" height="36" rx="3" fill="#f0f8ff" opacity=".95"/>
      <rect x="97" y="182" width="12" height="23" rx="2" fill="#062040"/>
      <rect x="119" y="182" width="12" height="23" rx="2" fill="#062040"/>
      <rect x="163" y="182" width="12" height="23" rx="2" fill="#062040"/>
      <rect x="185" y="182" width="12" height="23" rx="2" fill="#062040"/>
      <rect x="207" y="182" width="12" height="23" rx="2" fill="#062040"/>
      <rect x="150" y="182" width="19" height="36" rx="3" fill="rgba(56,189,248,.85)"/>
      <text x="240" y="145" font-size="20" fill="rgba(125,211,252,.85)">♩</text>
      <text x="52" y="138" font-size="15" fill="rgba(125,211,252,.65)">♪</text>
      <line x1="38" y1="64" x2="282" y2="64" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="72" x2="282" y2="72" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="80" x2="282" y2="80" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="88" x2="282" y2="88" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="96" x2="282" y2="96" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <ellipse cx="160" cy="80" rx="10" ry="7" fill="rgba(56,189,248,.75)" transform="rotate(-15,160,80)"/>
      <line x1="170" y1="80" x2="170" y2="52" stroke="rgba(56,189,248,.75)" stroke-width="2"/>
      <!-- Anak bermain piano (baju biru laut, bukan penyelam) -->
      <path d="M148 158 Q144 168 142 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 158 Q176 168 178 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="124" width="32" height="38" rx="9" fill="#0369A1"/>
      <rect x="144" y="138" width="32" height="6" rx="3" fill="rgba(56,189,248,.6)"/>
      <text x="154" y="134" font-size="10" fill="rgba(255,220,80,.9)">★</text>
      <path d="M144 135 Q132 140 124 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 135 Q188 140 196 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="112" r="20" fill="#f5c5a0"/>
      <ellipse cx="160" cy="96" rx="20" ry="12" fill="#3d2008"/>
      <ellipse cx="142" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <ellipse cx="178" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <circle cx="152" cy="112" r="4" fill="#3d2008"/>
      <circle cx="168" cy="112" r="4" fill="#3d2008"/>
      <circle cx="153" cy="111" r="1.5" fill="white"/>
      <circle cx="169" cy="111" r="1.5" fill="white"/>
      <path d="M154,119 Q160,124 166,119" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(14,165,233,.45)"/>
      </svg>
      <svg class="splash-wave-svg-2" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,50 C200,20 400,75 600,45 C800,15 1000,70 1200,45 C1350,25 1440,55 1440,50 L1440,80 L0,80 Z" fill="rgba(56,189,248,.30)"/>
      </svg>
    </div>`,

    forest: `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#052e16" stop-opacity=".0"/>
          <stop offset="70%" stop-color="#14532d" stop-opacity=".5"/>
          <stop offset="100%" stop-color="#166534" stop-opacity=".85"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <!-- Tanah hijau -->
      <ellipse cx="160" cy="235" rx="160" ry="16" fill="rgba(34,197,94,.35)"/>
      <!-- Pohon kiri besar -->
      <rect x="34" y="160" width="12" height="68" rx="3" fill="rgba(92,57,18,.8)"/>
      <ellipse cx="40" cy="145" rx="26" ry="30" fill="rgba(22,101,52,.85)"/>
      <ellipse cx="40" cy="128" rx="18" ry="22" fill="rgba(34,197,94,.75)"/>
      <!-- Pohon kanan besar -->
      <rect x="274" y="158" width="12" height="70" rx="3" fill="rgba(92,57,18,.8)"/>
      <ellipse cx="280" cy="143" rx="26" ry="30" fill="rgba(22,101,52,.85)"/>
      <ellipse cx="280" cy="126" rx="18" ry="22" fill="rgba(34,197,94,.75)"/>
      <!-- Pohon tengah kecil kiri -->
      <rect x="72" y="180" width="8" height="48" rx="2" fill="rgba(92,57,18,.6)"/>
      <ellipse cx="76" cy="170" rx="16" ry="18" fill="rgba(21,128,61,.7)"/>
      <!-- Semak kiri -->
      <ellipse cx="25" cy="225" rx="22" ry="12" fill="rgba(34,197,94,.5)"/>
      <ellipse cx="52" cy="228" rx="18" ry="10" fill="rgba(22,163,74,.55)"/>
      <!-- Semak kanan -->
      <ellipse cx="295" cy="225" rx="22" ry="12" fill="rgba(34,197,94,.5)"/>
      <ellipse cx="268" cy="228" rx="18" ry="10" fill="rgba(22,163,74,.55)"/>
      <!-- Bunga kecil -->
      <text x="55" y="228" font-size="12" fill="rgba(251,191,36,.9)">🌸</text>
      <text x="240" y="226" font-size="11" fill="rgba(251,191,36,.85)">🌺</text>
      <text x="100" y="232" font-size="10" fill="rgba(251,191,36,.7)">🌼</text>
      <!-- Kupu-kupu -->
      <text x="68" y="108" font-size="16" fill="rgba(251,146,60,.8)">🦋</text>
      <text x="220" y="95" font-size="13" fill="rgba(167,243,208,.85)">🦋</text>
      <!-- Piano di taman -->
      <rect x="78" y="178" width="164" height="46" rx="10" fill="#2d1a06" stroke="rgba(34,197,94,.6)" stroke-width="1.5"/>
      <rect x="84" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="106" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="128" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="150" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="172" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="194" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="216" y="182" width="19" height="36" rx="3" fill="#f0fff4" opacity=".95"/>
      <rect x="97" y="182" width="12" height="23" rx="2" fill="#2d1a06"/>
      <rect x="119" y="182" width="12" height="23" rx="2" fill="#2d1a06"/>
      <rect x="163" y="182" width="12" height="23" rx="2" fill="#2d1a06"/>
      <rect x="185" y="182" width="12" height="23" rx="2" fill="#2d1a06"/>
      <rect x="207" y="182" width="12" height="23" rx="2" fill="#2d1a06"/>
      <rect x="128" y="182" width="19" height="36" rx="3" fill="rgba(34,197,94,.85)"/>
      <!-- Not musik -->
      <text x="240" y="145" font-size="20" fill="rgba(134,239,172,.9)">♩</text>
      <text x="52" y="138" font-size="15" fill="rgba(134,239,172,.7)">♪</text>
      <text x="270" y="112" font-size="17" fill="rgba(134,239,172,.6)">♫</text>
      <!-- Staff lines -->
      <line x1="38" y1="64" x2="282" y2="64" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
      <line x1="38" y1="72" x2="282" y2="72" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
      <line x1="38" y1="80" x2="282" y2="80" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
      <line x1="38" y1="88" x2="282" y2="88" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
      <line x1="38" y1="96" x2="282" y2="96" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
      <ellipse cx="160" cy="80" rx="10" ry="7" fill="rgba(34,197,94,.8)" transform="rotate(-15,160,80)"/>
      <line x1="170" y1="80" x2="170" y2="52" stroke="rgba(34,197,94,.8)" stroke-width="2"/>
      <!-- Anak di kebun (baju hijau) -->
      <path d="M148 158 Q144 168 142 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 158 Q176 168 178 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="124" width="32" height="38" rx="9" fill="#15803D"/>
      <rect x="144" y="138" width="32" height="6" rx="3" fill="rgba(74,222,128,.6)"/>
      <text x="154" y="134" font-size="10" fill="rgba(255,220,80,.9)">🌸</text>
      <path d="M144 135 Q132 140 124 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 135 Q188 140 196 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="112" r="20" fill="#f5c5a0"/>
      <ellipse cx="160" cy="96" rx="20" ry="12" fill="#3d2008"/>
      <ellipse cx="142" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <ellipse cx="178" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <circle cx="152" cy="112" r="4" fill="#3d2008"/>
      <circle cx="168" cy="112" r="4" fill="#3d2008"/>
      <circle cx="153" cy="111" r="1.5" fill="white"/>
      <circle cx="169" cy="111" r="1.5" fill="white"/>
      <path d="M154,119 Q160,124 166,119" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom" style="opacity:.6;">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(34,197,94,.45)"/>
      </svg>
      <svg class="splash-wave-svg-2" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,50 C200,20 400,75 600,45 C800,15 1000,70 1200,45 C1350,25 1440,55 1440,50 L1440,80 L0,80 Z" fill="rgba(74,222,128,.30)"/>
      </svg>
    </div>`,

    bakery: `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#431407" stop-opacity=".0"/>
          <stop offset="65%" stop-color="#7c2d12" stop-opacity=".4"/>
          <stop offset="100%" stop-color="#c2410c" stop-opacity=".7"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <!-- Rak roti kiri -->
      <rect x="8" y="140" width="60" height="8" rx="3" fill="rgba(139,69,19,.8)"/>
      <rect x="8" y="175" width="60" height="8" rx="3" fill="rgba(139,69,19,.8)"/>
      <text x="16" y="138" font-size="18">🥐</text>
      <text x="38" y="136" font-size="15">🧁</text>
      <text x="14" y="174" font-size="16">🍞</text>
      <text x="38" y="172" font-size="15">🥖</text>
      <!-- Rak kanan -->
      <rect x="252" y="140" width="60" height="8" rx="3" fill="rgba(139,69,19,.8)"/>
      <rect x="252" y="175" width="60" height="8" rx="3" fill="rgba(139,69,19,.8)"/>
      <text x="255" y="138" font-size="18">🎂</text>
      <text x="278" y="136" font-size="15">🍰</text>
      <text x="254" y="174" font-size="16">🍩</text>
      <text x="278" y="172" font-size="15">🍪</text>
      <!-- Uap dari oven -->
      <path d="M60 110 Q65 95 60 80" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 108 Q85 92 80 77" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Piano di atas meja roti -->
      <rect x="50" y="218" width="220" height="16" rx="6" fill="rgba(139,69,19,.7)"/>
      <rect x="78" y="178" width="164" height="44" rx="10" fill="#3d1a06" stroke="rgba(249,115,22,.6)" stroke-width="1.5"/>
      <rect x="84" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="106" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="128" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="150" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="172" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="194" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="216" y="182" width="19" height="32" rx="3" fill="#FFFBEB" opacity=".95"/>
      <rect x="97" y="182" width="12" height="20" rx="2" fill="#3d1a06"/>
      <rect x="119" y="182" width="12" height="20" rx="2" fill="#3d1a06"/>
      <rect x="163" y="182" width="12" height="20" rx="2" fill="#3d1a06"/>
      <rect x="185" y="182" width="12" height="20" rx="2" fill="#3d1a06"/>
      <rect x="207" y="182" width="12" height="20" rx="2" fill="#3d1a06"/>
      <rect x="172" y="182" width="19" height="32" rx="3" fill="rgba(249,115,22,.85)"/>
      <!-- Not musik -->
      <text x="240" y="145" font-size="20" fill="rgba(253,186,116,.9)">♩</text>
      <text x="52" y="138" font-size="15" fill="rgba(253,186,116,.7)">♪</text>
      <!-- Staff -->
      <line x1="38" y1="64" x2="282" y2="64" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="72" x2="282" y2="72" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="80" x2="282" y2="80" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="88" x2="282" y2="88" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="96" x2="282" y2="96" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <ellipse cx="160" cy="80" rx="10" ry="7" fill="rgba(249,115,22,.8)" transform="rotate(-15,160,80)"/>
      <line x1="170" y1="80" x2="170" y2="52" stroke="rgba(249,115,22,.8)" stroke-width="2"/>
      <!-- Anak (apron baker) -->
      <path d="M148 158 Q144 168 142 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 158 Q176 168 178 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="124" width="32" height="38" rx="9" fill="#C2410C"/>
      <rect x="148" y="126" width="24" height="34" rx="6" fill="rgba(255,253,245,.9)"/>
      <rect x="155" y="126" width="10" height="4" rx="2" fill="rgba(194,65,12,.5)"/>
      <path d="M144 135 Q132 140 124 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 135 Q188 140 196 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="112" r="20" fill="#f5c5a0"/>
      <!-- Topi chef -->
      <rect x="144" y="90" width="32" height="20" rx="4" fill="white"/>
      <ellipse cx="160" cy="90" rx="18" ry="5" fill="white"/>
      <ellipse cx="160" cy="96" rx="20" ry="12" fill="#f5c5a0"/>
      <circle cx="152" cy="112" r="4" fill="#3d2008"/>
      <circle cx="168" cy="112" r="4" fill="#3d2008"/>
      <circle cx="153" cy="111" r="1.5" fill="white"/>
      <circle cx="169" cy="111" r="1.5" fill="white"/>
      <path d="M154,119 Q160,124 166,119" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom" style="opacity:.5;">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(249,115,22,.4)"/>
      </svg>
    </div>`,

    savanna: `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#431407" stop-opacity=".0"/>
          <stop offset="65%" stop-color="#78350f" stop-opacity=".4"/>
          <stop offset="100%" stop-color="#92400e" stop-opacity=".75"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <!-- Matahari terbenam -->
      <circle cx="160" cy="55" r="32" fill="rgba(251,146,60,.55)"/>
      <circle cx="160" cy="55" r="22" fill="rgba(251,191,36,.6)"/>
      <!-- Tanah savanna -->
      <ellipse cx="160" cy="235" rx="160" ry="14" fill="rgba(180,120,30,.4)"/>
      <!-- Pohon akasia kiri -->
      <rect x="36" y="155" width="8" height="78" rx="3" fill="rgba(92,57,18,.85)"/>
      <path d="M10 155 Q40 120 70 155 Q55 140 40 155 Z" fill="rgba(139,90,20,.6)"/>
      <ellipse cx="40" cy="140" rx="32" ry="18" fill="rgba(234,179,8,.65)"/>
      <ellipse cx="40" cy="132" rx="22" ry="12" fill="rgba(253,224,71,.6)"/>
      <!-- Pohon akasia kanan -->
      <rect x="276" y="152" width="8" height="80" rx="3" fill="rgba(92,57,18,.85)"/>
      <ellipse cx="280" cy="138" rx="32" ry="18" fill="rgba(234,179,8,.65)"/>
      <ellipse cx="280" cy="130" rx="22" ry="12" fill="rgba(253,224,71,.6)"/>
      <!-- Binatang savanna -->
      <text x="22" y="228" font-size="20">🦒</text>
      <text x="270" y="226" font-size="20">🐘</text>
      <text x="110" y="235" font-size="14" fill="rgba(251,191,36,.7)">🌿</text>
      <text x="185" y="234" font-size="13" fill="rgba(251,191,36,.65)">🌿</text>
      <!-- Piano di savanna -->
      <rect x="78" y="178" width="164" height="46" rx="10" fill="#3d1a06" stroke="rgba(234,179,8,.6)" stroke-width="1.5"/>
      <rect x="84" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="106" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="128" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="150" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="172" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="194" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="216" y="182" width="19" height="36" rx="3" fill="#FEFCE8" opacity=".95"/>
      <rect x="97" y="182" width="12" height="23" rx="2" fill="#3d1a06"/>
      <rect x="119" y="182" width="12" height="23" rx="2" fill="#3d1a06"/>
      <rect x="163" y="182" width="12" height="23" rx="2" fill="#3d1a06"/>
      <rect x="185" y="182" width="12" height="23" rx="2" fill="#3d1a06"/>
      <rect x="207" y="182" width="12" height="23" rx="2" fill="#3d1a06"/>
      <rect x="106" y="182" width="19" height="36" rx="3" fill="rgba(234,179,8,.88)"/>
      <!-- Not -->
      <text x="240" y="145" font-size="20" fill="rgba(253,224,71,.9)">♩</text>
      <text x="52" y="138" font-size="15" fill="rgba(253,224,71,.7)">♪</text>
      <!-- Staff -->
      <line x1="38" y1="64" x2="282" y2="64" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="72" x2="282" y2="72" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="80" x2="282" y2="80" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="88" x2="282" y2="88" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="96" x2="282" y2="96" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <ellipse cx="160" cy="80" rx="10" ry="7" fill="rgba(234,179,8,.8)" transform="rotate(-15,160,80)"/>
      <line x1="170" y1="80" x2="170" y2="52" stroke="rgba(234,179,8,.8)" stroke-width="2"/>
      <!-- Anak (baju savanna) -->
      <path d="M148 158 Q144 168 142 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 158 Q176 168 178 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="124" width="32" height="38" rx="9" fill="#B45309"/>
      <rect x="144" y="138" width="32" height="6" rx="3" fill="rgba(253,224,71,.6)"/>
      <text x="154" y="134" font-size="10" fill="rgba(255,220,80,.9)">🌟</text>
      <path d="M144 135 Q132 140 124 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 135 Q188 140 196 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="112" r="20" fill="#f5c5a0"/>
      <ellipse cx="160" cy="96" rx="20" ry="12" fill="#3d2008"/>
      <ellipse cx="142" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <ellipse cx="178" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <circle cx="152" cy="112" r="4" fill="#3d2008"/>
      <circle cx="168" cy="112" r="4" fill="#3d2008"/>
      <circle cx="153" cy="111" r="1.5" fill="white"/>
      <circle cx="169" cy="111" r="1.5" fill="white"/>
      <path d="M154,119 Q160,124 166,119" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom" style="opacity:.5;">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(234,179,8,.35)"/>
      </svg>
    </div>`,

    night: `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020010" stop-opacity=".0"/>
          <stop offset="60%" stop-color="#1E1B4B" stop-opacity=".6"/>
          <stop offset="100%" stop-color="#312E81" stop-opacity=".9"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <!-- Bintang-bintang -->
      <circle cx="40" cy="30" r="1.5" fill="rgba(255,255,255,.9)"/>
      <circle cx="90" cy="18" r="2" fill="rgba(255,255,255,.85)"/>
      <circle cx="150" cy="25" r="1.2" fill="rgba(255,255,255,.8)"/>
      <circle cx="220" cy="15" r="1.8" fill="rgba(255,255,255,.9)"/>
      <circle cx="280" cy="35" r="1.3" fill="rgba(255,255,255,.75)"/>
      <circle cx="70" cy="55" r="1" fill="rgba(255,255,255,.7)"/>
      <circle cx="240" cy="50" r="1.5" fill="rgba(255,255,255,.8)"/>
      <circle cx="190" cy="40" r="1" fill="rgba(255,255,255,.7)"/>
      <!-- Bulan sabit -->
      <circle cx="252" cy="42" r="22" fill="rgba(253,224,71,.65)"/>
      <circle cx="264" cy="36" r="18" fill="rgba(49,46,129,.85)"/>
      <!-- Gedung/siluet kota -->
      <rect x="0" y="175" width="35" height="65" rx="2" fill="rgba(15,12,41,.8)"/>
      <rect x="10" y="162" width="18" height="80" rx="2" fill="rgba(15,12,41,.85)"/>
      <rect x="285" y="172" width="35" height="68" rx="2" fill="rgba(15,12,41,.8)"/>
      <rect x="292" y="158" width="18" height="82" rx="2" fill="rgba(15,12,41,.85)"/>
      <!-- Lampu jendela -->
      <rect x="14" y="168" width="5" height="4" rx="1" fill="rgba(253,224,71,.7)"/>
      <rect x="22" y="168" width="5" height="4" rx="1" fill="rgba(253,224,71,.55)"/>
      <rect x="14" y="178" width="5" height="4" rx="1" fill="rgba(167,139,250,.6)"/>
      <rect x="295" y="165" width="5" height="4" rx="1" fill="rgba(253,224,71,.65)"/>
      <rect x="303" y="172" width="5" height="4" rx="1" fill="rgba(167,139,250,.55)"/>
      <!-- Piano malam -->
      <rect x="78" y="178" width="164" height="46" rx="10" fill="#0F0C29" stroke="rgba(167,139,250,.6)" stroke-width="1.5"/>
      <rect x="84" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="106" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="128" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="150" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="172" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="194" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="216" y="182" width="19" height="36" rx="3" fill="#EDE9FE" opacity=".9"/>
      <rect x="97" y="182" width="12" height="23" rx="2" fill="#0F0C29"/>
      <rect x="119" y="182" width="12" height="23" rx="2" fill="#0F0C29"/>
      <rect x="163" y="182" width="12" height="23" rx="2" fill="#0F0C29"/>
      <rect x="185" y="182" width="12" height="23" rx="2" fill="#0F0C29"/>
      <rect x="207" y="182" width="12" height="23" rx="2" fill="#0F0C29"/>
      <rect x="194" y="182" width="19" height="36" rx="3" fill="rgba(167,139,250,.88)"/>
      <!-- Not -->
      <text x="240" y="145" font-size="20" fill="rgba(196,181,253,.9)">♩</text>
      <text x="52" y="138" font-size="15" fill="rgba(196,181,253,.7)">♪</text>
      <text x="270" y="112" font-size="17" fill="rgba(196,181,253,.6)">♫</text>
      <!-- Staff -->
      <line x1="38" y1="64" x2="282" y2="64" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="72" x2="282" y2="72" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="80" x2="282" y2="80" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="88" x2="282" y2="88" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <line x1="38" y1="96" x2="282" y2="96" stroke="rgba(255,255,255,.14)" stroke-width="1"/>
      <ellipse cx="160" cy="80" rx="10" ry="7" fill="rgba(167,139,250,.8)" transform="rotate(-15,160,80)"/>
      <line x1="170" y1="80" x2="170" y2="52" stroke="rgba(167,139,250,.8)" stroke-width="2"/>
      <!-- Anak (baju ungu malam) -->
      <path d="M148 158 Q144 168 142 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 158 Q176 168 178 176" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="124" width="32" height="38" rx="9" fill="#7C3AED"/>
      <rect x="144" y="138" width="32" height="6" rx="3" fill="rgba(196,181,253,.6)"/>
      <text x="154" y="134" font-size="10" fill="rgba(253,224,71,.9)">⭐</text>
      <path d="M144 135 Q132 140 124 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 135 Q188 140 196 150" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="153" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="112" r="20" fill="#f5c5a0"/>
      <ellipse cx="160" cy="96" rx="20" ry="12" fill="#3d2008"/>
      <ellipse cx="142" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <ellipse cx="178" cy="105" rx="7" ry="13" fill="#3d2008"/>
      <circle cx="152" cy="112" r="4" fill="#3d2008"/>
      <circle cx="168" cy="112" r="4" fill="#3d2008"/>
      <circle cx="153" cy="111" r="1.5" fill="white"/>
      <circle cx="169" cy="111" r="1.5" fill="white"/>
      <path d="M154,119 Q160,124 166,119" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="117" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom" style="opacity:.45;">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(167,139,250,.4)"/>
      </svg>
    </div>`,
  };

  // Inject SVG scene ke splash
  const sceneContainer = document.getElementById('splashSceneContainer');
  if(sceneContainer){
    // Tema tidak dikenal → scene netral musik (bukan ocean)
    const NEUTRAL_SCENE = `<svg class="splash-scene" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sceneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2E1065" stop-opacity=".0"/>
          <stop offset="65%" stop-color="#4C1D95" stop-opacity=".5"/>
          <stop offset="100%" stop-color="#5B21B6" stop-opacity=".8"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="240" fill="url(#sceneGrad)"/>
      <!-- Not-not musik melayang -->
      <text x="30" y="80"  font-size="36" fill="rgba(196,181,253,.75)">♩</text>
      <text x="100" y="55" font-size="28" fill="rgba(196,181,253,.60)">♪</text>
      <text x="185" y="75" font-size="40" fill="rgba(196,181,253,.70)">♫</text>
      <text x="260" y="60" font-size="32" fill="rgba(196,181,253,.65)">♬</text>
      <text x="60"  y="130" font-size="24" fill="rgba(167,139,250,.55)">🎵</text>
      <text x="220" y="120" font-size="22" fill="rgba(167,139,250,.50)">🎶</text>
      <!-- Balok not -->
      <line x1="38" y1="148" x2="282" y2="148" stroke="rgba(196,181,253,.25)" stroke-width="1.5"/>
      <line x1="38" y1="156" x2="282" y2="156" stroke="rgba(196,181,253,.25)" stroke-width="1.5"/>
      <line x1="38" y1="164" x2="282" y2="164" stroke="rgba(196,181,253,.25)" stroke-width="1.5"/>
      <line x1="38" y1="172" x2="282" y2="172" stroke="rgba(196,181,253,.25)" stroke-width="1.5"/>
      <line x1="38" y1="180" x2="282" y2="180" stroke="rgba(196,181,253,.25)" stroke-width="1.5"/>
      <ellipse cx="160" cy="164" rx="11" ry="8" fill="rgba(167,139,250,.80)" transform="rotate(-15,160,164)"/>
      <line x1="171" y1="164" x2="171" y2="136" stroke="rgba(167,139,250,.80)" stroke-width="2.5"/>
      <!-- Piano -->
      <rect x="78" y="195" width="164" height="40" rx="10" fill="#1E0050" stroke="rgba(167,139,250,.6)" stroke-width="1.5"/>
      <rect x="84" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="106" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="128" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="150" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="172" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="194" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="216" y="199" width="19" height="28" rx="3" fill="#F5F3FF" opacity=".95"/>
      <rect x="97"  y="199" width="12" height="18" rx="2" fill="#1E0050"/>
      <rect x="119" y="199" width="12" height="18" rx="2" fill="#1E0050"/>
      <rect x="163" y="199" width="12" height="18" rx="2" fill="#1E0050"/>
      <rect x="185" y="199" width="12" height="18" rx="2" fill="#1E0050"/>
      <rect x="207" y="199" width="12" height="18" rx="2" fill="#1E0050"/>
      <rect x="150" y="199" width="19" height="28" rx="3" fill="rgba(167,139,250,.88)"/>
      <!-- Anak (baju ungu netral) -->
      <path d="M148 175 Q144 183 142 192" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <path d="M172 175 Q176 183 178 192" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <rect x="144" y="142" width="32" height="36" rx="9" fill="#6D28D9"/>
      <rect x="144" y="154" width="32" height="6" rx="3" fill="rgba(196,181,253,.6)"/>
      <text x="154" y="152" font-size="10" fill="rgba(253,224,71,.9)">🎵</text>
      <path d="M144 152 Q132 157 124 167" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="122" cy="170" rx="6" ry="4" fill="#f5c5a0"/>
      <path d="M176 152 Q188 157 196 167" fill="none" stroke="#f5c5a0" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="198" cy="170" rx="6" ry="4" fill="#f5c5a0"/>
      <circle cx="160" cy="130" r="20" fill="#f5c5a0"/>
      <ellipse cx="160" cy="114" rx="20" ry="12" fill="#3d2008"/>
      <ellipse cx="142" cy="123" rx="7" ry="13" fill="#3d2008"/>
      <ellipse cx="178" cy="123" rx="7" ry="13" fill="#3d2008"/>
      <circle cx="152" cy="130" r="4" fill="#3d2008"/>
      <circle cx="168" cy="130" r="4" fill="#3d2008"/>
      <circle cx="153" cy="129" r="1.5" fill="white"/>
      <circle cx="169" cy="129" r="1.5" fill="white"/>
      <path d="M154,137 Q160,142 166,137" stroke="#d44" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="135" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
      <ellipse cx="174" cy="135" rx="5" ry="3" fill="rgba(255,120,120,.35)"/>
    </svg>
    <div class="splash-ocean-bottom" style="opacity:.4;">
      <svg class="splash-wave-svg" viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,40 C180,10 360,70 540,40 C720,10 900,70 1080,40 C1260,10 1440,60 1440,40 L1440,80 L0,80 Z" fill="rgba(124,58,237,.35)"/>
      </svg>
    </div>`;
    sceneContainer.innerHTML = SPLASH_SCENES[theme] || NEUTRAL_SCENE;
  }

  // ── Emoji float di splash sesuai tema ──────────────────────────────────
  const SPLASH_EMOJIS = {
    ocean:   [{e:'🐠',t:8,l:6},{e:'🌊',t:16,r:8},{e:'🐚',t:6,l:38},{e:'🌟',t:26,l:10},{e:'🐡',t:20,r:6},{e:'⭐',t:11,r:20}],
    forest:  [{e:'🦋',t:8,l:6},{e:'🌿',t:16,r:8},{e:'🌸',t:6,l:38},{e:'🍃',t:26,l:10},{e:'🐦',t:20,r:6},{e:'🌺',t:11,r:20}],
    bakery:  [{e:'🥐',t:8,l:6},{e:'🧁',t:16,r:8},{e:'🍞',t:6,l:38},{e:'🎂',t:26,l:10},{e:'🍰',t:20,r:6},{e:'⭐',t:11,r:20}],
    savanna: [{e:'🦒',t:8,l:6},{e:'🌿',t:16,r:8},{e:'🌅',t:6,l:38},{e:'🦁',t:26,l:10},{e:'🐘',t:20,r:6},{e:'⭐',t:11,r:20}],
    night:   [{e:'⭐',t:8,l:6},{e:'🌙',t:16,r:8},{e:'✨',t:6,l:38},{e:'🔭',t:26,l:10},{e:'💫',t:20,r:6},{e:'🌟',t:11,r:20}],
  };
  // Tema tidak dikenal → netral musik (bukan ocean)
  const NEUTRAL_SPLASH_EMOJIS = [{e:'🎵',t:8,l:6},{e:'🎶',t:16,r:8},{e:'🎹',t:6,l:38},{e:'🎼',t:26,l:10},{e:'🎸',t:20,r:6},{e:'⭐',t:11,r:20}];
  const emojiContainer = document.getElementById('splashEmojiContainer');
  if(emojiContainer){
    // CFG.themeDeco.splashEmojis bisa override (untuk tema custom)
    let emojis = (CFG.themeDeco && CFG.themeDeco.splashEmojis)
      ? CFG.themeDeco.splashEmojis.slice(0,6).map((e,i)=>{
          const positions=[{t:8,l:6},{t:16,r:8},{t:6,l:38},{t:26,l:10},{t:20,r:6},{t:11,r:20}];
          return {e,...positions[i]};
        })
      : (SPLASH_EMOJIS[theme] || NEUTRAL_SPLASH_EMOJIS);
    const delays = [0, 0.7, 1.2, 0.3, 1.8, 0.9];
    const speeds = [4.5, 5.5, 3.8, 6.2, 4.8, 5.2];
    emojiContainer.innerHTML = emojis.map((item, i) => {
      const pos = item.r ? `top:${item.t}%;right:${item.r}%` : `top:${item.t}%;left:${item.l}%`;
      return `<span class="splash-emoji-float" style="${pos};--ef:${speeds[i]}s;animation-delay:${delays[i]}s;">${item.e}</span>`;
    }).join('');
  }

  // ── Floating deco (leaf-float) di body sesuai tema ─────────────────────
  const FLOATING_DECO = {
    ocean:   [{e:'🌊',t:14,l:5},{e:'🐬',t:22,r:6},{e:'🦞',t:40,l:6},{e:'🐡',t:50,r:5},{e:'🎵',t:30,l:12}],
    forest:  [{e:'🍃',t:14,l:5},{e:'🦋',t:22,r:6},{e:'🌱',t:40,l:6},{e:'🌺',t:50,r:5},{e:'🎵',t:30,l:12}],
    bakery:  [{e:'🥐',t:14,l:5},{e:'🧁',t:22,r:6},{e:'🍩',t:40,l:6},{e:'🍪',t:50,r:5},{e:'🎵',t:30,l:12}],
    savanna: [{e:'🌿',t:14,l:5},{e:'🦒',t:22,r:6},{e:'🌳',t:40,l:6},{e:'🌅',t:50,r:5},{e:'🎵',t:30,l:12}],
    night:   [{e:'✨',t:14,l:5},{e:'💫',t:22,r:6},{e:'🌙',t:40,l:6},{e:'🌟',t:50,r:5},{e:'🎵',t:30,l:12}],
  };
  // Tema tidak dikenal → netral musik
  const NEUTRAL_FLOATING = [{e:'🎵',t:14,l:5},{e:'🎶',t:22,r:6},{e:'🎼',t:40,l:6},{e:'🎹',t:50,r:5},{e:'✦',t:30,l:12}];
  const floatContainer = document.getElementById('floatingDecoContainer');
  if(floatContainer){
    // CFG.themeDeco.floatingDeco bisa override (untuk tema custom)
    let floats = (CFG.themeDeco && CFG.themeDeco.floatingDeco)
      ? CFG.themeDeco.floatingDeco.slice(0,5).map((e,i)=>{
          const positions=[{t:14,l:5},{t:22,r:6},{t:40,l:6},{t:50,r:5},{t:30,l:12}];
          return {e,...positions[i]};
        })
      : (FLOATING_DECO[theme] || NEUTRAL_FLOATING);
    const lfspeeds = [4.5, 6, 5.5, 7, 5];
    const lfdelays = [0, 1, 0.6, 2.2, 1.8];
    floatContainer.innerHTML = floats.map((item, i) => {
      const pos = item.r ? `top:${item.t}%;right:${item.r}%` : `top:${item.t}%;left:${item.l}%`;
      const ops = [0.40, 0.38, 0.30, 0.30, 0.26];
      return `<div class="leaf-float" style="${pos};font-size:clamp(12px,3.5vw,22px);--lf:${lfspeeds[i]}s;animation-delay:${lfdelays[i]}s;opacity:${ops[i]};">${item.e}</div>`;
    }).join('');
  }

  // ── Tombol splash sesuai tema ───────────────────────────────────────────
  const SPLASH_BTN_LABELS = {
    ocean:   '🌊 Ayo Main!',
    forest:  '🌿 Ayo Main!',
    bakery:  '🥐 Ayo Main!',
    savanna: '🌅 Ayo Main!',
    night:   '🌙 Ayo Main!',
  };
  // Tema tidak dikenal: pakai emoji dari extended deco atau mascot
  const splashBtn = document.getElementById('splashReadyBtn');
  if(splashBtn){
    const extD = _EXTENDED_DECO[theme];
    const extEmoji = extD ? extD.splash[0] : null;
    splashBtn.textContent = SPLASH_BTN_LABELS[theme]
      || ((extEmoji || CFG.mascot || '🎹')+' Ayo Main!');
  }

  // Dekorasi kiri/kanan layar sesuai tema
  const decoMap = {
    ocean:   {left:['🌊','🐚','🐠'], right:['🐬','🦀','🎵']},
    forest:  {left:['🌿','🍃','🌱'], right:['🦋','🐦','🌺']},
    bakery:  {left:['🍞','🥐','🧁'], right:['🎂','🍰','🥖']},
    savanna: {left:['🌿','🦁','🌳'], right:['🦒','🐘','🌅']},
    night:   {left:['⭐','🌙','✨'], right:['🔭','💫','🌟']},
  };
  // Tema tidak dikenal → cari di EXTENDED_DECO, fallback netral musik
  const NEUTRAL_DECO = {left:['🎵','🎶','🎼'], right:['🎹','🎸','🎺']};
  const extDeco = _EXTENDED_DECO[theme];
  const deco = CFG.themeDeco || decoMap[theme] ||
               (extDeco ? {left:extDeco.left, right:extDeco.right} : NEUTRAL_DECO);

  // ── Render dekorasi: support mascotImage (gambar) atau emoji ──
  // Helper: render satu item, deteksi otomatis path gambar (mengandung "/" atau ".png/.jpg/.webp")
  // sehingga themeDeco custom yg di-set ke mascotImage path juga berjalan.
  const _isImgPath=s=>typeof s==='string' && (/\.(png|jpe?g|webp|gif|svg)$/i.test(s) || s.includes('/'));
  const _renderDecoItem=(s,cls)=>{
    if(_isImgPath(s)){
      return `<span class="${cls}"><img src="${s}" class="mke-mascot-img mke-mascot-img-deco" alt=""></span>`;
    }
    return `<span class="${cls}">${s}</span>`;
  };

  // Kalau ada mascotImage dan TIDAK ada themeDeco custom, mix gambar mascot
  // dengan emoji musik supaya konsisten dengan game (bukan emoji bawaan tema).
  let finalDeco = deco;
  if(CFG.mascotImage && !CFG.themeDeco){
    finalDeco = {
      left:  [CFG.mascotImage, '🎵', CFG.mascotImage],
      right: [CFG.mascotImage, '🎶', CFG.mascotImage],
    };
  }

  const bushEl = document.querySelector('.bush-left');
  if(bushEl){
    bushEl.innerHTML = finalDeco.left.map(e=>_renderDecoItem(e,'bush-item')).join('');
  }
  const animalEl = document.querySelector('.animal-right');
  if(animalEl){
    animalEl.innerHTML = finalDeco.right.map(e=>_renderDecoItem(e,'animal-item')).join('');
  }

  // Teach screen ikut tema (pakai CSS variable --theme-start-bg)
  const teachEl = document.getElementById('teachScreen');
  if(teachEl){
    const resolvedTeachBg = getComputedStyle(document.documentElement)
      .getPropertyValue('--theme-start-bg').trim();
    teachEl.style.background = resolvedTeachBg ||
      'linear-gradient(180deg,#E0F2FE,#BAE6FD,#7DD3FC)';
  }
  const gameWrapEl = document.querySelector('.game-wrap');
  if(gameWrapEl){
    const resolvedBodyGrad = getComputedStyle(document.documentElement)
      .getPropertyValue('--theme-body-grad').trim();
    if(resolvedBodyGrad) gameWrapEl.style.background = resolvedBodyGrad;
  }
}  // ← penutup applyTheme()

function initUI(){
  applyTheme();

  // ── Inject CSS sekali untuk mascotImage rendering ──────────────────────
  // Class:
  //   .mke-mascot-img      : style dasar (rounded, drop-shadow)
  //   .mke-mascot-img-sm   : ~28px (header gameTitle)
  //   .mke-mascot-img-md   : ~64px (splashTitle)
  //   .mke-mascot-img-lg   : ~96px (start card)
  //   .mke-mascot-img-deco : ~36px (dekorasi kiri-kanan, animasi float)
  if(!document.getElementById('mke-mascot-img-style')){
    const _ms=document.createElement('style');
    _ms.id='mke-mascot-img-style';
    _ms.textContent=`
      .mke-mascot-img{display:inline-block;vertical-align:middle;border-radius:14%;
        object-fit:cover;filter:drop-shadow(0 4px 12px rgba(0,0,0,.32));}
      .mke-mascot-img-sm{width:clamp(22px,5vw,30px);height:clamp(22px,5vw,30px);
        margin-right:6px;border-radius:30%;}
      .mke-mascot-img-md{width:clamp(48px,12vw,72px);height:clamp(48px,12vw,72px);
        margin-right:10px;border-radius:24%;vertical-align:-14px;}
      .mke-mascot-img-lg{width:clamp(64px,18vw,100px);height:clamp(64px,18vw,100px);
        margin-right:10px;border-radius:22%;vertical-align:-22px;}
      .mke-mascot-img-deco{width:clamp(28px,7vw,42px);height:clamp(28px,7vw,42px);
        border-radius:24%;}
      /* Saat dipakai di .mascot-wrap (start card), animasi float lembut */
      .mascot-wrap .mke-mascot-img{animation:none;}
    `;
    document.head.appendChild(_ms);
  }

  // Page title
  document.title=CFG.title;
  const pt=document.getElementById('pageTitle');if(pt)pt.textContent=CFG.title;

  // Splash title: support mascotImage (gambar) atau mascot (emoji)
  const splashT=document.getElementById('splashTitle');
  if(splashT){
    if(CFG.mascotImage){
      splashT.innerHTML=`<img src="${CFG.mascotImage}" class="mke-mascot-img mke-mascot-img-md" alt=""> `+CFG.title;
    } else {
      splashT.textContent=(CFG.mascot||'🎹')+' '+CFG.title;
    }
  }

  // Header
  const hgn=document.getElementById('headerGameName');
  if(hgn)hgn.textContent=CFG.title;
  const hclef=document.getElementById('headerClef');
  if(hclef)hclef.textContent=CFG.headerClef||'';
  const htag=document.getElementById('headerTagline');
  if(htag)htag.innerHTML=CFG.tagline||'';

  // Note chips (solfège yang dipakai dalam sequence)
  const chipsEl=document.getElementById('headerChips');
  if(chipsEl){
    chipsEl.innerHTML='';
    const uniqueNames=[...new Set(CFG.sequence.map(n=>n.name))];
    const capFirst=s=>s.charAt(0).toUpperCase()+s.slice(1);
    uniqueNames.forEach(name=>{
      const chip=document.createElement('div');
      chip.className='note-chip';
      chip.textContent=capFirst(name);
      chipsEl.appendChild(chip);
    });
  }

  // Start card title: support mascotImage (gambar) atau mascot (emoji)
  const sct=document.getElementById('startCardTitle');
  if(sct){
    if(CFG.startCardTitle){
      sct.textContent=CFG.startCardTitle;
    } else if(CFG.mascotImage){
      sct.innerHTML=`<img src="${CFG.mascotImage}" class="mke-mascot-img mke-mascot-img-lg" alt=""> `+CFG.title;
    } else {
      sct.textContent=(CFG.mascot||'🎹')+' '+CFG.title;
    }
  }

  // Teach header sub
  const ths=document.getElementById('teachHeaderSub');
  if(ths)ths.textContent=CFG.subtitle||'';

  // Dual clef: show/hide Tab F button
  const tabF=document.getElementById('tabBtnF');
  if(tabF)tabF.style.display=FEAT_DUAL_CLEF?'inline-block':'none';

  // Restore saved settings state into toggle buttons
  const btnS=document.getElementById('btnLabelSolfege');
  const btnA=document.getElementById('btnLabelAbc');
  if(btnS) btnS.classList.toggle('active', currentNoteLabel==='solfege');
  if(btnA) btnA.classList.toggle('active', currentNoteLabel==='abc');
  const btnId=document.getElementById('btnLangId');
  const btnEn=document.getElementById('btnLangEn');
  if(btnId) btnId.classList.toggle('active', currentLang==='id');
  if(btnEn) btnEn.classList.toggle('active', currentLang==='en');

  // Apply i18n strings
  applyI18n();

  // Teach screen: buka ke clef yang benar berdasarkan CLEF_MODE
  // 'G' → buka Kunci G | 'F' → buka Kunci F | 'GF' → mulai dari G (ada tab untuk switch ke F)
  if(typeof switchTeachClef==='function') switchTeachClef(INITIAL_TEACH_CLEF);
}

// ══ END: THEME SYSTEM ══


// ══ SECTION: INIT ══
// ══════════════════════ INIT ══════════════════════
(function(){
  initUI();
  updateLv2Lock();
  startIdx=SEQUENCE_IDX[0];targetIdx=SEQUENCE_IDX[0];
  function frame(t){animationClock=t;drawStaff();animRAF=requestAnimationFrame(frame);}
  animRAF=requestAnimationFrame(frame);
  // startDeco: pakai emoji dari tema, bukan hardcode ocean
  const wrap=document.getElementById('startDeco');if(!wrap)return;
  const _decoMap={
    ocean:  ['🌊','🎵','🐚','🎶','🐠','✦','🐬','🎵','🦀','🎹','🐡','⭐'],
    forest: ['🌿','🎵','🍃','🎶','🌱','✦','🦋','🎵','🌺','🎹','🐦','⭐'],
    bakery: ['🍞','🎵','🥐','🎶','🧁','✦','🎂','🎵','🍰','🎹','🥖','⭐'],
    savanna:['🌿','🎵','🦁','🎶','🌳','✦','🦒','🎵','🐘','🎹','🌅','⭐'],
    night:  ['⭐','🎵','🌙','🎶','✨','✦','🔭','🎵','💫','🎹','🌟','⭐'],
  };
  // Tema tidak dikenal → netral musik (bukan ocean)
  const _neutralDeco=['🎵','🎶','🎹','🎼','🎸','✦','🎺','🎵','🎻','🎹','🥁','⭐'];
  const _decoEmoji=_decoMap[CFG.theme]||_neutralDeco;
  _decoEmoji.forEach((emoji)=>{
    const el=document.createElement('div');el.textContent=emoji;
    const size=Math.random()*14+10,left=Math.random()*92+2,top=Math.random()*90+2;
    const dur=(Math.random()*4+4).toFixed(1),delay=(Math.random()*3).toFixed(1);
    el.style.cssText=`position:absolute;left:${left}%;top:${top}%;font-size:${size}px;opacity:0.16;animation:startDecoFloat ${dur}s ease-in-out ${delay}s infinite alternate;pointer-events:none;user-select:none;`;
    wrap.appendChild(el);
  });
  const st=document.createElement('style');st.textContent=`@keyframes startDecoFloat{from{transform:translateY(0) rotate(-8deg);opacity:.12}to{transform:translateY(-14px) rotate(8deg);opacity:.28}}`;
  document.head.appendChild(st);
})();
// ══ END: INIT ══


// ══ SECTION: BG MUSIC ══
// ══ SECTION: BG MUSIC ══ (line ~3752)
// ══════════════════════ XYLOPHONE BACKGROUND MUSIC ══════════════════════
// Melodi Hot Cross Buns dari Fay: G4 C5 C5 E5 D5 G5 G5 G5 E5 C5 D5 E5 D5 G4 ...
// (diulang terus sebagai background loop)

const XFREQS = {
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25,
  'F5': 698.46, 'G5': 783.99, 'C6': 1046.50
};

// Bass pizzicato — 2 oktaf di bawah xylophone
const BASS_FREQS = {
  'G4': 98.00,  'A4': 110.00, 'B4': 123.47,
  'C5': 130.81, 'D5': 146.83, 'E5': 164.81,
  'F5': 174.61, 'G5': 196.00, 'C6': 261.63
};

function playBassPizz(freq, dur = 0.9, vol = 0.14, delay = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol,       t);
  wet.gain.setValueAtTime(vol * 0.30, t); // bass: sedikit reverb, jaga low end tetap tight
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  [{m:1, a:1}, {m:2, a:.28}, {m:3, a:.10}, {m:4, a:.04}].forEach(({m, a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    const env = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * m, t);
    g2.gain.setValueAtTime(a, t);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 0.018);
    env.gain.exponentialRampToValueAtTime(0.3, t + 0.12);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g2); g2.connect(env);
    env.connect(dry); env.connect(wet);
    o.start(t); o.stop(t + dur);
  });
  const pk = audioCtx.createOscillator(), pg = audioCtx.createGain();
  pk.type = 'triangle';
  pk.frequency.setValueAtTime(freq * 4, t);
  pk.frequency.exponentialRampToValueAtTime(freq * 0.8, t + 0.02);
  pg.gain.setValueAtTime(0.12, t);
  pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  pk.connect(pg); pg.connect(dry);
  pk.start(t); pk.stop(t + 0.04);
}

function playKick(vol = 0.48, delay = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + delay;
  // Kick: dry only — reverb pada kick bikin muddy
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + 0.25);
  const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.03, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = audioCtx.createBufferSource(), ng = audioCtx.createGain();
  src.buffer = buf;
  ng.gain.setValueAtTime(0.30, t);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  src.connect(ng); ng.connect(audioCtx.destination);
  src.start(t);
}

// ── SHARED REVERB BUS ──
// Satu ConvolverNode dipakai semua layer, lazy-init saat pertama kali dipanggil
let _sharedReverb = null;
function sharedReverb() {
  if (_sharedReverb) return _sharedReverb;
  const sr  = audioCtx.sampleRate;
  const len = Math.floor(sr * 2.8);   // 2.8 detik reverb tail
  const buf = audioCtx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      // Early reflections (0–80ms) lebih keras, tail lebih lembut
      const env = i < sr * 0.08
        ? Math.pow(1 - i / (sr * 0.08), 0.5)           // early reflections
        : Math.pow(1 - (i - sr * 0.08) / (len - sr * 0.08), 2.8); // tail
      d[i] = (Math.random() * 2 - 1) * env;
    }
  }
  const conv = audioCtx.createConvolver();
  conv.buffer = buf;
  // Master wet gain — kontrol volume reverb global
  const reverbGain = audioCtx.createGain();
  reverbGain.gain.setValueAtTime(0.38, audioCtx.currentTime);
  conv.connect(reverbGain);
  reverbGain.connect(audioCtx.destination);
  _sharedReverb = conv;
  return _sharedReverb;
}

function playGlocken(freq, dur = 2.2, vol = 0.22, delay = 0) {
  if (!audioCtx) return;
  const t   = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol,        t);
  wet.gain.setValueAtTime(vol * 0.75, t); // glocken: banyak reverb, bell harus bergema
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  [dry, wet].forEach(out => {
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.6, t + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    env.connect(out);
    [{m:1, a:1}, {m:2.76, a:.45}, {m:5.4, a:.20}, {m:8.93, a:.08}].forEach(({m, a}) => {
      const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * m, t);
      g2.gain.setValueAtTime(a, t);
      o.connect(g2); g2.connect(env);
      o.start(t); o.stop(t + dur);
    });
  });
}

// Melodi kamu persis — dua baris, dijadikan satu array dengan durasi
// Format: [note, durasi-ketuk] — 1 = satu ketuk, 0.5 = setengah ketuk
const T3 = 1/3; // 1 bagian triplet
const MELODY = [
  // Bar 1: G4 C5 D5 E5
  ['G4',1],['C5',1],['D5',1],['E5',1],
  // Bar 2: D5 | G5♪³ rest G5♪³ (swing triplet) | G5 G5
  ['D5',1],['G5',T3],[null,T3],['G5',T3],['G5',1],['G5',1],
  // Bar 3: E5 C5 D5 E5
  ['E5',1],['C5',1],['D5',1],['E5',1],
  // Bar 4: D5 | G4♪³ rest G4♪³ (swing triplet) | G4 G4
  ['D5',1],['G4',T3],[null,T3],['G4',T3],['G4',1],['G4',1],
  // Bar 5: G4 C5 D5 E5
  ['G4',1],['C5',1],['D5',1],['E5',1],
  // Bar 6: D5 | G5♪³ rest G5♪³ (swing triplet) | G5 G5
  ['D5',1],['G5',T3],[null,T3],['G5',T3],['G5',1],['G5',1],
  // Bar 7: E5 C5 C5 D5
  ['E5',1],['C5',1],['C5',1],['D5',1],
  // Bar 8: C5𝅗𝅥 C6𝅗𝅥
  ['C5',2],['C6',2],
];

const BEAT_SEC    = 0.52;   // tempo — bisa diubah (detik per ketuk)
const XVOL        = 0.13;   // volume background musik (lembut)
let bgMusicActive  = false;
let bgMusicTimeout = null;
let bgMelodyStep   = 0;
const BG_MAX_LOOPS = 1;   // 1x saja per trigger — tidak loop
let bgLoopCount    = 0;

function playXylophone(freq, dur = 0.7, vol = 0.18, delay = 0) {
  if (!audioCtx) return;
  const t   = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol,        t);
  wet.gain.setValueAtTime(vol * 0.45, t); // xylophone: medium reverb
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(1, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.4, t + 0.07);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(dry); env.connect(wet);
  [{m:1, a:1}, {m:2, a:.35}, {m:3, a:.20}, {m:4.2, a:.10}, {m:6, a:.05}].forEach(({m, a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(env);
    o.start(t); o.stop(t + dur);
  });
  const kn = audioCtx.createOscillator(), kg = audioCtx.createGain();
  kn.type = 'triangle';
  kn.frequency.setValueAtTime(freq * 5, t);
  kn.frequency.exponentialRampToValueAtTime(freq * 1.2, t + 0.025);
  kg.gain.setValueAtTime(0.18, t);
  kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  kn.connect(kg); kg.connect(dry); // click: dry only
  kn.start(t); kn.stop(t + 0.05);
}

// Hitung posisi ketuk dalam bar untuk tahu kapan downbeat
// Tiap bar = 4 ketuk. Kita track total ketuk yang sudah lewat.
let bgBeatPosition = 0; // posisi ketuk (dalam satuan crotchet) dari awal lagu

// ── PIANO LAYER ──
const PIANO_FREQS = {
  'C3': 130.81, 'G3': 196.00,
  'C4': 261.63, 'D4': 293.66
};

const T = 1/3; // 1 bagian triplet
const PIANO_MELODY = [
  // Bar 1: C4 | C4 rest C4 (triplet) | G3 | rest
  ['C4',1], ['C4',T], [null,T], ['C4',T], ['G3',1], [null,1],
  // Bar 2: D4 | D4 rest D4 (triplet) | G3 | rest
  ['D4',1], ['D4',T], [null,T], ['D4',T], ['G3',1], [null,1],
  // Bar 3: C4 | C4 rest C4 (triplet) | G3 | rest
  ['C4',1], ['C4',T], [null,T], ['C4',T], ['G3',1], [null,1],
  // Bar 4: D4 | D4 rest D4 (triplet) | G3 | rest
  ['D4',1], ['D4',T], [null,T], ['D4',T], ['G3',1], [null,1],
  // Bar 5: C4 | C4 rest C4 (triplet) | G3 | rest
  ['C4',1], ['C4',T], [null,T], ['C4',T], ['G3',1], [null,1],
  // Bar 6: D4 | D4 rest D4 (triplet) | G3 | rest
  ['D4',1], ['D4',T], [null,T], ['D4',T], ['G3',1], [null,1],
  // Bar 7: C4 | C4 rest C4 (triplet) | G3 | G3
  ['C4',1], ['C4',T], [null,T], ['C4',T], ['G3',1], ['G3',1],
  // Bar 8: C4 | G3 | C3 | rest
  ['C4',1], ['G3',1], ['C3',1], [null,1],
];

function playPiano(freq, dur = 0.7, vol = 0.13, delay = 0) {
  if (!audioCtx) return;
  const t   = audioCtx.currentTime + delay;
  const dry = audioCtx.createGain();
  const wet = audioCtx.createGain();
  dry.gain.setValueAtTime(vol,        t);
  wet.gain.setValueAtTime(vol * 0.55, t); // piano: medium-high reverb
  dry.connect(audioCtx.destination);
  wet.connect(sharedReverb());
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(1, t + 0.010);
  env.gain.exponentialRampToValueAtTime(0.55, t + 0.06);
  env.gain.exponentialRampToValueAtTime(0.20, t + dur * 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(dry); env.connect(wet);
  [{m:1, a:1}, {m:2, a:.50}, {m:3, a:.25}, {m:4, a:.12}, {m:6, a:.05}].forEach(({m, a}) => {
    const o = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * m, t);
    g2.gain.setValueAtTime(a, t);
    o.connect(g2); g2.connect(env);
    o.start(t); o.stop(t + dur);
  });
  const kn = audioCtx.createOscillator(), kg = audioCtx.createGain();
  kn.type = 'triangle';
  kn.frequency.setValueAtTime(freq * 8, t);
  kn.frequency.exponentialRampToValueAtTime(freq * 2, t + 0.015);
  kg.gain.setValueAtTime(0.10, t);
  kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
  kn.connect(kg); kg.connect(dry); // hammer click: dry only
  kn.start(t); kn.stop(t + 0.025);
}

// ── PRESISI SCHEDULER — pakai audioCtx.currentTime, bukan setTimeout ──
// Lookahead 300ms + interval 50ms → note di-pre-schedule jauh sebelum dibunyikan.
// Bahkan jika JS event loop sibuk 100ms (canvas redraw, klik piano), musik tetap mulus.
const LOOKAHEAD   = 0.30;  // detik — pre-schedule 300ms ke depan (naik dari 100ms)
const SCHEDULE_MS = 50;    // ms — check setiap 50ms, cukup karena lookahead sudah besar

let scheduleInterval = null;
let nextXylTime      = 0;  // audioCtx time note xylophone berikutnya
let nextPianoTime    = 0;  // audioCtx time note piano berikutnya
let pianoStep        = 0;  // deklarasi eksplisit — hindari global implisit yang bisa corrupt

function scheduleLoop() {
  if (!bgMusicActive) return;  // guard: jika musik sudah distop, langsung keluar

  // ── Xylophone / bass / kick / glocken ──
  while (nextXylTime < audioCtx.currentTime + LOOKAHEAD) {
    const [note, beats] = MELODY[bgMelodyStep];
    const delay = Math.max(0, nextXylTime - audioCtx.currentTime);

    if (note !== null) {
      const freq     = XFREQS[note];
      const bassFreq = BASS_FREQS[note];
      const dur      = beats * BEAT_SEC * (beats < 0.5 ? 0.40 : 0.85);

      playXylophone(freq, dur, XVOL, delay);
      playBassPizz(bassFreq, Math.min(dur * 1.4, BEAT_SEC * 1.2), 0.14, delay);
    }

    const posInBar = Math.round(bgBeatPosition * 100) % 400;
    if (posInBar === 0) playKick(0.48, delay);

    // Glocken di beat 3 tiap dua bar: idx8(bar2), idx18(bar4), idx28(bar6), idx35(bar8)
    const glockenXylMap = {
      8:  783.99*2,   // bar2 beat3 G5→G6
      18: 392.00*2,   // bar4 beat3 G4→G5
      28: 783.99*2,   // bar6 beat3 G5→G6
      35: 1046.50*2   // bar8 beat3 C6→C7
    };
    if (glockenXylMap[bgMelodyStep] !== undefined) {
      playGlocken(glockenXylMap[bgMelodyStep], beats * BEAT_SEC * 2.2, 0.16, delay);
    }

    bgBeatPosition += beats;
    bgMelodyStep    = (bgMelodyStep + 1) % MELODY.length;
    // Deteksi selesai 1 putaran (wrap-around ke 0)
    if (bgMelodyStep === 0) {
      bgLoopCount++;
      if (bgLoopCount >= BG_MAX_LOOPS) { stopBgMusic(); return; }
    }
    nextXylTime    += beats * BEAT_SEC;
  }

  // ── Piano ──
  while (nextPianoTime < audioCtx.currentTime + LOOKAHEAD) {
    const [note, beats] = PIANO_MELODY[pianoStep];
    if (note !== null) {
      const freq  = PIANO_FREQS[note];
      const stac  = beats < 0.5 ? 0.40 : 0.65;
      const dur   = beats * BEAT_SEC * stac;
      const delay = Math.max(0, nextPianoTime - audioCtx.currentTime);
      playPiano(freq, dur, 0.13, delay);
    }

    // Glocken ikut swing triplet piano:
    // bar2: idx7(D4 trip1) & idx9(D4 trip3) → G6 (783.99×2)
    // bar4: idx19(D4 trip1) & idx21(D4 trip3) → G5 (392.00×2)
    // bar6: idx31(D4 trip1) & idx33(D4 trip3) → G6 (783.99×2)
    // bar8: idx44(C3 beat3) → C7 (1046.50×2)
    const glockenMap = {
      7:  783.99*2,  9:  783.99*2,
      19: 392.00*2, 21: 392.00*2,
      31: 783.99*2, 33: 783.99*2,
      44: 1046.50*2
    };
    if (glockenMap[pianoStep] !== undefined) {
      const gDelay = Math.max(0, nextPianoTime - audioCtx.currentTime);
      const gDur   = beats * BEAT_SEC * (beats < 0.5 ? 1.8 : 2.2); // glocken sustain lebih panjang dari piano
      playGlocken(glockenMap[pianoStep], gDur, 0.16, gDelay);
    }

    pianoStep       = (pianoStep + 1) % PIANO_MELODY.length;
    nextPianoTime  += beats * BEAT_SEC;
  }
}

function startBgMusic() {
  if (bgMusicActive) return;
  bgMusicActive  = true;
  bgMelodyStep   = 0;
  bgBeatPosition = 0;
  pianoStep      = 0;
  bgLoopCount    = 0;  // reset hitungan loop — max 3x per sesi halaman
  resumeAudio();
  // Pre-build reverb sebelum scheduling dimulai — hindari glitch di note pertama
  sharedReverb();
  // Mulai dari sedikit ke depan supaya note pertama tidak terpotong
  nextXylTime   = audioCtx.currentTime + 0.08;
  nextPianoTime = audioCtx.currentTime + 0.08;
  scheduleLoop();
  scheduleInterval = setInterval(scheduleLoop, SCHEDULE_MS);
  // bgMusicBtn dihapus — musik otomatis
}

function stopBgMusic() {
  bgMusicActive = false;
  if (scheduleInterval) { clearInterval(scheduleInterval); scheduleInterval = null; }
  // JANGAN reset _sharedReverb — biarkan ConvolverNode tetap hidup supaya
  // saat startBgMusic dipanggil lagi tidak perlu rebuild (hindari glitch awal loop)
  // bgMusicBtn dihapus — musik berhenti otomatis
}

function toggleBgMusic() {
  if (bgMusicActive) stopBgMusic();
  else { bgMusicActive = false; startBgMusic(); }
}

// ══ END: BG MUSIC ══


// ══ SECTION: MIC DETECTION ══
// Menggunakan YIN algorithm + AudioContext terpisah untuk mic
// Mendeteksi nada piano F3-F4 dan highlight tuts tanpa trigger klik

// CATATAN PENTING tentang "70dB":
// Web Audio API menggunakan nilai float -1.0 sampai +1.0 (normalized amplitude).
// dB akustik fisik ≠ dB dari RMS float buffer.
// Kita pakai RMS threshold langsung: 0.015 ≈ sinyal cukup kuat tapi tidak berisik.
const MIC_RMS_THRESHOLD = 0.015;  // minimum RMS amplitude (lebih rendah = lebih sensitif)
const MIC_CONFIDENCE    = 0.70;   // minimum confidence YIN (diturunkan dari 0.88)
const MIC_SMOOTH_MS     = 60;     // interval polling deteksi (ms)
const MIC_HOLD_MS       = 350;    // highlight tahan X ms setelah suara hilang

// Frekuensi referensi: pakai PIANO_WHITE_FREQS (F2-C6, 26 tuts)
// MIC_KEY_FREQS adalah alias — diisi saat runtime setelah PIANO_WHITE_FREQS tersedia
// Toleransi deteksi dalam cents per nada (1 semitone = 100 cents)
const MIC_CENTS_TOLERANCE = 80;

let micStream   = null;
let micAudioCtx = null;   // AudioContext TERPISAH khusus mic
let micAnalyser = null;
let micSource   = null;
let micActive   = false;
let micRafId    = null;
let micLastKeyIdx  = -1;
let micHoldTimer   = null;
let micStableCount = 0;   // berapa frame berturut-turut deteksi sama
let micStableIdx   = -1;
let micCooldown    = false; // blokir deteksi selama cooldown setelah trigger

// Pause mic deteksi sementara (ms) — dipakai saat game memainkan suara hint level 1
// agar suara speaker tidak ter-detect sebagai jawaban
function micPause(ms) {
  if (!micActive) return;
  micCooldown    = true;
  micStableCount = 0;
  micStableIdx   = -1;
  setTimeout(() => { micCooldown = false; }, ms);
}

// ── YIN Pitch Detection ──────────────────────────────────────────
// Lebih akurat dari autocorrelation biasa untuk nada piano/suara manusia
// Referensi: de Cheveigné & Kawahara (2002)
function detectPitchYIN(buffer, sampleRate) {
  const N = buffer.length;
  const W = Math.floor(N / 2);

  // 1. Cek RMS threshold
  let rmsSum = 0;
  for (let i = 0; i < N; i++) rmsSum += buffer[i] * buffer[i];
  const rms = Math.sqrt(rmsSum / N);
  if (rms < MIC_RMS_THRESHOLD) return -1;

  // 2. Difference function
  const diff = new Float32Array(W);
  for (let tau = 1; tau < W; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) {
      const d = buffer[j] - buffer[j + tau];
      s += d * d;
    }
    diff[tau] = s;
  }

  // 3. Cumulative Mean Normalized Difference (CMND)
  const cmnd = new Float32Array(W);
  cmnd[0] = 1;
  let runSum = 0;
  for (let tau = 1; tau < W; tau++) {
    runSum += diff[tau];
    cmnd[tau] = runSum === 0 ? 0 : diff[tau] * tau / runSum;
  }

  // 4. Absolute threshold — cari tau minimum di bawah threshold
  const YIN_THRESH = 1.0 - MIC_CONFIDENCE; // mis. confidence 0.70 → threshold 0.30
  let tauEst = -1;
  // Batasi pencarian ke range freq C4-B4: 250-520 Hz
  const tauMin = Math.floor(sampleRate / 520);
  const tauMax = Math.ceil(sampleRate / 120);  // lebar range, akurasi lebih baik
  for (let tau = Math.max(2, tauMin); tau < Math.min(W, tauMax); tau++) {
    if (cmnd[tau] < YIN_THRESH) {
      // Cari minimum lokal di sekitar ini
      while (tau + 1 < W && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEst = tau;
      break;
    }
  }
  if (tauEst < 2) return -1;

  // 5. Parabolic interpolation untuk akurasi subbin
  const t0 = tauEst;
  const t1 = Math.min(t0 - 1, 2), t2 = Math.min(t0 + 1, W - 1);
  const s0 = cmnd[t1], s1 = cmnd[t0], s2 = cmnd[t2];
  const denom = 2 * (2 * s1 - s0 - s2);
  const refined = denom !== 0 ? t0 + (s2 - s0) / denom : t0;
  if (refined <= 0) return -1;

  return sampleRate / refined;
}

// ── Frekuensi → index tuts ───────────────────────────────────────
function freqToKeyIdx(freq) {
  if (!freq || freq <= 0) return -1;
  let best = -1, bestCent = Infinity;
  for (let i = 0; i < PIANO_WHITE_FREQS.length; i++) {
    const cents = Math.abs(1200 * Math.log2(freq / PIANO_WHITE_FREQS[i]));
    if (cents < bestCent) { bestCent = cents; best = i; }
  }
  return bestCent <= MIC_CENTS_TOLERANCE ? best : -1;
}

// ── Highlight tuts ───────────────────────────────────────────────
function highlightMicKey(idx) {
  whiteKeys.forEach(k => k.classList.remove('mic-detected'));
  if (idx < 0 || idx >= whiteKeys.length) { micLastKeyIdx = -1; return; }
  whiteKeys[idx].classList.add('mic-detected');
  micLastKeyIdx = idx;
}
function clearMicHighlight() {
  whiteKeys.forEach(k => k.classList.remove('mic-detected'));
  micLastKeyIdx = -1;
}

// ── Loop deteksi ─────────────────────────────────────────────────
function micDetectLoop() {
  if (!micActive || !micAnalyser) return;

  const bufLen = micAnalyser.fftSize;
  const buf = new Float32Array(bufLen);
  micAnalyser.getFloatTimeDomainData(buf);

  // Gunakan sampleRate dari micAudioCtx, bukan audioCtx game
  const sr = micAudioCtx ? micAudioCtx.sampleRate : 44100;
  const freq = detectPitchYIN(buf, sr);
  const idx  = freqToKeyIdx(freq);

  if (idx >= 0) {
    // Suara valid — stabilisasi: tuntut 2 frame berturut-turut sebelum update
    if (micHoldTimer) { clearTimeout(micHoldTimer); micHoldTimer = null; }
    if (idx === micStableIdx) {
      micStableCount++;
    } else {
      micStableIdx  = idx;
      micStableCount = 1;
    }
    if (micStableCount >= 2 && idx !== micLastKeyIdx) {
      highlightMicKey(idx);
      const label = document.getElementById('micStatusLabel');
      if (label) {
        label.textContent = '🎹 '+(PIANO_WHITE_SOLFEGE[idx]||'')+'  '+(PIANO_WHITE_NAMES[idx]||'');
        label.classList.add('show');
      }
      // Kirim ke logic game — sama persis seperti tap tuts manual
      if (canClick && !micCooldown) {
        micCooldown = true;
        handleClick(idx);
        // Reset stable agar tidak double-trigger sampai nada berikutnya
        micStableCount = 0;
        micStableIdx   = -1;
        // Cooldown 1300ms — lebih panjang dari delay game (900ms) + sustain piano
        setTimeout(() => { micCooldown = false; }, 1300);
      }
    }
  } else {
    // Tidak ada nada — reset stable counter, tahan highlight lalu hapus
    micStableCount = 0;
    micStableIdx   = -1;
    if (!micHoldTimer && micLastKeyIdx >= 0) {
      micHoldTimer = setTimeout(() => {
        clearMicHighlight();
        const label = document.getElementById('micStatusLabel');
        if (label) label.classList.remove('show');
        micHoldTimer = null;
      }, MIC_HOLD_MS);
    }
  }

  micRafId = setTimeout(micDetectLoop, MIC_SMOOTH_MS);
}

// ── Start / Stop Mic ─────────────────────────────────────────────
async function startMic() {
  try {
    // Buat AudioContext TERPISAH untuk mic agar tidak konflik dengan game audio
    if (!micAudioCtx) {
      micAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
    }
    if (micAudioCtx.state === 'suspended') await micAudioCtx.resume();

    const constraints = {
      audio: {
        echoCancellation: false,  // matikan: bisa mengacaukan deteksi nada piano
        noiseSuppression: false,  // matikan: noise suppression memotong sustain piano
        autoGainControl:  false,  // matikan: gain stabil = threshold lebih prediktabel
        channelCount: 1
      },
      video: false
    };
    micStream = await navigator.mediaDevices.getUserMedia(constraints);
    micSource  = micAudioCtx.createMediaStreamSource(micStream);
    micAnalyser = micAudioCtx.createAnalyser();
    micAnalyser.fftSize = 4096;         // lebih besar = lebih akurat untuk nada rendah
    micAnalyser.smoothingTimeConstant = 0.0;  // no smoothing — kita mau sinyal mentah
    micSource.connect(micAnalyser);
    // TIDAK connect ke destination → tidak ada echo

    micActive      = true;
    micLastKeyIdx  = -1;
    micStableCount = 0;
    micStableIdx   = -1;

    const btn = document.getElementById('micBtn');
    if (btn) { btn.textContent = '🔴'; btn.classList.add('mic-active'); }
    const label = document.getElementById('micStatusLabel');
    if (label) { label.textContent = '🎤 Mendengarkan...'; label.classList.add('show'); }
    setTimeout(() => {
      const l2 = document.getElementById('micStatusLabel');
      if (l2 && l2.textContent.includes('Mendengarkan')) l2.classList.remove('show');
    }, 2000);

    micDetectLoop();
  } catch (err) {
    console.warn('Mic error:', err.name, err.message);
    const label = document.getElementById('micStatusLabel');
    if (label) {
      label.textContent = err.name === 'NotAllowedError'
        ? '❌ Izin mikrofon ditolak'
        : '❌ Mikrofon tidak tersedia';
      label.classList.add('show');
      setTimeout(() => label.classList.remove('show'), 4000);
    }
  }
}

function stopMic() {
  micActive = false;
  if (micRafId)    { clearTimeout(micRafId); micRafId = null; }
  if (micHoldTimer){ clearTimeout(micHoldTimer); micHoldTimer = null; }
  if (micSource)   { try { micSource.disconnect(); } catch(e){} micSource = null; }
  if (micStream)   { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
  if (micAudioCtx) { try { micAudioCtx.close(); } catch(e){} micAudioCtx = null; }
  micAnalyser    = null;
  micLastKeyIdx  = -1;
  micStableCount = 0;
  micStableIdx   = -1;
  micCooldown    = false;
  clearMicHighlight();
  const btn = document.getElementById('micBtn');
  if (btn) { btn.textContent = '🎤'; btn.classList.remove('mic-active'); }
  const label = document.getElementById('micStatusLabel');
  if (label) label.classList.remove('show');
}


// ── Teach screen mic ─────────────────────────────────────────────
// Terpisah dari game mic — di teach screen hanya highlight tuts
// tidak trigger jawaban
let teachMicActive = false;

function toggleTeachMic(){
  if(teachMicActive) stopTeachMic();
  else startTeachMic();
}

function startTeachMic(){
  // Pakai micAudioCtx yang sama (reuse jika sudah ada)
  // Tapi mode berbeda: tidak trigger handleClick
  if(teachMicActive) return;
  navigator.mediaDevices.getUserMedia({audio:true,video:false})
    .then(stream=>{
      if(!micAudioCtx) micAudioCtx = new (window.AudioContext||window.webkitAudioContext)();
      if(micAudioCtx.state==='suspended') micAudioCtx.resume();
      micStream = stream;
      micSource = micAudioCtx.createMediaStreamSource(stream);
      micAnalyser = micAudioCtx.createAnalyser();
      micAnalyser.fftSize = 2048;
      micSource.connect(micAnalyser);
      teachMicActive = true;
      micActive = false; // pastikan game mic mode off
      const btn = document.getElementById('teachMicBtn');
      if(btn){ btn.classList.add('mic-active'); btn.textContent='🎤'; }
      teachMicDetectLoop();
    })
    .catch(err=>{
      console.warn('Mic access denied:', err);
      const btn = document.getElementById('teachMicBtn');
      if(btn){ btn.classList.add('mic-off'); btn.title='Mic tidak bisa diakses'; }
    });
}

function stopTeachMic(){
  teachMicActive = false;
  if(micStream){ micStream.getTracks().forEach(t=>t.stop()); micStream=null; }
  if(micSource){ try{micSource.disconnect();}catch(e){} micSource=null; }
  if(micAnalyser){ try{micAnalyser.disconnect();}catch(e){} micAnalyser=null; }
  // Clear highlight
  teachWhiteKeys.forEach(k=>k.classList.remove('mic-detected'));
  const btn = document.getElementById('teachMicBtn');
  if(btn){ btn.classList.remove('mic-active','mic-off'); btn.textContent='🎤'; }
}

function teachMicDetectLoop(){
  if(!teachMicActive || !micAnalyser) return;
  const buf = new Float32Array(micAnalyser.fftSize);
  micAnalyser.getFloatTimeDomainData(buf);
  const sr = micAudioCtx ? micAudioCtx.sampleRate : 44100;
  const freq = detectPitchYIN(buf, sr);
  const idx = freqToKeyIdx(freq);

  // Highlight tuts di teach piano
  teachWhiteKeys.forEach(k=>k.classList.remove('mic-detected'));
  if(idx>=0 && idx<teachWhiteKeys.length){
    teachWhiteKeys[idx].classList.add('mic-detected');
    // Update status label
    const lbl = document.getElementById('micStatusLabel');
    if(lbl){
      lbl.textContent = '🎹 '+(PIANO_WHITE_SOLFEGE[idx]||'')+'  '+(PIANO_WHITE_NAMES[idx]||'');
      lbl.classList.add('show');
    }
  } else {
    const lbl = document.getElementById('micStatusLabel');
    if(lbl) lbl.classList.remove('show');
  }

  if(teachMicActive) setTimeout(teachMicDetectLoop, MIC_SMOOTH_MS);
}

function toggleMic() {
  if (micActive) stopMic();
  else startMic();
}

// Tampilkan tombol mic saat game dimulai
function showMicBtn() {
  const btn = document.getElementById('micBtn');
  if (btn) btn.classList.add('visible');
}
function hideMicBtn() {
  const btn = document.getElementById('micBtn');
  if (btn) btn.classList.remove('visible');
  stopMic();
}




// ══ END: MIC DETECTION ══


// ══ SECTION: SPOTLIGHT ══
// ══════════════════════ SPOTLIGHT WALKTHROUGH ══════════════════════
// Tap layar gelap = skip, auto-unfreeze setelah 3 detik

const SP_MAX_Q = 3;  // muncul untuk soal 0, 1, 2
let _spActive  = false;
let _spTimer   = null;
let _spRaf     = null;

// Kalkulasi posisi not di canvas → posisi layar (px)
// Posisi X dihitung PERSIS sama dengan drawStaff() agar spotlight
// selalu mengikuti note yang sebenarnya ditampilkan di canvas.
function spGetNoteScreenPos(noteIdx, isTarget){
  const cvEl = document.getElementById('staffCanvas');
  if(!cvEl) return null;
  const rect   = cvEl.getBoundingClientRect();
  // Canvas internal: width dan height dari elemen (atau fallback 380/300)
  const cvW    = cvEl.width  || 380;
  const cvH    = cvEl.height || 300;
  const scaleX = rect.width  / cvW;
  const scaleY = rect.height / cvH;

  // Replika logika posisi X dari drawStaff() — harus identik ─────────
  const sC_c  = (STAFF_LEFT_X + STAFF_RIGHT_X) / 2;  // pusat staff canvas
  const xS    = sC_c - 56;  // posisi not oranye (startNote)
  const xT    = sC_c + 56;  // posisi not biru   (targetNote)

  let xC;
  if(currentLevel === 3){
    // Level 3: hanya satu note di tengah (drawStaff: xC = sC)
    xC = sC_c;
  } else {
    // Level 1 & 2: not oranye di xS, not biru di xT
    // Berlaku untuk soal same (startIdx===targetIdx) maupun berbeda
    xC = isTarget ? xT : xS;
  }
  // ────────────────────────────────────────────────────────────────────

  // Posisi Y: sama persis dengan noteToY() yang dipakai drawStaff
  const activeClef = (ACTIVE_PAIRS[currentQ] && ACTIVE_PAIRS[currentQ].clef) || 'G';
  const yC = noteToY(noteIdx, activeClef);

  return {
    x: rect.left + xC * scaleX,
    y: rect.top  + yC * scaleY
    // position:fixed → viewport coords, tidak perlu tambah scrollY
  };
}

// Kalkulasi posisi tuts target → posisi layar
function spGetKeyScreenPos(keyIdx){
  const k = Math.min(keyIdx, whiteKeys.length-1);
  if(k < 0 || !whiteKeys[k]) return null;
  const rect = whiteKeys[k].getBoundingClientRect();
  return {
    x: rect.left + rect.width  / 2,
    y: rect.top  + rect.height * 0.38,
    w: rect.width,
    h: rect.height,
    top:    rect.top,
    bottom: rect.bottom
    // Tidak tambah scrollY: overlay adalah position:fixed (viewport coords)
  };
}

// Gambar gelap dengan lubang lingkaran spotlight
// cx,cy = center layar (viewport coords), r = radius
// progress 0..1 untuk animasi transisi spotlight berpindah
function spDrawDark(cx, cy, r){
  const cvEl = document.getElementById('spotlightCanvas');
  if(!cvEl) return;
  const W = window.innerWidth  || document.documentElement.clientWidth;
  const H = window.innerHeight || document.documentElement.clientHeight;
  if(!W || !H) return;
  // Hanya resize kalau berubah (resize reset canvas content)
  if(cvEl.width !== W)  cvEl.width  = W;
  if(cvEl.height !== H) cvEl.height = H;
  const c = cvEl.getContext('2d');
  c.clearRect(0, 0, cvEl.width, cvEl.height);
  // Layer gelap
  c.fillStyle = 'rgba(4,24,48,.78)';
  c.fillRect(0, 0, cvEl.width, cvEl.height);
  // Lubang spotlight — composite
  c.globalCompositeOperation = 'destination-out';
  const grad = c.createRadialGradient(cx, cy, r*0.55, cx, cy, r);
  grad.addColorStop(0,   'rgba(0,0,0,1)');
  grad.addColorStop(0.75,'rgba(0,0,0,0.9)');
  grad.addColorStop(1,   'rgba(0,0,0,0)');
  c.fillStyle = grad;
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI*2);
  c.fill();
  c.globalCompositeOperation = 'source-over';
}

// Gambar panah bezier dari not biru → tuts piano
function spDrawArrow(fromX, fromY, toX, toY, progress){
  const svg = document.getElementById('spotlightArrowSvg');
  if(!svg) return;
  svg.innerHTML = '';
  if(progress <= 0) return;

  // Titik kontrol: melengkung ke kiri/tengah
  const cpX = (fromX + toX) / 2 - 30;
  const cpY = fromY + (toY - fromY) * 0.4;

  const pts = 36;
  let d = '';
  const endPt = Math.floor(pts * progress);
  for(let i = 0; i <= endPt; i++){
    const t  = i / pts;
    const bx = (1-t)*(1-t)*fromX + 2*(1-t)*t*cpX + t*t*toX;
    const by = (1-t)*(1-t)*fromY + 2*(1-t)*t*cpY + t*t*toY;
    d += (i===0?'M':'L') + bx.toFixed(1) + ',' + by.toFixed(1) + ' ';
  }

  // Glow
  const glow = document.createElementNS('http://www.w3.org/2000/svg','path');
  glow.setAttribute('d', d); glow.setAttribute('fill','none');
  glow.setAttribute('stroke','rgba(56,189,248,.40)'); glow.setAttribute('stroke-width','12');
  glow.setAttribute('stroke-linecap','round'); svg.appendChild(glow);

  // Garis utama
  const line = document.createElementNS('http://www.w3.org/2000/svg','path');
  line.setAttribute('d', d); line.setAttribute('fill','none');
  line.setAttribute('stroke','#38BDF8'); line.setAttribute('stroke-width','3.5');
  line.setAttribute('stroke-linecap','round');
  line.setAttribute('stroke-dasharray','10,5'); svg.appendChild(line);

  // Kepala panah
  if(progress > 0.80){
    const alpha = Math.min(1, (progress - 0.80) / 0.20);
    const t1 = Math.max(0,(endPt-1))/pts, t2 = endPt/pts;
    const ex1x = (1-t1)*(1-t1)*fromX+2*(1-t1)*t1*cpX+t1*t1*toX;
    const ex1y = (1-t1)*(1-t1)*fromY+2*(1-t1)*t1*cpY+t1*t1*toY;
    const ex2x = (1-t2)*(1-t2)*fromX+2*(1-t2)*t2*cpX+t2*t2*toX;
    const ex2y = (1-t2)*(1-t2)*fromY+2*(1-t2)*t2*cpY+t2*t2*toY;
    const ang  = Math.atan2(ex2y-ex1y, ex2x-ex1x);
    const L=16, W=2.6;
    const p1x = ex2x - Math.cos(ang)*L + Math.cos(ang+Math.PI/2)*W*4;
    const p1y = ex2y - Math.sin(ang)*L + Math.sin(ang+Math.PI/2)*W*4;
    const p2x = ex2x - Math.cos(ang)*L - Math.cos(ang+Math.PI/2)*W*4;
    const p2y = ex2y - Math.sin(ang)*L - Math.sin(ang+Math.PI/2)*W*4;
    const poly = document.createElementNS('http://www.w3.org/2000/svg','polygon');
    poly.setAttribute('points',`${ex2x.toFixed(1)},${ex2y.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`);
    poly.setAttribute('fill','#38BDF8'); poly.setAttribute('opacity', alpha.toFixed(2));
    svg.appendChild(poly);

    // Dot di titik asal (not biru)
    const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
    dot.setAttribute('cx', fromX.toFixed(1)); dot.setAttribute('cy', fromY.toFixed(1));
    dot.setAttribute('r','8'); dot.setAttribute('fill','#38BDF8');
    dot.setAttribute('opacity','0.85'); svg.appendChild(dot);
  }
}

// Label tooltip
let _spLabelEl = null;
function spSetLabel(text, x, y, above){
  const ov = document.getElementById('spotlightOverlay');
  if(!ov) return;
  if(!_spLabelEl){
    _spLabelEl = document.createElement('div');
    _spLabelEl.className = 'sp-label';
    ov.appendChild(_spLabelEl);
  }
  _spLabelEl.textContent = text;
  _spLabelEl.style.left    = x + 'px';
  const offset = above ? -56 : 16;
  _spLabelEl.style.top     = (y + offset) + 'px';
  _spLabelEl.style.opacity = '1';
}
function spHideLabel(){
  if(_spLabelEl) _spLabelEl.style.opacity = '0';
}

// ── Main spotlight sequence ──
function runSpotlight(){
  const ov = document.getElementById('spotlightOverlay');
  if(!ov || _spActive) return;

  // Kalkulasi posisi
  const noteSrc = spGetNoteScreenPos(startIdx, false);  // not oranye
  const noteTgt = spGetNoteScreenPos(targetIdx, true);  // not biru
  const keyPos  = spGetKeyScreenPos(targetIdx);
  // Guard: pastikan posisi valid (canvas sudah dirender)
  if(!noteSrc || !noteTgt || !keyPos) {
    canClick = true;  // unfreeze kalau gagal
    return;
  }
  // Cek apakah canvas sudah dirender (width > 0)
  const _cvCheck = document.getElementById('staffCanvas');
  if(_cvCheck && _cvCheck.getBoundingClientRect().width < 10){
    canClick = true;
    return;
  }

  _spActive = true;
  canClick   = false;

  // Tampilkan overlay
  ov.classList.add('show');

  // Radius spotlight
  const R_NOTE = 52;   // radius lingkaran sorot not
  const R_KEY  = Math.max(keyPos.w * 0.7, 52);  // radius sorot tuts

  // ─── TIMELINE (ms) ───────────────────────────
  // 0–300    : fade in gelap + spotlight di not oranye (atau langsung not biru kalau same)
  // 300–900  : diam di not oranye
  // 900–1500 : spotlight bergerak dari not oranye → not biru
  // 1500–2000: diam di not biru + panah mulai tumbuh
  // 2000–2600: panah tumbuh ke tuts + spotlight meluas ke area tuts
  // 2600–3000: semua visible, tuts pulse
  // 3000     : auto-unfreeze

  // ── TIMELINE — tiap titik berhenti 3 detik ──
  // T0     : fade in (0.4s) → spotlight sorot NOT ORANYE
  // T0+400 : diam 3 detik → label "Ini posisi awalmu"
  // T0+3400: gerak ke NOT BIRU (0.6s)
  // T0+4000: diam 3 detik → label "Cari tuts ini!"
  // T0+7000: panah tumbuh ke TUTS (0.8s)
  // T0+7800: diam 3 detik → tuts pulse + "Tekan tuts ini!"
  // T0+10800: auto-unfreeze
  // (kalau soal sama: skip fase not oranye langsung ke not biru)

  const isSame     = (startIdx === targetIdx);
  const T_FADE_IN  = 400;
  const T_HOLD_SRC = 3000;  // diam di not oranye (selalu 3 detik, termasuk soal same)
  const T_MOVE_1   = 600;   // bergerak ke not biru
  const T_HOLD_TGT = 3000;                  // diam di not biru
  const T_ARROW    = 800;                   // panah tumbuh
  const T_HOLD_KEY = 3000;                  // diam di tuts

  // Titik waktu absolut
  const P0 = 0;
  const P1 = P0 + T_FADE_IN;                        // mulai hold not oranye
  const P2 = P1 + T_HOLD_SRC;                       // mulai gerak ke not biru
  const P3 = P2 + T_MOVE_1;                         // mulai hold not biru
  const P4 = P3 + T_HOLD_TGT;                       // mulai tumbuh panah
  const P5 = P4 + T_ARROW;                          // mulai hold tuts
  const P6 = P5 + T_HOLD_KEY;                       // selesai → unfreeze
  const TOTAL_MS = P6;

  let startTime = null;
  function lerp(a,b,t){return a+(b-a)*t;}
  function easeInOut(t){return t<.5?2*t*t:-1+(4-2*t)*t;}

  function frame(ts){
    if(!_spActive){return;}  // sudah di-cleanup dari luar
    if(!startTime) startTime = ts;
    const e = ts - startTime;  // elapsed ms

    const svg = document.getElementById('spotlightArrowSvg');

    if(e < P1){
      // Fade in → spotlight not oranye (atau not biru kalau sama)
      const p = easeInOut(e / T_FADE_IN);
      const cx = noteSrc.x;  // selalu mulai di not oranye
      const cy = noteSrc.y;
      spDrawDark(cx, cy, R_NOTE * p);
      spHideLabel();
      if(svg) svg.innerHTML='';
    }
    else if(e < P2){
      // Diam di not oranye (selalu tampil, termasuk soal same)
      spDrawDark(noteSrc.x, noteSrc.y, R_NOTE);
      spSetLabel('🟠 Ini posisi awalmu', noteSrc.x, noteSrc.y, true);
      if(svg) svg.innerHTML='';
    }
    else if(e < P3){
      // Gerak spotlight dari not oranye → not biru
      const p = easeInOut(Math.min(1,(e - P2) / T_MOVE_1));
      const cx = lerp(noteSrc.x, noteTgt.x, p);
      const cy = lerp(noteSrc.y, noteTgt.y, p);
      spDrawDark(cx, cy, R_NOTE);
      spHideLabel();
      if(svg) svg.innerHTML='';
    }
    else if(e < P4){
      // Diam di not biru
      spDrawDark(noteTgt.x, noteTgt.y, R_NOTE);
      spSetLabel('🔵 Cari tuts note ini di piano!', noteTgt.x, noteTgt.y, true);
      if(svg) svg.innerHTML='';
    }
    else if(e < P5){
      // Panah tumbuh dari not biru → tuts
      const p = easeInOut(Math.min(1,(e - P4) / T_ARROW));
      // Spotlight melebar perlahan ke bawah agar tuts juga keliatan
      const cx = lerp(noteTgt.x, keyPos.x, p * 0.35);
      const cy = lerp(noteTgt.y, keyPos.y, p * 0.35);
      const r  = lerp(R_NOTE, Math.max(R_NOTE, R_KEY), p);
      spDrawDark(cx, cy, r);
      spSetLabel('👆 Tekan tuts ini!', keyPos.x, keyPos.bottom, false);
      spDrawArrow(noteTgt.x, noteTgt.y,
                  keyPos.x,  keyPos.y, p);
      const tk = Math.min(targetIdx, whiteKeys.length-1);
      if(p > 0.4) whiteKeys[tk]?.classList.add('sp-pulse');
    }
    else if(e < P6){
      // Diam di tuts — semua terlihat jelas
      spDrawDark(keyPos.x, keyPos.y, R_KEY);
      spSetLabel('👆 Tekan tuts ini!', keyPos.x, keyPos.bottom, false);
      spDrawArrow(noteTgt.x, noteTgt.y,
                  keyPos.x,  keyPos.y, 1);
      const tk = Math.min(targetIdx, whiteKeys.length-1);
      whiteKeys[tk]?.classList.add('sp-pulse');
    }

    if(e < TOTAL_MS){
      _spRaf = requestAnimationFrame(frame);
    } else {
      spFinish();
    }
  }
  _spRaf = requestAnimationFrame(frame);

  // Safety timeout sedikit lebih dari TOTAL_MS
  _spTimer = setTimeout(spFinish, TOTAL_MS + 500);
}

function spFinish(){
  if(!_spActive) return;
  cleanupSpotlight();
  canClick = true;
}

function spSkip(e){
  // Tap layar = skip, lalu teruskan tap ke elemen di bawah overlay
  spFinish();
  // Teruskan tap: cari elemen di posisi tap dan klik kalau itu tuts piano
  if(e && canClick){
    const ov = document.getElementById('spotlightOverlay');
    if(ov) ov.style.pointerEvents = 'none';  // langsung non-aktifkan overlay
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if(el){
      // Cari tuts piano (white-key) terdekat
      const key = el.closest ? el.closest('[data-idx]') : null;
      if(key){
        const idx = parseInt(key.getAttribute('data-idx'), 10);
        if(!isNaN(idx)) setTimeout(()=>handleClick(idx), 10);
      }
    }
  }
}

function cleanupSpotlight(){
  _spActive = false;
  if(_spRaf){ cancelAnimationFrame(_spRaf); _spRaf = null; }
  if(_spTimer){ clearTimeout(_spTimer); _spTimer = null; }

  // Langsung non-aktifkan pointer-events agar tidak block input piano
  const ov = document.getElementById('spotlightOverlay');
  if(ov){
    ov.style.pointerEvents = 'none';  // <-- langsung, sebelum fade
    ov.style.transition = 'opacity .35s';
    ov.style.opacity    = '0';
    setTimeout(()=>{
      ov.classList.remove('show');
      ov.style.opacity       = '';
      ov.style.pointerEvents = '';  // reset ke CSS default
      const svg = document.getElementById('spotlightArrowSvg');
      if(svg) svg.innerHTML = '';
      if(_spLabelEl){ _spLabelEl.remove(); _spLabelEl = null; }
    }, 380);
  }
  // Hapus pulse dari semua tuts
  whiteKeys.forEach(k => k.classList.remove('sp-pulse'));
}

// ══ END: SPOTLIGHT ══


// ══ SECTION: SPLASH LOGIC ══
(function initSplash() {
  // Buat gelembung naik (bubble particles)
  const container = document.getElementById('splashStars');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('div');
    s.className = 'splash-star';
    const size = Math.random() * 5 + 2;
    const delay = (Math.random() * 6).toFixed(1);
    const dur   = (Math.random() * 5 + 4).toFixed(1);
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      bottom:${Math.random()*30}%;
      top:auto;
      --sd:${dur}s;
      animation-duration:${dur}s;
      animation-delay:${delay}s;
    `;
    container.appendChild(s);
  }
})();

function splashEnter() {
  // Request fullscreen saat user tap (harus dari gesture)
  const el = document.documentElement;
  if(el.requestFullscreen){ el.requestFullscreen().catch(()=>{}); }
  else if(el.webkitRequestFullscreen){ el.webkitRequestFullscreen(); }
  else if(el.mozRequestFullScreen){ el.mozRequestFullScreen(); }

  resumeAudio();
  const splash = document.getElementById('splashScreen');
  splash.classList.add('fade-out');
  setTimeout(() => {
    splash.style.display = 'none';
    // Satu hit penanda: C6 xylophone + C7 glocken bersamaan di ketukan 1
    playXylophone(XFREQS['C5'] * 2, 0.7, 0.22, 0);
    playGlocken(XFREQS['C6'] * 2, 2.2, 0.22, 0);
    // Tunggu 1 bar (4 ketuk) lalu mulai musik loop
    setTimeout(startBgMusic, 4 * BEAT_SEC * 1000);
  }, 700);
}


