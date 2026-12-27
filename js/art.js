'use strict';
// Everybody and everything, drawn in pixels.
const LK = LOOKS;
const GOLD = '#e0b03c';

// ---------- portraits: x = centre, y = bottom ----------
function eyes(x, y, c = '#2b1b26', gap = 4) { const b = tk % 190 < 7; for (const s of [-1, 1]) { R(c, x + s * gap - (s < 0 ? 1 : 0), y + (b ? 1 : 0), 2, b ? 1 : 2); if (!b) R('#ffffff', x + s * gap - (s < 0 ? 1 : 0), y); } }
function sweater(x, y, w, h) { // hand-knit pastoral scene
  R('#a9d3e6', x, y, w, h); E('#fdf6e3', x + w * .72, y + 2, 2, 1);
  for (let i = 0; i < w; i++) { const t = Math.round(h * .45 + Math.sin(i * .55) * 1.4); R('#7fb069', x + i, y + t, 1, h - t); const u = Math.round(h * .72 + Math.sin(i * .4 + 2)); R('#5c9150', x + i, y + u, 1, Math.max(0, h - u)); }
}
function bust(who, x, y, talking) {
  x = Math.round(x); y = Math.round(y); const m = talking && tk % 12 < 6;
  if (who === 'wren') {
    const h = LK.wrenHair, s = LK.wrenSkin;
    E(h, x, y - 21, 12, 11); R(h, x - 12, y - 21, 25, 21);
    R(shade(s, -.12), x - 2, y - 9, 5, 5); E('#a9d3e6', x, y + 3, 17, 8); sweater(x - 13, y - 3, 27, 6); R('#fdf6e3', x - 8, y - 1, 3, 2); R('#3a2b30', x - 5, y - 1); R('#fdf6e3', x + 6, y - 2, 3, 2); R('#3a2b30', x + 9, y - 2);
    E(s, x, y - 17, 8, 10); R(h, x - 9, y - 28, 19, 5); R(h, x - 9, y - 24, 2, 18); R(h, x + 8, y - 24, 2, 18); R(shade(h, .22), x - 6, y - 29, 7, 1); R(shade(h, .22), x - 11, y - 18, 1, 12); R(shade(h, .22), x + 11, y - 18, 1, 12);
    eyes(x, y - 19); R(h, x - 6, y - 21, 4, 1); R(h, x + 3, y - 21, 4, 1);
    R(LK.wrenBlush, x - 7, y - 15, 3, 2); R(LK.wrenBlush, x + 5, y - 15, 3, 2);
    R(LK.wrenLips, x - 2, y - 12, 5, 1); R(LK.wrenLips, x - 1, y - 11, 3, m ? 2 : 1); if (m) R('#6b1830', x, y - 11);
  } else if (who === 'juniper') {
    const h = LK.juniperHair, s = LK.juniperSkin, hl = shade(h, .2);
    for (let i = 0; i < 17; i++) { const a = Math.PI * (.82 + 1.36 * i / 16); E(h, x + Math.cos(a) * 11, y - 19 + Math.sin(a) * 10.5, 4, 4); }
    for (const k of [-1, 1]) { E(h, x + k * 12, y - 12, 4, 4); E(h, x + k * 13, y - 7, 3, 3); }
    R(shade(s, -.12), x - 2, y - 9, 5, 5); E(LK.juniperTop, x, y + 3, 16, 8); R(shade(LK.juniperTop, .25), x - 4, y - 5, 9, 1);
    E(s, x, y - 17, 8, 10); for (let i = -3; i <= 3; i++) E(h, x + i * 3, y - 27 + Math.abs(i) * .7, 2, 2);
    for (let i = 0; i < 12; i++) { const a = Math.PI * (.85 + 1.3 * i / 11), q = 10 + (i % 3) * 2; R(hl, x + Math.cos(a) * q, y - 20 + Math.sin(a) * q, 2, 1); }
    eyes(x, y - 18);
    if (!bust.noGlasses) { const c = LK.juniperGlasses; for (const k of [-1, 1]) { const q = x + k * 4; R(c, q - 3, y - 20, 7, 1); R(c, q - 3, y - 15, 7, 1); R(c, q - 3, y - 20, 1, 6); R(c, q + 3, y - 20, 1, 6); } }
    R('#b5535a', x - 2, y - 12, 5, 1); if (m) R('#7a2b35', x - 1, y - 11, 3, 1);
  } else if (who === 'athena') {
    const s = '#e3b98f';
    for (let i = 0; i < 16; i++) R(i % 2 ? '#a8324a' : '#c8455c', x - 8 + i, y - 40 + Math.abs(i - 6) * .5, 1, 9);
    E('#5b3a24', x, y - 15, 11, 12); E('#fbf4e6', x, y + 3, 18, 9); R(GOLD, x - 7, y - 4, 15, 2); R(shade(s, -.12), x - 2, y - 9, 5, 5);
    E(s, x, y - 17, 8, 10); E(GOLD, x, y - 26, 10, 6); R(GOLD, x - 10, y - 26, 3, 13); R(GOLD, x + 8, y - 26, 3, 13); R(GOLD, x - 1, y - 24, 3, 7); R('#f5d678', x - 6, y - 30, 8, 1); R('#a37a1c', x - 9, y - 21, 7, 1); R('#a37a1c', x + 3, y - 21, 7, 1);
    eyes(x, y - 18, '#56707a'); R('#5b3a24', x - 6, y - 20, 4, 1); R('#5b3a24', x + 3, y - 20, 4, 1); R('#a8505a', x - 2, y - 11, 5, 1); if (m) R('#6a2530', x - 1, y - 10, 3, 1);
  } else if (who === 'spider' || who === 'arachne') { yarn([{ x, y: y - 60 }, { x, y: y - 22 }], '#cfc3dd', .7); spider(x, y - 12 + Math.sin(tk / 22), 2, m); }
}
function spider(x, y, z = 1, m) {
  x = Math.round(x); y = Math.round(y); const c = '#5a4a7d', d = '#3d3158';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = Math.sin(tk / 9 + i * 1.7 + s) * .6 * z, a = (i - 1.5) * 2.4 * z; L(d, x + s * 3 * z, y + a * .4, x + s * 7 * z, y + a - 2 * z + w); L(d, x + s * 7 * z, y + a - 2 * z + w, x + s * 9 * z, y + a + 2 * z + w); }
  E(c, x, y, 5 * z, 4.4 * z); E(shade(c, .2), x - z, y - 2 * z, 2 * z, z);
  if (z > 1) { for (const s of [-1, 1]) { E('#fff', x + s * 4, y - 1, 3, 3); if (tk % 170 > 6) R('#20162e', x + s * 4 - (s > 0 ? 1 : 0), y - 1, 2, 3); else R(c, x + s * 4 - 3, y - 4, 7, 7); } R('#20162e', x - 1, y + 5, 3, m ? 2 : 1); }
  else { R('#fff', x - 3, y - 1, 2, 2); R('#fff', x + 2, y - 1, 2, 2); R('#20162e', x - 2, y); R('#20162e', x + 2, y); }
}

