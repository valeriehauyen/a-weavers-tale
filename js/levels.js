'use strict';
// ===== Reusable puzzle pieces. Each is a generator that ends when solved. =====
// For automatic testing, BOT holds what the current puzzle needs.
let BOT = null;

// Draw every line of a figure once without lifting. f = {n: [[x,y]..], e: [[a,b]..]}
function* oneStroke(f, col, bg, tip) {
  const N = f.n.map(p => ({ x: p[0], y: p[1] })), key = (a, b) => a < b ? a + '_' + b : b + '_' + a, all = new Set(f.e.map(e => key(e[0], e[1]))), one = new Map(f.e.filter(e => e[2]).map(e => [key(e[0], e[1]), e[0]])), can = (a, b) => all.has(key(a, b)) && !used.has(key(a, b)) && (!one.has(key(a, b)) || one.get(key(a, b)) === a);
  let used = new Set(), path = [], on = false, fails = 0, flash = 0;
  const deg = N.map((_, i) => f.e.filter(e => e[0] === i || e[1] === i).length), odd = deg.map((d, i) => d % 2 ? i : -1).filter(i => i >= 0), near = (p, r) => { let b = -1, d = r; N.forEach((n, i) => { const q = hyp(n.x - p.x, n.y - p.y); if (q < d) { d = q; b = i; } }); return b; };
  BOT = { k: 'stroke', f, N, odd };
  draw = () => {
    bg(); for (const [a, b, one] of f.e) if (!used.has(key(a, b))) dashed(N[a], N[b], '#6b4458', one);
    const pts = path.map(i => N[i]); if (on && pts.length) yarn([...pts, PT], col, 1.9, { a: .8 }); yarn(pts, col, 2.4);
    N.forEach((n, i) => { const hintIt = !path.length && fails > 3 && (odd.length ? odd.includes(i) : true); dot(i === path[path.length - 1] ? '#e0b03c' : '#fbf4e4', n.x, n.y, 2.3 + (hintIt ? Math.sin(tk / 9) * .8 + .8 : 0), { st: flash > 0 ? '#c8344c' : hintIt ? '#e0b03c' : '#6b4458', w: .9 }); });
    hint(fails > 3 && odd.length ? 'Start from one of the glowing pegs.' : tip);
    if (path.length > 1) button('Unpick', 41, 192, 38, 13, { bg: '#6b4458', s: 5 });
  };
  while (used.size < all.size) {
    if (flash > 0) flash--;
    for (const e of EV) {
      if (!e.main) continue;
      if (e.t === 'd') { if (path.length > 1 && inBox(e, 41, 190, 38, 16)) { path = []; used = new Set(); fails++; sfx.loose(); continue; } const i = near(e, 11); if (i < 0) continue; if (path.length && i === path[path.length - 1]) on = true; else { if (path.length > 1) { fails++; sfx.loose(); } path = [i]; used = new Set(); on = true; sfx.pluck(0); } }
      else if (e.t === 'm' && on) {
        const i = near(e, 7), l = path[path.length - 1]; if (i < 0 || i === l) continue;
        if (path.length > 1 && i === path[path.length - 2]) { used.delete(key(i, l)); path.pop(); sfx.loose(); }
        else if (can(l, i)) { used.add(key(l, i)); path.push(i); sfx.pluck(used.size); }
      } else if (e.t === 'u') { on = false; if (used.size < all.size && path.length && !N.some((_, i) => can(path[path.length - 1], i))) { flash = 30; sfx.no(); } }
    }
    yield;
  }
  on = false; sfx.win(); yield* wait(35); BOT = null;
}

// Connect pairs, no crossing, cover every square. b = {n, pairs}, ic = icon per pair
const FCOL = ['#c8344c', '#4f78c4', '#e0b03c', '#4f9458', '#9a60d0', '#e88a5a'];
function* flow(b, ic, bg, tip, top = 34, size = 110) {
  const n = b.n, c = Math.floor(size / n), ox = Math.round(60 - c * n / 2), oy = top, own = new Int8Array(n * n), P = b.pairs.map(() => []); let cur = -1, note = 0;
  const cell = e => { const x = Math.floor((e.x - ox) / c), y = Math.floor((e.y - oy) / c); return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; }, ends = {}; b.pairs.forEach((p, i) => p.forEach(q => ends[q] = i));
  const mid = q => ({ x: ox + (q % n + .5) * c, y: oy + ((q / n | 0) + .5) * c }), adj = (a, d) => Math.abs(a % n - d % n) + Math.abs((a / n | 0) - (d / n | 0)) === 1;
  const complete = i => P[i].length > 1 && ends[P[i][0]] === i && ends[P[i][P[i].length - 1]] === i, claim = () => { own.fill(-1); P.forEach((p, i) => p.forEach(q => own[q] = i)); };
  claim(); BOT = { k: 'flow', b, mid, P };
  draw = () => {
    bg(); R('#fbf1dc', ox - 2, oy - 2, c * n + 4, c * n + 4); for (let q = 0; q < n * n; q++) { const m = mid(q), i = own[q]; R(i >= 0 ? shade(FCOL[i], .62) : (q % n + (q / n | 0)) % 2 ? '#e2d0ae' : '#ead9bb', ox + q % n * c, oy + (q / n | 0) * c, c - 1, c - 1); }
    P.forEach((p, i) => { yarn(p.map(mid), FCOL[i], 3.4); });
    // icons sit above the yarn, so draw them on top as small stitched patches
    b.pairs.forEach((p, i) => p.forEach(q => { const m = mid(q), [r, pal] = ICON[ic[i]], s = c > 16 ? 1.25 : 1; over(() => { const z = c > 16 ? 3 : 2, X = q2(m.x), Y = q2(m.y); disc('#2a1c38', X, Y, Math.round(c * .5 * K)); disc(shade(FCOL[i], -.3), X, Y, Math.round(c * .5 * K) - 2); r.forEach((row, j) => { for (let k = 0; k < 9; k++) if (pal[row[k]]) px(pal[row[k]], X + Math.round((k - 4.5) * z), Y + Math.round((j - r.length / 2) * z), z, z); }); }); }));
    hint(tip); const left = own.filter(v => v < 0).length; if (note > 0) T(left + ' bare square' + (left === 1 ? '' : 's') + ' left', 60, oy + c * n + 10, { s: 5.4, c: '#fff6ea', ol: '#3a2b50' });
    button('Unpick', 41, 192, 38, 13, { bg: '#6b4458', s: 5 });
  };
  while (true) {
    for (const e of EV) {
      if (!e.main) continue; const q = cell(e);
      if (e.t === 'd') { cur = -1; if (inBox(e, 41, 190, 38, 16)) { P.forEach(p => p.length = 0); claim(); sfx.loose(); } if (q < 0) continue; if (q in ends) { cur = ends[q]; P[cur] = [q]; claim(); sfx.pluck(0); } else if (own[q] >= 0) { cur = own[q]; P[cur].length = P[cur].indexOf(q) + 1; claim(); } }
      else if (e.t === 'm' && cur >= 0 && q >= 0) {
        for (let guard = 0; guard < 12; guard++) { // walk toward the finger one square at a time
          const p = P[cur], l = p[p.length - 1]; if (q === l) break; const at = p.indexOf(q); if (at >= 0) { p.length = at + 1; claim(); break; }
          if (complete(cur)) break; const dx = q % n - l % n, dy = (q / n | 0) - (l / n | 0), t = Math.abs(dx) >= Math.abs(dy) ? [l + Math.sign(dx), l + n * Math.sign(dy)] : [l + n * Math.sign(dy), l + Math.sign(dx)];
          const s = t.find(z => z !== l && adj(z, l) && !p.includes(z) && (!(z in ends) || ends[z] === cur)); if (s === undefined) break;
          if (own[s] >= 0 && own[s] !== cur) { const o = P[own[s]]; o.length = o.indexOf(s); sfx.loose(); } p.push(s); claim(); sfx.pluck(Math.min(11, p.length)); if (complete(cur)) sfx.tap();
        }
      } else if (e.t === 'u') cur = -1;
    }
    if (P.every((_, i) => complete(i))) { note = 1; if (own.every(v => v >= 0)) break; } else note = 0; yield;
  }
  cur = -1; sfx.win(); yield* wait(45); BOT = null;
}

