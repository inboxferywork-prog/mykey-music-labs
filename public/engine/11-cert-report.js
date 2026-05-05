// ══════════════════════════════════════════════════════════════════
// engine/11-cert-report.js
// Certificate (Canvas → PNG download) + Share Report (Web Share API)
// ══════════════════════════════════════════════════════════════════
// CERTIFICATE:
//   - Digambar di Canvas 520×820 dengan warna + emoji dari THEME
//   - Download langsung sebagai PNG
//   - Modal input nama siswa → animasi "thankyou" → download
//
// REPORT:
//   - Teks plain buat share (WA, Email) via Web Share API
//   - HTML preview di modal (dengan bar chart retry per note)
//   - Fallback: copy ke clipboard
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;

// ══════════════════════════════════════════════════════════════════
// CERTIFICATE
// ══════════════════════════════════════════════════════════════════
MKE.openCertModal = function() {
  MKE.state._certStudentName = '';
  const box = document.getElementById('certModalBox');
  box.classList.remove('thankyou');
  document.getElementById('certNameInput').value = '';
  document.getElementById('certModal').classList.remove('hidden');
  setTimeout(() => document.getElementById('certNameInput').focus(), 200);
};
MKE.closeCertModal = function() {
  document.getElementById('certModal').classList.add('hidden');
};
MKE.submitCertName = function() {
  const name = document.getElementById('certNameInput').value.trim();
  MKE.state._certStudentName = name || 'Siswa';
  const box = document.getElementById('certModalBox');
  box.classList.add('thankyou');
  setTimeout(() => { MKE.closeCertModal(); MKE.generateCertificate(); }, 900);
};

function roundRectFill(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.moveTo(x+r, y); g.lineTo(x+w-r, y); g.quadraticCurveTo(x+w, y, x+w, y+r);
  g.lineTo(x+w, y+h-r); g.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  g.lineTo(x+r, y+h); g.quadraticCurveTo(x, y+h, x, y+h-r);
  g.lineTo(x, y+r); g.quadraticCurveTo(x, y, x+r, y); g.closePath();
  g.fillStyle = fill; g.fill();
}

