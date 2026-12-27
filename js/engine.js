'use strict';
// Engine: a 120 x 210 pixel-art canvas with a 240 x 420 layer on top for lettering and thread, touch input, text, thread, sound, saving, main loop.
const W = 120, H = 210, TAU = Math.PI * 2;
const cv = document.getElementById('c'), cx = cv.getContext('2d');
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
const [buf, g] = mk(W, H);
const K = 2, [scr, h] = mk(W * K, H * K); // h: the sharp layer, two pixels per art pixel
h.imageSmoothingEnabled = false;
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
  const m = Math.max(2, Math.min(5, Math.ceil(s * Math.min(devicePixelRatio || 1, 3) / K))); // whole-number upscale keeps pixels square
  if (cv.width !== W * K * m) { cv.width = W * K * m; cv.height = H * K * m; } cx.imageSmoothingEnabled = false;
}
addEventListener('resize', fit); fit();

// ---------- helpers ----------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hyp = Math.hypot;
const inBox = (p, x, y, w, h) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function shade(c, f) { const n = parseInt(c.slice(1), 16), m = v => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255); return '#' + ((1 << 24) | (m(n >> 16) << 16) | (m(n >> 8 & 255) << 8) | m(n & 255)).toString(16).slice(1); }

// ---------- art drawing (whole pixels only) ----------
function R(c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function E(c, x, y, rx, ry = rx) { g.fillStyle = c; for (let j = Math.ceil(-ry); j <= ry; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry))) + .3); if (!w && rx > 2) continue; g.fillRect(Math.round(x) - w, Math.round(y + j), w * 2 + 1, 1); } }
function L(c, x0, y0, x1, y1, t = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t); }
function SP(rows, pal, x, y) { x = Math.round(x); y = Math.round(y); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } } }); }

