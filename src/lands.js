/* Hình vẽ cho kiểu chơi Thám hiểm: sáu vùng đất và 18 tấm ảnh trong sổ. Được build.mjs chèn vào game.js.
   Mỗi vùng có vài tông màu, vị trí mọi thứ lấy theo trip.salt nên lần ghé nào cũng khác. Hình gốc quanh (0, 0), bán kính cỡ 60 */
const vary = j => rnd(j + trip.salt); // số ngẫu nhiên cố định trong một lần ghé
const drift = (par, gap, H, fn) => { const o = players[0].disp * 100 * par + time * 12 * par, n = Math.floor((o - 320) / gap); for (let j = n; j <= n + Math.ceil((H + 640) / gap); j++) fn(j, H - (j * gap - o)); }; // các hàng cảnh trôi xuống, par nhỏ là ở xa
const wash = (W, H, a, b) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const twinkle = (W, H) => drift(.08, 24, H, (j, y) => { const r = 1.2 + vary(j + 5) * 2.2; g.globalAlpha = .55 + .45 * Math.sin(time * 2 + j); el(W * vary(j * 3 + 1), y, r, r, vary(j) > .8 ? '#ffe08a' : '#fff'); g.globalAlpha = 1; });
const froggy = (x, y, s) => at(x, y, s, () => { for (const q of [-1, 1]) el(q * 24, -32, 19, 19, '#57b947'); el(0, 0, 50, 36, '#57b947'); for (const q of [-1, 1]) { el(q * 24, -32, 13, 13, '#fff'); el(q * 24, -31, 7, 8, '#16352b'); } line('#16352b', 6, -16, 2, 0, 17, 16, 2); });
const hill = (c, d) => { el(0, 62, 92, 26, d); el(0, 56, 88, 22, c); el(-30, 58, 16, 5, d); el(34, 62, 12, 4, d); }; // mỏm đất cho những thứ đứng trên mặt đất
const HOTAIR = [['#f0433a', '#fff', '#ffc21f'], ['#2f8cff', '#ffe9a8', '#f0433a'], ['#9a6bff', '#ffc0e4', '#fff'], ['#2fb457', '#fff3a6', '#ff9433'], ['#ff7db0', '#fff', '#9a6bff'], ['#ffc21f', '#f0433a', '#fff']];
function hotair(n) { const [a, b, c] = HOTAIR[n % 6]; line('#7a5523', 3, -20, 30, -11, 62); line('#7a5523', 3, 20, 30, 11, 62); poly(a, -34, 22, 34, 22, 14, 44, -14, 44); el(0, -18, 54, 56, a); el(0, -18, 36, 56, b); el(0, -18, 16, 56, c); el(-24, -40, 10, 16, '#ffffff55', .4); box(-15, 58, 30, 22, 5, '#a8713a'); line('#7a5523', 3, -13, 66, 13, 66); }
function spiral(t, a, b) { g.save(); g.rotate(t * .25); g.globalAlpha *= .35; el(0, 0, 58, 34, a); g.globalAlpha /= .35; for (let i = 0; i < 38; i++) for (const s of [0, Math.PI]) { const q = i * .13 + s, r = 8 + i * 1.35; el(Math.cos(q) * r, Math.sin(q) * r * .6, 6.4 - i * .11, 5 - i * .09, i % 3 ? a : b); } el(0, 0, 17, 13, '#fff6d0'); g.restore(); }
const glow = (r, c) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c + 'cc'); q.addColorStop(.5, c + '55'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); };

