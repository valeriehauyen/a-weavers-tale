'use strict';
// Title, opening, pattern book, Athena's contest and the ending.
const LEVELS = [L1, L2, L3, L4, L5, L6, contest];

function* title() {
  inLevel = false; music('loom'); let go = 0; const has = SAVE.done > 0;
  draw = () => {
    BG.loom({ woven: 20 + Math.floor((Math.sin(tk / 200) + 1) * 25) }); person('wren', 98, 172, {}); bandTitle();
    button(has ? 'Continue' : 'Begin', 30, 180, 60, 17, { s: 7 }); if (has) button('Tapestries', 35, 164, 50, 13, { bg: '#6b4458' }); T('Best with sound on', 60, 203.5, { c: '#fff0dc', ol: '#3a2030' });
  };
  yield* swap(draw); while (!go) { for (const e of taps()) { if (has && inBox(e, 33, 162, 54, 16)) go = 2; else go = 1; } yield; } sfx.win(); gen = go === 2 ? book() : play(SAVE.done, true); yield;
}
function bandTitle() { patch(12, 6, 96, 40, { st: '#b4506e' }); T('A Weaver\u2019s', 60, 16, { s: 9, c: '#b4506e' }); T('Tale', 60, 27, { s: 9, c: '#b4506e' }); T('A weaving game', 60, 38.5, {}); }

function* play(i, chain) {
  if (i === 0 && chain) yield* intro(); if (i > 6) { gen = book(); yield; return; }
  for (; i < 7; i++) {
    inLevel = true; yield* LEVELS[i](); SAVE.done = Math.max(SAVE.done, i + 1); save(); if (!chain) { inLevel = false; gen = book(); yield; return; }
    if (i === 2) { yield* visit([['athena', 'Hm. You are already halfway.'], ['wren', 'Is that a compliment?'], ['athena', 'It is arithmetic.']]); }
    if (i === 5) { yield* visit([['athena', 'Six threads. Nobody has brought me six in a very long time.'], ['spider', 'A very, very long time.'], ['athena', 'Shush, you.']]); }
  }
  inLevel = false; gen = book(); yield;
}
function* visit(lines) { yield* swap(() => { BG.loom({ woven: 74 }); person('wren', 84, 172); }); yield* talk(lines); }

function* intro() {
  inLevel = false; music('loom'); let dark = 0, wv = 30; yield* swap(() => { BG.loom({ dark, woven: wv | 0 }); person('wren', 84, 172); if (dark) for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) R('#1c1430', x, y); });
  for (let i = 0; i < 90; i++) { wv += .12; yield; } yield* talk([['wren', 'One more row. Then bed.'], ['spider', 'That\u2019s what you said four rows ago.'], ['wren', '\u2026Did the spider just talk?'], ['spider', 'You were on a roll. I didn\u2019t want to interrupt.']]);
  sfx.thunder(); for (let i = 0; i < 60; i++) { dark = i % 14 < 8 ? 1 : 0; yield; } dark = 0; music('athena');
  yield* talk([['athena', 'They say you weave better than I do.'], ['wren', 'Who says that?'], ['athena', 'Everyone. It is extremely annoying.'], ['spider', 'That\u2019s Athena. Goddess of wisdom, war and weaving. Sit up straight.'], ['athena', 'Here is my challenge. Weave me something that I couldn\u2019t.'], ['wren', 'What could I make that a goddess couldn\u2019t?'], ['spider', 'Start with something that really happened.']]); music('loom');
}

function* book() {
  inLevel = false; music('loom'); let go = null; const xy = i => i < 6 ? [22 + i % 2 * 46, 32 + (i >> 1) * 44] : [45, 164];
  const d = () => {
    R('#573f5e', 0, 0, 120, 210); for (let y = 6; y < 210; y += 12) for (let x = (y / 6 % 2) * 6; x < 120; x += 12) R('#634a6b', x, y); T('Tapestries', 60, 13, { s: 10, b: 1, c: '#fff6ea', ol: '#3a2440' });
    for (let i = 0; i < 6; i++) { const [x, y] = xy(i); if (SAVE.done > i) thumb(i, x, y); else { R('#6b4428', x - 2, y - 2, 34, 30); R('#cdbd9c', x, y, 30, 26); T(i === SAVE.done ? 'Next' : '?', x + 15, y + 13, { s: 7, c: '#8a7450', b: 1 }); } T(SHORT[i], x + 15, y + 32.5, { s: 4.5, c: '#fff0dc' }); }
    if (SAVE.done > 5) button('Athena\u2019s Contest', 26, 166, 68, 14, { bg: '#a37a1c', s: 5.6 }); button(SAVE.end ? 'Read the message' : 'Title page', 24, 187, 72, 14, { bg: '#6b4458', s: 5.2 });
  };
  yield* swap(d); while (!go) { for (const e of taps()) { for (let i = 0; i < 6; i++) { const [x, y] = xy(i); if (i <= SAVE.done && inBox(e, x - 3, y - 3, 36, 40)) go = play(i, i === SAVE.done); } if (SAVE.done > 5 && inBox(e, 26, 164, 68, 18)) go = play(6, true); if (inBox(e, 24, 185, 72, 18)) go = SAVE.end ? home(true) : title(); } yield; } sfx.tap(); gen = go; yield;
}