// Put syllables in the order they were heard.
function* hear(words, extra, bg, tip, quick) {
  const tiles = shuffle([...words, ...extra]).map((w, i) => ({ w, x: 8 + i % 3 * 36, y: 139 + (i / 3 | 0) * 16 })), got = []; let show = 0, bad = 0, cd = quick ? 17 : 22, replay = true; BOT = { k: 'hear', words, tiles, ready: () => !replay };
  const sw = Math.min(27, 110 / words.length), slotX = i => 60 - words.length * sw / 2 + i * sw, spot = words.map((_, i) => [10 + hash(i, words.length) * 56, 36 + i * 15]);
  draw = () => {
    bg(); hint(replay ? 'Listen\u2026' : tip);
    if (replay && show < words.length) { button(words[show], spot[show][0], spot[show][1], 44, 15, { bg: FCOL[show % 6], s: 7 }); }
    patch(3, 120, 114, 86, { st: '#5d7a4a' });
    for (let i = 0; i < words.length; i++) { const w = got[i]; over(() => patch0(slotX(i) + .7, 123, sw - 1.4, 13, { bg: w ? '#fff' : '#eadcc0', st: bad > 0 ? '#c8344c' : w ? '#4f9458' : '#b9a98a' })); if (w) T(w.w, slotX(i) + sw / 2, 130, { s: 4.6, b: 1 }); }
    if (!replay) { for (const t of tiles) if (!got.includes(t)) button(t.w, t.x, t.y, 32, 13, { bg: '#5a6d9a', s: 5.4 }); button('Hear it again', 30, 188, 60, 13, { bg: '#6b4458', s: 4.8 }); }
  };
  while (true) {
    if (replay) { for (show = 0; show < words.length; show++) { AU.tone(74 + [0, 3, 1, 5, -2][show % 5], .2, 'square', .09, 0, -2); yield* wait(cd); } replay = false; }
    if (bad > 0 && --bad === 0) got.length = 0;
    if (!bad) for (const e of taps()) {
      if (inBox(e, 30, 187, 60, 16)) { got.length = 0; replay = true; const o = shuffle(tiles.map(t => [t.x, t.y])); tiles.forEach((t, i) => [t.x, t.y] = o[i]); break; } const t = tiles.find(t => !got.includes(t) && inBox(e, t.x - 1, t.y - 1, 35, 17));
      if (t && got.length < words.length) { got.push(t); sfx.pluck(got.length); if (got.length === words.length) { if (got.every((q, i) => q.w === words[i])) { sfx.win(); yield* wait(45); BOT = null; return; } bad = 40; sfx.no(); } }
      else { const i = got.findIndex((_, i) => inBox(e, slotX(i), 120, sw, 18)); if (i >= 0) { got.length = i; sfx.loose(); } }
    }
    yield;
  }
}