const LANDS = { // far: ngoài vũ trụ, bay bằng tên lửa; foes: vật cản; moves: động tác bất ngờ; photos: hai thứ thường gặp và một thứ hiếm
  fest: {
    far: false, tones: [['#3fb2f0', '#fff2c4', '#ffffff'], ['#e8688f', '#ffd98f', '#ffe3ea'], ['#6f86ea', '#ffd1dc', '#f3ecff']], foes: ['bird', 'bird', 'storm'], moves: ['wings', 'wave', 'clap', 'jump'], photos: ['heli', 'blimp', 'sonic'],
    icon: () => at(0, -4, .68, () => hotair(0)),
    draw(W, H, t, [a, b, c]) {
      wash(W, H, a, b); const x = W * (.15 + vary(2) * .6); g.globalAlpha = .3; el(x, 150, 96, 96, '#fff8d8'); g.globalAlpha = 1; el(x, 150, 62, 62, '#fff6cf');
      drift(.1, 1500, H, (j, y) => at(W * vary(j), y, 4.6, () => { g.globalAlpha = .5; body(2); g.globalAlpha = 1; }));
      g.globalAlpha = .8; drift(.2, 170, H, (j, y) => puff(W * vary(j * 5), y, .7 + vary(j) * .7, c)); g.globalAlpha = 1;
      drift(.32, 200, H, (j, y) => { const z = .45 + vary(j + 9) * .45; g.globalAlpha = .55 + z * .35; at(W * (.06 + vary(j * 7) * .9) + Math.sin(t * .5 + j) * 14, y, z, () => sprite('khinh' + (((j % 6) + 6) % 6), 60, 86, () => hotair(((j % 6) + 6) % 6))); g.globalAlpha = 1; });
    },
  },
  aurora: {
    far: false, tones: [['#0a1240', '#1f5a6e', '#54f0a8', '#7fd0ff'], ['#170c3e', '#4a2a6e', '#ff7fd0', '#8fa0ff'], ['#04162f', '#1d5a5a', '#a8f06a', '#4fe0d0']], foes: ['storm', 'storm', 'bolt'], moves: ['wings', 'wave', 'up', 'clap', 'jump'], photos: ['biplane', 'liner', 'meteor'],
    icon: t => { for (const [i, c] of [[0, '#54f0a8'], [1, '#7fd0ff'], [2, '#ff7fd0']]) { g.globalAlpha = .85; line(c, 15, -44, -26 + i * 21, -8, -52 + i * 21 + Math.sin(t * 2 + i) * 9, 44, -30 + i * 21); g.globalAlpha = 1; } star(-26, 36, 11, '#ffe08a'); star(24, 40, 8, '#fff'); },
    draw(W, H, t, [a, b, c, d]) {
      wash(W, H, a, b); twinkle(W, H); const mx = W * (.12 + vary(2) * .62); g.globalAlpha = .18; el(mx, 170, 88, 88, '#fff6d0'); g.globalAlpha = 1; el(mx, 170, 50, 50, '#fff6d0'); el(mx - 14, 160, 9, 9, '#e8dcae'); el(mx + 16, 182, 7, 7, '#e8dcae');
      for (let r = 0; r < 3; r++) { // cực quang: nhiều vệt sáng đứng cạnh nhau như tấm rèm, mép dưới sáng, mờ dần lên trên
        const y0 = H * (.3 + r * .2) + vary(r) * 50, k = r & 1 ? d : c, u = vary(r + 4) * 6;
        for (let x = -20; x < W + 20; x += 21) { const v = Math.sin(x * .0052 + t * .3 + r * 2 + u) * 52 + Math.sin(x * .013 - t * .22 + r) * 20, h = .75 + .3 * Math.sin(x * .031 + t * .7 + r) + .16 * Math.sin(x * .11 - t * .9); g.globalAlpha = .34 + .2 * Math.sin(x * .023 + t * .5 + u); g.save(); g.translate(x, y0 + v - 120 * h); g.scale(1, h); sprite('rèm' + k, 15, 120, () => { const q = g.createLinearGradient(0, -120, 0, 120); for (const [o, e] of [[0, '00'], [.55, '66'], [.9, 'ff'], [1, '00']]) q.addColorStop(o, k + e); g.fillStyle = q; g.fillRect(-15, -120, 30, 240); }); g.restore(); } g.globalAlpha = 1;
      }
      g.globalAlpha = .55; drift(.4, 230, H, (j, y) => puff(W * vary(j * 5), y, .9 + vary(j) * .7, '#5a6fae')); g.globalAlpha = .8; drift(.9, 46, H, (j, y) => el(W * vary(j * 11) + Math.sin(t + j) * 12, y, 2.4, 2.4, '#e8f4ff')); g.globalAlpha = 1;
    },
  },
  moon: {
    far: true, tones: [['#070b2c', '#1b2160', '#cfc6a6', '#ded6ba'], ['#100a2a', '#34265e', '#b9b6c8', '#cfcddc'], ['#04122a', '#123a5e', '#c9c2a0', '#dcd5b6']], foes: ['rock'], moves: ['wings', 'wave', 'up', 'clap', 'jump'], photos: ['sat', 'lander', 'astro'],
    icon: () => body(4),
    draw(W, H, t, [a, b, c, d]) { // bay men theo rìa Mặt Trăng, Trái Đất ở xa
      wash(W, H, a, b); twinkle(W, H); const s = vary(1) < .5 ? -1 : 1, R = 980, cx = mid() + s * (R + 205), cy = H * .52;
      at(mid() - s * Math.min(300, mid() - 120) * (.5 + vary(3) * .5), 190 + vary(4) * 130, 1.25, () => { g.globalAlpha = .25; el(0, 0, 70, 70, '#8fd0ff'); g.globalAlpha = 1; body(8); });
      el(cx, cy, R + 16, R + 16, '#ffffff1c'); el(cx, cy, R, R, c); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); el(cx + s * 60, cy, R, R, d);
      drift(.5, 84, H, (j, y) => { const x = mid() + s * (215 + vary(j * 3) ** 1.4 * 620), r = 14 + vary(j + 7) * 34; el(x, y, r, r * .72, mix(c, '#6b6480', .25)); el(x + 3, y + 4, r * .82, r * .56, mix(c, '#6b6480', .42)); });
      drift(.5, 760, H, (j, y) => at(mid() + s * 330, y, .95, () => { for (const [x, r] of [[-44, 30], [0, 44], [48, 28]]) { g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(x, 0, r, Math.PI, TAU); g.fill(); g.fillStyle = '#58c7ff'; g.beginPath(); g.arc(x, 0, r * .5, Math.PI, TAU); g.fill(); } box(-84, -4, 168, 10, 5, '#8b96c2'); line('#fff', 4, 84, 0, 84, -62); poly('#f0433a', 84, -62, 84, -40, 116, -51); })); // căn cứ trên Mặt Trăng
      g.restore();
    },
  },
  mars: {
    far: true, tones: [['#c9683f', '#eeb083', '#a8482c', '#7d2f1f'], ['#5d567e', '#d99a72', '#8a4a44', '#5f2f38'], ['#a8402c', '#e08a4e', '#7f2c20', '#571b18']], foes: ['rock', 'dust'], moves: ['wings', 'wave', 'up', 'clap', 'jump'], photos: ['rover', 'mheli', 'martian'],
    icon: () => body(5),
    draw(W, H, t, [a, b, c, d]) { // bay thấp dọc một hẻm núi, nhìn từ trên xuống
      wash(W, H, a, b); const o = players[0].disp * 100 * .62 + t * 7, dark = mix(a, '#4a1a10', .3);
      g.globalAlpha = .3; drift(.62, 74, H, (j, y) => { const x = W * vary(j * 3), w = 70 + vary(j) * 120; line(dark, 7, x - w, y, x, y - 34, x + w, y + 6); });
      drift(.62, 290, H, (j, y) => { const x = W * (.1 + vary(j * 13) * .8), r = 26 + vary(j + 3) * 44; g.globalAlpha = .4; el(x, y, r, r * .62, dark); g.globalAlpha = .5; el(x + 4, y + 5, r * .78, r * .46, mix(a, '#4a1a10', .5)); });
      drift(.62, 1350, H, (j, y) => { const x = mid() + (vary(j) < .5 ? -1 : 1) * 190; g.globalAlpha = .75; for (const [r, q] of [[150, mix(a, '#4a1a10', .2)], [112, mix(a, '#4a1a10', .36)], [70, '#5b1f16'], [46, '#ff8a2c'], [28, '#ffd23f']]) el(x, y, r, r * .6, q); }); g.globalAlpha = 1; // núi lửa khổng lồ
      for (const s of [-1, 1]) { const x0 = mid() + s * Math.min(400, mid() - 46), wall = (dx, q) => { g.fillStyle = q; g.beginPath(); g.moveTo(s < 0 ? -20 : W + 20, -20); for (let y = -20; y <= H + 30; y += 30) { const v = (y - o) * .0075 + vary(s + 3) * 9; g.lineTo(x0 + s * dx + Math.sin(v) * 46 + Math.sin(v * 2.7) * 20, y); } g.lineTo(s < 0 ? -20 : W + 20, H + 30); g.fill(); }; g.globalAlpha = .3; wall(-26, '#2b0d0a'); g.globalAlpha = 1; wall(0, d); wall(26, c); wall(66, mix(c, b, .35)); }
      g.globalAlpha = .3; drift(1.5, 210, H, (j, y) => line('#ffe0c0', 5, W * vary(j * 9), y, W * vary(j * 9) + 8, y + 90)); g.globalAlpha = 1;
    },
  },
  ring: {
    far: true, tones: [['#1d1238', '#6a4252', '#f7dc9c'], ['#0b1440', '#4f5a92', '#cfe0ff'], ['#23122e', '#a8643f', '#ffe0a0']], foes: ['ice', 'ice', 'rock'], moves: ['wings', 'wave', 'up', 'clap', 'jump'], photos: ['probe', 'comet', 'ufo'],
    icon: () => body(7),
    draw(W, H, t, [a, b, c]) {
      wash(W, H, a, b); twinkle(W, H); const s = vary(1) < .5 ? -1 : 1, y0 = 180 + vary(3) * 110;
      at(mid() + s * 130, y0, 3.1 + vary(5) * .7, () => body(7));
      for (const [r, w, k] of [[1, 60, .13], [.86, 26, .2], [.76, 44, .11]]) { g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(mid(), H * 1.28, W * 1.05 * r, H * .95 * r, s * .16, Math.PI, TAU); g.stroke(); } g.globalAlpha = 1; // đang bay ngay trong vành đai
      drift(.5, 34, H, (j, y) => { const r = 2.5 + vary(j + 2) * 7; at(W * vary(j * 7), y, 1, () => { g.globalAlpha = .35 + vary(j + 4) * .4; poly(j & 1 ? '#e6f6ff' : c, -r, 0, -r * .2, -r * .8, r, -r * .2, r * .5, r * .8); g.globalAlpha = 1; }, t * (vary(j) - .5) + j); });
    },
  },
  nebula: {
    far: true, tones: [['#140a3a', '#4a1f6e', '#ff6fb8', '#5fa8ff', '#ffb35f'], ['#04183c', '#0f4a6e', '#4fe0d0', '#8f7bff', '#ff8fc0'], ['#2a0a34', '#7a2a50', '#ffb04f', '#ff5f8f', '#8f9bff']], foes: ['rock', 'rock', 'ice'], moves: ['wings', 'wave', 'up', 'clap', 'jump'], photos: ['scope', 'galaxy', 'hole'],
    icon: t => { g.save(); g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.clip(); el(0, 0, 60, 60, '#3a1a6e'); el(-28, -22, 44, 30, '#ff6fb8aa', .4); el(26, 24, 46, 30, '#5fa8ffaa', .4); el(10, -14, 30, 18, '#ffb35faa', .4); g.restore(); at(0, 0, .72, () => spiral(t, '#ffe3f4', '#ffd23f')); },
    draw(W, H, t, c) {
      wash(W, H, c[0], c[1]); drift(.14, 170, H, (j, y) => { const k = ((j % 3) + 3) % 3; at(W * vary(j * 3), y, 1.1 + vary(j) * .7, () => { g.scale(1, .68); sprite('tinh vân' + c[2 + k], 250, 250, () => glow(250, c[2 + k])); }, vary(j + 8) * 2 - 1); });
      twinkle(W, H); drift(.24, 620, H, (j, y) => at(W * (.1 + vary(j * 5) * .8), y, 1 + vary(j) * .8, () => { g.globalAlpha = .6; sprite('thiên hà' + (j & 1), 70, 70, () => spiral(1 + (j & 1), j & 1 ? '#bfe0ff' : '#ffd0ea', '#fff')); g.globalAlpha = 1; }, vary(j + 1) * 3));
      drift(.4, 96, H, (j, y) => { const r = (5 + vary(j) * 10) * (.7 + .3 * Math.sin(t * 3 + j)), x = W * vary(j * 11); g.globalAlpha = .8; poly('#fff', x, y - r * 2, x + r * .3, y - r * .3, x + r * 2, y, x + r * .3, y + r * .3, x, y + r * 2, x - r * .3, y + r * .3, x - r * 2, y, x - r * .3, y - r * .3); g.globalAlpha = 1; });
    },
  },
};

