window.FlashNotes = (() => {
  function toVexKey(noteStr) {
    const m = noteStr.match(/^([A-G])(#|b)?(\d+)$/);
    if (!m) return 'c/4';
    const [, letter, acc, octave] = m;
    return `${letter.toLowerCase()}${acc || ''}/${octave}`;
  }

  function noteLetter(n) { return n.replace(/\d+$/, ''); }

  const FIXED_SOLFEGE = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };

  const PASTEL_CHOICE_COLORS = [
    { bg: 'linear-gradient(135deg, #FFB8D0 0%, #FFCCE0 100%)', border: '#FF6F9E', shadow: 'rgba(255, 111, 158, 0.4)', emoji: '🍓' },
    { bg: 'linear-gradient(135deg, #FFC8A8 0%, #FFD8C5 100%)', border: '#FF9551', shadow: 'rgba(255, 149, 81, 0.4)', emoji: '🍊' },
    { bg: 'linear-gradient(135deg, #FFDB8A 0%, #FFE5A8 100%)', border: '#FFC233', shadow: 'rgba(255, 194, 51, 0.4)', emoji: '🍋' },
    { bg: 'linear-gradient(135deg, #D0F0A8 0%, #E0F8C5 100%)', border: '#8FD94A', shadow: 'rgba(143, 217, 74, 0.4)', emoji: '🍃' },
  ];
  const ANIM_CONFIG = { pulseScale: 1.08, pulseSpeed: '2s', hoverScale: 1.04, hoverLift: 4 };
  const CARD_STYLE = { showEmoji: true, showDots: true, showBorder: true, borderWidth: '3px' };
  const MAX_TIME_SECONDS = 8;

  // ── Sound Effects — sintesis Web Audio API langsung, tanpa file eksternal ──
  let _sfxCtx = null;
  function sfxCtx() {
    if (!_sfxCtx) _sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (_sfxCtx.state === 'suspended') _sfxCtx.resume();
    return _sfxCtx;
  }
  function sfxTone(freq, t, dur, vol, type) {
    const ac = sfxCtx();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // Ding ceria 2 nada naik + shimmer oktaf — dipakai tiap jawaban benar
  function sfxCorrect() {
    const ac = sfxCtx(); const now = ac.currentTime;
    sfxTone(1046.50, now,        0.16, 0.11);
    sfxTone(1318.51, now + 0.08, 0.22, 0.12);
    sfxTone(2093.00, now + 0.08, 0.22, 0.04);
  }
  // Boop lembut turun — sengaja tidak dibuat seperti buzzer, sesuai prinsip "encouraging, not punishing"
  function sfxWrong() {
    const ac = sfxCtx(); const now = ac.currentTime;
    sfxTone(329.63, now,        0.14, 0.06);
    sfxTone(246.94, now + 0.09, 0.16, 0.05);
  }
  // Arpeggio sparkle naik — dipicu bareng badge streak (trophy lebih megah dari fire)
  function sfxStreakBadge(tier) {
    const ac = sfxCtx(); const now = ac.currentTime;
    const seq = tier === 'trophy'
      ? [783.99, 987.77, 1174.66, 1567.98]
      : [659.25, 830.61, 987.77];
    seq.forEach((f, i) => sfxTone(f, now + i * 0.07, 0.20, 0.08));
  }
  // Fanfare akhir — naik mayor kalau lulus, tetap encouraging (bukan minor/sedih) kalau belum
  function sfxComplete(passed) {
    const ac = sfxCtx(); const now = ac.currentTime;
    const seq = passed
      ? [523.25, 659.25, 783.99, 1046.50]
      : [440.00, 523.25, 587.33, 659.25];
    seq.forEach((f, i) => sfxTone(f, now + i * 0.12, 0.22, 0.09, 'triangle'));
  }

  function getTimingTier(combined) {
    if (combined >= 95) return { emoji: '👑', label: 'Platinum', color: '#a78bfa' };
    if (combined >= 85) return { emoji: '💎', label: 'Diamond', color: '#5fc3e4' };
    if (combined >= 75) return { emoji: '🥇', label: 'Gold', color: '#FFC233' };
    if (combined >= 60) return { emoji: '🥈', label: 'Silver', color: '#9aa8b0' };
    if (combined >= 40) return { emoji: '🥉', label: 'Bronze', color: '#c8893f' };
    return { emoji: '🌱', label: 'Keep Practicing', color: '#8fa3b0' };
  }

  const ACC_NAME = { '#': ' Sharp', 'b': ' Flat' };

  function noteDisplay(note) {
    const letter = noteLetter(note);
    const natural = letter[0];
    const acc = letter.slice(1);
    return (FIXED_SOLFEGE[natural] || natural) + (ACC_NAME[acc] || '');
  }

  function renderStaff(noteStr, clef, el) {
    el.innerHTML = '';
    if (typeof Vex === 'undefined') {
      el.innerHTML = `<div style="font-size:32px;font-weight:900;padding:20px;color:#5a7a8a;">${noteStr}</div>`;
      return;
    }

    const { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } = Vex.Flow;
    const BASE = 170;
    const card = el.parentElement;
    const cardContentWidth = (card?.clientWidth || 320) - 24;
    const SCALE = Math.max(1, cardContentWidth / BASE);
    const W = BASE * SCALE;
    const H = BASE * SCALE;

    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(W, H);
    const ctx = renderer.getContext();
    ctx.scale(SCALE, SCALE);

    const MARGIN = 14;
    const stave = new Stave(MARGIN, 28, BASE - MARGIN * 2);
    stave.addClef(clef === 'bass' ? 'bass' : 'treble');
    stave.setContext(ctx).draw();

    const staveNote = new StaveNote({
      clef: clef === 'bass' ? 'bass' : 'treble',
      keys: [toVexKey(noteStr)],
      duration: 'q',
      auto_stem: true,
    });

    if (noteStr.includes('#')) staveNote.addModifier(new Accidental('#'));
    if (noteStr.includes('b')) staveNote.addModifier(new Accidental('b'));

    staveNote.setStave(stave);

    const voice = new Voice({ num_beats: 1, beat_value: 4 }).setStrict(false);
    voice.addTickables([staveNote]);
    new Formatter().joinVoices([voice]).format([voice], stave.getWidth() - 60);

    const areaStart = stave.getNoteStartX();
    const areaEnd = stave.getX() + stave.getWidth();
    const targetCenter = (areaStart + areaEnd) / 2;
    const bbox = staveNote.getBoundingBox();
    const currentCenter = bbox.getX() + bbox.getW() / 2;
    staveNote.setXShift(targetCenter - currentCenter);

    voice.draw(ctx, stave);
  }

  function extractNotes(song, segmentId) {
    const seg = (song.learning_segments || []).find(s => s.segment_id === segmentId);
    if (!seg) return [];
    const seen = new Set();
    const result = [];
    for (const bar of song.score.bars) {
      if (bar.bar < seg.start_bar || bar.bar >= seg.end_bar) continue;
      for (const beat of bar.beats) {
        if (beat.type !== 'note') continue;
        for (const n of beat.notes) {
          if (!seen.has(n)) {
            seen.add(n);
            result.push({ note: n, clef: beat.clef });
          }
        }
      }
    }
    return result;
  }

  function pickChoices(correct, pool) {
    const corrLetter = noteLetter(correct.note);
    const seenLetters = new Set([corrLetter]);
    const others = [];
    for (const p of [...pool].sort(() => Math.random() - 0.5)) {
      const letter = noteLetter(p.note);
      if (seenLetters.has(letter)) continue;
      seenLetters.add(letter);
      others.push(p);
      if (others.length === 3) break;
    }
    return [correct, ...others].sort(() => Math.random() - 0.5);
  }

  let S = {};

  function init({ song, segmentId, container, onComplete, total }) {
    const pool = extractNotes(song, segmentId);
    if (pool.length < 2) {
      container.innerHTML = '<p style="color:rgba(90,122,138,0.6);padding:24px;text-align:center">Not enough notes in this section.</p>';
      return;
    }

    S = { pool, bag: [...pool], round: 0, total: total || 10, score: 0, streak: 0, current: null, choices: [], answered: false, times: [], questionStart: 0, onComplete, container };
    renderShell();
    nextRound();
  }

  function renderShell() {
    S.container.innerHTML = `
      <div id="fn-wrap" style="display:flex;flex-direction:column;align-items:center;padding:12px 16px 16px;gap:16px;font-family:'Nunito',sans-serif;color:#5a7a8a;max-width:460px;margin:0 auto;animation:slideUp 0.5s ease-out;">
        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div id="fn-progress" style="font-size:15px;font-weight:700;color:#8fa3b0;">Question 1/${S.total}</div>
          <div id="fn-streak" style="font-size:15px;font-weight:800;color:#FF6B00;">🔥 0</div>
          <div id="fn-score" style="font-size:15px;font-weight:800;color:#7ab8a3;">⭐ 0</div>
        </div>
        <div style="width:100%;height:6px;background:#e8f1f5;border-radius:12px;overflow:hidden;">
          <div id="fn-progress-bar" style="height:100%;background:linear-gradient(90deg,#a8d5e8,#7ab8a3);border-radius:12px;transition:width 0.3s ease;width:0%;"></div>
        </div>
        <div id="fn-staff-card" style="position:relative;background:#ffffff;border-radius:24px;padding:16px;width:100%;overflow:hidden;display:flex;justify-content:center;box-shadow:0 6px 16px rgba(90,122,138,0.08);">
          <div id="fn-staff"></div>
          <div id="fn-sparkles" style="position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;align-items:center;gap:10px;pointer-events:none;"></div>
        </div>
        <div id="fn-feedback" style="height:32px;font-family:'Fredoka',sans-serif;font-size:18px;font-weight:700;text-align:center;letter-spacing:0.3px;"></div>
        <div id="fn-choices" style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:14px;"></div>
      </div>`;
  }

  function nextRound() {
    if (S.round >= S.total) { endGame(); return; }
    S.answered = false;
    S.roundMistake = false;
    S.round++;

    if (S.bag.length === 0) S.bag = [...S.pool];
    const idx = Math.floor(Math.random() * S.bag.length);
    S.current = S.bag.splice(idx, 1)[0];
    S.choices = pickChoices(S.current, S.pool);
    S.questionStart = performance.now();

    updateUI();
  }

  function updateUI() {
    document.getElementById('fn-progress').textContent = `Question ${S.round}/${S.total}`;
    document.getElementById('fn-streak').textContent = `🔥 ${S.streak}`;
    document.getElementById('fn-score').textContent = `⭐ ${S.score}`;
    document.getElementById('fn-progress-bar').style.width = `${(S.round / S.total) * 100}%`;
    document.getElementById('fn-feedback').textContent = '';

    renderStaff(S.current.note, S.current.clef, document.getElementById('fn-staff'));

    document.getElementById('fn-choices').innerHTML = S.choices.map((c, i) => {
      const palette = PASTEL_CHOICE_COLORS[i % PASTEL_CHOICE_COLORS.length];
      const emojiHtml = CARD_STYLE.showEmoji ? `<span style="position:absolute;top:8px;right:8px;font-size:16px;opacity:0.6;">${palette.emoji}</span>` : '';
      const dotsHtml = CARD_STYLE.showDots ? `<span style="position:absolute;top:6px;left:6px;width:8px;height:8px;border-radius:50%;background:${palette.border};opacity:0.4;"></span><span style="position:absolute;bottom:8px;right:6px;width:6px;height:6px;border-radius:50%;background:${palette.border};opacity:0.3;"></span>` : '';
      return `
      <button data-note="${c.note}" onclick="FlashNotes._answer('${c.note}')" style="
        position:relative;padding:18px 12px;border-radius:20px;
        background:${palette.bg};border:${CARD_STYLE.borderWidth} solid ${palette.border};
        color:#5a7a8a;font-family:'Fredoka',sans-serif;font-size:20px;font-weight:700;
        cursor:pointer;-webkit-tap-highlight-color:transparent;
        box-shadow:0 8px 20px ${palette.shadow};
        transition:all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        animation:pulse ${ANIM_CONFIG.pulseSpeed} ease-in-out infinite;
        letter-spacing:0.3px;overflow:hidden;
      " onmouseover="this.style.animation='none';this.style.transform='translateY(-${ANIM_CONFIG.hoverLift}px) scale(${ANIM_CONFIG.hoverScale})';this.style.boxShadow='0 12px 28px ${palette.shadow}'" onmouseout="this.style.animation='pulse ${ANIM_CONFIG.pulseSpeed} ease-in-out infinite';this.style.transform='translateY(0) scale(1)'">
        ${emojiHtml}
        ${dotsHtml}
        ${noteDisplay(c.note)}
      </button>`;
    }).join('');
  }

  function spawnConfetti() {
    const colors = ['#FFD43B', '#FF922B', '#FF6B00', '#FFE066', '#FF4D6D', '#FFB703'];
    const layer = document.createElement('div');
    layer.style.position = 'fixed';
    layer.style.top = '0';
    layer.style.left = '0';
    layer.style.width = '100%';
    layer.style.height = '100%';
    layer.style.overflow = 'hidden';
    layer.style.pointerEvents = 'none';
    layer.style.zIndex = '9999';
    document.body.appendChild(layer);

    const count = 70;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      const size = 6 + Math.random() * 7;
      const tall = Math.random() < 0.5;
      piece.style.position = 'absolute';
      piece.style.top = '-24px';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.width = `${size}px`;
      piece.style.height = `${tall ? size * 2 : size}px`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
      piece.style.opacity = '0.95';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      piece.style.animation = `confettiFall ${1.4 + Math.random() * 1.2}s cubic-bezier(0.25,0.46,0.45,0.94) ${Math.random() * 0.25}s forwards`;
      layer.appendChild(piece);
    }

    setTimeout(() => layer.remove(), 3000);
  }

  function spawnStaffSparkles() {
    const wrap = document.getElementById('fn-sparkles');
    if (!wrap) return;
    wrap.innerHTML = '';
    const count = 5;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.textContent = '✨';
      s.style.fontSize = `${14 + Math.random() * 8}px`;
      s.style.display = 'inline-block';
      s.style.animation = `sparkleSpin ${0.8 + Math.random() * 0.4}s ease-in-out ${i * 0.07}s`;
      wrap.appendChild(s);
    }
    setTimeout(() => { wrap.innerHTML = ''; }, 1600);
  }

  function getStreakBadge(streak) {
    if (streak > 0 && streak % 5 === 0) return { emoji: '🏆', label: `${streak}-Streak!`, tier: 'trophy' };
    if (streak > 0 && streak % 3 === 0) return { emoji: '🔥', label: `${streak}-Streak!`, tier: 'fire' };
    return null;
  }

  function showStreakBadge(streak) {
    const badge = getStreakBadge(streak);
    if (!badge) return;

    sfxStreakBadge(badge.tier);

    const palette = badge.tier === 'trophy'
      ? { bg: 'linear-gradient(135deg, #FFD43B 0%, #FFA94D 100%)', glow: 'rgba(255, 200, 0, 0.6)' }
      : { bg: 'linear-gradient(135deg, #FF922B 0%, #FF6B00 100%)', glow: 'rgba(255, 107, 0, 0.6)' };

    const el = document.createElement('div');
    el.style.position = 'fixed';
    el.style.top = '50%';
    el.style.left = '50%';
    el.style.padding = '20px 36px';
    el.style.borderRadius = '24px';
    el.style.background = palette.bg;
    el.style.color = '#ffffff';
    el.style.fontFamily = "'Fredoka', sans-serif";
    el.style.fontSize = '26px';
    el.style.fontWeight = '800';
    el.style.boxShadow = `0 14px 40px ${palette.glow}`;
    el.style.zIndex = '10000';
    el.style.pointerEvents = 'none';
    el.style.whiteSpace = 'nowrap';
    el.style.letterSpacing = '0.5px';
    el.style.animation = 'badgePop 1.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
    el.textContent = `${badge.emoji} ${badge.label}`;
    document.body.appendChild(el);

    setTimeout(() => el.remove(), 1500);
  }

  function _answer(chosenNote) {
    if (S.answered) return;

    const isCorrect = noteLetter(chosenNote) === noteLetter(S.current.note);
    const btn = document.querySelector(`#fn-choices button[data-note="${chosenNote}"]`);
    const fb = document.getElementById('fn-feedback');
    const streakEl = document.getElementById('fn-streak');

    if (isCorrect) {
      S.answered = true;
      S.times.push((performance.now() - S.questionStart) / 1000);
      if (!S.roundMistake) {
        S.score++;
        S.streak++;
        if (streakEl) {
          streakEl.textContent = `🔥 ${S.streak}`;
          streakEl.style.animation = 'correctPop 0.45s ease-out';
        }
        if (getStreakBadge(S.streak)) {
          showStreakBadge(S.streak);
          spawnConfetti();
        }
      }

      sfxCorrect();
      fb.textContent = '🎉 Correct!';
      fb.style.color = '#FF8A00';
      spawnStaffSparkles();

      document.querySelectorAll('#fn-choices button').forEach(b => { b.disabled = true; });
      if (btn) {
        btn.style.background = 'linear-gradient(135deg, #FFD43B 0%, #FF922B 100%)';
        btn.style.borderColor = '#FF6B00';
        btn.style.boxShadow = '0 10px 28px rgba(255, 146, 43, 0.6)';
        btn.style.animation = 'correctPop 0.45s ease-out';
      }

      setTimeout(nextRound, 900);
    } else {
      sfxWrong();
      S.roundMistake = true;
      S.streak = 0;
      if (streakEl) streakEl.textContent = `🔥 ${S.streak}`;
      if (btn) {
        btn.disabled = true;
        btn.style.background = 'linear-gradient(135deg, #FFD4D4 0%, #FFE3E3 100%)';
        btn.style.borderColor = '#FF8888';
        btn.style.boxShadow = '0 10px 25px rgba(255, 136, 136, 0.5)';
      }
      fb.textContent = '✗ Try again';
      fb.style.color = '#d9767a';
    }
  }

  function endGame() {
    const { score, total, onComplete, times } = S;
    const passed = score >= Math.ceil(total * 0.7);

    sfxComplete(passed);

    const avgTime = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const correctPct = (score / total) * 100;
    const timeScore = Math.max(0, Math.min((avgTime / MAX_TIME_SECONDS) * 100, 100));
    const combined = (correctPct * 0.7) + (timeScore * 0.3);
    const tier = getTimingTier(combined);

    document.getElementById('fn-wrap').innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:24px;padding:8px 20px;text-align:center;">
        <div style="font-size:64px;animation:pulse 0.8s ease-in-out;">${passed ? '🌟' : '🎯'}</div>
        <div style="font-family:'Fredoka',sans-serif;font-size:28px;font-weight:700;color:#5a7a8a;letter-spacing:0.3px;">${passed ? 'Amazing!' : 'Great Effort!'}</div>
        <div style="font-size:15px;color:#8fa3b0;">You got ${score} out of ${total} correct</div>
        <div style="font-size:52px;font-weight:900;color:${passed ? '#7ab8a3' : '#c89060'};font-family:'Fredoka',sans-serif;">${score}/${total}</div>

        <div style="width:100%;max-width:340px;background:#ffffff;border-radius:20px;padding:20px;box-shadow:0 6px 16px rgba(90,122,138,0.08);display:flex;flex-direction:column;gap:14px;">
          <div style="font-family:'Fredoka',sans-serif;font-size:16px;font-weight:700;color:#5a7a8a;">📊 Learning Stats</div>
          <button id="fn-stats-toggle" onclick="FlashNotes._toggleStats()" style="cursor:pointer;-webkit-tap-highlight-color:transparent;align-self:center;display:flex;align-items:center;gap:10px;padding:8px 20px;border-radius:14px;background:${tier.color}22;border:2px solid ${tier.color};font-family:'Fredoka',sans-serif;font-size:15px;font-weight:700;color:${tier.color};transition:all 0.2s ease;">
            <span>${tier.emoji} ${tier.label}</span>
            <span id="fn-stats-chevron" style="font-size:11px;transition:transform 0.25s ease;">▼</span>
          </button>
          <div id="fn-stats-detail" style="display:none;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#8fa3b0;"><span>Correct %</span><span style="font-weight:700;color:#5a7a8a;">${correctPct.toFixed(1)}%</span></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#8fa3b0;"><span>Avg Time / Question</span><span style="font-weight:700;color:#5a7a8a;">${avgTime.toFixed(1)}s</span></div>
            <div style="display:flex;justify-content:space-between;font-size:14px;color:#8fa3b0;"><span>Time Score</span><span style="font-weight:700;color:#5a7a8a;">${timeScore.toFixed(1)}%</span></div>
            <div style="height:1px;background:#e8f1f5;"></div>
            <div style="display:flex;justify-content:space-between;font-size:15px;color:#5a7a8a;"><span style="font-weight:700;">Combined Accuracy</span><span style="font-weight:900;">${combined.toFixed(1)}%</span></div>
          </div>
        </div>

        <button onclick="FlashNotes._retry()" style="margin-top:12px;padding:14px 40px;border-radius:20px;background:linear-gradient(135deg,#a8d5e8,#9cc9e0);border:none;color:#ffffff;font-family:'Fredoka',sans-serif;font-size:15px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:all 0.3s ease;box-shadow:0 6px 16px rgba(168,213,232,0.35);letter-spacing:0.3px;">🔄 Play Again</button>
      </div>`;

    if (onComplete) onComplete({ passed, score, total, avgTime, correctPct, timeScore, combined, tier: tier.label });
  }

  function _retry() {
    S.round = 0; S.score = 0; S.streak = 0; S.bag = [...S.pool]; S.times = [];
    renderShell();
    nextRound();
  }

  function _toggleStats() {
    const detail = document.getElementById('fn-stats-detail');
    const chevron = document.getElementById('fn-stats-chevron');
    if (!detail) return;
    const isOpen = detail.style.display === 'flex';
    detail.style.display = isOpen ? 'none' : 'flex';
    if (chevron) chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
  }

  return { init, _answer, _retry, _toggleStats };
})();