// Rhythm. Each bar is {c: 8 eighths of lanes 1-3 (4 = left and right together), m: tune, t: transpose}. Returns share of notes hit.
// The tune is Offenbach's "Galop infernal" (the can-can) from Orpheus in the Underworld, 1858, in the public domain.
const CAN = [[72, 0, 0, 0, 74, 77, 76, 74], [79, 0, 79, 0, 79, 81, 76, 77], [74, 0, 74, 0, 74, 77, 76, 74], [72, 84, 83, 81, 79, 77, 76, 74]], CROOT = [48, 48, 43, 48];
const verse = (cs, t = 0) => cs.map((c, i) => ({ c, m: CAN[i], r: CROOT[i], t }));
const ENC = [
  { c: '1...3...', r: 48 }, { c: '1.2.3.2.', r: 43 },
  ...verse(['1...2.3.', '3.3.3.1.', '2.2.2.3.', '1.3.2.1.']), ...verse(['1...2321', '3.3.321.', '2.2.2321', '13.32.1.']),
  ...verse(['1...232.', '3.3.3212', '2.2.232.', '1332.21.'], 5), ...verse(['1.1.2321', '3.3.3212', '2.2.2321', '1332211.'], 5),
  { c: '!.......' }, { c: '!!......' },
  ...verse(['4...2321', '4.4.3212', '4.4.2321', '13322112']), ...verse(['4.4.2321', '4.4.3212', '4.4.2321', '13322112'], 2), { c: '4.4.4...', m: [72, 0, 79, 0, 84, 0, 0, 0], r: 48, t: 2 }
];
const BEAT = 24;
function* rhythm(bars, bg, tip, o = {}) {
  const E8 = BEAT / 2, lead = 84, notes = [], Y1 = 176, Y0 = 60, win = 8 + (o.ease || 0); bars.forEach((b, i) => [...b.c].forEach((c, j) => { for (const l of c === '4' ? [0, 2] : c > '0' ? [+c - 1] : []) notes.push({ t: lead + (i * 8 + j) * E8, l }); }));
  let t = 0, hit = 0, streak = 0, txt = '', ta = 0, press = [0, 0, 0]; const end = lead + bars.length * 8 * E8 + 20, S = { hype: .2, pulse: 0, hold: false }; BOT = { k: 'rhythm', notes, now: () => t }; const LC = ['#e0508a', '#e0b03c', '#50b0d0'];
  draw = () => {
    bg(S); for (let l = 0; l < 3; l++) { const x = 20 + l * 40; over(() => { for (let y = Y0; y < H; y += 3) px(y > 100 ? '#b9a9d8' : '#5a4a80', x * K - 1, y * K, 2, 4); }); dot(press[l] > 0 ? LC[l] : '#2a1c48', x, Y1, 9 + (press[l] > 0 ? 2 : 0), { st: LC[l], w: 1.6 }); }
    for (const n of notes) { if (n.d) continue; const y = Y1 - (n.t - t) * 1.75; if (y < Y0 || y > H + 8) continue; dot(LC[n.l], 20 + n.l * 40, y, 6.5, { st: '#fff6ea', w: 1.2 }); }
    if (ta > 0) T(txt, 60, 146 - (40 - ta) * .15, { s: 9, c: '#fff6ea', ol: '#6b2458' }); if (t < 140 && tip) hint(tip);
    over(() => { px('#2a1c38', 8, 28, 9, 104); px('#4a3a68', 10, 30, 5, 100); const v = Math.round(100 * S.hype); px(S.hype > .5 ? '#e0b03c' : '#c8455c', 10, 130 - v, 5, v); }); if (streak > 4) T(streak + ' in a row', 60, 200, { c: '#f7e08a', ol: '#1a1230' });
  };
  while (t < end) {
    const s = t - lead; S.pulse *= .9; if (ta > 0) ta--; press = press.map(p => p - 1);
    if (s >= 0 && s % E8 === 0) { const i = s / E8, row = bars[i / 8 | 0], j = i % 8, q = row && row.c[0] === '!'; S.hold = !!q;
      if (row && !q) {
        const r = row.r + (row.t || 0); if (j % 2 === 0) { sfx.kick(); S.pulse = 1; } else sfx.snare(); sfx.hat(); AU.tone(r - 12 + (j % 2 ? 12 : 0), .16, 'triangle', .3);
        for (const [k, c] of [4, 7, 12].entries()) if (j % 2) AU.tone(r + 12 + c, .06, 'square', .022, k * .03); const m = row.m && row.m[j]; if (m) { AU.tone(m + (row.t || 0), row.m[j + 1] === 0 ? .3 : .16, 'square', .1); AU.tone(m + 12 + (row.t || 0), .08, 'square', .03); }
      }
      if (q && j === 0 && row.c[1] !== '!') { txt = 'HOLD STILL'; ta = 160; } if (q && row.c[1] === '!' && (j === 4 || j === 6)) { sfx.snare(); txt = j === 4 ? 'Ready\u2026' : 'NOW!'; ta = 22; } }
    for (const e of taps()) { const l = clamp(Math.floor(e.x / 40), 0, 2); press[l] = 8; const n = notes.filter(n => !n.d && n.l === l && Math.abs(n.t - t) < win).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (n) { const q = Math.abs(n.t - t); n.d = 1; hit++; streak++; txt = q < 4 ? pick(['YES!', 'PERFECT', 'WORK!']) : 'Good'; ta = 22; S.hype = Math.min(1, S.hype + .035); } else { streak = 0; S.hype = Math.max(0, S.hype - .03); if (S.hold && !ta) { txt = 'Shhh!'; ta = 30; } } }
    for (const n of notes) if (!n.d && t - n.t > win) { n.d = 2; streak = 0; S.hype = Math.max(0, S.hype - .06); }
    t++; yield;
  }
  BOT = null; return hit / notes.length;
}

// ===== Finished tapestry =====
function* finish(i, cap) {
  music('loom'); sfx.big(); let t = 0; const scene = () => { R('#573f5e', 0, 0, 120, 210); for (let y = 6; y < 210; y += 12) for (let x = (y / 6 % 2) * 6; x < 120; x += 12) R('#634a6b', x, y); };
  yield* swap(() => {
    scene(); const [o, c] = finish.b || (finish.b = mk(30, 26)); // blow the small tapestry up three times
    thumb(i, 0, 0, 0); c.clearRect(0, 0, 30, 26); c.drawImage(buf, 0, 0, 30, 26, 0, 0, 30, 26); scene(); R('#82553a', 11, 28, 98, 86); R('#6b4428', 11, 112, 98, 2); R('#efe4cd', 15, 32, 90, 78); g.imageSmoothingEnabled = false; const rows = clamp(Math.floor((t - 20) / 2.2), 0, 26); if (rows) g.drawImage(o, 0, 26 - rows, 30, rows, 15, 32 + (26 - rows) * 3, 90, rows * 3); for (let k = 0; k < 15; k++) R(THREADS[i], 15 + k * 6, 114, 2, 6 + k % 3);
    T(NAMES[i], 60, 17, { s: 9, b: 1, c: '#fff6ea', ol: '#3a2440' }); if (t > 80) wrap(cap, 5, 104).forEach((l, k) => T(l, 60, 132 + k * 8, { s: 5.8, i: 1, c: '#fff0dc' })); if (t > 110) { yarn([...Array(20)].map((_, k) => ({ x: 41 + k * 2, y: 172 + Math.sin(k * .9 + tk / 30) * 3 })), THREADS[i], 2.6); T(['White', 'Blue', 'Red', 'Gold', 'Green', 'Silver'][i] + ' thread earned!', 60, 184, { s: 5.2, c: '#fff6ea' }); if (tk % 50 < 34) T('Tap to go on', 60, 198, { s: 5, c: '#e8c9d6' }); }
  });
  while (true) { t++; if (t > 115 && taps().length) break; if (t < 100 && taps().length) t = 100; yield; } sfx.tap();
}

