'use strict';
// Toàn bộ hình vẽ. Mỗi hàm vẽ vào ngữ cảnh canvas `g` đang dùng.
let g;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
let seed = 0; // đổi theo từng ván trong begin()
const rnd = n => { const s = Math.sin((n + seed) * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => { const x = rgb(a), y = rgb(b); return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], f))) + ')'; };
const el = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fill(); };
const box = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.lineTo(p[2], p[3]); g.stroke(); };
const at = (x, y, s, fn, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, s); fn(); g.restore(); };
const star = (x, y, r, c, rot = 0) => { g.fillStyle = c; g.strokeStyle = c; g.lineWidth = r * .28; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
const smile = (s, c = '#141a45') => { for (const d of [-1, 1]) { el(d * 17 * s, -5 * s, 5 * s, 6.5 * s, c); el(d * 17 * s + 1.6 * s, -7.5 * s, 1.8 * s, 1.8 * s, '#fff'); el(d * 29 * s, 5 * s, 6 * s, 4 * s, '#ff7d9477'); } line(c, 4 * s, -9 * s, 5 * s, 0, 14 * s, 9 * s, 5 * s); };
const puff = (x, y, s, c = '#fff') => { el(x, y, 62 * s, 24 * s, c); el(x - 24 * s, y - 17 * s, 31 * s, 27 * s, c); el(x + 14 * s, y - 24 * s, 35 * s, 33 * s, c); el(x + 42 * s, y - 9 * s, 25 * s, 20 * s, c); };

const TEAM = [{c: '#f0433a', d: '#ab211a'}, {c: '#2f8cff', d: '#1558b8'}, {c: '#ffc21f', d: '#c98a00'}, {c: '#f067b8', d: '#b03483'}];
const PLACE = [ // màu trời ở từng nơi: trên, dưới
  ['#4fb8ec', '#fff0bf'], ['#2d9be4', '#c6edff'], ['#5d7fdc', '#ffcdb5'], ['#0c1344', '#2d3a8c'], ['#070b2c', '#1b2160'],
  ['#1a0c33', '#63234a'], ['#1d1238', '#6a4252'], ['#091a40', '#1f5280'], ['#0a2352', '#2a68b8'],
];
const GROUND = {4: '#e9dfc0', 5: '#d9603a', 6: '#e2a468', 7: '#edcf8a', 8: '#57b947'};

/* Nơi đến nhìn từ xa, bán kính 60 */
function body(k, t = 0) {
  const ball = (c, dark, fn) => { el(0, 0, 60, 60, dark); g.save(); g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.clip(); el(-9, -9, 60, 60, c); fn(); g.restore(); };
  if (k === 0) { box(-13, -10, 26, 66, 4, '#dfe6f5'); poly('#f0433a', -34, -46, 34, -46, 26, -12, -26, -12); box(-25, -40, 50, 17, 4, '#9fe0ff'); box(-40, -54, 80, 11, 5, '#fff'); line('#fff', 4, 0, -54, 0, -72); el(0, -73, 5, 5, '#ffc21f'); }
  else if (k === 1) { puff(0, 18, 1.02, '#d6ecfb'); puff(0, 11, 1.02); at(4, -2, 1, () => smile(1)); }
  else if (k === 2) { ['#f0433a', '#ff9433', '#ffd43b', '#4fc26a', '#3d9bff', '#9a6bff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 8.5; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 28, 58 - i * 7.6, Math.PI, TAU); g.stroke(); }); puff(-40, 36, .48); puff(38, 36, .48); }
  else if (k === 3) {
    line('#aab4d4', 7, -62, 0, 62, 0);
    for (const s of [-1, 1]) for (const y of [-31, 5]) { box(s * 51 - 14, y, 28, 27, 3, '#2f6fe0'); g.fillStyle = '#86b6ff'; g.fillRect(s * 51 - 1, y, 2, 27); g.fillRect(s * 51 - 14, y + 12.5, 28, 2); }
    box(-12, -48, 24, 96, 11, '#c9d2ea'); box(-33, -19, 66, 38, 17, '#f4f6ff'); box(-33, 4, 66, 7, 0, '#f0433a'); el(-15, -5, 6, 6, '#58c7ff'); el(1, -5, 6, 6, '#58c7ff'); el(17, -5, 6, 6, '#58c7ff'); el(0, -36, 5, 5, '#ffc21f');
  }
  else if (k === 4) ball('#f6edcf', '#d8c99c', () => { for (const [x, y, r] of [[-34, -26, 11], [30, -34, 8], [40, 14, 12], [-28, 34, 10], [8, 42, 7], [-2, -45, 6]]) { el(x, y, r, r, '#dccfa6'); el(x + 2, y + 2, r * .72, r * .72, '#cfc092'); } smile(1.05); });
  else if (k === 5) ball('#ee6f43', '#b8432a', () => { el(-30, -34, 30, 12, '#d9552f', .3); el(36, 26, 28, 13, '#d9552f', -.2); el(-26, 38, 24, 9, '#d9552f'); el(0, -60, 30, 12, '#ffe9dc'); smile(1.05); });
  else if (k === 6) ball('#f3c38d', '#bf7a4c', () => { for (const [y, h, c] of [[-44, 10, '#d98f58'], [-24, 8, '#e8ab72'], [20, 12, '#d98f58'], [42, 9, '#c97c4c']]) g.fillStyle = c, g.fillRect(-60, y, 120, h); el(29, 32, 17, 10, '#e2553b'); smile(1.05); });
  else if (k === 7) {
    const ring = (a, b) => { for (const [r, w, c] of [[96, 11, '#f7dc9c'], [82, 8, '#cfa45e']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 4, r, r * .27, -.2, a, b); g.stroke(); } };
    at(0, 0, .82, () => { ring(Math.PI, TAU); ball('#f8d88f', '#c8994c', () => { g.fillStyle = '#ebc072'; g.fillRect(-60, -40, 120, 10); g.fillRect(-60, 30, 120, 9); at(0, -8, 1, () => smile(1.05)); }); ring(0, Math.PI); });
  }
  else if (k === 8) ball('#3d9bff', '#1c62c4', () => { el(-34, -24, 27, 19, '#57b947', .45); el(-20, -38, 17, 10, '#57b947', -.3); el(36, 22, 21, 27, '#57b947', .25); el(-24, 42, 24, 11, '#57b947', -.2); el(33, -32, 13, 8, '#57b947', .5); el(4, -58, 34, 10, '#fff'); el(6, 60, 30, 9, '#fff'); at(0, 0, 1, () => smile(1.05)); });
}

/* Mặt ếch phi công, dùng khi chưa thấy mặt người chơi */
function frogFace(r, t) {
  el(0, 0, r, r, '#9fe0ff'); at(0, r * .3, r / 60, () => { for (const s of [-1, 1]) el(s * 27, -38, 22, 22, '#57b947'); el(0, 0, 57, 42, '#57b947'); const bl = t % 3.4 < .13; for (const s of [-1, 1]) { if (bl) line('#16352b', 5, s * 27 - 12, -38, s * 27, -33, s * 27 + 12, -38); else { el(s * 27, -39, 16, 16, '#fff'); el(s * 27 + 2, -38, 9, 10, '#16352b'); el(s * 27 + 6, -42, 3, 3, '#fff'); } el(s * 38, 4, 9, 6, '#f79ab0'); } line('#16352b', 5, -20, 2, 0, 20, 20, 2); });
}
function pilot(x, y, r, face, t) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y);
  if (face) g.drawImage(face, -r, -r, r * 2, r * 2); else frogFace(r, t);
  g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(-r * .5, -r * .55, r * .5, r * .2, -.7, 0, TAU); g.fill(); g.restore();
}
/* Gốc tọa độ ở chân máy bay / tên lửa */
function plane({c, d}, face, t, push) {
  if (push > .03) for (const s of [-1, 1]) { g.globalAlpha = push * .8; el(s * 82, 4 + push * 18, 20, 12 + push * 22, '#fff'); g.globalAlpha = 1; }
  poly(d, -13, -118, 13, -118, 9, -172, -9, -172); g.beginPath(); line(d, 15, -46, -138, 46, -138);
  line('#fff', 30, -150, -72, 150, -72); line(c, 30, -124, -72, 124, -72); line(d, 6, -118, -60, 118, -60);
  for (const s of [-1, 1]) {
    line('#59618a', 8, s * 27, -36, s * 34, -12); el(s * 34, -11, 12, 12, '#2a2f52'); el(s * 34, -11, 5, 5, '#c9d2ea');
    el(s * 84, -66, 23, 23, d); el(s * 84, -66, 10, 10, '#ffe9a8'); g.globalAlpha = .28; el(s * 84, -66, 38, 38, '#fff'); g.globalAlpha = 1;
    const a = t * (13 + push * 30) + s; for (const q of [0, Math.PI / 2]) line('#fff', 7, s * 84 - Math.cos(a + q) * 33, -66 - Math.sin(a + q) * 33, s * 84 + Math.cos(a + q) * 33, -66 + Math.sin(a + q) * 33); el(s * 84, -66, 8, 8, '#ffc21f');
  }
  el(0, -84, 61, 65, d); el(0, -88, 60, 62, c); g.save(); g.beginPath(); g.ellipse(0, -88, 60, 62, 0, 0, TAU); g.clip(); el(0, -22, 62, 34, '#fff'); g.restore();
  line('#141a45', 4.5, -11, -42, 0, -32, 11, -42); el(0, -99, 47, 47, '#fff'); pilot(0, -99, 41, face, t);
}
function rocket({c, d}, face, t, push) {
  const f = .45 + push * 1.1 + Math.sin(t * 31) * .07;
  if (push >= 0) for (const [w, h, q] of [[25, 92, '#ff7a2b'], [17, 64, '#ffc21f'], [9, 36, '#fff7cf']]) { g.fillStyle = q; g.beginPath(); g.moveTo(-w, -20); g.quadraticCurveTo(-w * 1.1, h * f * .5, 0, h * f); g.quadraticCurveTo(w * 1.1, h * f * .5, w, -20); g.fill(); }
  box(-23, -32, 46, 19, 6, '#59618a');
  for (const s of [-1, 1]) { g.fillStyle = s < 0 ? c : d; g.beginPath(); g.moveTo(s * 40, -98); g.quadraticCurveTo(s * 88, -70, s * 84, -8); g.quadraticCurveTo(s * 62, -32, s * 34, -32); g.fill(); }
  const hull = () => { g.beginPath(); g.moveTo(0, -244); g.bezierCurveTo(46, -212, 66, -140, 42, -28); g.lineTo(-42, -28); g.bezierCurveTo(-66, -140, -46, -212, 0, -244); };
  g.fillStyle = '#fff'; hull(); g.fill(); g.save(); hull(); g.clip(); g.fillStyle = c; g.fillRect(-70, -250, 140, 62); g.fillRect(-70, -62, 140, 15); g.fillStyle = '#141a4518'; g.fillRect(24, -250, 60, 240); g.restore();
  el(0, -246, 8, 8, '#ffc21f'); el(0, -130, 48, 48, d); pilot(0, -130, 40, face, t);
}
const crown = (x, y, s) => at(x, y, s, () => { poly('#ffc21f', -26, 0, -32, -30, -13, -15, 0, -38, 13, -15, 32, -30, 26, 0); box(-26, -3, 52, 9, 4, '#e89b00'); el(0, -9, 4, 4, '#f0433a'); });
const cup = (x, y, s) => at(x, y, s, () => { g.strokeStyle = '#e89b00'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -14, 17, 9, 0, 0, TAU); g.stroke(); g.fillStyle = '#ffc21f'; g.beginPath(); g.moveTo(-13, -26); g.lineTo(13, -26); g.quadraticCurveTo(12, 0, 0, 1); g.quadraticCurveTo(-12, 0, -13, -26); g.fill(); g.fillRect(-3, 0, 6, 7); box(-10, 6, 20, 6, 3, '#e89b00'); });