// ---------- top layer: positions in art pixels, drawn at half-pixel detail ----------
let top_ = [];
const over = f => top_.push(f), q2 = v => Math.round(v * K);
function px(c, x, y, w, hh) { h.fillStyle = c; h.fillRect(x, y, w, hh); }
Object.assign(GLYPHS, { '\u2261': '6i,6i,6i,6i,6i,6i,6i', '\u25be': '4,c,s,1o,s,c,4', '\u2665': 'e,u,1q,3g,1q,u,e', '\u2713': '1c,2o,2o,1c,o,c,6', '\u2717': '1u,1c,o,c,o,1c,1u', '\u2022': 'c,u,u,c', '\u2014': '8,8,8,8,8,8' });
const COLS = {}, ATLAS = {}; for (const k in GLYPHS) COLS[k] = GLYPHS[k].split(',').map(v => parseInt(v, 36));
function glyph(ch, c) { const id = ch + c; if (ATLAS[id]) return ATLAS[id]; const a = COLS[ch]; if (!a) return null; const [o, z] = mk(a.length, 10); z.fillStyle = c; a.forEach((v, x) => { for (let y = 0; y < 10; y++) if (v >> y & 1) z.fillRect(x, y, 1, 1); }); return ATLAS[id] = o; }
const textW = str => { let w = 0; for (const ch of str) w += COLS[ch] ? COLS[ch].length + 1 : 4; return w - 1; };
function letters(str, x, y, c, z) { for (const ch of str) { const o = glyph(ch, c); if (o) { h.drawImage(o, x, y, o.width * z, 10 * z); x += (o.width + 1) * z; } else x += 4 * z; } }
function T(str, x, y, o = {}) { over(() => T0(str, x, y, o)); }
function T0(str, x, y, o = {}) {
  if ((o.a ?? 1) < .3) return; const w = textW(str); let z = (o.s || 5) >= 9 ? 2 : 1; if (w * z > 234) z = 1;
  let X = q2(x) - (o.al === 'left' ? 0 : Math.round(w * z / 2)); if (o.al !== 'left') X = clamp(X, 3, Math.max(3, 237 - w * z)); const Y = q2(y) - 5 * z;
  if (o.ol) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) letters(str, X + i * z, Y + j * z, o.ol, z);
  letters(str, X, Y, o.c || '#4a3340', z);
}
function wrap(str, s, w) { const out = []; let l = ''; for (const wd of str.split(' ')) { const n = l ? l + ' ' + wd : wd; if (textW(n) > w * K && l) { out.push(l); l = wd; } else l = n; } if (l) out.push(l); return out; }
function patch0(x, y, w, hh, o = {}) {
  x = q2(x); y = q2(y); w = q2(w); hh = q2(hh); const box = (c, d) => { px(c, x + d + 2, y + d, w - 2 * d - 4, hh - 2 * d); px(c, x + d, y + d + 2, w - 2 * d, hh - 2 * d - 4); };
  h.save(); h.translate(0, 3); box('#1c1430', 0); h.restore(); box('#2a1c38', 0); box(o.bg || '#fbf4e4', 2);
  const c = o.st || '#b4506e'; for (let i = 6; i < w - 7; i += 6) { px(c, x + i, y + 4, 3, 1); px(c, x + i, y + hh - 5, 3, 1); } for (let i = 6; i < hh - 7; i += 6) { px(c, x + 4, y + i, 1, 3); px(c, x + w - 5, y + i, 1, 3); }
}
function patch(x, y, w, hh, o) { over(() => patch0(x, y, w, hh, o)); }
function button(str, x, y, w, hh, o = {}) { patch(x, y, w, hh, { bg: o.bg || '#b4506e', st: o.st || '#ffe3d6' }); T(str, x + w / 2, y + hh / 2 + .5, { s: o.s >= 9 ? 9 : 5, c: o.c || '#fff6ea' }); }
function run(a, b, f) { const x0 = q2(a.x), y0 = q2(a.y), x1 = q2(b.x), y1 = q2(b.y), n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) f(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i); }
function yarn(pts, c, w = 1.6, o = {}) {
  if (pts.length < 2) return; const t = Math.max(1, Math.round(w * K * .9)), d = t >> 1, hi = shade(c, .45);
  over(() => {
    if (t > 2) { h.fillStyle = '#2a1c38'; for (let i = 1; i < pts.length; i++) run(pts[i - 1], pts[i], (x, y) => h.fillRect(x - d - 1, y - d - 1, t + 2, t + 2)); }
    h.fillStyle = c; for (let i = 1; i < pts.length; i++) run(pts[i - 1], pts[i], (x, y) => h.fillRect(x - d, y - d, t, t));
    if (t > 2) { h.fillStyle = hi; for (let i = 1; i < pts.length; i++) run(pts[i - 1], pts[i], (x, y, k) => { if (k % 6 < 2) h.fillRect(x - d, y - d, Math.max(1, t >> 1), Math.max(1, t >> 1)); }); }
  });
}
function dashed(a, b, c, arrow) { over(() => { h.fillStyle = c; run(a, b, (x, y, i) => { if (i % 8 < 4) h.fillRect(x - 1, y - 1, 2, 2); }); if (arrow) { const mx = q2((a.x + b.x) / 2), my = q2((a.y + b.y) / 2), t = Math.atan2(b.y - a.y, b.x - a.x); for (const [col, g_] of [['#2a1c38', 1], ['#ffd84a', 0]]) for (let i = -7; i <= 6; i += .5) { const v = (6 - i) * .55 + g_ * 1.6; for (let j = -v; j <= v; j += .5) px(col, Math.round(mx + Math.cos(t) * i - Math.sin(t) * j) - g_, Math.round(my + Math.sin(t) * i + Math.cos(t) * j) - g_, 1 + g_ * 2, 1 + g_ * 2); } } }); }
function disc(c, X, Y, r) { h.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j) + .4); h.fillRect(X - w, Y + j, w * 2 + 1, 1); } }
function dot(c, x, y, r, o = {}) { if ((o.a ?? 1) < .3) return; over(() => { const X = q2(x), Y = q2(y), R0 = Math.round(r * K); if (o.st) disc(o.st, X, Y, R0 + Math.round((o.w || .6) * K * .8)); disc(c, X, Y, R0); }); }