// ===== 1. The snowman =====
const FIG = {
  body: { n: [[42, 60], [78, 60], [94, 94], [78, 130], [42, 130], [26, 94]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
  arms: { n: [[12, 62], [38, 84], [60, 56], [82, 84], [108, 62], [74, 124], [46, 124]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 1], [1, 3]] },
  // A third value of 1 makes a line one-way, from the first peg to the second.
  head: { n: [[40, 134], [80, 134], [96, 100], [24, 100], [32, 54], [88, 54], [60, 80]], e: [[0, 1], [1, 2, 1], [2, 5], [5, 6], [6, 4], [4, 3], [3, 0], [3, 6], [6, 2], [0, 6], [1, 6, 1], [3, 2]] },
  ears: { n: [[36, 146], [84, 146], [100, 104], [20, 104], [28, 54], [92, 54], [60, 80], [60, 124]], e: [[0, 1, 1], [1, 2, 1], [2, 5], [6, 5, 1], [6, 4], [4, 3], [0, 3, 1], [3, 6], [6, 2], [0, 6], [1, 6], [3, 2], [0, 7], [7, 1], [7, 6, 1]] },
  bow: { n: [[60, 90], [22, 62], [22, 118], [98, 62], [98, 118], [40, 146], [80, 146], [40, 90], [80, 90]], e: [[0, 5, 1], [1, 0, 1], [1, 7], [7, 2], [2, 0], [0, 3], [8, 3, 1], [8, 4], [4, 0], [6, 0, 1]] },
  star5: { n: [[60, 48], [100, 80], [84, 130], [36, 130], [20, 80]], e: [[0, 1], [2, 1, 1], [3, 2, 1], [3, 4], [4, 0, 1], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0, 1]] },
  star: { n: [[60, 48], [84, 122], [22, 76], [98, 76], [36, 122]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] }
};
function* L1() {
  let p = 0, sl = 0; music('snow'); const sc = (who = 1) => () => { BG.park(); snowman(60, 128, p, sl); if (who) { person('juniper', 13, 146, { arms: 0 }); person('wren', 106, 146, {}); } };
  yield* swap(sc()); yield* say('me', 'Central Park, under a lot of fresh snow.');
  yield* talk([['wren', 'Everyone makes a regular snowman.'], ['juniper', 'So what are we making?'], ['wren', 'You\u2019ll see. Start with the body.']]);
  const bg = () => { BG.park(); R('#dfeaf2', 0, 0, 120, 26); }, one = 'Draw it all in one go. No line twice.';
  yield* swap(bg); yield* oneStroke(FIG.body, '#fff', bg, 'Put your finger on a peg and trace every line.'); p = 1; yield* swap(sc()); yield* wait(25);
  yield* swap(bg); yield* oneStroke(FIG.arms, '#fff', bg, one); p = 2; yield* swap(sc()); yield* talk([['juniper', 'Okay, arms. Very normal so far.']]);
  yield* swap(bg); yield* oneStroke(FIG.head, '#fff', bg, 'One go. Yellow arrows only go one way.'); p = 3; yield* swap(sc()); yield* wait(20); sfx.loose(); while (sl < 9) { sl += .35; yield; } yield* talk([['juniper', 'Is it a cat or a bear?'], ['wren', 'It\u2019s a cat whose ears are falling off! Hold them!'], ['spider', 'Use more thread. That is my answer to everything.']]);
  yield* swap(bg); yield* oneStroke(FIG.ears, '#fff', bg, 'Pin both ears! Yellow arrows only go one way.'); p = 4; sl = 0; yield* swap(sc()); yield* talk([['juniper', 'So, a cat.'], ['wren', 'Wait for the bow.']]);
  yield* swap(bg); yield* oneStroke(FIG.bow, '#e0405c', bg, 'The bow. Watch the arrows.'); p = 5; yield* swap(sc()); sfx.big(); yield* wait(40); yield* talk([['juniper', 'HELLO KITTY!'], ['wren', 'Hello, Kitty.']]);
  yield* finish(0, 'Central Park. The best-dressed snowman in New York.');
}