MKE.generateCertificate = function() {
  const CFG = MKE.CFG;
  const st  = MKE.state;

  const c = document.createElement('canvas');
  const W = 540, H = 860;
  c.width = W; c.height = H;
  const g = c.getContext('2d');

  // ── Colour palette (premium purple playful) ───────────────────────
  const CT  = '#2DD4BF', CT2 = '#99F6E4';
  const CV  = '#C084FC', CV2 = '#E9D5FF', CV3 = '#7C3AED';
  const CP  = '#F472B6', CP2 = '#FBCFE8';
  const CA  = '#FCD34D', CA2 = '#FEF08A';
  const CCR = '#FB7185', CCR2= '#FCA5A5';
  const CL  = '#A78BFA', CL2 = '#DDD6FE';
  const CWH = '#FAF5FF';

  // ── Helpers ───────────────────────────────────────────────────────
  function ln(x0,y0,x1,y1,stops) {
    const gr = g.createLinearGradient(x0,y0,x1,y1);
    stops.forEach(([t,col]) => gr.addColorStop(t,col)); return gr;
  }
  function rd(cx,cy,r0,r1,stops) {
    const gr = g.createRadialGradient(cx,cy,r0,cx,cy,r1);
    stops.forEach(([t,col]) => gr.addColorStop(t,col)); return gr;
  }
  function rr(x,y,w,h,r,fi,st2,sw) {
    g.beginPath(); g.moveTo(x+r,y); g.lineTo(x+w-r,y);
    g.quadraticCurveTo(x+w,y,x+w,y+r); g.lineTo(x+w,y+h-r);
    g.quadraticCurveTo(x+w,y+h,x+w-r,y+h); g.lineTo(x+r,y+h);
    g.quadraticCurveTo(x,y+h,x,y+h-r); g.lineTo(x,y+r);
    g.quadraticCurveTo(x,y,x+r,y); g.closePath();
    if(fi) { g.fillStyle = fi; g.fill(); }
    if(st2){ g.strokeStyle = st2; g.lineWidth = sw||1; g.stroke(); }
  }
  function rl(y, op) {
    g.strokeStyle = ln(50,0,W-50,0,
      [[0,'transparent'],[.2,CT],[.5,CP],[.8,CA],[1,'transparent']]);
    g.lineWidth = 1; g.globalAlpha = op||.38;
    g.beginPath(); g.moveTo(50,y); g.lineTo(W-50,y); g.stroke();
    g.globalAlpha = 1;
  }

  // ── BG — deep purple gradient ─────────────────────────────────────
  g.fillStyle = ln(0,0,W,H,[[0,'#2D1060'],[.5,'#200845'],[1,'#1A0933']]);
  g.fillRect(0,0,W,H);

  // Ambient glows spread full height
  [[W*.15,H*.08,160,'rgba(167,139,250,.22)'],[W*.85,H*.12,130,'rgba(45,212,191,.15)'],
   [W*.5, H*.36,180,'rgba(244,114,182,.10)'],[W*.1, H*.62,150,'rgba(252,211,77,.11)'],
   [W*.9, H*.58,130,'rgba(192,132,252,.18)'],[W*.3, H*.83,160,'rgba(251,113,133,.13)'],
   [W*.75,H*.88,140,'rgba(45,212,191,.12)']].forEach(([cx,cy,r,col]) => {
    g.fillStyle = rd(cx,cy,0,r,[[0,col],[1,'transparent']]);
    g.fillRect(0,0,W,H);
  });

  // Dot-grid texture
  g.save(); g.globalAlpha = .045;
  for (let px=18;px<W;px+=26) for (let py=18;py<H;py+=26) {
    g.beginPath(); g.arc(px,py,1,0,Math.PI*2); g.fillStyle = CL2; g.fill();
  }
  g.restore();

  // ── Borders — rainbow gradient ────────────────────────────────────
  rr(10,10,W-20,H-20,16,null,
    ln(0,0,W,H,[[0,CT],[.25,CV],[.5,CP],[.75,CA],[1,CT]]),2.5);
  rr(17,17,W-34,H-34,12,null,'rgba(255,255,255,.07)',1);
  g.fillStyle = ln(0,0,W,0,
    [[0,'transparent'],[.15,CT],[.4,CV],[.6,CP],[.85,CA],[1,'transparent']]);
  g.fillRect(0,0,W,4);
  g.fillStyle = ln(0,0,W,0,
    [[0,'transparent'],[.2,CCR],[.5,CA],[.8,CT],[1,'transparent']]);
  g.fillRect(0,H-4,W,4);

  // Corner sparkles
  function sp(cx,cy) {
    [[0,-16,CT2,2.4],[13,-10,CP2,1.7],[-12,-7,CL2,1.9],
     [7,5,CA2,1.4],[-5,13,CT2,1.6],[16,8,CP2,1.1]].forEach(([dx,dy,col,r]) => {
      g.beginPath(); g.arc(cx+dx,cy+dy,r,0,Math.PI*2);
      g.fillStyle = col; g.globalAlpha = .7; g.fill(); g.globalAlpha = 1;
    });
  }
  sp(32,32); sp(W-32,32); sp(32,H-32); sp(W-32,H-32);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 1 — HEADER  y: 72–186
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  g.font = '700 10px Montserrat,sans-serif';
  g.fillStyle = ln(80,0,W-80,0,[[0,CT2],[.5,CL2],[1,CP2]]);
  g.textAlign = 'center';
  g.fillText('C E R T I F I C A T E', W/2, 72);

  g.beginPath(); g.arc(W/2,118,42,0,Math.PI*2);
  g.fillStyle = rd(W/2,118,0,42,
    [[0,'rgba(192,132,252,.28)'],[1,'transparent']]); g.fill();
  const mascot = (MKE.THEME && MKE.THEME.mascot) ? MKE.THEME.mascot : '🎹';
  g.font = '54px serif'; g.textAlign = 'center'; g.fillText(mascot, W/2, 140);

  g.font = 'italic 400 23px "Playfair Display",serif';
  g.fillStyle = CWH; g.shadowColor = CV; g.shadowBlur = 18;
  g.fillText('of Achievement', W/2, 172); g.shadowBlur = 0;
  rl(184, .4);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 2 — RECIPIENT  y: 198–330
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  g.font = '300 9px Montserrat,sans-serif';
  g.fillStyle = CL2; g.textAlign = 'center';
  g.fillText('D I B E R I K A N   K E P A D A', W/2, 202);

  const sName = st._certStudentName || 'Siswa';
  g.font = 'italic 700 60px "Playfair Display",serif';
  g.fillStyle = ln(W/2-90,208,W/2+90,268,[[0,CA2],[.4,CP2],[1,CL2]]);
  g.shadowColor = 'rgba(244,114,182,.5)'; g.shadowBlur = 26;
  g.fillText(sName, W/2, 268); g.shadowBlur = 0;

  g.strokeStyle = ln(W/2-90,0,W/2+90,0,
    [[0,'transparent'],[.25,CP],[.75,CV],[1,'transparent']]);
  g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(W/2-90,278); g.lineTo(W/2+90,278); g.stroke();

  g.font = '300 9px Montserrat,sans-serif';
  g.fillStyle = 'rgba(255,255,255,.4)'; g.textAlign = 'center';
  g.fillText('TELAH MENYELESAIKAN', W/2, 300);
  g.font = '600 12px Montserrat,sans-serif'; g.fillStyle = CWH;
  g.fillText('Latihan Baca Notasi Musik', W/2, 318);
  rl(330, .3);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 3 — ACHIEVEMENT  y: 340–422  (compact)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const rw = MKE.calcReward(st.firstTryCorrect, MKE.TOTAL_QUESTIONS);
  const achXs    = [W/2-138, W/2-46, W/2+46, W/2+138];
  const achBg    = [['rgba(252,211,77,.15)','rgba(252,211,77,.40)'],
                    ['rgba(45,212,191,.15)','rgba(45,212,191,.40)'],
                    ['rgba(167,139,250,.15)','rgba(167,139,250,.40)'],
                    ['rgba(244,114,182,.15)','rgba(244,114,182,.40)']];
  const achIcons  = ['🏆','🛡️','🎖️','🎗️'];
  const achLabels = ['Juara','Perunggu','Perak','Emas'];
  const achLC     = [CA2, CCR2, CL2, CP2];
  achXs.forEach((ix, i) => {
    const active = i === 0 || i <= rw;
    g.globalAlpha = active ? 1 : 0.18;
    rr(ix-23,340,46,48,10,achBg[i][0],achBg[i][1],1);
    g.font = '22px serif'; g.textAlign = 'center'; g.fillText(achIcons[i], ix, 372);
    g.font = '300 8px Montserrat,sans-serif'; g.fillStyle = achLC[i];
    g.fillText(achLabels[i], ix, 386);
    g.globalAlpha = 1;
  });
  g.font = '300 10px Montserrat,sans-serif'; g.fillStyle = CA2;
  g.textAlign = 'center';
  g.fillText(CFG.rewardComments[rw], W/2, 408);
  rl(420, .3);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 4 — STATS  y: 430–554
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  rr(30,430,W-60,124,18,
    ln(30,430,W-30,554,[[0,'rgba(124,58,237,.20)'],[1,'rgba(109,40,217,.10)']]),
    'rgba(192,132,252,.30)',1);
  g.save(); g.setLineDash([3,3]);
  g.strokeStyle = 'rgba(192,132,252,.18)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(W/2,446); g.lineTo(W/2,540); g.stroke();
  g.restore();

  g.font = '700 50px "Playfair Display",serif';
  g.fillStyle = ln(0,430,0,554,[[0,CT],[1,CT2]]);
  g.shadowColor = CT; g.shadowBlur = 18; g.textAlign = 'center';
  g.fillText(String(st.firstTryCorrect), W/2-92, 504); g.shadowBlur = 0;
  g.font = '600 10px Montserrat,sans-serif'; g.fillStyle = CT2;
  g.fillText('⭐  Benar Langsung', W/2-92, 520);
  g.font = '300 9px Montserrat,sans-serif'; g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillText('dari ' + MKE.TOTAL_QUESTIONS + ' soal', W/2-92, 534);

  g.font = '700 50px "Playfair Display",serif';
  g.fillStyle = ln(0,430,0,554,[[0,CCR],[1,CP2]]);
  g.shadowColor = CP; g.shadowBlur = 18;
  g.fillText(String(st.retryCount), W/2+92, 504); g.shadowBlur = 0;
  g.font = '600 10px Montserrat,sans-serif'; g.fillStyle = CP2;
  g.fillText('🔄  Jumlah Retry', W/2+92, 520);
  g.font = '300 9px Montserrat,sans-serif'; g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillText('kali coba ulang', W/2+92, 534);

  g.beginPath(); g.arc(W/2,488,3,0,Math.PI*2);
  g.fillStyle = ln(0,484,0,498,[[0,CT],[1,CP]]); g.fill();
  rl(562, .3);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 5 — NOTES  y: 572–664
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const seq    = CFG.sequence || [];
  const gNotes = [], fNotes = [];
  const seenG  = new Set(), seenF = new Set();
  seq.forEach(n => {
    const cl = (n.clef || 'G').toUpperCase();
    if (cl === 'F') {
      if (!seenF.has(n.idx)) { seenF.add(n.idx); fNotes.push({name:n.name,idx:n.idx}); }
    } else {
      if (!seenG.has(n.idx)) { seenG.add(n.idx); gNotes.push({name:n.name,idx:n.idx}); }
    }
  });
  gNotes.sort((a,b) => a.idx - b.idx);
  fNotes.sort((a,b) => a.idx - b.idx);
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

  const hasBass = fNotes.length > 0;
  const nbH = hasBass ? 116 : 92;
  const nbY = 572;
  rr(30,nbY,W-60,nbH,16,
    ln(30,nbY,W-30,nbY+nbH,[[0,'rgba(124,58,237,.16)'],[1,'rgba(109,40,217,.08)']]),
    'rgba(167,139,250,.30)',1);

  rr(W/2-82,nbY-11,164,22,11,
    ln(W/2-82,nbY,W/2+82,nbY,[[0,CV3],[1,'#BE185D']]),null,0);
  g.font = '600 10px Montserrat,sans-serif'; g.fillStyle = '#fff';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('🎵  Catatan Nada', W/2, nbY+1);
  g.textBaseline = 'alphabetic';

  const noteColorCycle = [CT2,CP2,CL2,CA2,CCR2,CT2,CP2,CL2,CA2,CCR2,CT2,CP2];

  function drawNoteBadges(noteArr, labelText, yBase) {
    g.font = '600 10px Montserrat,sans-serif';
    g.fillStyle = CL2; g.textAlign = 'center';
    g.fillText(labelText, W/2, yBase);
    g.font = '500 10px Montserrat,sans-serif';
    const totalBW = noteArr.reduce(
      (s,n) => s + g.measureText(cap(n.name)).width + 18, 0) - 4;
    let nx = W/2 - totalBW/2;
    noteArr.forEach((n, i) => {
      const bw = g.measureText(cap(n.name)).width + 14;
      rr(nx, yBase+6, bw, 18, 9,
        'rgba(255,255,255,.08)', 'rgba(255,255,255,.15)', .8);
      g.fillStyle = noteColorCycle[i % noteColorCycle.length];
      g.textAlign = 'left';
      g.fillText(cap(n.name), nx+7, yBase+19);
      nx += bw + 4;
    });
    g.textAlign = 'center';
  }

  if (gNotes.length > 0) drawNoteBadges(gNotes, 'Treble Clef', nbY+28);
  if (fNotes.length > 0) drawNoteBadges(fNotes, 'Bass Clef',   hasBass ? nbY+72 : nbY+28);

  rl(nbY + nbH + 10, .28);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ZONE 6 — FOOTER  y: nbY+nbH+20 – 856
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const now    = new Date();
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli',
                  'Agustus','September','Oktober','November','Desember'];
  const dateY  = nbY + nbH + 38;

  g.font = '300 13px Montserrat,sans-serif';
  g.fillStyle = 'rgba(255,255,255,.5)'; g.textAlign = 'center';
  g.fillText(now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear(),
    W/2, dateY);

  const iconY = dateY + 82;
  g.font = '46px serif'; g.globalAlpha = .88; g.fillText('🏆', 82, iconY);
  g.font = '34px serif'; g.globalAlpha = .60; g.fillText('🎼', W-82, iconY);
  g.globalAlpha = 1;

  // Stamp — centre, sr=38, LULUS bold + MyKey Music Labs kecil
  const stx = W/2, sty = dateY + 76, sr = 38;
  g.save();
  for (let a = 0; a < Math.PI*2; a += 0.05) {
    g.beginPath(); g.arc(stx, sty, sr, a, a+0.07);
    g.strokeStyle = 'hsl(' + (Math.round((a/(Math.PI*2))*360+200) % 360) + ',90%,70%)';
    g.lineWidth = 2.4; g.stroke();
  }
  g.beginPath(); g.arc(stx, sty, sr-4, 0, Math.PI*2);
  g.fillStyle = rd(stx,sty,0,sr-4,
    [[0,'rgba(124,58,237,.50)'],[1,'rgba(76,29,149,.62)']]); g.fill();
  g.beginPath(); g.arc(stx, sty, sr-7, 0, Math.PI*2);
  g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = .8; g.stroke();

  g.font = '700 17px "Playfair Display",serif';
  g.fillStyle = ln(stx-22,sty-12,stx+22,sty+8,[[0,CA2],[.5,CWH],[1,CP2]]);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(252,211,77,.65)'; g.shadowBlur = 10;
  g.fillText('LULUS', stx, sty-7); g.shadowBlur = 0;

  g.font = '300 6.5px Montserrat,sans-serif';
  g.fillStyle = 'rgba(255,255,255,.62)';
  g.fillText('MyKey Music Labs', stx, sty+9);
  g.restore(); g.textBaseline = 'alphabetic';

  // Rainbow footer dots
  [CT,CV,CP,CA,CCR,CL,CT2,CV2].forEach((col, i, arr) => {
    const fx = 50 + i * ((W-100)/(arr.length-1));
    g.beginPath(); g.arc(fx, H-42, 2.8, 0, Math.PI*2);
    g.fillStyle = col; g.globalAlpha = .6; g.fill(); g.globalAlpha = 1;
  });

  g.font = '300 10px Montserrat,sans-serif';
  g.fillStyle = 'rgba(255,255,255,.25)'; g.textAlign = 'center';
  g.fillText('MyKey Music Labs', W/2, H-22);

  // ── Download ──────────────────────────────────────────────────────
  const pad = n => String(n).padStart(2, '0');
  const safeId = (CFG.id || 'game').replace(/[^a-z0-9]/gi, '_');
  const fn = 'Certificate_' + safeId + '_Lv' + st.currentLevel + '_'
           + now.getFullYear() + pad(now.getMonth()+1) + pad(now.getDate()) + '.png';
  const link = document.createElement('a');
  link.download = fn; link.href = c.toDataURL('image/png'); link.click();
};


