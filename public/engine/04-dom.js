// ══════════════════════════════════════════════════════════════════
// engine/04-dom.js
// Inject CSS styles + HTML DOM structure untuk semua screens
// ══════════════════════════════════════════════════════════════════
// FOKUS PENGEMBANGAN:
//   - Ubah CSS per screen di sini (BASE_CSS)
//   - Ubah struktur DOM (screen/card/button) di injectDOM()
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { CFG, THEME, tr } = MKE;

const BASE_CSS = `
:root {
  --accent:#0EA5E9; --accent-dark:#0369A1; --accent-rgb:14,165,233;
  --bg-top:#E0F2FE; --bg-mid:#BAE6FD; --bg-bot:#7DD3FC;
  --text:#1F2937; --text-muted:#64748B;
  --card-bg:rgba(255,253,245,0.97); --card-border:rgba(14,165,233,.25);
  --body-grad:linear-gradient(180deg,var(--bg-top) 0%,var(--bg-mid) 35%,var(--bg-bot) 65%,var(--accent) 100%);
  --stripe:repeating-linear-gradient(90deg,var(--accent) 0,var(--accent) 18px,var(--accent-dark) 18px,var(--accent-dark) 36px);
  --note1:#F59E0B; --note2:#0EA5E9; --correct:#22C55E; --wrong:#EF4444;
  --radius:18px;
}

/* ── MASCOT IMAGE — render dari CFG.mascotImage (gambar yang di-upload user) ── */
.mke-mascot-img{display:inline-block;vertical-align:middle;border-radius:18%;
  object-fit:cover;filter:drop-shadow(0 4px 12px rgba(0,0,0,.32));}
.mke-mascot-img-splash{width:clamp(80px,22vw,130px);height:clamp(80px,22vw,130px);
  border-radius:22%;animation:mascotBounce 2.4s ease-in-out infinite;
  filter:drop-shadow(0 8px 20px rgba(0,0,0,.2));}
.mke-mascot-img-start{width:clamp(64px,18vw,96px);height:clamp(64px,18vw,96px);
  border-radius:22%;animation:mascotBounce 2.4s ease-in-out infinite;}
.mke-mascot-img-title{width:clamp(32px,8vw,48px);height:clamp(32px,8vw,48px);
  border-radius:24%;margin-right:10px;vertical-align:-12px;}
.mke-mascot-img-hud{width:clamp(22px,5vw,30px);height:clamp(22px,5vw,30px);
  border-radius:30%;margin-right:6px;vertical-align:middle;}
.mke-mascot-img-deco{width:clamp(28px,7vw,42px);height:clamp(28px,7vw,42px);
  border-radius:24%;}

*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
html,body{min-height:100vh;min-height:100dvh;font-family:'Baloo 2','Quicksand',sans-serif;color:var(--text);}
body{background:var(--body-grad);display:flex;flex-direction:column;align-items:center;padding:0 0 32px;overflow-x:hidden;min-height:100dvh;}

/* Floating bg decorations */
.leaf-float{position:fixed;pointer-events:none;z-index:1;animation:leafFloat var(--lf,7s) ease-in-out infinite alternate;}
@keyframes leafFloat{0%{transform:translateY(0) rotate(-8deg)}100%{transform:translateY(-16px) rotate(8deg)}}
.bush-left,.animal-right{position:fixed;bottom:clamp(8px,2vw,20px);z-index:4;pointer-events:none;display:flex;flex-direction:column;gap:6px;align-items:center;}
.bush-left{left:clamp(4px,1.5vw,14px);}
.animal-right{right:clamp(4px,1.5vw,14px);}
.bush-item,.animal-item{font-size:clamp(22px,6vw,34px);filter:drop-shadow(1px 3px 5px rgba(0,0,0,.18));}
.bush-item{animation:bushSway var(--bs,5s) ease-in-out infinite alternate;}
.animal-item{animation:animalBob var(--ab,4s) ease-in-out infinite alternate;}
@keyframes bushSway{from{transform:rotate(-5deg) scale(.97)}to{transform:rotate(5deg) scale(1.03)}}
@keyframes animalBob{from{transform:translateY(0) scale(.97)}to{transform:translateY(-6px) scale(1.03)}}
body.game-active .bush-left,body.game-active .animal-right{opacity:.3;}

/* Screens base */
.screen{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;padding:24px;text-align:center;transition:opacity .4s;overflow-y:auto;}
.screen.hidden{opacity:0;pointer-events:none;}

/* ── SPLASH ── */
#splashScreen{background:linear-gradient(180deg,var(--bg-bot),var(--bg-mid),var(--bg-top));color:var(--text);padding-top:60px;}
#splashScreen.fade-out{opacity:0;}
#splashStars{position:absolute;inset:0;pointer-events:none;overflow:hidden;}
.splash-star{position:absolute;background:rgba(255,255,255,.85);border-radius:50%;animation:starFloat var(--sd,3s) ease-in-out infinite alternate;}
@keyframes starFloat{from{transform:translateY(0);opacity:.3}to{transform:translateY(-20px);opacity:.9}}
.splash-title{font-family:'Fredoka One',cursive;font-size:clamp(22px,7vw,38px);margin-bottom:14px;text-shadow:0 2px 0 rgba(0,0,0,.15);z-index:2;}
.splash-mascot{font-size:clamp(80px,22vw,130px);margin-bottom:20px;animation:mascotBounce 2.4s ease-in-out infinite;z-index:2;filter:drop-shadow(0 8px 20px rgba(0,0,0,.2));}
@keyframes mascotBounce{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-10px) scale(1.05)}}
.splash-tap{font-family:'Fredoka One',cursive;font-size:clamp(15px,4.2vw,20px);color:var(--accent-dark);background:#fff;padding:14px 38px;border-radius:50px;border:none;cursor:pointer;z-index:2;box-shadow:0 5px 0 var(--accent-dark),0 0 0 rgba(255,255,255,0);animation:pulseShadow 1.5s ease-in-out infinite;}
@keyframes pulseShadow{0%,100%{box-shadow:0 5px 0 var(--accent-dark),0 0 0 rgba(255,255,255,0)}50%{box-shadow:0 5px 0 var(--accent-dark),0 0 22px rgba(255,255,255,.7)}}
.splash-emoji-float{position:absolute;font-size:clamp(18px,5vw,28px);animation:leafFloat var(--ef,4s) ease-in-out infinite alternate;pointer-events:none;opacity:.7;}

/* ── START ── */
#startScreen{background:linear-gradient(160deg,var(--bg-top) 0%,var(--bg-mid) 35%,var(--bg-bot) 68%);padding-top:40px;padding-bottom:40px;}
.start-card{background:var(--card-bg);border:3px solid var(--card-border);border-radius:32px;padding:clamp(22px,5.5vw,36px) clamp(24px,6.5vw,40px);box-shadow:0 8px 40px rgba(0,0,0,.12),inset 0 1px 0 rgba(255,255,255,.9);display:flex;flex-direction:column;align-items:center;max-width:380px;width:calc(100% - 32px);position:relative;z-index:2;}
.start-card::before{content:'';position:absolute;top:0;left:0;right:0;height:9px;background:var(--stripe);border-radius:32px 32px 0 0;}
.mascot-wrap{font-size:clamp(64px,18vw,96px);animation:mascotBounce 2.4s ease-in-out infinite;margin:8px 0;}
.start-title{font-family:'Fredoka One',cursive;font-size:clamp(18px,5.3vw,26px);color:var(--accent-dark);margin-bottom:6px;text-align:center;}
.start-subtitle{font-size:clamp(12px,3.4vw,15px);color:var(--text-muted);margin-bottom:14px;line-height:1.45;text-align:center;}
.start-btn-group{display:flex;flex-direction:column;gap:10px;width:100%;margin-top:12px;}
/* ── NOTE LABEL SELECTOR (start screen) ── */
.label-selector{width:100%;background:rgba(0,0,0,.04);border:1.5px dashed var(--card-border);border-radius:18px;padding:10px 12px;margin-top:8px;display:flex;flex-direction:column;gap:6px;}
.label-selector-title{font-family:'Fredoka One',cursive;font-size:clamp(11px,3vw,13px);color:var(--text-muted);text-align:center;}
.label-selector-btns{display:flex;gap:4px;background:rgba(0,0,0,.06);border-radius:12px;padding:3px;}
.label-selector-btn{flex:1;font-family:'Fredoka One',cursive;font-size:clamp(11px,3vw,13px);background:transparent;border:none;border-radius:9px;padding:7px 6px;cursor:pointer;color:var(--text-muted);transition:all .15s;letter-spacing:.2px;}
.label-selector-btn.active{background:var(--accent);color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.15);}
.btn{font-family:'Fredoka One',cursive;font-size:clamp(14px,4vw,17px);padding:12px 24px;border-radius:50px;border:none;cursor:pointer;color:#fff;box-shadow:0 4px 0 var(--accent-dark);transition:transform .12s cubic-bezier(.34,1.56,.64,1),box-shadow .12s,filter .12s;text-align:center;letter-spacing:.2px;}
.btn:hover:not(:disabled){filter:brightness(1.05);}
.btn:active:not(:disabled){transform:translateY(3px) scale(.97);box-shadow:0 1px 0 var(--accent-dark);}
.btn-primary{background:linear-gradient(135deg,var(--accent),var(--accent-dark));text-shadow:0 1px 0 rgba(0,0,0,.12);}
.btn-secondary{background:linear-gradient(135deg,#94A3B8,#64748B);box-shadow:0 4px 0 #475569;}
.btn-secondary:active{box-shadow:0 2px 0 #475569;}
.btn-teach{background:linear-gradient(135deg,#6366F1,#4F46E5);box-shadow:0 4px 0 #3730A3;}
.btn-teach:active{box-shadow:0 2px 0 #3730A3;}
.btn-cert{background:linear-gradient(135deg,#F59E0B,#D97706);box-shadow:0 4px 0 #92400E;}
.btn-cert:active{box-shadow:0 2px 0 #92400E;}
.btn-report{background:linear-gradient(135deg,#6366F1,#4F46E5);box-shadow:0 4px 0 #3730A3;}
.btn-report:active{box-shadow:0 2px 0 #3730A3;}
.btn-home{background:linear-gradient(135deg,#94A3B8,#64748B);box-shadow:0 4px 0 #475569;}
.btn-home:active{box-shadow:0 2px 0 #475569;}
.btn:disabled{opacity:.5;cursor:not-allowed;filter:grayscale(.3);}
.btn.hidden-btn{display:none !important;}
/* Tombol level terkunci — tampak disabled tapi tetap visible */
.btn.btn-locked{opacity:.45;filter:grayscale(.5);cursor:not-allowed;pointer-events:none;}
.app-header{text-align:center;margin-bottom:12px;width:calc(100% - 24px);max-width:400px;z-index:3;}
.app-header-title{font-family:'Fredoka One',cursive;font-size:clamp(17px,5.2vw,26px);margin-bottom:8px;color:var(--accent-dark);text-shadow:0 1px 0 rgba(255,255,255,.8);}
.note-chips{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;}
.note-chip{font-family:'Fredoka One',cursive;font-size:clamp(11px,2.8vw,14px);padding:5px 10px;border-radius:50px;color:#fff;background:linear-gradient(135deg,var(--secondary),var(--accent-dark));box-shadow:0 3px 0 rgba(0,0,0,.18);animation:chipPop .5s cubic-bezier(.34,1.56,.64,1) both;}
@keyframes chipPop{from{transform:scale(0) translateY(8px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}
.clef-header-badge{display:inline-block;font-family:'Fredoka One',cursive;font-size:12px;padding:4px 14px;border-radius:50px;background:var(--secondary);color:#fff;border:1.5px solid rgba(0,0,0,.12);margin-top:4px;box-shadow:0 2px 0 rgba(0,0,0,.18);}

/* ── TEACH ── */
#teachScreen{background:var(--body-grad);color:var(--text);padding-top:30px;padding-bottom:80px;}
.teach-container{width:calc(100% - 24px);max-width:400px;display:flex;flex-direction:column;align-items:center;gap:10px;}
.teach-header h2{font-family:'Fredoka One',cursive;font-size:clamp(18px,5vw,22px);color:var(--accent-dark);margin-bottom:4px;text-align:center;}
.teach-header p{font-size:clamp(11px,3vw,13px);color:var(--text-muted);text-align:center;}
.clef-tabs{display:flex;gap:8px;margin:8px 0;}
.clef-tab{font-family:'Fredoka One',cursive;font-size:14px;padding:8px 18px;border-radius:50px;border:none;cursor:pointer;background:rgba(255,255,255,.5);color:var(--text-muted);box-shadow:0 2px 0 rgba(0,0,0,.1);transition:all .2s;}
.clef-tab.active{background:linear-gradient(135deg,var(--accent),var(--accent-dark));color:#fff;box-shadow:0 3px 0 var(--accent-dark);}
.clef-tab.disabled{opacity:.35;cursor:not-allowed;}
.teach-section-header{font-family:'Fredoka One',cursive;font-size:14px;color:var(--accent-dark);margin:8px 0 2px;letter-spacing:.3px;text-align:center;}
.anim-title{font-family:'Fredoka One',cursive;font-size:15px;color:var(--accent-dark);text-align:center;margin:4px 0;}
#teachStaffCanvas{width:100%;max-width:380px;height:230px;background:rgba(255,255,255,.5);border-radius:14px;border:2px solid var(--card-border);display:block;}
#teachPianoWrap{width:100%;max-width:380px;overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:10px;background:rgba(0,0,0,.05);padding:4px 0;}
#teachPiano{position:relative;height:110px;}
.teach-empty-msg{background:rgba(255,255,255,.7);border:2px dashed var(--card-border);border-radius:14px;padding:30px 20px;text-align:center;color:var(--text-muted);font-family:'Fredoka One',cursive;font-size:14px;line-height:1.6;width:100%;max-width:380px;}
.teach-empty-msg .big{font-size:36px;margin-bottom:10px;display:block;}
.teach-controls{display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap;justify-content:center;}
.teach-controls button{font-family:'Fredoka One',cursive;font-size:14px;padding:8px 16px;border-radius:50px;border:2px solid var(--card-border);cursor:pointer;background:var(--card-bg);color:var(--text);}
.teach-controls button.primary{background:linear-gradient(135deg,var(--accent),var(--accent-dark));color:#fff;border:none;box-shadow:0 3px 0 var(--accent-dark);}
#animCounter{font-size:12px;color:var(--text-muted);margin:0 8px;}
.prog-dots{display:flex;gap:4px;justify-content:center;margin-top:6px;}
.prog-dot{width:8px;height:8px;border-radius:50%;background:rgba(0,0,0,.2);}
.prog-dot.active{background:var(--accent);transform:scale(1.3);}
.prog-dot.done{background:var(--correct);}
.press-prompt{font-family:'Fredoka One',cursive;font-size:14px;color:var(--accent-dark);background:rgba(255,255,255,.85);padding:8px 16px;border-radius:50px;margin:4px 0;animation:pulseShadow 1.5s ease-in-out infinite;display:none;}
.press-prompt.show{display:inline-block;}

/* ── GAME ── */
#gameScreen{background:var(--body-grad);color:var(--text);padding:10px 12px 80px;}
.game-wrap{width:calc(100% - 16px);max-width:400px;display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:8px;z-index:2;margin:0 auto;}
.game-hud{display:flex;justify-content:space-between;align-items:center;width:100%;gap:6px;padding:0 4px;}
.hud-title{font-family:'Fredoka One',cursive;font-size:15px;color:var(--accent-dark);flex:1;text-align:center;}
.back-btn{background:var(--card-bg);border:2px solid var(--card-border);border-radius:50px;padding:6px 12px;font-size:12px;font-family:'Fredoka One',cursive;color:var(--text);cursor:pointer;}
.back-btn.hint-blink{animation:hintBlink 1s ease-in-out 6;}
@keyframes hintBlink{0%,100%{background:var(--card-bg);color:var(--text);}50%{background:var(--accent);color:#fff;transform:scale(1.05);}}
.timer-hud{background:linear-gradient(135deg,var(--accent),var(--accent-dark));color:#fff;padding:6px 14px;border-radius:50px;font-family:'Fredoka One',cursive;font-size:14px;box-shadow:0 3px 0 var(--accent-dark);display:flex;align-items:center;gap:4px;}
#timeCircle.urgent{animation:urgentPulse .5s ease-in-out infinite;}
@keyframes urgentPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12);color:#FFD700;}}

.clef-badge{display:inline-block;font-family:'Fredoka One',cursive;font-size:12px;padding:3px 12px;border-radius:50px;background:var(--secondary);border:1.5px solid rgba(0,0,0,.12);color:#fff;box-shadow:0 2px 0 rgba(0,0,0,.18);}
.clef-notice{position:fixed;top:28%;left:50%;transform:translateX(-50%);z-index:50;font-family:'Fredoka One',cursive;font-size:26px;opacity:0;transition:opacity .4s, top .25s;pointer-events:none;text-shadow:0 2px 8px rgba(0,0,0,.3);background:rgba(255,255,255,.9);padding:8px 20px;border-radius:50px;}
#staffCanvas{width:100%;max-width:380px;height:250px;background:rgba(255,255,255,.6);border-radius:14px;border:2px solid var(--card-border);display:block;}
#pianoWrap{width:100%;max-width:380px;overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:10px;background:rgba(0,0,0,.08);padding:4px 0;box-shadow:inset 0 2px 4px rgba(0,0,0,.1);}
#piano{position:relative;height:130px;}

/* ── WHITE KEY COLORS ── */
/* .active  = tuts start note (ORANYE, muncul di Level 1 & 2) */
/* .hit     = tuts ditekan benar / target highlight saat salah (BIRU) */
/* .hit-green = jawaban BENAR final (HIJAU) */
/* .miss    = tuts ditekan salah (MERAH, shake) */
/* .mic-detected = tuts terdeteksi mic (UNGU, pulse) */
.white-key{position:absolute;top:0;bottom:0;background:linear-gradient(180deg,#fff 0%,#F8FAFC 85%,#E2E8F0 100%);border:1.5px solid #94A3B8;border-radius:0 0 8px 8px;box-shadow:0 3px 0 #94A3B8,inset 0 -6px 10px rgba(0,0,0,.06);cursor:pointer;transition:transform .08s ease,box-shadow .08s ease,background .1s ease;transform-origin:50% 100%;}
.white-key:active{transform:scale(.94) translateY(2px);box-shadow:0 1px 0 #94A3B8,inset 0 -4px 8px rgba(0,0,0,.08);}
.white-key.active{background:linear-gradient(180deg,rgba(253,186,116,.85) 0%,#F59E0B 85%,#D97706 100%) !important;border-color:#D97706 !important;box-shadow:0 3px 0 #B45309 !important;}
.white-key.hit{background:linear-gradient(180deg,rgba(147,197,253,.9) 0%,#3B82F6 85%,#2563EB 100%) !important;border-color:#2563EB !important;box-shadow:0 3px 0 #1E40AF !important;animation:keyPressMicro .18s ease;}
.white-key.hit-green{background:linear-gradient(180deg,rgba(134,239,172,.9) 0%,#22C55E 85%,#16A34A 100%) !important;border-color:#16A34A !important;box-shadow:0 3px 0 #15803D !important;animation:correctBounce .42s cubic-bezier(.34,1.56,.64,1);}
.white-key.miss{animation:wrongShake .35s cubic-bezier(.36,.07,.19,.97);background:linear-gradient(180deg,rgba(254,202,202,.9),#EF4444) !important;border-color:#DC2626 !important;box-shadow:0 3px 0 #B91C1C !important;}
.white-key.mic-detected{background:linear-gradient(180deg,rgba(196,181,253,.9),#A78BFA) !important;border-color:#7C3AED !important;animation:micPulse .8s ease-in-out infinite;}
@keyframes micPulse{0%,100%{box-shadow:0 3px 0 #7C3AED,0 0 0 rgba(167,139,250,0)}50%{box-shadow:0 3px 0 #7C3AED,0 0 18px rgba(167,139,250,.7)}}
.white-key.sp-pulse{animation:spPulse .5s ease-in-out infinite alternate;}
@keyframes spPulse{from{box-shadow:0 3px 0 var(--accent-dark),0 0 0 0 rgba(var(--accent-rgb),.6)}to{box-shadow:0 3px 0 var(--accent-dark),0 0 0 14px rgba(var(--accent-rgb),0)}}
@keyframes keyPressMicro{0%{transform:scale(1)}40%{transform:scale(.95) translateY(1px)}100%{transform:scale(1)}}
@keyframes correctBounce{0%{transform:scale(1)}25%{transform:scale(1.08) translateY(-3px)}55%{transform:scale(.97) translateY(1px)}100%{transform:scale(1)}}
@keyframes wrongShake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(3px)}30%,50%,70%{transform:translateX(-5px)}40%,60%{transform:translateX(5px)}}
@keyframes rubberWrong{
  0%{transform:scaleX(1) scaleY(1)}
  12%{transform:scaleX(1.06) scaleY(.92)}
  28%{transform:scaleX(.93) scaleY(1.08)}
  44%{transform:scaleX(1.04) scaleY(.95)}
  60%{transform:scaleX(.97) scaleY(1.04)}
  76%{transform:scaleX(1.02) scaleY(.98)}
  100%{transform:scaleX(1) scaleY(1)}
}
#pianoWrap.piano-wrong{animation:rubberWrong .55s cubic-bezier(.36,.07,.19,.97);transform-origin:center bottom;}
/* kompatibilitas: nama lama .miss animation tetap jalan */
@keyframes missShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
.black-key{position:absolute;top:0;height:65%;background:linear-gradient(180deg,#334155 0%,#1E293B 85%,#0F172A 100%);border:1px solid #000;border-radius:0 0 5px 5px;box-shadow:0 2px 0 #000,inset 0 -4px 6px rgba(0,0,0,.4);z-index:2;cursor:pointer;}
.black-key.hit{background:linear-gradient(180deg,var(--accent),var(--accent-dark));}
.key-label{position:absolute;bottom:8px;left:0;right:0;text-align:center;pointer-events:none;}
.key-solfege{font-family:'Fredoka One',cursive;font-size:clamp(9px,2.3vw,12px);color:var(--accent-dark);line-height:1;}
.key-note{font-family:'Nunito',sans-serif;font-size:clamp(7px,1.8vw,10px);color:var(--text-muted);opacity:.7;line-height:1.2;}
.middle-c-star-game{position:absolute;top:6px;left:0;right:0;text-align:center;color:#F59E0B;font-size:13px;pointer-events:none;}

..song-label{font-family:'Fredoka One',cursive;font-size:13px;color:var(--accent-dark);}
.progress-bar-wrap{width:100%;max-width:380px;padding:2px 0;}
.progress-bar-track{height:10px;border-radius:99px;background:rgba(255,255,255,0.35);box-shadow:inset 0 2px 4px rgba(0,0,0,0.15),inset 0 -1px 2px rgba(255,255,255,0.4);overflow:hidden;position:relative;}
.progress-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--pb-from,#f9a8d4),var(--pb-to,#818cf8));transition:width 0.4s cubic-bezier(.34,1.56,.64,1);position:relative;}
.progress-bar-fill::after{content:'';position:absolute;top:1.5px;left:6px;right:35%;height:3px;border-radius:99px;background:rgba(255,255,255,0.55);pointer-events:none;}
.game-hint-label{position:fixed;top:38%;left:50%;transform:translateX(-50%);z-index:40;font-family:'Fredoka One',cursive;font-size:18px;pointer-events:none;transition:opacity .3s;}
.game-hint-label.hidden-gh{opacity:0;}
.gh-badge{background:rgba(0,0,0,.78);color:#fff;padding:8px 18px;border-radius:50px;}

.retry-notice{background:rgba(239,68,68,.12);border:1.5px solid rgba(239,68,68,.4);border-radius:12px;padding:6px 12px;color:#991B1B;font-size:12px;text-align:center;margin:2px 0;}
.retry-notice.hidden-r{display:none;}
#feedbackPop{position:fixed;top:42%;left:50%;transform:translate(-50%,-50%) scale(0);font-size:80px;z-index:60;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1);}
#feedbackPop.show{transform:translate(-50%,-50%) scale(1);animation:popFade 1s ease forwards;}
@keyframes popFade{0%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(.5)}}
#burst{position:fixed;inset:0;pointer-events:none;z-index:55;opacity:0;}
#burst.active{animation:burstFlash .8s ease;background:radial-gradient(circle,rgba(34,197,94,.28) 0%,transparent 70%);}
@keyframes burstFlash{0%{opacity:0}50%{opacity:1}100%{opacity:0}}
#countdownOverlay{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.7);opacity:0;pointer-events:none;transition:opacity .3s;}
#countdownOverlay.show{opacity:1;pointer-events:auto;}
#countdownNum{font-family:'Fredoka One',cursive;font-size:clamp(100px,25vw,180px);color:#fff;text-shadow:0 6px 20px rgba(0,0,0,.5);}
@keyframes countPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}

/* ── SCORE ── */
#scoreScreen{background:var(--body-grad);overflow-y:auto;padding:40px 24px;}
.score-card{background:var(--card-bg);border:3px solid var(--card-border);border-radius:32px;padding:28px 24px;max-width:400px;width:calc(100% - 32px);text-align:center;margin:auto;box-shadow:0 8px 40px rgba(0,0,0,.12);position:relative;}
.score-card::before{content:'';position:absolute;top:0;left:0;right:0;height:9px;background:var(--stripe);border-radius:32px 32px 0 0;}
.score-trophy{font-size:80px;margin:8px 0;}
#levelBadge{font-size:12px;color:var(--text-muted);margin-bottom:8px;}
#rewardDisplay{font-size:40px;letter-spacing:8px;margin:10px 0;}
.reward-empty{opacity:.2;}
#comment{font-family:'Fredoka One',cursive;font-size:16px;color:var(--accent-dark);margin:8px 0 12px;line-height:1.4;}
.stat-pills{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:12px 0;}
.stat-pill{background:rgba(0,0,0,.05);border-radius:50px;padding:6px 14px;font-size:13px;font-family:'Fredoka One',cursive;}
.score-buttons{display:flex;flex-direction:column;gap:8px;margin-top:14px;}
#certHint{font-family:'Fredoka One',cursive;font-size:11px;color:#92400E;opacity:.72;text-align:center;margin-top:2px;line-height:1.45;}

/* ── MODALS ── */
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:500;display:flex;align-items:center;justify-content:center;padding:24px;}
.modal-backdrop.hidden{display:none;}
.modal-box{background:var(--card-bg);border-radius:24px;padding:24px;max-width:360px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.4);border:3px solid var(--card-border);animation:modalPop .35s cubic-bezier(.34,1.56,.64,1);max-height:85vh;overflow-y:auto;}
@keyframes modalPop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
.modal-box.thankyou{animation:thankyouFlash .9s ease;}
@keyframes thankyouFlash{0%,100%{transform:scale(1)}50%{transform:scale(1.1);box-shadow:0 0 40px var(--accent);}}
.modal-box h3{font-family:'Fredoka One',cursive;color:var(--accent-dark);font-size:20px;margin-bottom:8px;text-align:center;}
.modal-box p{color:var(--text-muted);font-size:13px;margin-bottom:14px;text-align:center;}
.modal-box input{width:100%;padding:12px;font-size:16px;border:2px solid var(--card-border);border-radius:12px;font-family:'Baloo 2',sans-serif;margin-bottom:12px;}
.modal-box input:focus{outline:none;border-color:var(--accent);}
.modal-btns{display:flex;flex-direction:column;gap:8px;}
.cert-modal-cancel{background:rgba(0,0,0,.08);color:var(--text-muted);border:none;padding:10px;border-radius:50px;font-family:'Fredoka One',cursive;cursor:pointer;}
#reportPreview{background:rgba(255,255,255,.6);border-radius:12px;padding:12px;margin-bottom:12px;max-height:300px;overflow-y:auto;}

/* ── SPOTLIGHT ── */
#spotlightOverlay{position:fixed;inset:0;z-index:500;pointer-events:none;opacity:0;transition:opacity .3s;}
#spotlightOverlay.show{opacity:1;pointer-events:auto;}
#spotlightCanvas{position:fixed;inset:0;pointer-events:none;}
#spotlightArrowSvg{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;}
.sp-label{position:fixed;z-index:520;background:rgba(255,255,255,.95);border-radius:12px;padding:6px 14px;font-size:14px;font-weight:700;font-family:'Fredoka One',cursive;color:var(--accent-dark);box-shadow:0 4px 16px rgba(0,0,0,.3);transform:translateX(-50%);pointer-events:none;transition:opacity .2s;white-space:nowrap;}

/* ── MIC + HELP buttons ── */
#micBtn{position:fixed;bottom:16px;right:16px;width:52px;height:52px;border-radius:50%;border:none;background:linear-gradient(135deg,var(--accent),var(--accent-dark));color:#fff;font-size:22px;cursor:pointer;box-shadow:0 4px 0 var(--accent-dark),0 4px 14px rgba(0,0,0,.15);z-index:80;opacity:0;pointer-events:none;transition:opacity .3s;}
#micBtn.visible{opacity:1;pointer-events:auto;}
#micBtn.mic-active{background:linear-gradient(135deg,#EF4444,#B91C1C);animation:micActivePulse 1s ease-in-out infinite;}
@keyframes micActivePulse{0%,100%{box-shadow:0 4px 0 #B91C1C,0 0 0 0 rgba(239,68,68,.7)}50%{box-shadow:0 4px 0 #B91C1C,0 0 0 16px rgba(239,68,68,0)}}
#micStatusLabel{position:fixed;bottom:76px;right:16px;background:rgba(0,0,0,.8);color:#fff;padding:6px 12px;border-radius:50px;font-family:'Fredoka One',cursive;font-size:12px;z-index:79;opacity:0;pointer-events:none;transition:opacity .3s;max-width:calc(100% - 40px);white-space:nowrap;}
#micStatusLabel.show{opacity:1;}
#helpBtn{position:fixed;bottom:16px;left:16px;padding:10px 14px;border-radius:50px;border:2px solid var(--card-border);background:var(--card-bg);color:var(--accent-dark);font-family:'Fredoka One',cursive;font-size:12px;cursor:pointer;box-shadow:0 3px 0 var(--accent-dark);z-index:80;opacity:0;pointer-events:none;transition:opacity .3s;}
#helpBtn.visible{opacity:1;pointer-events:auto;}

/* ── STREAK BALLOON ── */
#streakBalloon{position:fixed;top:18%;left:50%;transform:translateX(-50%) scale(0);z-index:90;pointer-events:none;
  background:#fff;border-radius:20px;padding:10px 22px;box-shadow:0 6px 24px rgba(0,0,0,.18);
  font-family:'Fredoka One',cursive;font-size:clamp(15px,4.5vw,20px);color:var(--accent-dark);
  white-space:nowrap;transition:transform .35s cubic-bezier(.34,1.56,.64,1);}
#streakBalloon.show{transform:translateX(-50%) scale(1);}
#streakBalloon.hide{transform:translateX(-50%) scale(0);transition:transform .2s ease-in;}
#streakBalloon .streak-num{font-size:1.4em;color:#F59E0B;}

/* ── CONFETTI CANVAS ── */
#confettiCanvas{position:fixed;inset:0;pointer-events:none;z-index:89;opacity:0;}
#confettiCanvas.active{opacity:1;}
`;