// ===== 2. The sleepover =====
const BOARDS = [
  { n: 6, pairs: [[34, 1], [16, 14], [7, 28], [20, 35], [10, 15]], sol: [[34, 33, 32, 31, 30, 24, 18, 12, 6, 0, 1], [16, 17, 11, 5, 4, 3, 2, 8, 14], [7, 13, 19, 25, 26, 27, 28], [20, 21, 22, 23, 29, 35], [10, 9, 15]] },
  { n: 7, pairs: [[25, 30], [42, 4], [5, 24], [48, 43], [44, 47], [23, 18]], sol: [[25, 26, 19, 12, 11, 10, 9, 8, 15, 22, 29, 30], [42, 35, 28, 21, 14, 7, 0, 1, 2, 3, 4], [5, 6, 13, 20, 27, 34, 33, 32, 31, 24], [48, 41, 40, 39, 38, 37, 36, 43], [44, 45, 46, 47], [23, 16, 17, 18]] },
  { n: 7, pairs: [[21, 46], [15, 40], [24, 28], [18, 30], [37, 22], [39, 25]], sol: [[21, 14, 7, 0, 1, 2, 3, 4, 5, 6, 13, 20, 27, 34, 41, 48, 47, 46], [15, 8, 9, 10, 11, 12, 19, 26, 33, 40], [24, 31, 38, 45, 44, 43, 42, 35, 28], [18, 17, 16, 23, 30], [37, 36, 29, 22], [39, 32, 25]] },
  { n: 5, pairs: [[24, 0], [10, 23], [17, 15], [16, 12]], sol: [[24, 19, 14, 9, 4, 3, 2, 1, 0], [10, 5, 6, 7, 8, 13, 18, 23], [17, 22, 21, 20, 15], [16, 11, 12]] }
];
function sleepers(y = 112) { // two heads on pillows under one big blanket
  R('#6b4428', 8, y - 26, 104, 14); R('#82553a', 8, y - 26, 104, 2); for (const x of [36, 84]) { E('#fbf4e4', x, y - 6, 17, 8); E('#e2d6ea', x, y - 3, 15, 4); }
  const m = tk % 160 < 80; E(LK.wrenHair, 36, y - 8, 9, 9); R(LK.wrenHair, 27, y - 8, 19, 10); E(LK.wrenSkin, 37, y - 7, 6, 7); R(LK.wrenHair, 31, y - 15, 13, 3); R('#2b1b26', 35, y - 8, 1, 2); R('#2b1b26', 40, y - 8, 1, 2); R(LK.wrenBlush, 33, y - 5, 2, 1); R(LK.wrenBlush, 41, y - 5, 2, 1); R(LK.wrenLips, 37, y - 3, 3, m && tk % 14 < 7 ? 2 : 1);
  for (const [a, b] of [[-8, -4], [-8, -10], [-4, -14], [0, -15], [4, -14], [8, -10], [8, -4]]) E(LK.juniperHair, 84 + a, y + b, 4, 4); E(LK.juniperSkin, 83, y - 7, 6, 7); R('#2b1b26', 80, y - 8, 1, 2); R('#2b1b26', 85, y - 8, 1, 2); R(LK.juniperGlasses, 78, y - 10, 10, 1); R('#b5535a', 81, y - 3, 3, !m && tk % 14 < 7 ? 2 : 1);
  const c = ['#b4506e', '#e8a27a', '#5a7ab4', '#f4ead2']; for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) R(c[(i + j * 3) % 4], 10 + i * 10, y + 2 + j * 9, 10, 9); for (let i = 0; i < 100; i += 2) R('#fbf4e4', 10 + i, y + 2);
}
function* L2() {
  music('night'); const sc = () => { BG.bedroom(); sleepers(); }, bg = () => BG.bedroom(), tip = 'Join the pairs. Don\u2019t cross. Fill every square.';
  yield* swap(sc); yield* say('me', 'A sleepover at Juniper\u2019s place. Bedtime was two hours ago.');
  yield* talk([['juniper', 'Okay. Start from the beginning, and don\u2019t skip anything.'], ['wren', 'You have to promise not to tell anyone.'], ['juniper', 'Who would I even tell?'], ['spider', 'I am comfortable. Please continue.']]);
  yield* swap(bg); yield* flow(BOARDS[0], ['pillow', 'mug', 'moon', 'phone', 'lips'], bg, tip);
  yield* swap(sc); yield* talk([['wren', '\u2026and that is when they saw the text.'], ['juniper', 'NO.'], ['wren', 'YES.'], ['spider', 'Which text? What did it say?']]);
  yield* swap(bg); yield* flow(BOARDS[1], ['lips', 'pillow', 'phone', 'mug', 'slip', 'moon'], bg, tip);
  yield* swap(sc); yield* talk([['juniper', 'It\u2019s three in the morning.'], ['wren', 'One more story. Then sleep.'], ['juniper', 'You said that four stories ago.']]);
  yield* swap(bg); yield* flow({ ...BOARDS[2] }, ['doorW', 'pillow', 'moon', 'phone', 'mug', 'slip'], bg, 'The last one goes from door to door.');
  yield* swap(sc); yield* talk([['spider', 'So you had your own door, but you kept sleeping behind this one.'], ['wren', 'Eventually I just stopped going home.'], ['juniper', 'Eventually this WAS home.']]);
  yield* finish(1, 'So many sleepovers at Juniper\u2019s that Wren just moved in.');
}