// ---------- small people: x = centre, y = feet, about 36 stitches tall ----------
// o: arms 0 down, 1 up, 2 out; bob; look for others: {skin, hair, top, leg, style}
function person(who, x, y, o = {}) {
  x = Math.round(x); y = Math.round(y - (o.bob || 0)); const wren = who === 'wren', val = who === 'juniper';
  const q = wren ? { skin: LK.wrenSkin, hair: LK.wrenHair } : val ? { skin: LK.juniperSkin, hair: LK.juniperHair, top: LK.juniperTop, leg: '#33405c' } : who;
  const a = o.arms || 0, arm = wren ? '#a9d3e6' : q.top, w = o.wave ? Math.round(Math.sin(tk / 6) * 2) : 0;
  if (wren) { R(q.hair, x - 6, y - 35, 13, 20); }
  if (val) { for (const [i, j] of [[-6, -31], [-6, -27], [-4, -35], [0, -36], [4, -35], [6, -31], [6, -27], [-7, -24], [7, -24]]) E(q.hair, x + i, y + j, 3, 3); }
  if (wren) { for (let i = 0; i < 14; i++) { const h = 4 + Math.floor(i * .33); R(i > 11 ? shade(LK.wrenSkirt, -.2) : LK.wrenSkirt, x - h, y - 15 + i, h * 2 + 1, 1); if (i > 2) { R(shade(LK.wrenSkirt, -.18), x - 2, y - 15 + i); R(shade(LK.wrenSkirt, .15), x + 3, y - 15 + i); } } R('#4a3340', x - 4, y - 1, 3, 1); R('#4a3340', x + 2, y - 1, 3, 1); }
  else { R(q.leg, x - 4, y - 14, 4, 13); R(q.leg, x + 1, y - 14, 4, 13); R('#3a2b30', x - 5, y - 1, 5, 1); R('#3a2b30', x + 1, y - 1, 5, 1); }
  if (wren) { sweater(x - 5, y - 25, 11, 10); R('#fdf6e3', x - 3, y - 19, 2, 1); } else R(q.top, x - 5, y - 25, 11, 11);
  for (const s of [-1, 1]) { const ax = s < 0 ? x - 7 : x + 6; if (a === 1) { R(arm, ax, y - 33 + w * s, 2, 10); R(q.skin, ax, y - 35 + w * s, 2, 2); } else if (a === 2) { R(arm, s < 0 ? x - 12 : x + 6, y - 24, 7, 2); R(q.skin, s < 0 ? x - 14 : x + 13, y - 24, 2, 2); } else { R(arm, ax, y - 25, 2, 9); R(q.skin, ax, y - 16, 2, 2); } }
  R(q.skin, x - 4, y - 34, 9, 9); R(q.hair, x - 4, y - 36, 9, 3);
  if (wren) { R(q.hair, x - 6, y - 35, 2, 14); R(q.hair, x + 5, y - 35, 2, 14); }
  if (val) for (const i of [-4, -1, 2, 5]) R(q.hair, x + i - 1, y - 34, 2, 2);
  if (q.style === 'long') { R(q.hair, x - 6, y - 35, 2, 12); R(q.hair, x + 5, y - 35, 2, 12); } if (q.style === 'bun') E(q.hair, x, y - 38, 2, 2); if (q.style === 'hat') { R(q.hat, x - 6, y - 35, 13, 2); R(q.hat, x - 4, y - 39, 9, 4); }
  if (q.style === 'wavy') { E(q.hair, x - 3, y - 36, 3, 2); E(q.hair, x + 3, y - 36, 3, 2); R(q.hair, x - 5, y - 35, 1, 7); R(q.hair, x + 5, y - 35, 1, 7); }
  R('#2b1b26', x - 2, y - 30); R('#2b1b26', x + 2, y - 30);
  if ((val && !o.noGlasses) || q.glasses) { const c = val ? shade(LK.juniperGlasses, .4) : '#8a7a80'; for (const k of [-2, 2]) { R(c, x + k - 1, y - 29, 3, 1); R(c, x + k - 1, y - 30); R(c, x + k + 1, y - 30); } R(c, x, y - 30); }
  if (wren) { R(LK.wrenBlush, x - 4, y - 28, 2, 1); R(LK.wrenBlush, x + 3, y - 28, 2, 1); R(LK.wrenLips, x - 1, y - 27, 3, o.shout ? 2 : 1); } else R(o.sad ? '#5a2b35' : '#b5535a', x - 1, y - 27, 3, 1);
}
const crowdLook = i => ({ skin: ['#f0c8a4', '#c98e62', '#8a5a3c', '#e8bd98', '#6b4430'][i * 7 % 5], hair: ['#2a1c1a', '#6b3f22', '#c79a4a', '#1a1a22', '#8a3a2a'][i * 3 % 5], top: ['#c8455c', '#e0a03c', '#5c9150', '#7a5a9a', '#3f8f8f', '#d77a5a'][i * 5 % 6], leg: ['#33405c', '#4a3a4a', '#5a4632'][i % 3], style: ['', 'long', 'bun', 'wavy'][i % 4], glasses: i % 5 === 2 });
const MAN = { skin: '#eec39c', hair: '#6b4428', top: '#6d5a8a', leg: '#4a4a52', style: 'wavy' };