// ══════════════════════════════════════════════════════════════════
// REPORT
// ══════════════════════════════════════════════════════════════════
function fmtDuration(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return m > 0 ? m + 'm ' + s + 'd' : s + 'd';
}
function fmtReward(n) { return '🏅'.repeat(n) + (n < 3 ? '○'.repeat(3 - n) : ''); }

function buildReportLines() {
  const CFG = MKE.CFG;
  const now = new Date();
  const tgl = now.getDate() + '/' + (now.getMonth()+1) + '/' + now.getFullYear();
  const jam = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
  const dur = MKE.sessionStatsDuration();
  const lines = [];
  lines.push('🎹 *' + MKE.tr('reportHeader') + '*');
  lines.push(MKE.tr('reportSong') + ': *' + CFG.title + '*');
  lines.push(MKE.tr('reportDate') + ': ' + tgl + ' ' + MKE.tr('reportAt') + ' ' + jam);
  lines.push(MKE.tr('reportDuration') + ': *' + fmtDuration(dur) + '*');
  lines.push('');
  lines.push('📊 *' + MKE.tr('reportPerLevel') + '*');
  [1,2,3].forEach(lv => {
    const ld = MKE.sessionStats.levelData[lv];
    if (!ld) return;
    const lvDur = ld.endTime ? Math.round((ld.endTime - ld.startTime)/1000) : 0;
    const pct = ld.totalQuestions > 0 ? Math.round(ld.firstTryCorrect / ld.totalQuestions * 100) : 0;
    lines.push('▶ ' + MKE.tr('levelLabel') + ' ' + MKE._displayLevel(lv) + ' ' + fmtReward(ld.rewards));
    lines.push('  ✅ ' + MKE.tr('reportCorrect') + ': ' + ld.firstTryCorrect + '/' + ld.totalQuestions + ' (' + pct + '%)');
    lines.push('  🔄 ' + MKE.tr('reportRetry') + ': ' + ld.retryCount + 'x  ⏱ ' + fmtDuration(lvDur));
  });
  const allRetries = Object.entries(MKE.sessionStats.noteRetryMap)
    .filter(([k,v]) => v > 0).sort((a,b) => b[1] - a[1]);
  if (allRetries.length > 0) {
    lines.push('');
    lines.push('🔄 *' + MKE.tr('reportNeedPractice') + '*');
    allRetries.forEach(([key, count]) => {
      const [name, clef] = key.split('_');
      const clefLabel = clef === 'F' ? MKE.tr('clefFLabel') : MKE.tr('clefGLabel');
      const bar = '█'.repeat(Math.min(count, 10)) + '░'.repeat(Math.max(0, 10 - count));
      lines.push('  ' + name.charAt(0).toUpperCase() + name.slice(1) + ' [' + clefLabel + '] — ' + count + 'x  ' + bar);
    });
  } else {
    lines.push('');
    lines.push('✨ ' + MKE.tr('reportPerfect'));
  }
  lines.push('');
  lines.push('_' + MKE.tr('reportFooter') + '_');
  return lines;
}