// ══ INJECT ═════════════════════════════════════════════════════════
MKE.injectStyles = function() {
  // Google Fonts
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;700;800&family=Fredoka+One&family=Nunito:wght@400;700;800&display=swap';
  document.head.appendChild(link);

  // Viewport meta
  if (!document.querySelector('meta[name="viewport"]')) {
    const m = document.createElement('meta');
    m.name = 'viewport';
    m.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
    document.head.appendChild(m);
  }

  const style = document.createElement('style');
  style.textContent = BASE_CSS;
  document.head.appendChild(style);
};

MKE.injectDOM = function() {
  const T = MKE.THEME;
  const _tr = MKE.tr;
  // v2: iterasi 1,2,3,4 — Level 2 default disabled, Level 4 baru
  const enabledLevels = [1,2,3,4].filter(n => CFG.levels['lv'+n]?.enabled);
  const lvButtonsHtml = enabledLevels.map(n => {
    // id dibutuhkan oleh updateLevelButtons() untuk toggle lock state
    const lockedId = n === 3 ? 'lv3Btn' : n === 4 ? 'lv4Btn' : '';
    // Level 1 selalu unlocked, level lain mulai terkunci
    const icon  = n === 1 ? '🎮' : '🔒';
    const dispN = MKE._displayLevel(n);
    const label = n === 4 ? `🎼 Level ${dispN}` : `${icon} Level ${dispN}`;
    const extraClass = n >= 3 ? ' btn-locked' : '';
    const disabled   = n >= 3 ? ' disabled' : '';
    return `<button class="btn btn-primary${extraClass}" ${lockedId ? `id="${lockedId}"` : ''} onclick="MKE.initGame(${n})"${disabled}>${label}</button>`;
  }).join('');

  const root = document.createElement('div');
  root.id = 'mke-root';
  root.innerHTML = `
    <div class="bush-left" id="bushLeft"></div>
    <div class="animal-right" id="animalRight"></div>
    <div id="floatingDecoContainer"></div>

    <!-- SPLASH -->
    <div id="splashScreen" class="screen">
      <div id="splashStars"></div>
      <div id="splashEmojiContainer"></div>
      <div class="splash-mascot">${T.mascotImage
        ? `<img src="${T.mascotImage}" class="mke-mascot-img mke-mascot-img-splash" alt="">`
        : T.mascot}</div>
      <h1 class="splash-title" id="splashTitle">${T.mascotImage
        ? `<img src="${T.mascotImage}" class="mke-mascot-img mke-mascot-img-title" alt=""> ${CFG.title}`
        : `${T.mascot} ${CFG.title}`}</h1>
      <button class="splash-tap" onclick="MKE.splashEnter()">${_tr('btnPlay')}</button>
    </div>

    <!-- START -->
    <div id="startScreen" class="screen hidden">
      <div class="app-header">
        <div class="app-header-title">${CFG.title}</div>
        <div class="note-chips" id="headerChips"></div>
        ${CFG.headerClef ? `<div class="clef-header-badge">${CFG.headerClef}</div>` : ''}
      </div>
      <div class="start-card">
        <div class="mascot-wrap">${T.mascotImage
          ? `<img src="${T.mascotImage}" class="mke-mascot-img mke-mascot-img-start" alt="">`
          : T.mascot}</div>
        <div class="start-title">${CFG.startCardTitle || CFG.title}</div>
        <div class="start-subtitle">${CFG.subtitle || CFG.tagline || ''}</div>
        <div class="start-btn-group">
          <button class="btn btn-teach" onclick="MKE.showTeachScreen()">${_tr('btnLearn')}</button>
          ${lvButtonsHtml}
        </div>
        <div class="label-selector" id="labelSelector">
          <div class="label-selector-title">${_tr('labelSelectorTitle')}</div>
          <div class="label-selector-btns" role="tablist">
            <button class="label-selector-btn" data-mode="solfege" onclick="MKE.setNoteLabelMode('solfege')">${_tr('labelSolfege')}</button>
            <button class="label-selector-btn" data-mode="abc" onclick="MKE.setNoteLabelMode('abc')">${_tr('labelAbc')}</button>
            <button class="label-selector-btn" data-mode="off" onclick="MKE.setNoteLabelMode('off')">${_tr('labelOff')}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TEACH -->
    <div id="teachScreen" class="screen hidden">
      <div class="teach-container">
        <div class="teach-header">
          <h2>${_tr('teachHeaderTitle')}</h2>
          <p>${CFG.subtitle || ''}</p>
        </div>
        <div class="clef-tabs" id="clefTabs">
          <button class="clef-tab active" id="tabBtnG" onclick="MKE.switchTeachClef('G')">𝄞 ${_tr('clefGLabel')}</button>
          <button class="clef-tab" id="tabBtnF" onclick="MKE.switchTeachClef('F')">𝄢 ${_tr('clefFLabel')}</button>
        </div>
        <div class="teach-section-header" id="teachSectionHeader"></div>
        <div class="anim-title" id="animTitle"></div>
        <div id="teachContent">
          <canvas id="teachStaffCanvas" width="380" height="230"></canvas>
          <div id="teachPianoWrap"><div id="teachPiano"></div></div>
          <div id="pressPrompt" class="press-prompt"></div>
        </div>
        <div class="teach-controls">
          <button id="teachPrev" onclick="MKE.teachPrev()">◀</button>
          <span id="animCounter">Lesson 1 dari 1</span>
          <button id="teachNext" class="primary" onclick="MKE.teachNext()">▶</button>
        </div>
        <div class="prog-dots" id="progDots"></div>
        <div class="teach-controls">
          <button id="watchAgainBtn" onclick="MKE.watchAgain()">${_tr('btnWatchAgain')}</button>
          <button class="primary" onclick="MKE.initGame(1)">${_tr('btnPlayNow')}</button>
          <button onclick="MKE.backToStart()">${_tr('btnBack')}</button>
        </div>
      </div>
    </div>

    <!-- GAME -->
    <div id="gameScreen" class="screen hidden">
      <div class="game-wrap">
        <div class="game-hud">
          <button class="back-btn" onclick="MKE.goHome()">🏠</button>
          <div class="hud-title" id="gameTitle">${T.mascotImage
            ? `<img src="${T.mascotImage}" class="mke-mascot-img mke-mascot-img-hud" alt=""> ${CFG.title}`
            : CFG.title}</div>
          <div class="timer-hud" id="timerHud" style="display:none;">⏱ <span id="timeCircle">78</span></div>
        </div>
        <div class="clef-badge" id="clefBadge">${_tr('clefGLabel')}</div>
        <div id="gameSub" style="font-size:12px;color:var(--text-muted);"></div>
        <canvas id="staffCanvas" width="380" height="250"></canvas>
        <!-- L4 Group Timer Bar -->
        <div id="lv4TimerWrap" style="display:none;width:100%;max-width:380px;padding:3px 0 1px;">
          <div id="lv4TimerTrack" style="height:11px;border-radius:99px;background:rgba(255,255,255,0.35);box-shadow:inset 0 2px 4px rgba(0,0,0,0.15);overflow:hidden;position:relative;">
            <div id="lv4TimerFill" style="height:100%;border-radius:99px;width:100%;background:linear-gradient(90deg,#22C55E,#16A34A);transition:width 0.25s linear,background 0.5s ease;position:relative;">
              <span style="position:absolute;top:1.5px;left:8px;right:35%;height:3.5px;border-radius:99px;background:rgba(255,255,255,0.5);pointer-events:none;display:block;"></span>
            </div>
          </div>
        </div>
        <div class="retry-notice hidden-r" id="retryNotice">${_tr('retryNotice')}</div>
        <div id="pianoWrap"><div id="piano"></div></div>
        <div class="progress-bar-wrap" id="progressBarWrap">
          <div class="progress-bar-track">
           <div class="progress-bar-fill" id="progressBarFill" style="width:0%"></div>
          </div>
        </div>
        <div class="song-label"><span id="songLabel">${_tr('solLabel')} 0 / 0</span>  ·  ⭐ <span id="firstTryDisplay">0</span> / <span id="totalQDisplay">0</span></div>
      </div>
      <div class="clef-notice" id="clefNotice"></div>
      <div class="game-hint-label hidden-gh" id="gameHintLabel"></div>
      <div id="feedbackPop"></div>
      <div id="burst"></div>
      <div id="countdownOverlay"><div id="countdownNum">3</div></div>
      <button id="helpBtn" onclick="MKE.goToLessonForCurrentQ()">${_tr('btnNeedHelp')}</button>
      <button id="micBtn" onclick="MKE.toggleMic()">🎤</button>
      <div id="micStatusLabel"></div>
    </div>
    <div id="streakBalloon"></div>
    <canvas id="confettiCanvas"></canvas>

    <!-- SCORE -->
    <div id="scoreScreen" class="screen hidden">
      <div class="score-card">
        <div class="score-trophy" id="trophy">🏆</div>
        <div id="levelBadge">Level 1</div>
        <div id="rewardDisplay">🏅🏅🏅</div>
        <div id="comment">Hebat!</div>
        <div class="stat-pills">
          <div class="stat-pill" id="statFirst">⭐ 0</div>
          <div class="stat-pill" id="statRetry">🔄 0</div>
        </div>
        <div class="score-buttons">
          <button class="btn btn-primary hidden-btn" id="mainActionBtn" onclick="MKE.handleMainAction()">🔄</button>
          <button class="btn btn-teach hidden-btn" id="teachAgainBtn" onclick="MKE.showTeachScreen()">${_tr('btnTeachAgain')}</button>
          <button class="btn btn-cert hidden-btn" id="certBtn" onclick="MKE.openCertModal()">${_tr('certBtnLocked')}</button>
          <div id="certHint" style="display:none;">${_tr('certHint')}</div>
          <button class="btn btn-report hidden-btn" id="reportBtn" onclick="MKE.openReportModal()">${_tr('btnReport')}</button>
          <button class="btn btn-home" id="homeBtn" onclick="MKE.goHome()">${_tr('btnDone')}</button>
        </div>
      </div>
    </div>

    <!-- CERT MODAL -->
    <div id="certModal" class="modal-backdrop hidden">
      <div class="modal-box" id="certModalBox">
        <h3>${_tr('certTitle')}</h3>
        <p>${_tr('certSub')}</p>
        <input id="certNameInput" type="text" maxlength="40" placeholder="${_tr('certPlaceholder')}">
        <div class="modal-btns">
          <button class="btn btn-cert" onclick="MKE.submitCertName()">${_tr('certBtn')}</button>
          <button class="cert-modal-cancel" onclick="MKE.closeCertModal()">✖ ${_tr('btnClose')}</button>
        </div>
      </div>
    </div>

    <!-- REPORT MODAL -->
    <div id="reportModal" class="modal-backdrop hidden">
      <div class="modal-box">
        <h3>${_tr('reportTitle')}</h3>
        <div id="reportPreview"></div>
        <div class="modal-btns">
          <button class="btn btn-report" onclick="MKE.shareReport()">${_tr('btnShare')}</button>
          <button class="cert-modal-cancel" onclick="MKE.closeReportModal()">✖ ${_tr('btnClose')}</button>
        </div>
      </div>
    </div>

    <!-- SPOTLIGHT -->
    <div id="spotlightOverlay" onclick="MKE.spSkip(event)">
      <canvas id="spotlightCanvas"></canvas>
      <svg id="spotlightArrowSvg" xmlns="http://www.w3.org/2000/svg"></svg>
    </div>
  `;
  document.body.appendChild(root);

  // Chips
  const chipsEl = document.getElementById('headerChips');
  if (chipsEl) {
    const uniqueNames = [...new Set(CFG.sequence.map(n => n.name))];
    const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
    chipsEl.innerHTML = uniqueNames.map(n => `<div class="note-chip">${capFirst(n)}</div>`).join('');
  }

  // Deco decorations — support emoji (string biasa) atau path gambar
  // (mengandung "/" atau ekstensi .png/.jpg/.webp/.gif/.svg)
  const _isImgPath = s => typeof s === 'string' &&
    (/\.(png|jpe?g|webp|gif|svg)$/i.test(s) || s.includes('/'));
  const _renderDecoItem = (s, cls) => _isImgPath(s)
    ? `<span class="${cls}"><img src="${s}" class="mke-mascot-img mke-mascot-img-deco" alt=""></span>`
    : `<span class="${cls}">${s}</span>`;

  const bush = document.getElementById('bushLeft');
  if (bush) bush.innerHTML = T.emojis.left.map(e => _renderDecoItem(e, 'bush-item')).join('');
  const animal = document.getElementById('animalRight');
  if (animal) animal.innerHTML = T.emojis.right.map(e => _renderDecoItem(e, 'animal-item')).join('');

  const floatC = document.getElementById('floatingDecoContainer');
  if (floatC) {
    const positions = [{t:14,l:5},{t:22,r:6},{t:40,l:6},{t:50,r:5},{t:30,l:12}];
    const speeds    = [4.5, 6, 5.5, 7, 5];
    const opacities = [0.4, 0.38, 0.3, 0.3, 0.26];
    floatC.innerHTML = T.emojis.floating.map((e,i) => {
      const p = positions[i] || {t:20,l:50};
      const pos = p.r ? `top:${p.t}%;right:${p.r}%` : `top:${p.t}%;left:${p.l}%`;
      return `<div class="leaf-float" style="${pos};font-size:clamp(14px,4vw,22px);--lf:${speeds[i]||5}s;opacity:${opacities[i]||.3};">${e}</div>`;
    }).join('');
  }

  // Splash stars
  const starCont = document.getElementById('splashStars');
  if (starCont) {
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('div');
      s.className = 'splash-star';
      const size = Math.random() * 3 + 1;
      s.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*85}%;--sd:${(Math.random()*2+1.5).toFixed(1)}s;animation-delay:${(Math.random()*3).toFixed(1)}s;`;
      starCont.appendChild(s);
    }
  }
  const splashE = document.getElementById('splashEmojiContainer');
  if (splashE) {
    const positions = [{t:8,l:6},{t:16,r:8},{t:6,l:38},{t:26,l:10},{t:20,r:6},{t:11,r:20}];
    const delays = [0, 0.7, 1.2, 0.3, 1.8, 0.9];
    const speeds = [4.5, 5.5, 3.8, 6.2, 4.8, 5.2];
    splashE.innerHTML = T.emojis.splash.slice(0,6).map((e,i) => {
      const p = positions[i];
      const pos = p.r ? `top:${p.t}%;right:${p.r}%` : `top:${p.t}%;left:${p.l}%`;
      return `<span class="splash-emoji-float" style="${pos};--ef:${speeds[i]}s;animation-delay:${delays[i]}s;">${e}</span>`;
    }).join('');
  }

  // Page title
  document.title = CFG.title;

  // Sync visual default state untuk note-label selector di start screen
  if (typeof MKE.syncLabelSelectorUI === 'function') MKE.syncLabelSelectorUI();
};

console.log('[MKE] 04-dom loaded.');
})();
