// ══════════════════════════════════════════════════════════════════
// engine/02-sequence.js  — MyKey Engine v2
// Build QUESTION_PAIRS, LV3_PAIRS, LV4_GROUPS, TEACH_LESSONS
// ══════════════════════════════════════════════════════════════════
// v2 CHANGES:
//   - Tambah LV4_GROUPS: array of array, tiap grup = 4 note (atau sisa)
//     Diambil dari QUESTION_PAIRS[i].targetIdx saja (bukan pair relasional)
//     supaya setiap note berdiri sendiri, konsisten dengan filosofi L3.
//   - setActivePairs(4) → set ACTIVE_PAIRS ke flat list semua note L4
//     (untuk song dots & scoring), TOTAL_QUESTIONS = total note L4
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { CFG } = MKE;

// ══ PARSE SEQUENCE ═════════════════════════════════════════════════
const SONG_SEQUENCE = CFG.sequence || [];

// ══ AUTO-DETECT CHROMATIC ═════════════════════════════════════════
if (CFG.features.chromatic === undefined) {
  CFG.features.chromatic = SONG_SEQUENCE.some(n => n && n.black === true);
}
const CHROMATIC_ON = !!CFG.features.chromatic;

// ══ ENHARMONIC HELPER ═════════════════════════════════════════════
const FLAT_TO_SHARP = { 'Db':'C#', 'Eb':'D#', 'Gb':'F#', 'Ab':'G#', 'Bb':'A#' };
function _toSharpEquiv(name) {
  if (!name || typeof name !== 'string') return name;
  const m = name.match(/^([A-G])b(\d)$/);
  if (!m) return name;
  const flatNote = m[1] + 'b';
  const sharpNote = FLAT_TO_SHARP[flatNote];
  if (!sharpNote) return name;
  return sharpNote + m[2];
}

MKE.findBlackIdxByName = function(name) {
  if (!name) return -1;
  const lookup = _toSharpEquiv(name);
  return MKE.PIANO_BLACK_SLOTS.findIndex(s => s[2] === lookup);
};

// ══ BUILD PAIR ═════════════════════════════════════════════════════
function _buildPair(startNote, targetNote) {
  const pair = {
    startIdx:   startNote.idx,
    targetIdx:  targetNote.idx,
    startName:  startNote.name,
    targetName: targetNote.targetName || targetNote.name,
    clef:       targetNote.clef || 'G',
  };
  if (CHROMATIC_ON && targetNote.black) {
    pair.targetBlack    = true;
    pair.targetBlackIdx = MKE.findBlackIdxByName(targetNote.targetName);
  }
  if (CHROMATIC_ON && startNote.black) {
    pair.startBlack    = true;
    pair.startBlackIdx = MKE.findBlackIdxByName(startNote.targetName);
    pair.startTargetName = startNote.targetName;
  }
  return pair;
}

// ══ QUESTION_PAIRS (Level 1) ═══════════════════════════════════════
const QUESTION_PAIRS = [];
if (SONG_SEQUENCE.length > 0) {
  QUESTION_PAIRS.push(_buildPair(SONG_SEQUENCE[0], SONG_SEQUENCE[0]));
  for (let i = 0; i < SONG_SEQUENCE.length - 1; i++) {
    const cur = SONG_SEQUENCE[i], nxt = SONG_SEQUENCE[i+1];
    const sameClef = (cur.clef || 'G') === (nxt.clef || 'G');
    if (sameClef) {
      QUESTION_PAIRS.push(_buildPair(cur, nxt));
    } else {
      QUESTION_PAIRS.push(_buildPair(nxt, nxt));
    }
  }
}

// ══ LV3_PAIRS: satu note, tanpa anchor ════════════════════════════
const LV3_PAIRS = QUESTION_PAIRS.map(p => ({
  startIdx: p.targetIdx, targetIdx: p.targetIdx,
  startName: p.targetName, targetName: p.targetName,
  clef: p.clef,
  targetBlack:     p.targetBlack    || false,
  targetBlackIdx:  p.targetBlackIdx,
  startBlack:      p.targetBlack    || false,
  startBlackIdx:   p.targetBlackIdx,
  startTargetName: p.targetBlack ? p.targetName : undefined,
}));