function buildReportHTML() {
  const CFG = MKE.CFG;
  const THEME = MKE.THEME;
  const now = new Date();
  const tgl = now.getDate() + '/' + (now.getMonth()+1) + '/' + now.getFullYear();
  const dur = MKE.sessionStatsDuration();
  const allRetries = Object.entries(MKE.sessionStats.noteRetryMap)
    .filter(([k,v]) => v > 0).sort((a,b) => b[1] - a[1]);
  const maxRetry = allRetries.length > 0 ? allRetries[0][1] : 1;

  let html = '<div style="font-size:12px;color:#333;line-height:1.6;">';
  html += '<b style="font-size:14px;">' + CFG.title + '</b><br>';
  html += tgl + ' · ' + MKE.tr('reportDuration') + ': <b>' + fmtDuration(dur) + '</b><br><br>';
  html += '<table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:10px;">';
  html += '<tr style="background:' + THEME.bgMid + ';">';
  html += '<th style="padding:4px;text-align:left;">' + MKE.tr('levelLabel') + '</th>';
  html += '<th>' + MKE.tr('reportReward') + '</th>';
  html += '<th>' + MKE.tr('reportCorrect') + '</th>';
  html += '<th>' + MKE.tr('reportRetry') + '</th>';
  html += '</tr>';
  [1,2,3].forEach(lv => {
    const ld = MKE.sessionStats.levelData[lv];
    if (!ld) return;
    const pct = ld.totalQuestions > 0 ? Math.round(ld.firstTryCorrect / ld.totalQuestions * 100) : 0;
    html += '<tr style="border-bottom:1px solid #e5e7eb;">';
    html += '<td style="padding:4px;">' + MKE.tr('levelLabel') + ' ' + MKE._displayLevel(lv) + '</td>';
    html += '<td style="text-align:center;">' + fmtReward(ld.rewards) + '</td>';
    html += '<td style="text-align:center;">' + ld.firstTryCorrect + '/' + ld.totalQuestions + ' (' + pct + '%)</td>';
    html += '<td style="text-align:center;">' + ld.retryCount + 'x</td>';
    html += '</tr>';
  });
  html += '</table>';
  if (allRetries.length > 0) {
    html += '<b style="font-size:12px;">🔄 ' + MKE.tr('reportNeedPractice') + ':</b>';
    html += '<div style="margin-top:6px;">';
    allRetries.forEach(([key, count]) => {
      const [name, clef] = key.split('_');
      const clefLabel = clef === 'F' ? MKE.tr('clefFLabel') : MKE.tr('clefGLabel');
      const pct = Math.round(count / maxRetry * 100);
      html += '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">';
      html += '<span style="min-width:44px;font-weight:600;">' + name.charAt(0).toUpperCase() + name.slice(1) + '</span>';
      html += '<span style="font-size:10px;color:#6b7280;min-width:48px;">' + clefLabel + '</span>';
      html += '<div style="flex:1;background:#e5e7eb;border-radius:4px;height:14px;position:relative;">';
      html += '<div style="background:' + THEME.accent + ';width:' + pct + '%;height:100%;border-radius:4px;"></div>';
      html += '</div>';
      html += '<span style="font-weight:700;min-width:24px;text-align:right;">' + count + 'x</span>';
      html += '</div>';
    });
    html += '</div>';
  } else {
    html += '<div style="color:#16a34a;font-weight:600;">✨ ' + MKE.tr('reportPerfect') + '</div>';
  }
  html += '</div>';
  return html;
}

MKE.openReportModal = function() {
  document.getElementById('reportModal').classList.remove('hidden');
  document.getElementById('reportPreview').innerHTML = buildReportHTML();
};
MKE.closeReportModal = function() {
  document.getElementById('reportModal').classList.add('hidden');
};

MKE.shareReport = async function() {
  const text = buildReportLines().join('\n');
  if (navigator.share) {
    try {
      await navigator.share({
        title: '🎹 Laporan Latihan Piano — ' + MKE.CFG.title,
        text,
      });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  // Fallback: clipboard
  try {
    await navigator.clipboard.writeText(text);
    alert('✅ ' + MKE.tr('shareCopied'));
  } catch (e) {
    // Manual fallback — create textarea
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:80vw;max-width:360px;height:180px;z-index:99999;border-radius:12px;padding:12px;font-size:13px;font-family:monospace;border:2px solid #22C55E;';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    alert('📋 ' + MKE.tr('shareCopyManual'));
    setTimeout(() => { if (ta.parentNode) ta.parentNode.removeChild(ta); }, 8000);
  }
};

console.log('[MKE] 11-cert-report loaded.');
})();