const NEST = { // nhà của sao mẹ: bầu trời đầy sao với dải ngân hà, chỗ kết thúc mọi chuyến đi
  far: true, tones: [['#081038', '#3a3f9a']],
  draw(W, H, t, [a, b]) {
    wash(W, H, a, b); g.save(); g.translate(mid(), H * .42); g.rotate(-.5); for (let i = 0; i < 9; i++) { g.save(); g.translate((i - 4) * 190, Math.sin(i * 2) * 26); g.scale(1.25, .62); const k = ['#8fa8ff', '#c9a6ff', '#ffd0ea'][i % 3]; g.globalAlpha = .5; sprite('ngân hà' + k, 170, 170, () => glow(170, k)); g.restore(); } g.globalAlpha = 1; g.restore();
    twinkle(W, H); for (let i = 0; i < 80; i++) { const q = (rnd(i) - .5) * W * 1.5, v = (rnd(i + 90) - .5) * 190 * (.4 + rnd(i + 30)); g.globalAlpha = .5 + .5 * Math.sin(t * 2.4 + i); const r = 1.4 + rnd(i + 9) * 2.4; el(mid() + q * .88 + v * .48, H * .42 - q * .48 + v * .88, r, r, i % 4 ? '#fff' : '#ffe08a'); } g.globalAlpha = 1;
  },
};
const PHOTOS = { // đúng thứ tự trong LANDS
  heli: t => { const k = Math.cos(t * 21); line('#2667c9', 12, 26, -2, 74, -14); poly('#2667c9', 66, -12, 80, -38, 86, -36, 80, -8); line('#e8ecfa', 5, 78 + Math.cos(t * 25) * 12, -22 + Math.sin(t * 25) * 12, 78 - Math.cos(t * 25) * 12, -22 - Math.sin(t * 25) * 12); line('#59618a', 6, -2, -32, -2, -46); line('#e8ecfa', 8, -2 - 70 * k, -47, -2 + 70 * k, -47); el(0, 4, 46, 33, '#2f8cff'); el(6, 22, 34, 12, '#1f6fd6'); el(-18, -2, 25, 22, '#c8f0ff'); froggy(-18, 8, .3); for (const x of [-18, 18]) line('#59618a', 4, x, 34, x - 2, 48); line('#59618a', 6, -38, 49, 34, 49); },
  blimp: t => { poly('#e8842c', 44, -20, 78, -44, 78, -8, 54, 0); poly('#e8842c', 44, 12, 78, 34, 78, 2, 54, -4); el(0, -6, 70, 36, '#ffc21f'); el(0, -6, 70, 13, '#f0433a'); el(-12, -24, 34, 7, '#ffffff66', -.06); at(-36, -6, .72, () => smile(1)); box(-24, 28, 50, 19, 8, '#59618a'); for (const x of [-14, 0, 14]) el(x + 1, 37, 4.5, 4.5, '#bfe9ff'); line('#fff', 4, 32, 37 - Math.sin(t * 20) * 9, 32, 37 + Math.sin(t * 20) * 9); },
  sonic: t => { g.rotate(.35); const f = 1 + Math.sin(t * 30) * .2; for (const x of [-20, 20]) poly('#ff9433', x - 6, 46, x + 6, 46, x, 46 + 26 * f); g.globalAlpha *= .6; for (const r of [0, 18]) line('#fff', 4, -46 - r * .5, -18 + r, 0, -104 + r, 46 + r * .5, -18 + r); g.globalAlpha /= .6; poly('#e3e9fb', 0, -72, 9, -34, 54, 38, 16, 44, -16, 44, -54, 38, -9, -34); poly('#fff', 0, -76, 10, -40, 11, 50, -11, 50, -10, -40); poly('#f0433a', 0, 14, 5, 54, -5, 54); el(0, -42, 5, 12, '#2f6fe0'); line('#2f6fe0', 5, -40, 30, -20, 34); line('#2f6fe0', 5, 40, 30, 20, 34); },
  biplane: t => { for (const x of [-46, 46]) { line('#8a4a12', 5, x, -32, x, 16); line('#8a4a12', 3, x * .5, -32, x, 16); } line('#2fb457', 16, -66, -34, 66, -34); line('#fff', 5, -66, -34, 66, -34); for (const s of [-1, 1]) { line('#59618a', 6, s * 12, 24, s * 20, 42); el(s * 21, 44, 10, 10, '#2a2f52'); } line('#1f8a42', 16, -66, 16, 66, 16); froggy(0, -26, .36); line('#59618a', 7, -14, -38, 14, -38); for (const s of [-1, 1]) el(s * 9, -38, 8, 8, '#bfe9ff'); el(0, 2, 27, 27, '#ffc21f'); el(0, 2, 19, 19, '#c98a00'); const a = t * 19; line('#8a4a12', 8, Math.cos(a) * 40, 2 + Math.sin(a) * 40, -Math.cos(a) * 40, 2 - Math.sin(a) * 40); el(0, 2, 7, 7, '#f0433a'); },
  liner: () => { poly('#2447d8', 36, -10, 62, -46, 78, -46, 66, 0); poly('#8b96c2', -2, 4, 24, 4, 6, -26, -6, -26); box(-72, -14, 138, 31, 15, '#fff'); g.save(); g.beginPath(); g.roundRect(-72, -14, 138, 31, 15); g.clip(); g.fillStyle = '#2447d8'; g.fillRect(-72, 8, 138, 12); g.restore(); poly('#86b6ff', -70, -4, -52, -10, -52, -1); for (let i = 0; i < 9; i++) el(-40 + i * 10.5, -2, 3, 3.6, '#ffb300'); poly('#c9d2ea', -12, 8, 20, 8, 46, 42, 30, 42); box(-8, 22, 26, 13, 6, '#59618a'); },
  meteor: t => { g.rotate(.6); const k = Math.sin(t * 9) * 8; for (const [w, l, c] of [[24, 96, '#ff9433'], [16, 78 + k, '#ffd23f'], [8, 54, '#fff7cf']]) poly(c, -w, 22, 0, 22 - l - 14, w, 22); el(0, 26, 25, 25, '#ff9433'); el(0, 28, 18, 18, '#fff3c4'); at(0, 27, .5, () => smile(1)); },
  sat: t => at(0, 4, .92, () => DECOR.sat(t)),
  lander: () => { hill('#e0d8bc', '#b3aa8a'); for (const s of [-1, 1]) { line('#c9d2ea', 6, s * 24, 10, s * 48, 44); el(s * 50, 46, 11, 5, '#8b96c2'); line('#c9d2ea', 4, s * 14, 22, s * 40, 34); } poly('#59618a', -10, 20, 10, 20, 16, 34, -16, 34); box(-34, -10, 68, 32, 7, '#ffc21f'); line('#c98a00', 3, -34, 4, 34, 4); poly('#e8ecfa', -28, -10, -34, -32, -18, -52, 18, -52, 34, -32, 28, -10); el(-12, -32, 9, 9, '#2f6fe0'); el(12, -32, 9, 9, '#2f6fe0'); line('#e8ecfa', 4, 10, -52, 16, -68); el(17, -70, 5, 5, '#f0433a'); },
  astro: t => at(0, 56 + Math.sin(t * 2) * 5, .42, () => suit({c: '#ff9433', d: '#b8600f'}, null, POSES.wave(t), t)),
  rover: t => { hill('#d9703f', '#9c4426'); box(-50, 2, 92, 20, 6, '#e8ecfa'); box(-42, -10, 66, 13, 3, '#2f6fe0'); for (const x of [-30, -12, 6]) { g.fillStyle = '#86b6ff'; g.fillRect(x, -10, 2, 13); } line('#e8ecfa', 6, 32, 4, 32, -36); box(14, -54, 38, 20, 6, '#e8ecfa'); el(26, -44, 6, 6, '#141a45'); el(41, -44, 6, 6, '#141a45'); el(27.5, -46, 2, 2, '#fff'); el(42.5, -46, 2, 2, '#fff'); for (const x of [-36, -2, 32]) { el(x, 34, 14, 14, '#2a2f52'); el(x, 34, 6, 6, '#c9d2ea'); line('#c9d2ea', 3, x, 34, x + Math.cos(t * 4) * 11, 34 + Math.sin(t * 4) * 11); } },
  mheli: t => { for (const [y, d] of [[-34, 1], [-22, -1]]) { const k = Math.cos(t * 23 * d + d); line('#59618a', 8, -64 * k, y, 64 * k, y); } line('#c9d2ea', 5, 0, 4, 0, -48); box(-16, -56, 32, 9, 3, '#2f6fe0'); for (const s of [-1, 1]) { line('#c9d2ea', 4, s * 12, 22, s * 42, 48); el(s * 43, 49, 6, 4, '#8b96c2'); } box(-21, -8, 42, 36, 7, '#e8b04a'); at(0, 10, .62, () => smile(1)); },
  martian: t => { hill('#d9703f', '#9c4426'); const w = Math.sin(t * 7) * 12; for (const s of [-1, 1]) { line('#5fae3f', 5, s * 12, -48, s * 22, -68); el(s * 23, -71, 7, 7, '#ffd23f'); el(s * 14, 48, 14, 8, '#5fae3f'); } line('#7fd45b', 13, -26, 12, -48, 14, -54, -4 - w); line('#7fd45b', 13, 26, 12, 44, 24, 46, 36); el(0, 22, 28, 28, '#7fd45b'); el(0, -22, 40, 32, '#7fd45b'); el(0, 26, 16, 17, '#b9f09a'); for (const [x, r] of [[-22, 9], [0, 12], [22, 9]]) { el(x, -26, r, r + 1, '#fff'); el(x, -25, r * .55, r * .62, '#16352b'); el(x + 2, -28, 2, 2, '#fff'); } line('#16352b', 4, -10, -5, 0, 4, 10, -5); },
  probe: () => { g.rotate(-.35); line('#c9d2ea', 5, 0, 10, 72, 26); line('#c9d2ea', 5, 0, 10, -66, 34); box(-78, 26, 26, 16, 5, '#59618a'); el(73, 26, 6, 6, '#f0433a'); poly('#ffc21f', -24, 0, 24, 0, 18, 40, -18, 40); line('#c98a00', 3, -20, 14, 20, 14); line('#c98a00', 3, -19, 27, 19, 27); el(0, -8, 50, 20, '#c9d2ea'); el(0, -12, 48, 18, '#fff'); el(0, -10, 34, 11, '#dfe5fb'); for (const s of [-1, 1]) line('#8b96c2', 3, s * 28, -14, 0, -42); el(0, -43, 6, 6, '#f0433a'); },
  comet: t => at(-38, 24, .98, () => DECOR.comet(t)),
  ufo: t => DECOR.ufo(t),
  scope: t => { g.rotate(-.42 + Math.sin(t * .6) * .06); for (const s of [-1, 1]) { line('#c9d2ea', 5, 0, 0, 0, s * 30); box(-26, s > 0 ? 28 : -56, 54, 28, 4, '#2f6fe0'); g.fillStyle = '#86b6ff'; for (const x of [-9, 8]) g.fillRect(x, s > 0 ? 28 : -56, 2, 28); } box(-40, -21, 74, 42, 8, '#dfe5fb'); box(-64, -15, 30, 30, 6, '#8b96c2'); line('#c9d2ea', 6, 34, -20, 60, -38); el(34, 0, 8, 21, '#59618a'); el(36, 0, 5, 15, '#9fe0ff'); line('#8b96c2', 3, -20, -21, -20, 21); line('#8b96c2', 3, 10, -21, 10, 21); },
  galaxy: t => spiral(t * 2, '#c9a6ff', '#ffd23f'),
  hole: t => { const disc = (a, b) => { for (const [r, w, c] of [[66, 10, '#ff8a2c'], [54, 9, '#ffd23f'], [45, 5, '#fff3c4']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 0, r, r * .3, -.25 + Math.sin(t) * .04, a, b); g.stroke(); } }; g.globalAlpha *= .4; el(0, 0, 56, 56, '#ff8a2c'); g.globalAlpha /= .4; el(0, 0, 45, 45, '#ffd9a0'); disc(Math.PI, TAU); el(0, 0, 40, 40, '#0a0618'); at(0, -6, .85, () => smile(1, '#ffd9a0')); disc(0, Math.PI); },
};
const landOf = id => Object.keys(LANDS).find(k => LANDS[k].photos.includes(id)), rare = id => LANDS[landOf(id)].photos[2] === id;