// ===== 3. Omakase night =====
const GUESTS = [{ name: 'Hat', skin: '#f0c8a4', hair: '#6b3f22', top: '#5c9150', leg: '#333', style: 'hat', hat: '#e0b03c' }, { name: 'Red', skin: '#8a5a3c', hair: '#1a1a22', top: '#c8344c', leg: '#333', style: 'long' }, { name: 'Specs', skin: '#e8bd98', hair: '#2a1c1a', top: '#4f78c4', leg: '#333', style: '', glasses: 1 }, { name: 'Bun', skin: '#c98e62', hair: '#8a3a2a', top: '#7a5a9a', leg: '#333', style: 'bun' }];
const twoOf = (s, c) => [s.indexOf(c), s.lastIndexOf(c)];
// Two rows of n seats facing each other. Clue helpers look at a seating such as 'YTSHHSTY'.
const table = n => { const at = (s, c) => [...s].flatMap((x, i) => x === c ? [i] : []), end = i => i % n === 0 || i % n === n - 1; return { ends: (s, c) => at(s, c).every(end), face: (s, a, b) => at(s, a).every(i => s[(i + n) % (2 * n)] === b), apart: (s, a, b) => !at(s, a).some(i => at(s, b).some(j => Math.floor(i / n) === Math.floor(j / n) && Math.abs(i - j) === 1)) }; }, T3 = table(3), T4 = table(4);
const seats = n => [...Array(n * 2)].map((_, i) => ({ x: n === 3 ? 24 + i % 3 * 36 : 16 + i % 4 * 29.3, y: i < n ? 72 : 100, g: i < n ? GUESTS[i] : crowdLook(i + 3) }));
const SEATS1 = { seats: seats(3), plates: [...'SSTTYH'], ans: 'SHSTYT', clues: [['Tuna only at the ends.', s => T3.ends(s, 'T')], ['Each tuna faces a salmon.', s => T3.face(s, 'T', 'S')], ['No salmon beside hamachi.', s => T3.apart(s, 'S', 'Y')], ['Hat does not want tuna.', s => s[0] !== 'T']] };
const SEATS2 = { seats: seats(4), plates: [...'SSTTYYHH'], ans: 'YTSHHSTY', clues: [['One salmon in each row.', s => { const [a, b] = twoOf(s, 'S'); return a < 4 && b > 3; }], ['No roll beside tuna.', s => T4.apart(s, 'H', 'T')], ['Each tuna faces a salmon.', s => T4.face(s, 'T', 'S')], ['Hamachi only at the ends.', s => T4.ends(s, 'Y')], ['Facing Hat: no hamachi.', s => s[4] !== 'Y']] };
function* seating(Q) {
  const put = Q.seats.map(() => null), tray = Q.plates.map((d, i) => ({ d, i, x: Q.plates.length > 6 ? 15 + i % 4 * 30 : 24 + i % 3 * 36, y: 170 + Math.floor(i / (Q.plates.length / 2)) * 20 })); let drag = null, bad = null, moved = 0; const at = s => ({ x: s.x, y: s.y + (10) }), cy = 120; BOT = { k: 'seat', Q, tray, put, at };
  draw = () => {
    BG.omakase(); R('#33262e', 0, 26, 120, 100);
    for (const r of [82, 110]) { Q.seats.forEach((s, i) => { if (s.y < r && s.y > r - 24) { g.save(); g.beginPath(); g.rect(0, 0, 120, r - 5); g.clip(); person(s.g, s.x, s.y + 22, { bob: Math.sin(tk / 20 + i) > .8 ? 1 : 0, sad: bad }); g.restore(); } }); R('#a9713f', 0, r - 6, 120, 12); R('#c08a54', 0, r - 6, 120, 1); R('#82553a', 0, r + 5, 120, 1); }
    Q.seats.forEach((s, i) => { const p = at(s); if (i === 0) T('Hat', s.x, 28, { c: '#fff6ea', ol: '#33262e' }); if (put[i] && put[i] !== drag) dish(put[i].d, p.x, p.y); else E('#8a5a34', p.x, p.y, 8, 4); });
    tray.forEach(t => { if (!put.includes(t) && t !== drag) { dish(t.d, t.x, t.y); T(DISH[t.d][0], t.x, t.y + 10, { s: 4.1, c: '#fff6ea' }); } });
    patch(4, cy - 1, 112, Q.clues.length * 7.6 + 5, { st: '#c8344c' }); Q.clues.forEach((c, i) => T((bad ? bad[i] ? '\u2713 ' : '\u2717 ' : '\u2022 ') + c[0], 9, cy + 5.4 + i * 7.6, { al: 'left', s: 4.7, c: bad ? bad[i] ? '#3f7a48' : '#c8344c' : '#4a3340', b: bad && !bad[i] }));
    if (drag) patch(PT.x - 17, PT.y - 15, 34, 13, { st: '#c8344c' }), T(DISH[drag.d][0], PT.x, PT.y - 8, { c: shade(DISH[drag.d][1], -.4) });
  };
  while (true) {
    for (const e of EV) { if (!e.main) continue;
      if (e.t === 'd') { const si = Q.seats.findIndex(s => { const p = at(s); return Math.abs(e.x - p.x) < 14 && Math.abs(e.y - p.y) < 9; }); if (si >= 0 && put[si]) { drag = put[si]; put[si] = null; bad = null; sfx.tap(); } else { const t = tray.find(t => !put.includes(t) && Math.abs(e.x - t.x) < 15 && Math.abs(e.y - t.y) < 9); if (t) { drag = t; sfx.tap(); } } }
      else if (e.t === 'u' && drag) { let b = -1, d = 24; Q.seats.forEach((s, i) => { const p = at(s), q = Math.min(hyp(e.x - p.x, e.y - 8 - p.y), hyp(e.x - p.x, e.y - p.y)); if (q < d) { d = q; b = i; } }); if (b >= 0 && e.y < (132)) { put[b] = drag; bad = null; sfx.pluck(b); } drag = null;
        if (put.every(Boolean)) { const s = put.map(p => p.d).join(''), r = Q.clues.map(c => c[1](s)); if (r.every(Boolean)) { bad = r; sfx.win(); yield* wait(60); BOT = null; return; } bad = r; sfx.no(); } } }
    yield;
  }
}
function* L3() {
  music('sushi'); let n = 6; const sc = () => { BG.omakase(); for (let i = 0; i < n; i++) person(crowdLook(i), 8 + i * 15 % 118, 92 + (i >> 3) * 12, { bob: Math.sin(tk / 14 + i) }); R('#a9713f', 0, 104, 120, 10); R('#c08a54', 0, 104, 120, 1); person('wren', 40, 146); R('#fbf4e4', 35, 107, 11, 4); person('juniper', 80, 146); dish('S', 60, 107); };
  yield* swap(sc); yield* say('me', 'Omakase night. Wren is the chef.');
  yield* talk([['wren', 'Six guests are early. Are the plates ready?'], ['juniper', 'Yes, chef.'], ['wren', 'You don\u2019t have to say that every time.'], ['juniper', 'Yes, chef.']]);
  yield* swap(() => BG.omakase()); yield* seating(SEATS1); n = 8; yield* swap(sc); yield* talk([['juniper', 'Chef, we have eight now.'], ['wren', 'Eight is fine. Eight is easy.']]);
  yield* seating(SEATS2); n = 15; yield* swap(sc); yield* talk([['juniper', 'Chef. Fifteen. And they all want something different.'], ['wren', 'What does omakase mean?'], ['juniper', '\u201cI\u2019ll leave it up to you.\u201d'], ['wren', 'So they\u2019re leaving it up to me. Hand rolls for everybody.']]);
  yield* swap(() => BG.omakase()); yield* serveAll(15); yield* swap(sc); yield* talk([['spider', 'Fifteen people went quiet at the same time. Is that bad?'], ['wren', 'No. That\u2019s the best sound there is.']]);
  yield* finish(2, 'Dinner for fifteen. One chef, one sous-chef, no leftovers.');
}
function* serveAll(n, bg = BG.omakase) {
  const S = [...Array(n)].map((_, i) => ({ x: 14 + i % 5 * 23, y: 54 + (i / 5 | 0) * 42, d: 0, g: crowdLook(i) })), want = ['Salmon!', 'Tuna!', 'No wasabi!', 'Extra ginger!', 'More rice!', 'Less rice!', 'Two of them!']; let combo = 0; BOT = { k: 'serve', S };
  draw = () => { bg(); S.forEach((s, i) => { g.save(); g.beginPath(); g.rect(0, 0, 120, s.y + 6); g.clip(); person(s.g, s.x, s.y + 22, { bob: s.d ? Math.abs(Math.sin(tk / 7 + i)) * 2 : 0, arms: s.d ? 1 : 0 }); g.restore(); R('#a9713f', s.x - 11, s.y + 6, 23, 7); R('#82553a', s.x - 11, s.y + 12, 23, 1); if (s.d) dish('H', s.x, s.y + 8); if (!s.d && (tk + i * 67) % 330 < 80) T(want[i % 7], s.x, s.y - 20, { s: 4.3, c: '#fff6ea', ol: '#33262e' }); }); hint('Tap every guest. The chef has decided.'); };
  while (S.some(s => !s.d)) { for (const e of taps()) { const s = S.find(s => !s.d && inBox(e, s.x - 12, s.y - 18, 24, 34)); if (s) { s.d = 1; sfx.pluck(combo++ % 12); } } yield; } sfx.win(); yield* wait(50); BOT = null;
}

