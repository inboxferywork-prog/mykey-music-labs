// ══════════════════════════════════════════════════════════════════
// engine/03-theme.js
// Theme resolver: builtin themes, auto-generate, apply CSS vars
// ══════════════════════════════════════════════════════════════════
// SUMBER TEMA (priority):
//   1. CFG.themeColors  — dari theme JSON importer / AI di generator
//   2. THEME_CFG.name builtin (ocean/forest/bakery/savanna/night)
//   3. _EXTENDED_DECO preset (beach/space/candy/…) — warna via hash
//   4. Fallback: hash nama → auto-generate warna netral
// ══════════════════════════════════════════════════════════════════

(function() {
const MKE = window.MKE;
const { CFG, THEME_CFG } = MKE;

// ── Hash & HSL converter ──────────────────────────────────────────
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h = h & h; }
  return Math.abs(h);
}
function hsl2hex(hh, ss, ll) {
  hh = ((hh % 360) + 360) % 360; ss /= 100; ll /= 100;
  const c = (1 - Math.abs(2*ll - 1)) * ss;
  const x = c * (1 - Math.abs((hh/60) % 2 - 1));
  const m = ll - c/2;
  let r=0,g=0,b=0;
  if (hh<60){r=c;g=x;} else if (hh<120){r=x;g=c;}
  else if (hh<180){g=c;b=x;} else if (hh<240){g=x;b=c;}
  else if (hh<300){r=x;b=c;} else {r=c;b=x;}
  return '#' + [r,g,b].map(v => Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}
function hexToRgb(hex) {
  const m = hex.replace('#','').match(/.{2}/g);
  return m ? m.map(x => parseInt(x, 16)) : [0,0,0];
}

// ══ BUILT-IN THEMES ════════════════════════════════════════════════
const BUILTIN = {
  ocean: {
    accent:'#0EA5E9', accentDark:'#0369A1',
    bgTop:'#E0F2FE', bgMid:'#BAE6FD', bgBot:'#7DD3FC',
    mascot:'🐬',
    emojis: {
      splash:['🐠','🌊','🐚','🌟','🐡','⭐'],
      left:['🌊','🐚','🐠'], right:['🐬','🦀','🎵'],
      floating:['🌊','🐬','🦞','🐡','🎵'],
      cert:['🐚','🌊','🐠','🦀','🐬'],
      footer:['🌊','🎵','🐚','🎶','🐠','🎵','🦀','🎶'],
    },
    meta:'#0a4f8a',
  },
  forest: {
    accent:'#22C55E', accentDark:'#166534',
    bgTop:'#F1F8E9', bgMid:'#DCEDC8', bgBot:'#C8E6C9',
    mascot:'🦋',
    emojis:{
      splash:['🦋','🌿','🌸','🍃','🐦','🌺'],
      left:['🌿','🍃','🌱'], right:['🦋','🐦','🌺'],
      floating:['🍃','🦋','🌱','🌺','🎵'],
      cert:['🌿','🍃','🦋','🌸','🌺'],
      footer:['🌿','🎵','🍃','🎶','🦋','🎵','🌺','🎶'],
    },
    meta:'#166534',
  },
  bakery: {
    accent:'#F59E0B', accentDark:'#C2410C',
    bgTop:'#FEF3C7', bgMid:'#FDE68A', bgBot:'#FCD34D',
    mascot:'🥐',
    emojis:{
      splash:['🥐','🧁','🍞','🎂','🍰','⭐'],
      left:['🍞','🥐','🧁'], right:['🎂','🍰','🥖'],
      floating:['🥐','🧁','🍩','🍪','🎵'],
      cert:['🍞','🥐','🧁','🎂','🍰'],
      footer:['🍞','🎵','🥐','🎶','🧁','🎵','🎂','🎶'],
    },
    meta:'#C2410C',
  },
  savanna: {
    accent:'#EAB308', accentDark:'#92400E',
    bgTop:'#FEF9C3', bgMid:'#FDE68A', bgBot:'#FBBF24',
    mascot:'🦁',
    emojis:{
      splash:['🦒','🌿','🌅','🦁','🐘','⭐'],
      left:['🌿','🦁','🌳'], right:['🦒','🐘','🌅'],
      floating:['🌿','🦒','🌳','🌅','🎵'],
      cert:['🌿','🦒','🌳','🐘','🌅'],
      footer:['🌿','🎵','🦒','🎶','🌳','🎵','🐘','🎶'],
    },
    meta:'#92400E',
  },
  night: {
    accent:'#A78BFA', accentDark:'#4F46E5',
    bgTop:'#1E1B4B', bgMid:'#312E81', bgBot:'#4C1D95',
    mascot:'🌙',
    emojis:{
      splash:['⭐','🌙','✨','🔭','💫','🌟'],
      left:['⭐','🌙','✨'], right:['🔭','💫','🌟'],
      floating:['✨','💫','🌙','🌟','🎵'],
      cert:['⭐','🌙','✨','💫','🌟'],
      footer:['⭐','🎵','🌙','🎶','✨','🎵','💫','🎶'],
    },
    meta:'#312E81', dark:true,
  },
};

// ══ EXTENDED DECO (tema nama bebas, warna + emoji terkurasi) ═══════
// Setiap tema punya palet sendiri: accent, accentDark, secondary, bg*
// Warna dipilih: saturasi tinggi, lightness sedang, harmonis, tidak silau.
const EXTENDED_DECO = {
  beach: {
    accent:'#06B6D4', accentDark:'#0E7490', secondary:'#FB923C',
    bgTop:'#FEF3C7', bgMid:'#FDE68A', bgBot:'#67E8F9',
    splash:['🏖️','🐚','🌊','🍹','🦀','🐬'], left:['🌊','🐚','🦀'], right:['🐬','🏖️','🌴'], mascot:'🏖️',
  },
  space: {
    accent:'#8B5CF6', accentDark:'#5B21B6', secondary:'#F59E0B',
    bgTop:'#1E1B4B', bgMid:'#312E81', bgBot:'#4C1D95',
    splash:['🌌','🪐','🚀','⭐','🌠','👽'], left:['⭐','🌌','🌠'], right:['🪐','🚀','👽'], mascot:'🚀', dark:true,
  },
  candy: {
    accent:'#EC4899', accentDark:'#BE185D', secondary:'#A78BFA',
    bgTop:'#FCE7F3', bgMid:'#FBCFE8', bgBot:'#F9A8D4',
    splash:['🍭','🍬','🍫','🍩','🦄','🌈'], left:['🍭','🍬','🍩'], right:['🦄','🌈','🍫'], mascot:'🍭',
  },
  jungle: {
    accent:'#16A34A', accentDark:'#14532D', secondary:'#F59E0B',
    bgTop:'#ECFCCB', bgMid:'#BBF7D0', bgBot:'#86EFAC',
    splash:['🐒','🌴','🦜','🐆','🍃','🌿'], left:['🌴','🍃','🌿'], right:['🐒','🦜','🐆'], mascot:'🐒',
  },
  winter: {
    accent:'#3B82F6', accentDark:'#1D4ED8', secondary:'#F472B6',
    bgTop:'#EFF6FF', bgMid:'#DBEAFE', bgBot:'#BFDBFE',
    splash:['❄️','⛄','🏔️','🧣','🎄','🦌'], left:['❄️','⛄','🏔️'], right:['🎄','🧣','🦌'], mascot:'⛄',
  },
  rainbow: {
    accent:'#F43F5E', accentDark:'#9F1239', secondary:'#FACC15',
    bgTop:'#FEF3C7', bgMid:'#FBCFE8', bgBot:'#BFDBFE',
    splash:['🌈','☁️','🌤️','🦋','🌸','✨'], left:['🌸','🌈','☁️'], right:['🦋','✨','🌤️'], mascot:'🌈',
  },
  volcano: {
    accent:'#EA580C', accentDark:'#9A3412', secondary:'#FACC15',
    bgTop:'#FEF3C7', bgMid:'#FED7AA', bgBot:'#FDBA74',
    splash:['🌋','🔥','💎','⚡','🪨','🌊'], left:['🌋','🔥','🪨'], right:['💎','⚡','🌊'], mascot:'🌋',
  },
  garden: {
    accent:'#EC4899', accentDark:'#9D174D', secondary:'#22C55E',
    bgTop:'#FDF4FF', bgMid:'#FBCFE8', bgBot:'#DCFCE7',
    splash:['🌻','🌷','🐝','🍀','🦋','🌿'], left:['🌻','🌷','🍀'], right:['🐝','🦋','🌿'], mascot:'🌻',
  },
  city: {
    accent:'#F59E0B', accentDark:'#B45309', secondary:'#6366F1',
    bgTop:'#FEF3C7', bgMid:'#FDE68A', bgBot:'#C7D2FE',
    splash:['🏙️','🚕','🌃','💡','🎷','🎺'], left:['🏙️','💡','🚕'], right:['🎷','🎺','🌃'], mascot:'🏙️',
  },
  farm: {
    accent:'#EAB308', accentDark:'#854D0E', secondary:'#EF4444',
    bgTop:'#FEFCE8', bgMid:'#FEF08A', bgBot:'#FDE047',
    splash:['🐄','🌾','🚜','🐓','🌻','🐑'], left:['🌾','🐄','🚜'], right:['🐓','🌻','🐑'], mascot:'🐄',
  },
  toy: {
    accent:'#8B5CF6', accentDark:'#5B21B6', secondary:'#F59E0B',
    bgTop:'#FEF3C7', bgMid:'#DDD6FE', bgBot:'#C4B5FD',
    splash:['🧸','🎈','🎠','🪀','🎲','🚂'], left:['🧸','🎈','🪀'], right:['🎠','🚂','🎲'], mascot:'🧸',
  },
};

// ══ THEME RESOLVER ═════════════════════════════════════════════════
function resolveTheme() {
  // ── PERUBAHAN PENTING (mascotImage support) ──
  // Resolusi nama theme: prioritas (1) THEME_CFG.name dari file theme,
  // (2) CFG.theme dari file game (di-inject oleh import tool),
  // (3) fallback 'ocean'.
  let rawName = (THEME_CFG.name || CFG.theme || 'ocean').toLowerCase();

  // ── GUARD: kalau ada mascotImage tapi theme = builtin (ocean dkk),
  // override pakai id game. Logikanya: kalau user upload gambar mascot,
  // jelas dia tidak mau emoji laut/hutan/dkk nge-override gambarnya.
  // Auto-generate palet warna unik dari hash id.
  const BUILTIN_NAMES = ['ocean', 'forest', 'bakery', 'savanna', 'night'];
  if (CFG.mascotImage && BUILTIN_NAMES.includes(rawName) && CFG.id) {
    rawName = String(CFG.id).toLowerCase().trim();
  }
  const name = rawName;

  // Helper: bangun emojis dari ext preset atau fallback musik
  function buildEmojis(ext, dd) {
    dd = dd || {};
    return {
      splash:   dd.splashEmojis || (ext ? ext.splash : ['🎵','🎶','🎹','🎼','🎸','⭐']),
      left:     dd.left         || (ext ? ext.left   : ['🎵','🎶','🎼']),
      right:    dd.right        || (ext ? ext.right  : ['🎹','🎸','🎺']),
      floating: dd.floatingDeco || (ext ? ext.splash.slice(0,5) : ['🎵','🎶','🎹','🎼','🎸']),
      cert:     dd.cert         || (ext ? ext.splash.slice(0,5) : ['🎵','🎶','🎹','🎼','🎸']),
      footer:   dd.footer       || (ext ? ext.splash.concat(['🎵','🎶']).slice(0,8)
                                        : ['🎵','🎶','🎹','🎵','🎼','🎶','🎸','🎵']),
    };
  }

  // 1. CFG.themeColors (dari AI / JSON importer) — priority tertinggi
  if (CFG.themeColors && CFG.themeColors.accent) {
    const tc = CFG.themeColors;
    const ext = EXTENDED_DECO[name];
    const result = {
      name, accent:tc.accent, accentDark:tc.accentDark,
      secondary: tc.secondary || (ext && ext.secondary) || tc.accentDark,
      bgTop:tc.bgTop, bgMid:tc.bgMid, bgBot:tc.bgBot,
      mascot: CFG.mascot || (ext ? ext.mascot : '🎹'),
      mascotImage: CFG.mascotImage || null,
      emojis: buildEmojis(ext, CFG.themeDeco),
      meta: tc.accentDark, dark: !!tc.dark,
    };
    // Kalau ada mascotImage, gunakan path-nya juga sebagai dekorasi
    // (mix dengan emoji musik supaya konsisten dengan game)
    if (CFG.mascotImage && !CFG.themeDeco) {
      result.emojis.left  = [CFG.mascotImage, '🎵', CFG.mascotImage];
      result.emojis.right = [CFG.mascotImage, '🎶', CFG.mascotImage];
    }
    return result;
  }

  // 2. Built-in (ocean/forest/bakery/savanna/night)
  if (BUILTIN[name]) {
    const b = Object.assign({ name }, BUILTIN[name]);
    if (CFG.mascot) b.mascot = CFG.mascot;
    b.mascotImage = CFG.mascotImage || null;
    // secondary = warna kontras harmonis (bukan sekadar accentDark) supaya chip Kunci F/Do Si pop
    const SECONDARY_MAP = {
      ocean:'#FB923C', forest:'#F472B6', bakery:'#8B5CF6',
      savanna:'#DB2777', night:'#FACC15',
    };
    if (!b.secondary) b.secondary = SECONDARY_MAP[name] || b.accentDark;
    // Kalau ada mascotImage, mix sebagai dekorasi
    if (CFG.mascotImage && !CFG.themeDeco) {
      b.emojis = Object.assign({}, b.emojis, {
        left:  [CFG.mascotImage, '🎵', CFG.mascotImage],
        right: [CFG.mascotImage, '🎶', CFG.mascotImage],
      });
    }
    return b;
  }

  // 3. Extended deco dengan palet sendiri — langsung pakai warnanya
  const ext = EXTENDED_DECO[name];
  if (ext && ext.accent) {
    const result = {
      name,
      accent: ext.accent, accentDark: ext.accentDark,
      secondary: ext.secondary || ext.accentDark,
      bgTop: ext.bgTop, bgMid: ext.bgMid, bgBot: ext.bgBot,
      mascot: CFG.mascot || ext.mascot || '🎹',
      mascotImage: CFG.mascotImage || null,
      emojis: buildEmojis(ext),
      meta: ext.accentDark, dark: !!ext.dark,
    };
    if (CFG.mascotImage && !CFG.themeDeco) {
      result.emojis.left  = [CFG.mascotImage, '🎵', CFG.mascotImage];
      result.emojis.right = [CFG.mascotImage, '🎶', CFG.mascotImage];
    }
    return result;
  }

  // 4. Auto-generate dari hash nama — saturasi NAIK, lightness TURUN, playful
  const h = hashStr(name);
  const hue  = h % 360;
  const sat  = 72 + (h % 18);               // 72-89 (sebelumnya 65-86)
  const aL   = 50 + (h % 12);               // accent lightness 50-61 (sebelumnya 52-80)
  const bgL  = 78 + (h % 10);               // bg top lightness 78-87 (tetap lembut)
  const accent     = hsl2hex(hue,                    sat,     aL);
  const accentDark = hsl2hex(hue,                    sat + 6, aL - 18);
  const secondary  = hsl2hex((hue + 150) % 360,      sat,     aL + 4); // komplementer
  const bgTop      = hsl2hex((hue + 20)  % 360,      sat - 28, bgL);
  const bgMid      = hsl2hex((hue - 8 + 360) % 360,  sat - 18, bgL - 10);
  const bgBot      = hsl2hex((hue + 40) % 360,       sat - 22, bgL - 20);

  return {
    name, accent, accentDark, secondary,
    bgTop, bgMid, bgBot,
    mascot: CFG.mascot || '🎹',
    mascotImage: CFG.mascotImage || null,
    emojis: CFG.mascotImage ? Object.assign({}, buildEmojis(null), {
      left:  [CFG.mascotImage, '🎵', CFG.mascotImage],
      right: [CFG.mascotImage, '🎶', CFG.mascotImage],
    }) : buildEmojis(null),
    meta: accentDark, dark: false,
  };
}

MKE.THEME = resolveTheme();

// ══ APPLY THEME (inject CSS vars + attribute) ═══════════════════════
MKE.applyTheme = function() {
  const T = MKE.THEME;
  const s = document.documentElement.style;
  const rgb = hexToRgb(T.accent).join(',');

  s.setProperty('--accent',      T.accent);
  s.setProperty('--accent-dark', T.accentDark);
  s.setProperty('--accent-rgb',  rgb);
  s.setProperty('--secondary',   T.secondary || T.accentDark);
  s.setProperty('--bg-top',      T.bgTop);
  s.setProperty('--bg-mid',      T.bgMid);
  s.setProperty('--bg-bot',      T.bgBot);
  s.setProperty('--text',        T.dark ? '#F1F5F9' : '#1F2937');
  s.setProperty('--text-muted',  T.dark ? '#CBD5E1' : '#64748B');
  s.setProperty('--card-bg',     T.dark ? 'rgba(30,30,40,0.95)' : 'rgba(255,253,245,0.97)');
  s.setProperty('--card-border', `rgba(${rgb},.25)`);
  s.setProperty('--body-grad',   `linear-gradient(180deg,${T.bgTop} 0%,${T.bgMid} 35%,${T.bgBot} 65%,${T.accent} 100%)`);
  s.setProperty('--stripe', `repeating-linear-gradient(...)`);

  // Progress bar gradient — auto dari warna tema
  const pbColors = {
    ocean:   ['#38bdf8','#818cf8'], forest:  ['#4ade80','#facc15'],
    bakery:  ['#fbbf24','#f472b6'], savanna: ['#fbbf24','#fb923c'],
    night:   ['#a78bfa','#f472b6'], beach:   ['#38bdf8','#fb923c'],
    space:   ['#a78bfa','#f472b6'], candy:   ['#f9a8d4','#c084fc'],
    jungle:  ['#4ade80','#facc15'], winter:  ['#93c5fd','#f9a8d4'],
    rainbow: ['#fb923c','#f472b6'], volcano: ['#fbbf24','#f87171'],
    garden:  ['#f9a8d4','#86efac'], city:    ['#fcd34d','#818cf8'],
    farm:    ['#fde047','#fb923c'], toy:     ['#c4b5fd','#fbbf24'],
  };
  const pb = pbColors[T.name] || [T.accent, T.secondary || T.accentDark];
  s.setProperty('--pb-from', pb[0]);
  s.setProperty('--pb-to',   pb[1]);

  document.body.setAttribute('data-theme', T.name);

  // meta theme-color
  let mt = document.querySelector('meta[name="theme-color"]');
  if (!mt) { mt = document.createElement('meta'); mt.setAttribute('name','theme-color'); document.head.appendChild(mt); }
  mt.content = T.meta || T.accent;
};

console.log('[MKE] 03-theme loaded. Theme:', MKE.THEME.name,
  '| Mascot:', MKE.THEME.mascot,
  '| MascotImage:', MKE.THEME.mascotImage || '(tidak ada)');
})();