/* Vật trang trí trên đường bay */
const DECOR = {
  kite: t => { line('#fff', 3, 0, 40, 18 + Math.sin(t * 2) * 12, 84, 0, 130); poly('#f0433a', 0, -52, 40, 0, 0, 44, -40, 0); poly('#ffc21f', 0, -52, 40, 0, 0, 0); poly('#2f8cff', 0, 44, -40, 0, 0, 0); for (const q of [62, 92]) poly('#ffc21f', 6, q, 24, q - 9, 24, q + 9); },
  balloon: () => { line('#7a5523', 3, -20, 30, -11, 66); line('#7a5523', 3, 20, 30, 11, 66); el(0, -14, 50, 54, '#ff9433'); el(0, -14, 31, 54, '#fff'); el(0, -14, 13, 54, '#f0433a'); box(-15, 62, 30, 22, 5, '#a8713a'); el(0, 56, 10, 10, '#57b947'); el(-4, 52, 2.4, 2.4, '#141a45'); el(5, 52, 2.4, 2.4, '#141a45'); },
  birds: t => { for (const [x, y] of [[0, 0], [-40, 22], [38, 26]]) { const w = Math.sin(t * 7 + x) * 10; line('#fff', 6, x - 19, y - w, x - 7, y - 12, x, y); line('#fff', 6, x, y, x + 7, y - 12, x + 19, y - w); } },
  sat: t => { g.rotate(Math.sin(t * .7) * .2 - .3); for (const s of [-1, 1]) { box(s * 48 - 26, -14, 52, 28, 3, '#2f6fe0'); g.fillStyle = '#86b6ff'; for (const q of [-9, 8]) g.fillRect(s * 48 + q, -14, 2, 28); } box(-19, -22, 38, 44, 8, '#e8ecfa'); el(0, 2, 8, 8, '#ffc21f'); line('#e8ecfa', 4, 0, -22, 0, -38); el(0, -40, 5, 5, Math.sin(t * 6) > 0 ? '#f0433a' : '#7c2b33'); },
  ufo: t => { g.rotate(Math.sin(t * 1.6) * .12); el(0, -14, 31, 30, '#b5ecff'); at(0, -10, .42, () => { for (const s of [-1, 1]) { el(s * 24, -32, 19, 19, '#57b947'); } el(0, 0, 50, 36, '#57b947'); for (const s of [-1, 1]) { el(s * 24, -32, 13, 13, '#fff'); el(s * 24, -31, 7, 8, '#16352b'); } line('#16352b', 6, -16, 2, 0, 17, 16, 2); }); el(0, 12, 66, 19, '#9aa6cf'); el(0, 6, 66, 17, '#dbe2f7'); for (let i = -2; i <= 2; i++) el(i * 24, 9, 5, 5, ['#f0433a', '#ffc21f', '#57b947'][(Math.floor(t * 4) + i + 9) % 3]); },
  comet: t => { g.rotate(-.6); g.fillStyle = '#8fd8ff66'; g.beginPath(); g.moveTo(0, -17); g.lineTo(150 + Math.sin(t * 5) * 10, 0); g.lineTo(0, 17); g.fill(); g.fillStyle = '#d7f3ff99'; g.beginPath(); g.moveTo(0, -10); g.lineTo(96, 0); g.lineTo(0, 10); g.fill(); el(0, 0, 19, 19, '#fff3c4'); },
  ring: () => { const r = (a, b) => { g.strokeStyle = '#ffd9a0'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 55, 14, -.3, a, b); g.stroke(); }; r(Math.PI, TAU); el(0, 0, 31, 31, '#4fc7b4'); el(-8, -9, 10, 6, '#86e3d4', -.5); r(0, Math.PI); },
  small: () => { el(0, 0, 26, 26, '#e0589a'); el(-7, -8, 6, 6, '#f39ac4'); el(9, 6, 8, 8, '#bb3f7c'); },
};
const DECOR_AT = [['birds', 'kite', 'balloon'], ['balloon', 'birds', 'kite'], ['balloon', 'birds', 'comet'], ['sat', 'ufo', 'comet'], ['ufo', 'sat', 'ring'], ['comet', 'small', 'ufo'], ['ring', 'ufo', 'small'], ['ufo', 'ring', 'comet'], ['balloon', 'birds', 'kite']];
function rock(r, t) { at(0, 0, r / 50, () => { g.rotate(t * 2.2); g.fillStyle = '#8a6a5a'; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = 44 + rnd(i) * 13; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); el(-12, -13, 13, 10, '#6b4e42'); el(19, 7, 9, 8, '#6b4e42'); el(-9, 22, 7, 6, '#6b4e42'); el(13, -24, 6, 5, '#6b4e42'); }); }