// ---------- input: a list of events per tick ----------
let evq = [], EV = [], PT = { x: 60, y: 100, down: false };
const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
let mainId = null;
addEventListener('pointerdown', e => { e.preventDefault(); AU.unlock(); const p = pos(e), first = mainId === null; if (first) mainId = e.pointerId; evq.push({ t: 'd', main: first, ...p }); }, { passive: false });
addEventListener('pointermove', e => { if (e.pointerId === mainId) evq.push({ t: 'm', main: true, ...pos(e) }); });
const up = e => { AU.unlock(); if (e.pointerId === mainId) { mainId = null; evq.push({ t: 'u', main: true, ...pos(e) }); } };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
const taps = () => EV.filter(e => e.t === 'd');

// ---------- sound ----------
const AU = {
  c: null, on: true, song: null, st: 0, n: 0,
  unlock() { try { if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.c = new A(); this.m = this.c.createGain(); this.m.gain.value = .5; const z = this.c.createDynamicsCompressor(); this.m.connect(z); z.connect(this.c.destination); } if (this.c.state !== 'running') this.c.resume(); } catch (e) { } },
  tone(m, d = .3, ty = 'triangle', v = .2, dl = 0, sl = 0) {
    if (!this.c || !this.on || this.c.state !== 'running') return;
    const t = this.c.currentTime + dl, o = this.c.createOscillator(), a = this.c.createGain(), f = 440 * 2 ** ((m - 69) / 12);
    o.type = ty; o.frequency.setValueAtTime(f, t); if (sl) o.frequency.exponentialRampToValueAtTime(f * 2 ** (sl / 12), t + d);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .008); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a); a.connect(this.m); o.start(t); o.stop(t + d + .02);
  },
  noise(d = .1, v = .15, f = 4000, ty = 'highpass') {
    if (!this.c || !this.on || this.c.state !== 'running') return;
    if (!this.nb) { this.nb = this.c.createBuffer(1, 44100, 44100); const a = this.nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const t = this.c.currentTime, s = this.c.createBufferSource(), a = this.c.createGain(), q = this.c.createBiquadFilter(); s.buffer = this.nb; s.loop = true; q.type = ty; q.frequency.value = f;
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(a); a.connect(this.m); s.start(t); s.stop(t + d + .02);
  }
};
const jingle = (n, g_, d, v = .06) => n.forEach((m, i) => AU.tone(m, d, 'square', v, i * g_));
const sfx = {
  pluck: (i = 0) => { AU.tone(67 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i % 12], .11, 'square', .07); },
  tap: () => AU.tone(79, .05, 'square', .05), no: () => jingle([52, 47, 43], .07, .1), loose: () => AU.tone(64, .16, 'square', .05, 0, -12), talk: b => AU.tone(b + ri(0, 3), .035, 'square', .025),
  win: () => jingle([67, 71, 74, 79, 83, 86], .06, .12), big: () => jingle([55, 62, 67, 71, 74, 79, 83, 86, 91], .055, .2), splash: () => AU.noise(.22, .2, 1400, 'lowpass'), thunder: () => AU.noise(1.1, .45, 260, 'lowpass'),
  kick: () => AU.tone(45, .12, 'triangle', .6, 0, -20), snare: () => AU.noise(.09, .15, 2200), hat: () => AU.noise(.03, .05, 7000)
};
// Each song: chords as note lists, an eighth-note pattern of chord steps, and a tune.
const SONGS = {
  loom: { tk: 18, ch: [[52, 59, 64, 67, 71], [48, 55, 60, 64, 71], [50, 57, 62, 66, 69], [47, 54, 59, 62, 69]], p: [0, 2, 3, 4, 3, 2, 1, 2], tune: '4.......2...3...1.......3...2...'.split(''), ty: 'square' },
  snow: { tk: 13, ch: [[53, 60, 65, 69, 72], [50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 64, 67]], p: [0, 3, 2, 3, 1, 3, 2, 4], tune: '4...3.4.2...3...4...2.3.4.3.2...'.split(''), ty: 'square' },
  night: { tk: 20, ch: [[45, 52, 57, 61, 68], [42, 49, 54, 57, 64], [47, 54, 57, 62, 66], [40, 52, 56, 59, 62]], p: [0, -1, 2, 3, -1, 4, 3, -1], tune: '..4...3.....2...4.....3...2.....'.split(''), ty: 'square' },
  sushi: { tk: 14, ch: [[45, 52, 57, 60, 64], [43, 50, 55, 59, 64], [41, 48, 57, 60, 65], [40, 52, 56, 59, 64]], p: [0, 2, -1, 3, 1, -1, 4, 2], tune: '4.3.2...4...3.2.4.3.2.3.4.......'.split(''), ty: 'square' },
  street: { tk: 16, ch: [[50, 57, 60, 65, 69], [55, 59, 62, 65, 71], [48, 55, 59, 64, 67], [45, 55, 61, 64, 67]], p: [0, -1, 1, 3, 0, -1, 2, 4], tune: '4..3..2...4.3...4..3..4...2.....'.split(''), ty: 'square' },
  storm: { tk: 11, ch: [[40, 52, 55, 59, 64], [40, 52, 57, 60, 64], [38, 50, 54, 57, 62], [35, 51, 54, 59, 63]], p: [0, 1, 0, 2, 0, 3, 0, 4], tune: '4...4.3.4...3...4...4.3.2...3...'.split(''), ty: 'square', v: .5 },
  athena: { tk: 12, ch: [[45, 57, 60, 64, 69], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]], p: [0, 2, 3, 2, 1, 2, 4, 2], tune: '4...3.2.4...3...4.3.4...2...4...'.split(''), ty: 'square' },
  home: { tk: 19, ch: [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [43, 50, 55, 59, 65]], p: [0, 2, 3, 4, 3, 2, 3, 2], tune: '4.....3.4...2...3.....4.2.......'.split(''), ty: 'square' }
};
function music(n) { if (AU.song === n) return; AU.song = n; AU.st = 0; AU.n = 0; }
function musicTick() {
  const s = SONGS[AU.song]; if (!s) return; if (AU.st-- > 0) return; AU.st = s.tk - 1; const i = AU.n++, ch = s.ch[Math.floor(i / 8) % s.ch.length], v = s.v || 1, p = s.p[i % 8];
  if (i % 8 === 0) AU.tone(ch[0] - 12, s.tk / 60 * 3.4, 'triangle', .26 * v);
  if (i % 8 === 4) AU.tone(ch[0], s.tk / 60 * 2, 'triangle', .2 * v); if (i % 4 === 2) AU.noise(.03, .025 * v, 6000);
  if (p >= 0) AU.tone(ch[p], s.tk / 60 * .9, 'square', .03 * v);
  const u = s.tune[i % s.tune.length]; if (u !== '.' && Math.floor(i / 32) % 2) AU.tone(ch[+u] + 12, s.tk / 60 * 1.8, 'square', .045);
}

