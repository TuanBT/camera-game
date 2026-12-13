/* Hình vẽ ao sen: trời sáng dần sang tối, núi, nhà sàn, hoa sen, lá sen, vịt và ếch con. Được build.mjs chèn vào game.js */
let hz = 400, pondX = 0;
const POND_KEYS = ['top', 'low', 'far', 'near', 'bank', 'water', 'lite', 'sun'];
const POND_SKY = [ // sáng, trưa, xế chiều, hoàng hôn, chạng vạng, tối
  ['#86d3f2', '#fff0bd', '#9ccbc4', '#68ab95', '#3f8f5f', '#3aaeb0', '#86dccf', '#fff6c9'],
  ['#36aeea', '#c4eefc', '#83bcc4', '#4f9f86', '#2f8a52', '#1c9aae', '#6bd3d6', '#fff3a6'],
  ['#f5a6b8', '#ffe2a6', '#b7a8c6', '#7d93a6', '#3f7f58', '#7c9ccb', '#ffdcb4', '#fff3bd'],
  ['#ee6f4a', '#ffd27d', '#c9797a', '#8d556c', '#4c5548', '#c05a68', '#ffb774', '#fff0b0'],
  ['#6d4596', '#f3949b', '#7d5a94', '#55407a', '#333f52', '#664a90', '#f3a8b2', '#fff0c4'],
  ['#18225a', '#4b519f', '#39437e', '#283265', '#1b3646', '#1b386c', '#5a80bd', '#fdf6d8'],
].map(r => r.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))));
function pondColors(p) {
  const k = p * (POND_SKY.length - 1), i = Math.min(POND_SKY.length - 2, Math.floor(k)), f = k - i, o = {};
  POND_KEYS.forEach((n, j) => { const v = POND_SKY[i][j].map((v, c) => Math.round(lerp(v, POND_SKY[i + 1][j][c], f))); o[n] = 'rgb(' + v + ')'; if (n === 'water') o.deep = 'rgb(' + v.map((q, c) => Math.round(q * [.45, .62, .74][c])) + ')'; });
  return o;
}
function tiles(px, gap, fn) { const off = pondX * px, n0 = Math.floor((off - view.w - gap) / gap), n1 = Math.ceil((off + view.w * 1.2 + gap) / gap); for (let i = n0; i <= n1; i++) fn(i, i * gap - off + view.w * .4); }
function karst(x, w, h) { g.beginPath(); g.moveTo(x - w / 2, hz); g.bezierCurveTo(x - w * .44, hz - h * .8, x - w * .3, hz - h, x - w * .02, hz - h); g.bezierCurveTo(x + w * .28, hz - h, x + w * .3, hz - h * .5, x + w / 2, hz); g.fill(); }
function palm(x, h, c) {
  line(c, 7, x, hz, x + 8, hz - h / 2, x + 3, hz - h);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, l = 46; line(c, 8, x + 3, hz - h, x + 3 + Math.cos(a) * l * .7, hz - h + Math.sin(a) * l * .9 - 8, x + 3 + Math.cos(a) * l, hz - h + Math.sin(a) * l * .5 + 18); }
}
function hut(x) {
  g.fillStyle = '#6b4632'; for (const d of [-34, -12, 12, 34]) g.fillRect(x + d - 3, hz - 26, 6, 30);
  g.fillStyle = '#e9c48c'; g.fillRect(x - 42, hz - 66, 84, 42); g.fillStyle = '#6b4632'; g.fillRect(x - 9, hz - 54, 18, 30);
  g.fillStyle = '#c8452f'; g.beginPath(); g.moveTo(x - 60, hz - 62); g.quadraticCurveTo(x - 36, hz - 72, x - 26, hz - 102); g.lineTo(x + 26, hz - 102); g.quadraticCurveTo(x + 36, hz - 72, x + 60, hz - 62); g.fill();
}
function lotus(x, y, s, open) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const petal = (a, l, w, c) => { g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-w, -l * .35, -w * .7, -l * .8, 0, -l); g.bezierCurveTo(w * .7, -l * .8, w, -l * .35, 0, 4); g.fill(); g.restore(); };
  for (const a of [-1.25, 1.25, -.8, .8]) petal(a * open, 44, 17, '#f48fb5');
  if (open > .5) el(0, -22, 12, 9, '#ffd23f');
  for (const a of [-.95, .95, -.42, .42, 0]) petal(a * open, 38 + (1 - open) * 8, 16, a === 0 ? '#ffd3e2' : '#fbb3cd');
  g.restore();
}
function lily(x, y, r, hue = 0) {
  const rx = r, ry = r * .3, [a, b, c] = hue ? ['#2c7f4b', '#55b25c', '#3f9a50'] : ['#24703f', '#4aa653', '#378c47'];
  const shape = (dy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + dy); g.ellipse(x, y + dy, rx, ry, 0, -.95, TAU - 1.25); g.closePath(); g.fill(); };
  shape(9, a); shape(0, b);
  for (let i = 0; i < 8; i++) { const t = -.6 + i * .72; line(c, 3, x, y, x + Math.cos(t) * rx * .84, y + Math.sin(t) * ry * .84); }
}
function leaf(k = 0) { // lá sen lớn có vành, đủ rộng cho ếch ngồi; tâm (0, 0), bán kính 84
  g.globalAlpha = .28; el(0, 13, 94, 23, '#0b3b40'); g.globalAlpha = 1;
  el(0, 8, 84, 21, '#b5476a'); el(0, 4, 84, 21, '#14684a'); el(0, 0, 84, 21, '#1f8a5c'); el(0, 2, 75, 16.5, '#35a872');
  g.strokeStyle = '#1f8a5c'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 9; i++) { const a = .35 + i * TAU / 9 + k; g.moveTo(Math.cos(a) * 8, 2 + Math.sin(a) * 2); g.lineTo(Math.cos(a) * 68, 2 + Math.sin(a) * 14.5); } g.stroke();
}
function duckling(x, y, t, dance) {
  const b = Math.sin(t * 3) * 3 - (dance ? Math.abs(Math.sin(t * 7)) * 22 : 0);
  g.save(); g.translate(x, y + b); g.scale(1.08, 1.08);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-34, -12); g.quadraticCurveTo(-30, 17, 2, 17); g.quadraticCurveTo(32, 16, 28, -8); g.quadraticCurveTo(-8, -6, -34, -12); g.fill();
  el(17, -27, 19, 18, '#ffd23f'); el(-3, 1, 15, 9, '#f2b21d', .15 + Math.sin(t * 6) * .12);
  el(38, -23, 10, 5, '#ee7a1c'); el(22, -32, 3.6, 4.4, '#23302b'); el(23.3, -33.5, 1.3, 1.3, '#fff'); el(12, -21, 5, 3.4, '#ff9d7a'); g.restore();
}
function drawFrog(x, y, {air = 0, sx = 1, sy = 1, rot = 0, t = 0, wave = 0, look = 0}) {
  const A = '#57b947', D = '#3d9a3a', L = '#d9f0a6';
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy);
  for (const s of [-1, 1]) {
    if (air) { line(D, 19, s * 30, -28, s * 64, -22, s * 52, 12); el(s * 60, 17, 22, 9, A, s * .5); }
    else { el(s * 47, -22, 27, 22, D, s * -.3); el(s * 50, -5, 28, 10, A); }
  }
  el(0, -42, 47, 40, A); el(0, -34, 33, 30, L);
  for (const s of [-1, 1]) {
    const up = air || (s > 0 ? wave : 0);
    if (up) { const w = air ? 0 : Math.sin(t * 11) * 10; line(D, 15, s * 36, -54, s * 64, -62, s * 72 + w, -104); el(s * 72 + w, -107, 11, 10, A); }
    else { line(D, 15, s * 33, -48, s * 38, -24, s * 24, -8); el(s * 23, -5, 14, 7, A); }
  }
  for (const s of [-1, 1]) el(s * 29, -119, 23, 23, A);
  el(0, -87, 59, 39, A);
  const blink = t % 3.7 < .13;
  for (const s of [-1, 1]) {
    if (blink) line('#23402d', 5, s * 29 - 13, -119, s * 29, -113, s * 29 + 13, -119);
    else { el(s * 29, -120, 17, 17, '#fff'); el(s * 29 + 3 + look * 4, -119 - air * 4, 10, 11, '#16352b'); el(s * 29 + 7 + look * 4, -124 - air * 4, 3.6, 3.6, '#fff'); }
    el(s * 41, -80, 10, 7, '#f79ab0'); el(s * 5, -93, 2, 2, D);
  }
  if (air) { g.fillStyle = '#7c2231'; g.beginPath(); g.arc(0, -83, 20, 0, Math.PI); g.fill(); g.save(); g.clip(); el(0, -62, 13, 9, '#f2788c'); g.restore(); }
  else line('#23402d', 5, -23, -80, 0, -60, 23, -80);
  g.restore();
}