// ---------- the snowman ----------
function snowman(x, y, p, sl = 0) { // p = parts done 0..5, y = ground
  const w = '#fdfbf4', s = '#cfdcea';
  if (p > 0) { E(s, x + 1, y - 14, 20, 15); E(w, x - 1, y - 15, 19, 14); }
  if (p > 1) { E(s, x + 1, y - 40, 15, 14); E(w, x - 1, y - 41, 14, 13); L('#6b4a34', x - 14, y - 42, x - 26, y - 52, 2); L('#6b4a34', x + 14, y - 42, x + 26, y - 52, 2); }
  if (p > 2) {
    for (const k of [-1, 1]) for (let i = 0; i < 10; i++) R(i > 7 ? s : w, x + k * 11 - Math.floor(i / 2) + k * sl * .5, y - 89 + i + sl, i + 1, 1);
    E(s, x + 1, y - 68, 19, 15); E(w, x, y - 69, 18, 14);
    E('#2b1b26', x - 9, y - 68, 1, 2); E('#2b1b26', x + 9, y - 68, 1, 2); E(GOLD, x, y - 64, 2, 1);
    if (p > 3) for (const k of [-1, 1]) for (let i = -1; i < 2; i++) L('#6b4a34', x + k * 14, y - 65 + i * 3, x + k * 23, y - 65 + i * 5);
  }
  if (p > 4) { const r = '#d8344f', bx = x + 11, by = y - 81; for (let i = 0; i < 8; i++) { const h = 1 + Math.floor(i * .7); R(r, bx - 1 - i, by - h, 1, h * 2 + 1); R(r, bx + 2 + i, by - h, 1, h * 2 + 1); } E('#f0637a', bx, by, 2, 2); }
}