// ===== Athena's contest =====
function hall() { R('#5a4668', 0, 0, 120, 210); for (let i = 0; i < 4; i++) { const x = 6 + i * 32; R('#efe4cd', x, 12, 12, 150); R('#d6c6a6', x + 8, 12, 4, 150); R('#d6c6a6', x + 3, 12, 1, 150); R(GOLD, x - 3, 8, 18, 5); R(GOLD, x - 3, 160, 18, 5); } R('#c9b48a', 0, 165, 120, 45); for (let i = 0; i < 5; i++) R('#b39c70', 0, 172 + i * 9, 120, 1); }
function quilt(n, x = 13, y = 34) { R('#82553a', x - 4, y - 4, 102, 64); R('#efe4cd', x - 1, y - 1, 96, 58); for (let i = 0; i < 6; i++) if (i < n) thumb(i, x + i % 3 * 32, y + (i / 3 | 0) * 29, 0); else for (let k = 0; k < 15; k++) R('#dccdae', x + i % 3 * 32 + k * 2, y + (i / 3 | 0) * 29, 1, 26); }
function* tug(n, need) { // Athena pulls stitches loose; tap them before they unravel
  const Q = []; let got = 0, lost = 0, cd = 20, msg = 0; BOT = { k: 'tug', Q };
  draw = () => { hall(); quilt(n); person('wren', 60, 160, { arms: 1 }); for (const q of Q) { const s = Math.min(1, q.a / 14) * (6 + q.a * .05), w = Math.sin(tk / 4) * (q.a > 50 ? 1.4 : .4); yarn([{ x: q.x, y: q.y }, { x: q.x - s * .7 + w, y: q.y - s }, { x: q.x + w, y: q.y - s * 1.7 }, { x: q.x + s * .7 + w, y: q.y - s }, { x: q.x + 1, y: q.y }], q.a > 50 ? '#e0405c' : THREADS[q.c], 1.9); } hint('Athena is pulling stitches loose! Tap them!'); T(got + ' of ' + need, 60, 104, { s: 7, b: 1, c: '#fff6ea', ol: '#3a2440' }); if (msg > 0) T('It came loose!', 60, 115, { s: 7, b: 1, c: '#fff6ea', ol: '#a8324a' }); };
  while (got < need) { if (--cd <= 0 && Q.length < 5 && got + Q.length < need) { Q.push({ x: rnd(16, 104), y: rnd(48, 90), a: 0, c: ri(0, 5) }); cd = Math.max(17, 34 - n * 3) + Math.min(10, lost); sfx.loose(); } if (msg > 0) msg--; for (const q of Q) q.a++; for (let i = Q.length; i--;) if (Q[i].a > Math.max(72, 118 - n * 8) + Math.min(50, lost * 4)) { Q.splice(i, 1); msg = 40; lost++; got = Math.max(0, got - 2); sfx.no(); } for (const e of taps()) { let b = -1, d = 13; Q.forEach((q, i) => { const r = hyp(q.x - e.x, q.y - 6 - e.y); if (r < d) { d = r; b = i; } }); if (b >= 0) { Q.splice(b, 1); got++; sfx.pluck(got); } } yield; } BOT = null; sfx.win(); yield* wait(25);
}
function* drain() {
  const pl = [.7, .9, .6, 1, .8]; let sw = null; BOT = { k: 'tarp', pl }; draw = () => { BG.roof(); tarp(pl); rain(50); hint('It is still raining! Get all five empty at once.'); if (sw) yarn([sw, PT], '#fff', 1.4, { a: .6 }); };
  while (pl.some(p => p > .14)) { for (let i = 0; i < 5; i++) pl[i] = Math.min(1.2, pl[i] + .0009); for (const e of EV) { if (!e.main) continue; if (e.t === 'd') sw = { x: e.x, y: e.y }; else if (sw) { if (sw.y - e.y > 13) { let b = -1, d = 24; POOLS.forEach(([x, y], i) => { const q = hyp(x - sw.x, y + 3 - sw.y); if (q < d && pl[i] > .1) { d = q; b = i; } }); if (b >= 0) { pl[b] = 0; sfx.splash(); } sw = null; } if (e.t === 'u') sw = null; } } yield; } BOT = null; sfx.win(); yield* wait(40);
}
function* contest() {
  music('athena'); let n = 0, own = 0; const sc = () => { hall(); if (own) { R(GOLD, 9, 26, 102, 72); R('#f7e8b8', 13, 30, 94, 64); for (let i = 0; i < 94; i += 4) { R(GOLD, 13 + i, 32 + i % 8 / 4, 2, 1); R(GOLD, 13 + i, 90 + i % 8 / 4, 2, 1); } g.save(); g.beginPath(); g.rect(13, 30, 94, 64); g.clip(); bust('athena', 60, 88); g.restore(); } else { quilt(n); person('wren', 60, 160); } };
  own = 1; yield* swap(sc); yield* talk([['athena', 'Behold. My tapestry.'], ['wren', 'It\u2019s perfect.'], ['athena', 'Yes.'], ['wren', 'Is it\u2026 just you?'], ['athena', 'Who else would be in it?']]); own = 0; yield* swap(sc);
  yield* talk([['athena', 'Your turn. And I should warn you, I am a very sore loser.'], ['spider', 'She\u2019s going to pull at your stitches. Use all six threads!']]);
  const gold = () => { hall(); R('#5a4668', 0, 26, 120, 140); }, S = [() => oneStroke(FIG.star5, '#fff', gold, 'White thread. One go. Mind the arrows.'), () => flow(BOARDS[3], ['doorW', 'pillow', 'mug', 'moon'], gold, 'Blue thread. Fill every square.', 40, 100), () => serveAll(15), () => rhythm(verse(['4.4.2321', '4.4.3212', '4.4.2321', '13322112'], 2), s => BG.concert(s), 'The gold thread!'), () => hear(['Oli', 'ver', 'Pen', 'ny', 'bun'], ['Olly', 'fur', 'Pan', 'bon'], () => { village.t = -1; village({ shout: 1 }); }, 'Say it one more time!', 1), drain];
  const q = [['spider', 'One thread in. Watch out!'], ['athena', 'You put a DOOR in a tapestry?'], ['athena', 'Now there are guests. Nobody invited guests.'], ['athena', 'Why is my foot tapping?'], ['athena', 'Who is Oliver Pennybun?'], ['athena', 'You kept the one where you lost?']];
  for (let i = 0; i < 6; i++) { music(i === 3 ? null : 'athena'); yield* S[i](); n = i + 1; music('athena'); yield* swap(sc); sfx.big(); yield* wait(25); yield* say(...q[i]); if (i < 5) yield* tug(n, 7 + i * 2); else yield* tug(6, 20); }
  music('home'); draw = () => { hall(); quilt(6); for (let i = 0; i < 9; i++) person(crowdLook(i), 8 + i * 13, 128, { arms: 1, bob: Math.abs(Math.sin(tk / 16 + i)) * 2 }); person('juniper', 78, 162, { arms: 1 }); person('wren', 46, 162, { arms: 1 }); };
  yield* wait(60); yield* talk([['me', 'Everyone in the picture came to hold up the edges.'], ['athena', 'The stitches are uneven. The tarp is falling down. That cat may be a bear.'], ['wren', 'It\u2019s a cat.'], ['athena', '\u2026'], ['athena', 'I have never made anything like it.'], ['athena', 'You win.']]); sfx.big(); inLevel = false; yield* ending();
}