// ---------- saving ----------
const SAVE = { done: 0, end: false };
try { Object.assign(SAVE, JSON.parse(localStorage.getItem('weavers-tale-public') || '{}')); } catch (e) { }
if (/all/.test(location.hash)) { SAVE.done = 7; SAVE.end = true; }
function save() { try { localStorage.setItem('weavers-tale-public', JSON.stringify(SAVE)); } catch (e) { } }

// ---------- loop: the game is one generator, one yield per 1/60 s ----------
let gen = null, draw = () => { }, tk = 0, ui = [], wipe = 0, inLevel = false, manual = false;
function tick() {
  EV = evq; evq = []; for (const e of EV) if (e.main) { PT.x = e.x; PT.y = e.y; PT.down = e.t !== 'u'; }
  tk++; musicTick();
  if (inLevel && taps().some(e => e.x > 107 && e.y < 12)) { sfx.tap(); inLevel = false; ui = []; wipe = 0; gen = book(); return; }
  if (gen && gen.next().done) gen = null;
}
function render() {
  g.clearRect(0, 0, W, H); top_ = []; draw(); for (const f of ui) f();
  if (inLevel) { T('\u2261', 114, 5.5, { s: 9, c: '#fff6ea', ol: '#6b4458', ow: 1.6 }); }
  if (wipe > 0) for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) if (hash(x, y) < wipe) R('#1c1430', x, y, 6, 6);
  h.drawImage(buf, 0, 0, W * K, H * K); if (wipe < .5) for (const f of top_) f();
  cx.drawImage(scr, 0, 0, cv.width, cv.height);
}
let last = 0, acc = 0;
function loop(t) { requestAnimationFrame(loop); if (manual) return; acc += Math.min(100, t - last); last = t; let n = 0; while (acc >= 16.6 && n < 6) { tick(); acc -= 16.6; n++; } if (n) render(); }
document.addEventListener('visibilitychange', () => { if (AU.c) document.hidden ? AU.c.suspend() : AU.c.resume(); });