// ===== 4. The concert =====
function* L4() {
  music(null); const bg = (S = {}) => { BG.concert(S); person('wren', 48, 140, { arms: S.hold ? 0 : 1, wave: !S.hold, bob: S.hold ? 0 : Math.abs(Math.sin(tk * Math.PI / 30)) * 2, shout: 1 }); person('juniper', 72, 140, { arms: S.hold ? 0 : 1, wave: !S.hold, bob: S.hold ? 0 : Math.abs(Math.sin(tk * Math.PI / 30 + 1)) * (2 + 4 * (S.hype || 0)) }); };
  yield* swap(() => bg({})); yield* say('me', 'The Beyonc\u00e9 concert. The lights are already moving.');
  yield* talk([['wren', 'I can\u2019t feel my face.'], ['juniper', 'It hasn\u2019t started yet.'], ['wren', 'I KNOW.']]);
  let r = 0, go = 0; while ((r = yield* rhythm(ENC, bg, 'Tap each light as it lands in its circle.', { ease: Math.min(5, go * 2) })) < .6) { go++; yield* swap(() => bg({})); yield* talk([['juniper', 'We caught ' + Math.round(r * 100) + '% of that.'], ['wren', 'We need at least 60. ENCORE!']]); }
  yield* swap(() => bg({ hype: 1 })); yield* talk([['juniper', r > .92 ? 'You did not miss a single thing.' : 'I have no voice left. Do you have a voice left?'], ['wren', '\u2026'], ['spider', 'I have eight legs and I used all of them.']]);
  yield* finish(3, 'Everybody held still. Then nobody did.');
}

// ===== 5. The West Village =====
function village(o = {}) {
  BG.village(); if (o.crowd) for (let i = 0; i < Math.min(18, o.crowd); i++) person(crowdLook(i + 2), 118 - i * 13 % 116, 128 + (i % 3) * 3, { arms: i % 3 === 0 ? 1 : 0, bob: Math.abs(Math.sin(tk / 9 + i)) * 2 });
  person(MAN, 26, 144, { arms: o.wave ? 1 : 0, wave: 1 }); person('wren', 62, 146, { arms: o.shout ? 1 : 0, shout: o.shout }); person('juniper', 96, 146, { noGlasses: 1 });
  const b = o.blur | 0; if (b > 1) for (let y = 0; y < 154; y += b) for (let x = 0; x < W; x += b) { if (!village.px || village.t !== tk) { village.px = g.getImageData(0, 0, W, 154).data; village.t = tk; } let r = 0, q = 0, u = 0, n = 0; for (let j = 0; j < b && y + j < 154; j += 2) for (let i = 0; i < b && x + i < W; i += 2) { const k = ((y + j) * W + x + i) * 4; r += village.px[k]; q += village.px[k + 1]; u += village.px[k + 2]; n++; } g.fillStyle = `rgb(${r / n | 0},${q / n | 0},${u / n | 0})`; g.fillRect(x, y, b, b); }
}
function* L5() {
  music('street'); let o = { blur: 10, wave: 1 }; const sc = () => { village.t = -1; village(o); }; bust.noGlasses = true;
  yield* swap(sc); yield* say('me', 'The West Village. Juniper is not wearing any glasses.');
  yield* talk([['man', 'Hey! Cool sweater!'], ['wren', 'Oh, thank you!'], ['juniper', 'Who was that?'], ['wren', 'Just a nice guy who likes my\u2026']]); o.wave = 0; yield* wait(70); yield* talk([['wren', '\u2026'], ['wren', '\u2026wait.']]); yield* wait(30); sfx.thunder(); o.shout = 1; yield* talk([['wren', 'AAAAAAAAH!']]);
  const tip = 'What did Juniper hear? Tap it in order.'; yield* hear(['All', 'of', 'her', 'pen', 'nibs'], ['pan', 'live', 'nips', 'over'], sc, tip);
  yield* talk([['juniper', 'All\u2026 of her\u2026 pen nibs?'], ['wren', 'NO!'], ['juniper', 'Do we need more pens?']]); o.blur = 6; o.crowd = 5;
  yield* hear(['Olive', 'or', 'pen', 'knee', 'bun'], ['oh', 'ban', 'live', 'any'], sc, tip); yield* talk([['juniper', 'Olive\u2026 or\u2026 pen-knee bun?'], ['wren', 'WHY WOULD I BE YELLING THAT?'], ['juniper', 'I don\u2019t know, but a lot of people are coming to look!']]); o.blur = 3; o.crowd = 11;
  yield* hear(['Oli', 'ver', 'Pen', 'ny', 'bun'], ['Olly', 'fur', 'Pan', 'bon'], sc, 'The real name! Careful with the spelling.', 1); while (o.blur > 0) { o.blur--; yield* wait(8); } o.crowd = 18; sfx.big();
  yield* talk([['juniper', 'Oliver Pennybun.'], ['wren', 'OLIVER PENNYBUN!'], ['juniper', 'Oh. OH! Where did this line come from?'], ['wren', 'I may have been a little loud.'], ['juniper', 'And what did he want?'], ['wren', 'He likes my sweater.']]); bust.noGlasses = false;
  yield* finish(4, 'He noticed the sweater. Then the whole street noticed him.');
}