// ===== The ending =====
function* ending() {
  music('loom'); yield* swap(() => { BG.sky(); yarn([{ x: 60, y: 0 }, { x: 60, y: 66 }], '#cfc3dd', .7); spider(60, 78 + Math.sin(tk / 25) * 2, 2); });
  yield* talk([['spider', 'I should probably introduce myself.'], ['arachne', 'I\u2019m Arachne. I was the last weaver who won this contest.'], ['wren', 'The one who got turned into a spider? As a punishment?'], ['arachne', 'Everyone tells it like a curse. I got eight hands and all the time in the world to weave.'], ['athena', 'The offer stands, Wren. Try it. See how it feels.']]);
  const st = []; let cur = null, t = 0, ok = 0; sfx.big(); const C = { x: 60, y: 96 }; BOT = { k: 'web' };
  yield* swap(() => {
    BG.sky(); for (const s of st) for (let k = 0; k < 8; k++) { const a = k * TAU / 8, c = Math.cos(a), n = Math.sin(a), f = k % 2 ? -1 : 1; yarn(s.p.map(p => { const X = (p.x - C.x) * f, Y = p.y - C.y; return { x: C.x + X * c - Y * n, y: C.y + X * n + Y * c }; }), s.c, .9, { a: .92 }); }
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) L(k < 1 ? LK.wrenSkin : '#a9d3e6', 60 + s * 5, 158 + k * 2, 60 + s * 17, 146 + k * 7 + Math.sin(tk / 8 + k * 2 + s) * 3, 2); person('wren', 60, 182); hint('Eight hands! Draw anywhere and fill the sky.'); if (ok) button('I\u2019m ready', 36, 190, 48, 15, { s: 6 });
  });
  while (true) { t++; if (t > 420 && st.length > 2 || t > 1500) ok = 1; let q = 0; for (const e of EV) { if (!e.main) continue; if (e.t === 'd') { if (ok && inBox(e, 34, 187, 52, 20)) { q = 1; break; } cur = { c: THREADS[st.length % 6], p: [{ x: e.x, y: e.y }] }; st.push(cur); if (st.length > 26) st.shift(); } else if (e.t === 'm' && cur) { const l = cur.p[cur.p.length - 1]; if (hyp(l.x - e.x, l.y - e.y) > 3 && cur.p.length < 60) { cur.p.push({ x: e.x, y: e.y }); if (cur.p.length % 3 === 0) sfx.pluck(ri(0, 11)); } } else if (e.t === 'u') cur = null; } if (q) break; yield; }
  BOT = null; sfx.win(); yield* talk([['athena', 'You could weave like this forever.'], ['wren', 'It\u2019s beautiful. But somebody\u2019s waiting for me at home.'], ['wren', 'And dinner is half made.'], ['arachne', 'Go. I\u2019ll be in the corner of the loom. I always am.']]);
  SAVE.done = 7; SAVE.end = true; save(); yield* home(false);
}
function* home(again) {
  inLevel = false; music('home'); let show = 0, n = 0, t = 0; const up = Math.sin; const msg = FINAL_MESSAGE; const fs = 5; let ls;
  // "---" starts a new page, and a page that is too tall spills onto the next one.
  const gap = 1, lh = 1.7, tall = a => a.reduce((h, l) => h + fs * (l ? lh : gap), 0); let pages = [], pg = 0;
  const lay = () => { pages = [[]]; for (const p of msg) { let c = pages[pages.length - 1]; if (p === '---') { if (c.length) pages.push([]); continue; } const b = wrap(p, fs, 98).map(l => [l]); if (c.length && tall(c) + fs * gap + tall(b) > 76) pages.push(c = []); if (c.length) c.push(null); c.push(...b); } ls = pages[Math.min(pg, pages.length - 1)]; };
  const d = () => {
    BG.home(); for (let i = 0; i < 6; i++) thumb(i, 9 + i % 3 * 36, 7 + (i / 3 | 0) * 33); const y = 97; person('wren', 34, y + 14, { bob: Math.sin(tk / 40) > .9 ? 1 : 0 }); person('juniper', 88, y + 14, {}); R('#82553a', 46, y - 1, 30, 3); R('#6b4428', 49, y + 2, 2, 14); R('#6b4428', 71, y + 2, 2, 14); dish('H', 54, y - 3); dish('S', 68, y - 3); for (let i = 0; i < 3; i++) R('#fff6ea', 60 + up(tk / 14 + i) * 2, y - 12 - (tk / 6 + i * 5) % 14, 1, 2); yarn([{ x: 114, y: 0 }, { x: 114, y: 76 }], '#cfc3dd', .5); spider(112, 80 + up(tk / 30) * 2);
    if (show) { lay(); patch(4, 112, 112, 94, { st: '#c23a5e' }); let left = n, yy = 156 - tall(ls) / 2 + fs * lh / 2; for (const l of ls) { if (!l) { yy += fs * gap; continue; } if (left > 0) T(l[0].slice(0, left | 0), 11, yy, { al: 'left', s: fs, c: '#a8324f' }); left -= l[0].length; yy += fs * lh; } T((pg + 1) + '/' + pages.length, 11, 200, { al: 'left', c: '#c9a58f' }); if (left > 0 && tk % 60 < 40) T(pg < pages.length - 1 ? '\u25be' : '\u2665', 109, 200, { s: 6, c: '#d8344f' }); }
  };
  yield* swap(d); if (!again) { yield* wait(50); yield* talk([['juniper', 'You\u2019re back! Did you win?'], ['wren', 'We did.']]); }
  yield* wait(40); show = 1; sfx.win(); lay(); 
  for (pg = 0; pg < pages.length; pg++) {
    lay(); n = 0; t = 0; let rest = 0; const tot = ls.reduce((a, l) => a + (l ? l[0].length : 0), 0); yield;
    while (true) { t++; if (n <= tot) { n += .5; if (tk % 6 === 0) sfx.pluck(ri(0, 7)); if (taps().length && t > 30) n = tot + 1; } else if (++rest > 25 && taps().length) break; yield; }
  }
  pg = pages.length - 1;
  sfx.tap(); gen = book(); yield;
}

gen = title(); requestAnimationFrame(loop);