// ══ LV4_GROUPS: grup 4 note untuk sight-reading ════════════════════
// Setiap grup = array of 4 (atau sisa) note objects.
// Setiap note object identik dengan elemen LV3_PAIRS — hanya target
// (start=target), supaya grand staff hanya render note tunggal per slot.
//
// LV4_FLAT: flat list semua note, dipakai untuk song dots & scoring.
// Index di LV4_FLAT = global note index (bukan soal pair).
//
// Contoh sequence 9 note → 3 grup: [4,4,1]
// Grup terakhir yang < 4 note tetap valid.
const LV4_FLAT  = LV3_PAIRS.slice();  // salin referensi, urutan sama
const LV4_GROUPS = [];
// Kalau GAME_CONFIG.barlines ada → tiap elemen = jumlah note per bar → 1 grup per bar
// Fallback: setiap 4 note jadi 1 grup (perilaku lama)
const _barlines = (window.GAME_CONFIG && window.GAME_CONFIG.barlines);
if (_barlines && Array.isArray(_barlines) && _barlines.length > 0) {
  let cursor = 0;
  for (const count of _barlines) {
    const grp = LV4_FLAT.slice(cursor, cursor + count);
    if (grp.length > 0) LV4_GROUPS.push(grp);
    cursor += count;
  }
  if (cursor < LV4_FLAT.length) LV4_GROUPS.push(LV4_FLAT.slice(cursor));
} else {
  for (let i = 0; i < LV4_FLAT.length; i += 4) {
    LV4_GROUPS.push(LV4_FLAT.slice(i, i + 4));
  }
}

MKE.QUESTION_PAIRS = QUESTION_PAIRS;
MKE.LV3_PAIRS      = LV3_PAIRS;
MKE.LV4_GROUPS     = LV4_GROUPS;
MKE.LV4_FLAT       = LV4_FLAT;
MKE.ACTIVE_PAIRS   = QUESTION_PAIRS;
MKE.TOTAL_QUESTIONS = QUESTION_PAIRS.length;

// ══ setActivePairs ═════════════════════════════════════════════════
MKE.setActivePairs = function(level) {
  if (level === 3) {
    MKE.ACTIVE_PAIRS    = LV3_PAIRS;
    MKE.TOTAL_QUESTIONS = LV3_PAIRS.length;
  } else if (level === 4) {
    // Level 4: ACTIVE_PAIRS = flat list note (untuk song dots & scoring)
    // Soal dibaca per-grup oleh loadQuestion di 09-game.js,
    // tapi dots & firstTryCorrect masih per-note.
    MKE.ACTIVE_PAIRS    = LV4_FLAT;
    MKE.TOTAL_QUESTIONS = LV4_FLAT.length;
  } else {
    MKE.ACTIVE_PAIRS    = QUESTION_PAIRS;
    MKE.TOTAL_QUESTIONS = QUESTION_PAIRS.length;
  }
};