// ---------- backgrounds (all 120 x 210) ----------
const bandSky = (cs, h = 210) => cs.forEach((c, i) => { const s = h / cs.length; R(c, 0, i * s, 120, s + 1); if (i) for (let x = 0; x < 120; x++) if (x % 2 && hash(x, i) < .8) R(cs[i - 1], x, i * s); });
function snowfall(n, c = '#ffffff') { for (let i = 0; i < n; i++) R(c, (hash(i, 1) * 120 + Math.sin(tk / 40 + i) * 4 + 120) % 120, (hash(i, 2) * 210 + tk * (.2 + hash(i, 3) * .25)) % 210); }
function tree(x, y, s = 1, sn = 1) { L('#5a4034', x, y, x, y - 34 * s, 3); for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1, yy = y - (12 + i * 4) * s; L('#5a4034', x, yy, x + k * 11 * s, yy - 9 * s); if (sn) L('#ffffff', x + k * 3, yy - 3, x + k * 11 * s, yy - 9 * s - 1); } }
const BG = {
  loom(o = {}) {
    R('#4a3550', 0, 0, 120, 210); for (let y = 6; y < 150; y += 12) for (let x = (y / 6 % 2) * 6; x < 120; x += 12) R('#573f5e', x, y);
    R('#2c2140', 84, 18, 26, 34); R('#e9dcc3', 82, 16, 30, 2); R('#e9dcc3', 82, 51, 30, 3); R('#e9dcc3', 82, 16, 2, 37); R('#e9dcc3', 110, 16, 2, 37); R('#e9dcc3', 96, 18, 2, 33); E('#f7e9b0', 103, 27, 3); R('#fff', 88, 25); R('#fff', 92, 38);
    R('#8a5a3c', 0, 150, 120, 60); for (let i = 0; i < 6; i++) R('#74492f', 0, 158 + i * 10, 120, 1); E('#b4506e', 60, 176, 50, 13); E('#e8a27a', 60, 176, 44, 10); E('#b4506e', 60, 176, 36, 7);
    // loom
    R('#6b4428', 14, 40, 4, 112); R('#6b4428', 66, 40, 4, 112); R('#82553a', 12, 44, 60, 4); R('#82553a', 12, 122, 60, 5); for (let i = 0; i < 24; i++) R('#e9dcc3', 19 + i * 2, 48, 1, 74);
    const pc = ['#c23a5e', '#e0b03c', '#3f8f8f', '#f4ead2', '#7a5a9a']; const n = o.woven ?? 34; for (let j = 0; j < n; j++) for (let i = 0; i < 47; i++) R(pc[(Math.abs((i % 16) - 8) + j) % 20 >> 2], 19 + i, 121 - j);
    // lamp
    const lit = o.dark ? 0 : 1; R('#3a2b30', 98, 122, 2, 26); E('#3a2b30', 99, 149, 6, 1); for (let i = 0; i < 9; i++) R(lit ? '#f7d27a' : '#6b5a55', 94 - i * .6, 112 + i, 11 + i * 1.2, 1); if (lit && tk % 90 > 3) { E('#fbe7a8', 99, 119, 3, 2); }
    if (o.spider !== 0) { yarn([{ x: 76, y: 0 }, { x: 76, y: 60 + Math.sin(tk / 40) * 2 }], '#cfc3dd', .5); spider(76, 64 + Math.sin(tk / 40) * 2); }
  },
  park() {
    bandSky(['#8fb2d0', '#a5c2da', '#bcd2e2', '#d3e1ea'], 116); for (let i = 0; i < 12; i++) { const h = 14 + hash(i, 9) * 34; R('#8199b4', i * 10, 96 - h, 9, h + 10); for (let k = 0; k < 6; k++) if (hash(i, k) > .4) R('#f7e2a0', i * 10 + 2 + (k % 2) * 4, 99 - h + (k >> 1) * 6, 2, 2); }
    for (let x = 0; x < 120; x++) { const t = 96 + Math.sin(x / 17) * 5; R('#dfe9f0', x, t, 1, 40); } tree(10, 122); tree(110, 118, 1.1); R('#f4f8fa', 0, 122, 120, 88); for (let i = 0; i < 40; i++) R('#d6e3ec', hash(i, 5) * 120, 126 + hash(i, 6) * 80, 3, 1); snowfall(38);
  },
  bedroom() {
    R('#3d3a66', 0, 0, 120, 210); for (let i = 0; i < 13; i++) { const y = 10 + Math.sin(i * 1.05) * 3; R(['#f7d27a', '#f0909a', '#a9d3e6'][(i + (tk / 30 | 0)) % 3], i * 10, y, 2, 2); } yarn([...Array(13)].map((_, i) => ({ x: i * 10 + 1, y: 9 + Math.sin(i * 1.05) * 3 })), '#8a86b8', .5);
    R('#59538a', 0, 146, 120, 64); for (let i = 0; i < 60; i++) R('#676199', hash(i, 1) * 120, 148 + hash(i, 2) * 60, 2, 1);
  },
  omakase() { R('#33262e', 0, 0, 120, 210); R('#a8323f', 0, 0, 120, 14); for (let i = 0; i < 5; i++) { R('#c8455c', i * 24 + 1, 0, 22, 17); E('#fbf4e4', i * 24 + 12, 8, 3); } for (let i = 0; i < 3; i++) { const x = 20 + i * 40; L('#1c1418', x, 17, x, 24); E('#f7d27a', x, 29, 6, 5); R('#fbe7a8', x - 3, 27, 6, 3); } R('#6b4428', 0, 178, 120, 32); R('#82553a', 0, 178, 120, 2); },
  concert(o = {}) {
    R('#1a1230', 0, 0, 120, 210); const p = o.pulse || 0, cs = ['#e0508a', '#e0b03c', '#50b0d0', '#9a60d0'];
    for (let i = 0; i < 4; i++) { const a = Math.sin(tk / 50 + i * 1.6) * 26, bx = 15 + i * 30; for (let y = 6; y < 74; y++) { const w = 1 + y * .09; for (let q = -w; q < w; q++) if ((y + Math.round(q)) % 2 === 0) R(shade(cs[i], -.35 + p * .3), bx + a * y / 74 + q, y); } R('#4a4060', bx - 2, 2, 5, 4); }
    R('#3a2a58', 0, 74, 120, 6); R(GOLD, 0, 74, 120, 1);
    if (o.star !== 0) { const x = 60, y = 74, b = Math.round(p * 2), hold = o.hold; E(GOLD, x, y - 34 - b, 9, 8); R('#1a1016', x - 5, y - 36 - b, 11, 9); R(GOLD, x - 8, y - 36 - b, 4, 14); R(GOLD, x + 6, y - 36 - b, 4, 14); for (let i = 0; i < 25; i++) { const w = i < 9 ? 5 - i * .25 : 3 + (i - 9) * .28; for (let q = -w; q <= w; q++) R(hash(Math.round(q) + (tk >> 3), i) > .7 ? '#fff6c8' : '#c9a5e8', x + q, y - 26 + i - b); } L('#1a1016', x - 5, y - 24 - b, x - (hold ? 5 : 14), y - (hold ? 12 : 34 + b * 2), 2); L('#1a1016', x + 5, y - 24 - b, x + 5, y - 31 - b, 2); R('#cfcfe0', x + 4, y - 33 - b, 2, 3); }
    if (o.crowd !== 0) for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const x = i * 10 + r * 5 - 2, b = o.hold ? 0 : Math.abs(Math.sin(tk / 15 * Math.PI / 2 + i)) * (1 + (o.hype || 0) * 4), y = 92 + r * 8 - b; E(r ? '#0e0920' : '#241a40', x, y, 3, 4); R(r ? '#0e0920' : '#241a40', x - 4, y + 4, 9, 14); if ((o.hype || 0) > .35 && (i + r) % 2) R(r ? '#0e0920' : '#241a40', x + 4, y - 7, 2, 10); }
  },
  village() {
    bandSky(['#f0b98a', '#f4c99c', '#f7d8b2'], 60); for (let i = 0; i < 3; i++) { const x = i * 42 - 4, c = ['#a8503f', '#8a4a3c', '#b8654a'][i]; R(c, x, 14 + i % 2 * 8, 40, 110); R(shade(c, -.25), x, 14 + i % 2 * 8, 40, 3); for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) { R('#f7e2a0', x + 5 + k * 12, 24 + j * 17 + i % 2 * 8, 7, 10); R('#4a3340', x + 8 + k * 12, 24 + j * 17 + i % 2 * 8, 1, 10); } R('#3a2b30', x + 6, 100, 12, 24); R('#c9b9a0', x + 4, 118, 16, 3); R('#c9b9a0', x + 2, 121, 20, 3); }
    R('#b5aaa5', 0, 124, 120, 30); for (let i = 0; i < 6; i++) R('#9a8f8c', i * 22, 124, 1, 30); R('#9a8f8c', 0, 152, 120, 2); R('#5a5560', 0, 154, 120, 56); L('#3a4a3a', 112, 40, 112, 126, 2); E('#6f9a50', 110, 40, 14, 12); E('#86b060', 106, 36, 7, 5);
  },
  roof(o = {}) {
    const f = o.flash || 0; bandSky(f > 0 ? ['#aab0d0', '#c0c6e0', '#d6dcee'] : ['#2c3350', '#38415f', '#46506e'], 130); for (let i = 0; i < 11; i++) { const h = 16 + hash(i, 4) * 46; R('#222840', i * 11, 118 - h, 10, h + 12); for (let k = 0; k < 8; k++) if (hash(i, k + 20) > .55) R('#e8c56a', i * 11 + 2 + (k % 2) * 4, 121 - h + (k >> 1) * 7, 2, 2); }
    R('#6b5648', 0, 130, 120, 80); for (let i = 0; i < 9; i++) R('#57453a', 0, 138 + i * 9, 120, 1);
  },
  sky() { bandSky(['#251a45', '#33245a', '#4a3270', '#6b4482', '#96607f', '#c98a7a']); for (let i = 0; i < 50; i++) if (hash(i, tk >> 5) > .15) R('#fff3d0', hash(i, 7) * 120, hash(i, 8) * 150); },
  home() {
    R('#e8c9a0', 0, 0, 120, 210); for (let x = 6; x < 120; x += 12) for (let y = 6; y < 140; y += 12) R('#dcb98c', x, y); R('#9a6440', 0, 140, 120, 70); for (let i = 0; i < 7; i++) R('#865434', 0, 148 + i * 9, 120, 1);
  }
};
function rain(n = 60, c = '#9fb4d8') { for (let i = 0; i < n; i++) { const y = (hash(i, 2) * 210 + tk * (3 + hash(i, 3))) % 210, x = (hash(i, 1) * 140 - y * .15 + 140) % 140; R(c, x, y, 1, 3); } }