/* Sao nhí bị lạc và sao mẹ */
const BABY = ['#ff9fce', '#8fe3b4', '#9fc6ff', '#ffc07a'];
const babyStar = (n, t) => { g.globalAlpha *= .35; el(0, 0, 40, 40, BABY[n % 4]); g.globalAlpha /= .35; star(0, 0, 25, BABY[n % 4], Math.sin(t * 3 + n) * .16); at(0, 3, .55, () => smile(1)); };
function motherStar(t) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .15; g.globalAlpha = .28; poly('#ffe9a0', Math.cos(a - .1) * 70, Math.sin(a - .1) * 70, Math.cos(a) * (136 + Math.sin(t * 2 + i) * 12), Math.sin(a) * (136 + Math.sin(t * 2 + i) * 12), Math.cos(a + .1) * 70, Math.sin(a + .1) * 70); } g.globalAlpha = .3; el(0, 0, 102, 102, '#fff0b0'); g.globalAlpha = 1;
  star(0, 0, 74, '#e8a500'); star(0, 0, 68, '#ffd23f', Math.sin(t * 1.4) * .04); at(0, 4, 1.5, () => { smile(1); for (const s of [-1, 1]) for (const q of [0, 1]) line('#141a45', 2.6, s * (19 + q * 3), -11 + q * 3, s * (24 + q * 4), -15 + q * 4); });
  at(0, -66, 1, () => { for (const s of [-1, 1]) { el(s * 17, 0, 16, 11, '#f0433a', s * .4); el(s * 17, 0, 7, 5, '#ff8f86', s * .4); } el(0, 0, 8, 8, '#ab211a'); });
}