/* Mặt đất nơi đứng: y là chỗ đặt chân */
function ground(k, y, W, t, cx = W / 2) {
  if (y > 1000) return;
  if (k === 8) { // về tới Trái Đất: sân bay lúc khởi hành, thêm bóng bay chào đón
    ground(0, y, W, t, cx);
    for (const [bx, n] of [[.04, 5], [.36, 5], [.72, 5], [.97, 5]]) for (let i = 0; i < n; i++) { const x = W * bx + (i - 2) * 30 + Math.sin(t * 1.3 + i + bx * 9) * 7, h = 150 + rnd(i + bx * 50) * 90, c = ['#f0433a', '#ffc21f', '#2f8cff', '#f067b8', '#57b947'][i]; line('#ffffffb0', 2.5, W * bx, y - 4, x, y - h); el(x, y - h - 25, 22, 27, c); el(x - 7, y - h - 34, 5, 8, '#ffffff90', .4); poly(c, x - 5, y - h + 6, x + 5, y - h + 6, x, y - h - 2); }
    return;
  }
  if (k === 0) {
    for (let i = 0; i < 6; i++) el(i * W / 5, y + 8, W * .16, 50 + rnd(i) * 46, i % 2 ? '#8fd184' : '#7cc573');
    g.fillStyle = '#63b558'; g.fillRect(0, y - 12, W, 900);
    at(W * .13, y - 60, 1.55, () => body(0, t));
    at(W * .87, y - 8, 1, () => { g.fillStyle = '#dbe3f5'; g.beginPath(); g.arc(0, 0, 92, Math.PI, TAU); g.fill(); g.fillStyle = '#2f8cff'; g.beginPath(); g.arc(0, 0, 66, Math.PI, TAU); g.fill(); g.fillStyle = '#1c2a66'; g.beginPath(); g.arc(0, 0, 54, Math.PI, TAU); g.fill(); });
    at(W * .27, y - 8, 1, () => { line('#fff', 6, 0, 0, 0, -84); const w = Math.sin(t * 2) * 5; poly('#ff9433', 0, -84, 0, -62, 56, -68 + w, 56, -76 + w); poly('#fff', 18, -81, 18, -64, 34, -66 + w * .6, 34, -78 + w * .6); });
    g.fillStyle = '#4b5475'; g.fillRect(0, y - 16, W, 62); g.fillStyle = '#fff'; for (let x = 20; x < W; x += 104) g.fillRect(x, y + 12, 58, 8);
  } else if (k === 1 || k === 2) {
    if (k === 2) at(cx, y - 20, W * .0074, () => { ['#f0433a', '#ff9433', '#ffd43b', '#4fc26a', '#3d9bff', '#9a6bff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 12, 62 - i * 4.8, 56 - i * 4.8, 0, Math.PI, TAU); g.stroke(); }); });
    else for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; el(cx + Math.cos(a) * 250, y - 10 + Math.sin(a) * 300, 46, 42, i % 2 ? '#fff' : '#e8f5fd'); }
    for (let i = -1; i < 12; i++) el(i * W / 10, y + 48, 100, 56 + rnd(i + 3) * 20, '#d3eafa'); g.fillStyle = '#fff'; g.fillRect(0, y + 52, W, 900); for (let i = -1; i < 12; i++) el(i * W / 10 + 50, y + 66, 98, 60 + rnd(i + 9) * 20, '#fff');
  } else if (k === 3) {
    for (const s of [.04, .96]) { line('#aab4d4', 12, W * s, y + 30, W * s, y - 60); for (let i = 0; i < 3; i++) { box(W * s - 62, y - 72 - i * 72, 124, 62, 5, '#2f6fe0'); g.fillStyle = '#86b6ff'; g.fillRect(W * s - 2, y - 72 - i * 72, 4, 62); g.fillRect(W * s - 62, y - 43 - i * 72, 124, 3); } }
    box(-40, y - 8, W + 80, 92, 18, '#dbe2f5'); g.fillStyle = '#f0433a'; g.fillRect(0, y + 10, W, 10); box(-40, y + 84, W + 80, 600, 0, '#8b96c2'); for (let x = 60; x < W; x += 118) { el(x, y + 50, 17, 17, '#1c2a66'); el(x, y + 50, 12, 12, '#58c7ff'); }
    for (let x = 30; x < W; x += 90) el(x, y - 8, 6, 6, Math.sin(t * 4 + x) > 0 ? '#ffc21f' : '#a87d1a');
  } else {
    const c = GROUND[k], R = W * 1.15, cy = y + R * .42;
    if (k === 4) at(W * .84, y - 400, .9, () => { el(0, 0, 60, 60, '#2f8cff'); g.save(); g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.clip(); el(-22, -14, 27, 20, '#57b947', .5); el(26, 22, 22, 27, '#57b947'); el(4, -52, 34, 9, '#fff'); el(-32, 30, 24, 6, '#fff'); g.restore(); });
    if (k === 7) for (const [r, w, q] of [[.62, 26, '#f7dc9c'], [.54, 15, '#cfa45e'], [.48, 9, '#f7dc9c']]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.ellipse(W / 2, y + 40, W * r, W * r * .5, -.09, Math.PI, TAU); g.stroke(); }
    const arc = (dy, q) => el(W / 2, cy + dy, R, R * .42, q);
    arc(0, c); if (k === 6) ['#d98f58', '#f3c38d', '#c97c4c', '#f3c38d'].forEach((q, i) => arc(36 + i * 30, q)); else if (k === 7) ['#dcb266', '#f2d694'].forEach((q, i) => arc(42 + i * 36, q)); else arc(62, mix(c, '#000000', .1));
    if (k === 4 || k === 5) for (let i = 0; i < 9; i++) { const x = W * (.04 + i * .115), yy = y + 34 + rnd(i + k) * 58, r = 24 + rnd(i + 4) * 24; el(x, yy, r, r * .3, mix(c, '#000000', .17)); el(x, yy + 3, r * .8, r * .2, mix(c, '#000000', .25)); }
    if (k === 5) at(W * .83, y + 14, 1, () => { box(-44, -42, 88, 22, 6, '#e8ecfa'); box(-30, -54, 58, 13, 3, '#2f6fe0'); line('#e8ecfa', 6, 30, -44, 30, -84); box(18, -98, 28, 17, 5, '#e8ecfa'); el(37, -90, 5, 5, '#141a45'); for (const x of [-34, 0, 34]) { el(x, -11, 15, 15, '#2a2f52'); el(x, -11, 6, 6, '#c9d2ea'); } });
  }
}
function flag(x, y, c, t) { line('#fff', 7, x, y, x, y - 150); const w = Math.sin(t * 3) * 7; g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 150); g.quadraticCurveTo(x + 34, y - 166 + w, x + 92, y - 146 - w); g.lineTo(x + 92, y - 88 - w); g.quadraticCurveTo(x + 34, y - 108 + w, x, y - 92); g.fill(); star(x + 44, y - 121, 15, '#fff'); }
function trafficLight(x, y, s, col) { at(x, y, s, () => { box(-38, -82, 76, 164, 26, '#141a45'); const L = {red: ['#ff3b30', '#5c1f2a'], yellow: ['#ffc21f', '#5f4a18'], green: ['#34d058', '#17502c']}; ['red', 'yellow', 'green'].forEach((n, i) => { const on = n === col; if (on) { g.globalAlpha = .35; el(0, -49 + i * 49, 35, 35, L[n][0]); g.globalAlpha = 1; } el(0, -49 + i * 49, 21, 21, L[n][on ? 0 : 1]); }); }); }

/* Bầu trời theo độ cao u (0 sân bay … 8 Trái Đất), s là số điểm ảnh đã bay qua */
function sky(u, s, W, H, t, rush) {
  const back = u >= 8; if (back) u = .35; // đã hạ cánh xuống Trái Đất: trời sáng như lúc khởi hành
  const i = Math.min(7, Math.floor(u)), f = u - i, top = mix(PLACE[i][0], PLACE[i + 1][0], f), low = mix(PLACE[i][1], PLACE[i + 1][1], f);
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, top); q.addColorStop(1, low); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const rows = (par, gap, fn) => { const o = s * par, n = Math.floor((o - 260) / gap); for (let j = n; j <= n + Math.ceil((H + 520) / gap); j++) fn(j, H - (j * gap - o) - 0); };
  const night = clamp((u - 2) / .8, 0, 1);
  if (night) {
    if (u > 3) { g.globalAlpha = .34 * clamp(u - 3, 0, 1); rows(.05, 420, (j, y) => at(W * rnd(j), y, 1, () => { g.scale(1, .42); const c = ['#ff6fa8', '#4fd0ff', '#b58cff'][((j % 3) + 3) % 3], q = g.createRadialGradient(0, 0, 20, 0, 0, 430); q.addColorStop(0, c); q.addColorStop(1, c + '00'); el(0, 0, 430, 430, q); }, -.4)); }
    g.globalAlpha = night; rows(.12, 26, (j, y) => { const r = 1.3 + rnd(j + 5) * 2.2; el(W * rnd(j * 3 + 1), y, r, r + rush * 26, rnd(j) > .8 ? '#ffe08a' : '#fff'); }); g.globalAlpha = 1;
  }
  if (u < 2.7) { const y = 130 + (back ? 0 : s * .03); g.globalAlpha = .28 * (1 - night); const x = W * (.44 + rnd(777) * .4); el(x, y, 92, 92, '#fff3b0'); g.globalAlpha = 1 - night; el(x, y, 60, 60, '#fff3b0'); g.globalAlpha = 1; }
  if (u > 2.4 && u < 4.4) { // Trái Đất lùi xa dần
    const p = clamp((u - 2.4) / 2, 0, 1), r = lerp(1500, 190, p ** .5), y = lerp(H + 1520, H + 130, p ** .5); el(W / 2, y, r * 1.03, r * 1.03, '#8fd0ff40'); el(W / 2, y, r, r, '#2f8cff');
    g.save(); g.beginPath(); g.arc(W / 2, y, r, 0, TAU); g.clip(); for (let j = 0; j < 7; j++) el(W / 2 + (rnd(j) - .5) * r * 1.5, y - r * (.97 - rnd(j + 5) * .4), r * .2, r * .07, j % 3 ? '#57b947' : '#fff', (rnd(j + 2) - .5)); g.restore();
  }
  if (u < 3) { g.globalAlpha = clamp((3 - u) * 1.2, 0, .92); const c = mix('#ffffff', '#7d86b8', clamp(u - 1.6, 0, 1)); rows(.35, 150, (j, y) => puff(W * rnd(j * 5), y, .6 + rnd(j) * .5, c)); g.globalAlpha = 1; }
  return rows;
}