// ---------- the finished tapestries, 30 x 26 each ----------
function thumb(i, x, y, fr = 1) {
  x = Math.round(x); y = Math.round(y); if (fr) { R('#6b4428', x - 2, y - 2, 34, 1); R('#6b4428', x - 2, y + 27, 34, 1); R('#6b4428', x - 2, y - 2, 1, 30); R('#6b4428', x + 31, y - 2, 1, 30); }
  g.save(); g.beginPath(); g.rect(x, y, 30, 26); g.clip(); const r = (c, a, b, w, h) => R(c, x + a, y + b, w, h), e = (c, a, b, q, z) => E(c, x + a, y + b, q, z);
  if (i === 0) { r('#a5c2da', 0, 0, 30, 26); r('#f4f8fa', 0, 19, 30, 7); e('#fff', 15, 20, 7, 5); e('#fff', 15, 11, 6, 5); r('#fff', 9, 4, 3, 4); r('#fff', 18, 4, 3, 4); r('#2b1b26', 12, 11, 1, 2); r('#2b1b26', 18, 11, 1, 2); r(GOLD, 15, 13, 1, 1); r('#d8344f', 18, 4, 2, 4); r('#d8344f', 21, 4, 2, 4); r('#f0637a', 20, 5, 1, 2); for (let k = 0; k < 9; k++) r('#fff', hash(k, 3) * 30, hash(k, 4) * 18, 1, 1); }
  if (i === 1) { r('#3d3a66', 0, 0, 30, 26); r('#59538a', 0, 19, 30, 7); e('#f7e9b0', 24, 5, 3, 3); for (const [a, c] of [[9, LK.wrenHair], [20, LK.juniperHair]]) { e(c, a, 13, 4, 4); r(LK.wrenSkin, a - 2, 12, 5, 4); r('#2b1b26', a - 1, 13, 1, 1); r('#2b1b26', a + 1, 13, 1, 1); } r('#b4506e', 3, 17, 24, 9); for (let k = 0; k < 6; k++) r('#e8a27a', 4 + k * 4, 19 + k % 2 * 3, 2, 2); }
  if (i === 2) { r('#33262e', 0, 0, 30, 26); r('#c8455c', 0, 0, 30, 5); r('#a9713f', 0, 14, 30, 12); for (let k = 0; k < 3; k++) { r('#f4ead2', 3 + k * 9, 17, 7, 5); r(['#f0855a', '#c23a4e', '#2f4a38'][k], 4 + k * 9, 18, 5, 2); } e('#f7d27a', 15, 9, 3, 2); }
  if (i === 3) { r('#1a1230', 0, 0, 30, 26); L('#e0508a', x + 3, y, x + 11, y + 18, 3); L('#50b0d0', x + 26, y, x + 18, y + 18, 3); e(GOLD, 15, 8, 3, 3); r('#1a1016', 14, 7, 3, 3); r('#c9a5e8', 13, 11, 5, 9); for (let k = 0; k < 7; k++) e('#0e0920', 1 + k * 5, 23, 2, 3); }
  if (i === 4) { r('#b8654a', 0, 0, 30, 26); for (let k = 0; k < 3; k++) r('#f7e2a0', 3 + k * 10, 3, 5, 6); r('#b5aaa5', 0, 19, 30, 7); r(MAN.hair, 5, 8, 6, 4); r(MAN.skin, 6, 10, 4, 4); r(MAN.top, 5, 14, 6, 6); r(LK.wrenHair, 17, 8, 7, 9); r(LK.wrenSkin, 18, 10, 5, 4); sweater(x + 17, y + 14, 7, 6); r(LK.wrenSkirt, 16, 20, 9, 6); }
  if (i === 5) { r('#38415f', 0, 0, 30, 26); r('#6b5648', 0, 20, 30, 6); r('#d7dde8', 3, 8, 24, 2); r('#b8c2d4', 7, 10, 7, 2); r('#b8c2d4', 17, 10, 7, 3); r('#5a8ac0', 8, 9, 5, 2); r('#5a8ac0', 18, 9, 5, 3); r('#8a93a5', 3, 8, 1, 13); r('#8a93a5', 26, 8, 1, 13); for (let k = 0; k < 14; k++) r('#9fb4d8', hash(k, 1) * 30, hash(k, 2) * 26, 1, 2); }
  g.restore();
}
const SHORT = ['Snowman', 'Sleepover', 'Omakase', 'Concert', 'W. Village', 'The Tarp'];
const THREADS = ['#f7f3ea', '#4f78c4', '#c8344c', '#e0b03c', '#4f9458', '#aeb9c9'];
const NAMES = ['The Snowman', 'The Sleepover', 'Omakase Night', 'The Concert', 'The West Village', 'The Tarp'];