// ══ TEACH LESSONS ══════════════════════════════════════════════════
function buildTeachLessons() {
  const lessons = { G: [], F: [] };
  const seen = { G: new Set(), F: new Set() };

  QUESTION_PAIRS.forEach(p => {
    const clef = p.clef || 'G';
    const startKey = p.startBlack ? ('B' + p.startBlackIdx) : ('W' + p.startIdx);
    const toKey    = p.targetBlack ? ('B' + p.targetBlackIdx) : ('W' + p.targetIdx);
    const key = startKey + '|' + toKey;
    if (seen[clef].has(key)) return;
    seen[clef].add(key);

    const diff = p.targetIdx - p.startIdx;
    const isChromatic = !!(p.startBlack || p.targetBlack);
    const type = isChromatic ? 'chromatic' : (diff === 0 ? 'same' : 'diatonic');
    const dir  = diff === 0 ? 'none' : (diff > 0 ? 'up' : 'down');
    const steps = Math.abs(diff);

    const fromDisplay = p.startBlack
      ? (MKE.getChromaticLabel ? MKE.getChromaticLabel(p.startTargetName) : p.startTargetName)
      : (p.startName.charAt(0).toUpperCase() + p.startName.slice(1));
    const toDisplay = p.targetBlack
      ? (MKE.getChromaticLabel ? MKE.getChromaticLabel(p.targetName) : p.targetName)
      : (p.targetName.charAt(0).toUpperCase() + p.targetName.slice(1));

    let title;
    if (p.startIdx === p.targetIdx && !isChromatic) {
      title = `Not ${fromDisplay} — posisi awal`;
    } else if (isChromatic && p.startIdx === p.targetIdx) {
      title = `Not ${toDisplay} — kromatis`;
    } else if (isChromatic) {
      const dirWord = dir === 'up' ? 'naik' : (dir === 'down' ? 'turun' : '');
      title = `${fromDisplay} → ${toDisplay} (kromatis${dirWord ? ' ' + dirWord : ''})`;
    } else {
      title = `${fromDisplay} → ${toDisplay} (${dir==='up'?'naik':'turun'} ${steps})`;
    }

    lessons[clef].push({
      fromIdx: p.startIdx, toIdx: p.targetIdx,
      fromName: p.startName, toName: p.targetName,
      title, type, dir, steps, clef,
      fromBlack:       !!p.startBlack,
      fromBlackIdx:    p.startBlackIdx,
      fromTargetName:  p.startTargetName,
      toBlack:         !!p.targetBlack,
      toBlackIdx:      p.targetBlackIdx,
      toTargetName:    p.targetBlack ? p.targetName : undefined,
    });
  });

  if (CFG.teachAnims) {
    if (CFG.teachAnims.G && CFG.teachAnims.G.length) lessons.G = CFG.teachAnims.G;
    if (CFG.teachAnims.F && CFG.teachAnims.F.length) lessons.F = CFG.teachAnims.F;
  }
  return lessons;
}
MKE.TEACH_LESSONS = buildTeachLessons();

// ══ findRelevantLesson ═════════════════════════════════════════════
MKE.findRelevantLesson = function(clef, startIdx, targetIdx, pair) {
  const list = MKE.TEACH_LESSONS[clef] || [];
  if (list.length === 0) {
    const other = clef === 'G' ? 'F' : 'G';
    if (MKE.TEACH_LESSONS[other].length > 0) return { clef: other, idx: 0 };
    return { clef, idx: 0 };
  }
  if (pair && (pair.startBlack || pair.targetBlack)) {
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const fromMatch = !!a.fromBlack === !!pair.startBlack
        && (!a.fromBlack || a.fromBlackIdx === pair.startBlackIdx);
      const toMatch = !!a.toBlack === !!pair.targetBlack
        && (!a.toBlack || a.toBlackIdx === pair.targetBlackIdx);
      if (fromMatch && toMatch && a.fromIdx === startIdx && a.toIdx === targetIdx) {
        return { clef, idx: i };
      }
    }
  }
  for (let i = 0; i < list.length; i++) {
    if (list[i].fromIdx === startIdx && list[i].toIdx === targetIdx
        && !list[i].fromBlack && !list[i].toBlack) {
      return { clef, idx: i };
    }
  }
  const diff = targetIdx - startIdx;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const aDiff = a.toIdx - a.fromIdx;
    if (Math.sign(diff) === Math.sign(aDiff) && Math.abs(diff) === Math.abs(aDiff)) {
      return { clef, idx: i };
    }
  }
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const aDiff = a.toIdx - a.fromIdx;
    if (diff === 0 && a.type === 'same') return { clef, idx: i };
    if (diff > 0 && aDiff > 0) return { clef, idx: i };
    if (diff < 0 && aDiff < 0) return { clef, idx: i };
  }
  return { clef, idx: 0 };
};

console.log('[MKE v2] 02-sequence loaded.',
  'Pairs:', QUESTION_PAIRS.length,
  '| Lv4 groups:', LV4_GROUPS.length,
  '| Lv4 notes:', LV4_FLAT.length,
  '| Lessons G:', MKE.TEACH_LESSONS.G.length,
  '| Lessons F:', MKE.TEACH_LESSONS.F.length);
})();