function* wait(n) { while (n-- > 0) yield; }
function* swap(d) { while (wipe < 1) { wipe += .07; yield; } wipe = 1; draw = d; while (wipe > 0) { wipe -= .06; yield; } wipe = 0; }

// ---------- dialogue ----------
const WHO = { wren: ['Wren', '#c23a5e', 72], juniper: ['Juniper', '#2f6687', 69], athena: ['Athena', '#a37a1c', 62], spider: ['Spider', '#5a4a7d', 81], arachne: ['Arachne', '#5a4a7d', 81], man: ['???', '#5d7a4a', 57], me: ['', '#6b4458', 70] };
function* say(who, str) {
  const [nm, col, pit] = WHO[who] || WHO.me, bx = who === 'me' ? 150 : 152; let n = 0, lines = wrap(str, 5.7, 104);
  const f = () => {
    if (who !== 'me') bust(who, who === 'wren' || who === 'spider' || who === 'arachne' ? 25 : 95, bx + 2, n < str.length);
    const h = Math.max(38, lines.length * 7 + 19); patch(3, Math.min(bx, 206 - h), 114, h, { st: col });
    const y0 = Math.min(bx, 206 - h);
    if (nm) T(nm, 9, y0 + 7.5, { al: 'left', s: 5, b: 1, c: col });
    let left = n; lines.forEach((l, i) => { if (left > 0) T(l.slice(0, left), 9, y0 + (nm ? 16 : 10) + i * 7, { al: 'left', s: 5.7, i: who === 'me' }); left -= l.length + 1; });
    if (n >= str.length && tk % 50 < 32) T('\u25be', 110, y0 + h - 6, { s: 6, c: col });
  };
  ui.push(f); yield;
  while (true) { if (n < str.length) { n += .8; if (tk % 5 === 0) sfx.talk(pit); if (taps().length) n = str.length; } else if (taps().length) break; yield; }
  ui.splice(ui.indexOf(f), 1); sfx.tap();
}
function* talk(a) { for (const [w, s] of a) yield* say(w, s); }
// A short instruction at the top of a puzzle.
function hint(str, y = 9) { const ls = wrap(str, 5, 92); patch(5, y - 6, 100, ls.length * 6.4 + 6, { st: '#5a8a6a' }); ls.forEach((l, i) => T(l, 55, y + .5 + i * 6.4)); }