// ---------- icons (9 x 9) ----------
const ICON = {
  mug: [['.wwwwww..', '.wwwwwww.', '.wrrww.w.', '.wrrrw.w.', '.wwrwwww.', '.wwwwww..', '.wwwwww..', '..wwww...'], { w: '#fbf4e4', r: '#d8344f' }],
  pillow: [['p.......p', '.ppppppp.', '.pqppppp.', '.ppppqpp.', '.pqppppp.', '.ppppppp.', 'p.......p'], { p: '#f0909a', q: '#ffd9dc' }],
  moon: [['...yyy...', '.yyy.....', '.yy......', 'yyy......', 'yyy......', '.yy....y.', '.yyyyyyy.', '...yyy...'], { y: '#f7e08a' }],
  phone: [['..kkkkk..', '..kbbbk..', '..kbbbk..', '..kbwbk..', '..kbbbk..', '..kbbbk..', '..kkkkk..', '..kkwkk..'], { k: '#e8e4f0', b: '#50a0c8', w: '#fff' }],
  slip: [['..ggg....', '.ggggg...', '.gwwggg..', '.gwwwggg.', '..ggggggg', '...gggggg', '.....ggg.'], { g: '#7fb069', w: '#d6efc8' }],
  lips: [['.........', '..rr.rr..', '.rrrrrrr.', 'rrrdddrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...'], { r: LK.wrenLips, d: '#6b1830' }],
  doorW: [['.rrrrrrr.', '.raaaaar.', '.raaaaar.', '.rrrrrrr.', '.rrrrryr.', '.rrrrrrr.', '.raaaaar.', '.raaaaar.', '.rrrrrrr.'], { r: '#c23a5e', a: '#e88aa0', y: '#f7e08a' }],
  doorJ: [['.bbbbbbb.', '.baaaaab.', '.baaaaab.', '.bbbbbbb.', '.bbbbbyb.', '.bbbbbbb.', '.baaaaab.', '.baaaaab.', '.bbbbbbb.'], { b: '#3f6f8f', a: '#8ab8d0', y: '#f7e08a' }]
};
function icon(n, x, y) { const [r, p] = ICON[n]; SP(r, p, x - 4, y - 4); }
// dishes: S salmon, T tuna, Y yellowtail, H hand roll
const DISH = { S: ['Salmon', '#f0855a', '#ffc3a0'], T: ['Tuna', '#b8283e', '#e0607a'], Y: ['Hamachi', '#f4c8b8', '#d87a80'], H: ['Roll', '#2f4a38', '#fdf6e3'] };
function dish(d, x, y) { x = Math.round(x); y = Math.round(y); E('#d8c8a8', x, y + 1, 9, 5); E('#fbf4e4', x, y, 9, 5); const [, a, b] = DISH[d]; if (d === 'H') { for (let i = 0; i < 8; i++) R(a, x - 4 + i, y + 2 - i * .4 - (8 - i) * .1, 2, 2 + i * .55); E(b, x + 4, y - 2, 2, 2); R('#f0855a', x + 4, y - 3, 2, 1); R('#7fb069', x + 5, y - 5, 1, 3); } else for (let i = 0; i < 3; i++) { R(a, x - 6 + i * 4, y - 3 + i % 2, 4, 4); R(b, x - 5 + i * 4, y - 2 + i % 2, 1, 3); R(shade(a, -.15), x - 6 + i * 4, y + 1 + i % 2, 4, 1); } }