/* Vật cản riêng của Thám hiểm */
Object.assign(ITEM, {
  ice: t => { g.rotate(t * .4); poly('#9fd4f5', -44, 4, -22, -38, 18, -44, 46, -10, 34, 34, -10, 44); poly('#d9f2ff', -44, 4, -22, -38, 4, -4); poly('#fff', -22, -38, 18, -44, 4, -4); poly('#bfe6fb', 4, -4, 46, -10, 34, 34); g.rotate(-t * .4); for (const s of [-1, 1]) { el(s * 13, 0, 5.5, 7, '#141a45'); line('#3f78a0', 4, s * 22, -13, s * 8, -8); } line('#141a45', 4, -8, 17, 0, 12, 8, 17); },
  dust: t => { for (let i = 0; i < 6; i++) el(Math.sin(t * 6 + i) * (3 + i), -40 + i * 17, 52 - i * 6.5, 16, '#6b2c18'); for (let i = 0; i < 6; i++) { const w = 46 - i * 6.5, y = -40 + i * 17; el(Math.sin(t * 6 + i) * (3 + i), y, w, 11, i & 1 ? '#ffe9d0' : '#f2bd92'); } for (const s of [-1, 1]) { el(s * 13, -22, 7, 8, '#fff'); el(s * 12, -21, 3.6, 4.6, '#141a45'); line('#7d3a1f', 4, s * 23, -35, s * 8, -30); } },
});