// ===== 6. The tarp =====
const POOLS = [[22, 62], [60, 54], [98, 62], [38, 88], [82, 88]];
function tarp(pl, sag = 0, fall = 0) {
  L('#8a93a5', 6, 46 + fall, 6, 150, 2); L('#8a93a5', 113, 46 + fall, 113, 150, 2);
  for (let x = 6; x <= 114; x++) { let d = 0; pl.forEach((p, i) => { d += p * 9 * Math.exp(-(((x - POOLS[i][0]) / 13) ** 2)) * (i > 2 ? .9 : .6); }); const y = 44 + fall + Math.sin(x / 9 + tk / 12) * 1.2, h = 56 + d * .5 + sag; for (let j = 0; j < h; j++) if (y + j < 206) R((x + (j / 7 | 0)) % 14 < 1 || j % 14 === 0 ? '#93a5c0' : j > h - 3 ? '#8393ad' : '#b9c6da', x, y + j); }
  pl.forEach((p, i) => { if (p < .06 || fall > 20) return; const [x, y] = POOLS[i], r = 3 + p * 11; E('#6d93c4', x, y + p * 5 + fall, r + 1, r * .62 + 1); E('#4a78b4', x, y + p * 5 + fall, r, r * .62); E('#9cc4ea', x - r * .3, y + p * 5 - r * .2 + fall, r * .3, 1); });
}
function* L6() {
  music('storm'); let fl = 0, pl = [0, 0, 0, 0, 0], sag = 0, fall = 0, vx = 98, vy = 1, mode = 0, wet = 0; const P = [];
  const sc = () => { BG.roof({ flash: fl }); if (fall < 60) { person('wren', 24, 164, { arms: mode ? 1 : 0, wave: mode }); person('juniper', vx, 164, { arms: mode ? 1 : 0, wave: mode }); } tarp(pl, sag, fall); if (fall >= 60) { E('#5a86bc', 60, 172, 56, 8); person('wren', 40, 164, { arms: 1, wave: 1, shout: 1 }); person('juniper', 78, 164, { arms: 1, wave: 1 }); } rain(70); for (const p of P) R('#b8daf4', p.x, p.y, 2, 2); };
  const step = () => { if (fl > 0) fl--; if (Math.random() < .003) { fl = 7; sfx.thunder(); } if (tk % 16 === 0) AU.noise(.3, .025, 1200, 'lowpass'); for (const p of P) { p.x += p.u; p.y += p.v; p.v += .16; } for (let i = P.length; i--;) if (P[i].y > 210) P.splice(i, 1); };
  const splash = (x, y, n) => { for (let i = 0; i < n; i++) P.push({ x, y, u: rnd(-1.3, 1.3), v: rnd(-3.4, -.6) }); sfx.splash(); };
  function* st(it) { while (true) { step(); const r = it.next(); if (r.done) return; yield; } }
  yield* swap(sc); yield* st(say('me', 'The rooftop, two hours before the party. The tarp is very big. So is the storm.')); yield* st(talk([['juniper', 'If we just get the water off this side, it\u2019s done!'], ['wren', 'It\u2019s going to the other side!'], ['juniper', 'Then we get it off that side!']]));
  mode = 1; let t = 0, pushes = 0, left = 2400, dips = 0; BOT = { k: 'tarp', pl }; let sw = null, msg = '', ma = 0; pl[0] = .4;
  const lines = ['Got it!', 'It moved!', 'Other side!', 'HOW?', 'Again!', 'It\u2019s bigger!', 'Not there!'];
  draw = () => { sc(); if (t < 240) hint('Swipe up on the water to push it off.'); else T(left > 0 ? 'Party in ' + Math.ceil(left / 60) : 'IT KEEPS RAINING', 60, 9, { s: 9, c: '#fff6ea', ol: '#33406a' }); if (ma > 0) T(msg, 60, 128, { s: 8, b: 1, c: '#fff6ea', ol: '#33406a', ow: 2 }); if (sw) yarn([sw, PT], '#fff', 1.4, { a: .6 }); };
  const push = i => { const w = pl[i]; if (w < .1) return; pl[i] = 0; pushes++; splash(POOLS[i][0], POOLS[i][1], 6 + w * 16 | 0); const o = shuffle([0, 1, 2, 3, 4].filter(j => j !== i)); pl[o[0]] += w * .45; pl[o[1]] += w * .2; if (pushes % 2 === 0) { msg = lines[(pushes / 2 | 0) % 7]; ma = 45; } };
  while (true) {
    step(); t++; if (ma > 0) ma--; if (left > 0) left--; const pace = left > 0 ? .0028 + (1 - left / 2400) * .004 - Math.min(.0015, dips * .0005) : .012; for (let i = 0; i < 5; i++) pl[i] = Math.min(1.5, pl[i] + pace * (.3 + hash(i, t >> 6) * 1.5));
    if (left > 0 && pl.reduce((a, b) => a + b) > 4.3) { dips++; left = Math.min(2400, left + 480); msg = 'SPLASH! +8'; ma = 80; for (let i = 0; i < 5; i++) { splash(POOLS[i][0], POOLS[i][1] + 10, 8); pl[i] = .15; } }
    if (t % 210 === 0) { const o = [2, 4, 1].reduce((a, b) => pl[b] > pl[a] ? b : a); vy = o; pl[o] > .3 && push(o); } vx += (POOLS[vy][0] - vx) * .05;
    for (const e of EV) { if (!e.main) continue; if (e.t === 'd') sw = { x: e.x, y: e.y }; else if (sw && (e.t === 'm' || e.t === 'u')) { if (sw.y - e.y > 13) { let b = -1, d = 24; POOLS.forEach(([x, y], i) => { const q = hyp(x - sw.x, y + 3 - sw.y); if (q < d && pl[i] > .1) { d = q; b = i; } }); if (b >= 0) push(b); sw = null; } if (e.t === 'u') sw = null; } }
    sag = pl.reduce((a, b) => a + b) * 3; if (left <= 0 && sag > 14.5) break; yield;
  }
  BOT = null; msg = 'Oh no.'; ma = 90; for (let i = 0; i < 70; i++) { step(); sag += .35; if (ma) ma--; yield; } draw = sc; sfx.thunder(); while (fall < 104) { fall += 4; step(); yield; } fl = 9; pl.fill(0); for (let i = 0; i < 7; i++) splash(10 + i * 17, 150, 14); mode = 0; music('home'); yield* st(wait(110));
  yield* st(talk([['spider', 'You lost.'], ['wren', 'Did we?'], ['juniper', 'I have water in my shoes. I have water in my EARS.'], ['wren', 'Okay, but what if we tried it from the other side?']]));
  yield* finish(5, 'We never did beat the tarp. The tarp never beat us either.');
}
