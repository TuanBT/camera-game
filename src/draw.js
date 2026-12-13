/* ───── Cầm bút vẽ: hai kiểu chơi nữa của game Hái sao, dùng chung khung camera và bàn tay với catch.js ─────
   draw: nối các ngôi sao theo số thành hình. free: bảng vẽ ảo, nằm ở paint.js. Cuối file là chỗ treo tranh cuối ván. */
const PICS = { // pts: các điểm nối theo thứ tự, trong khung từ -1 đến 1, tối đa 10 điểm vì giọng đọc có số tới 10; art: chi tiết hiện ra khi nối xong
  kite: {c: '#ff6b5e', pts: [[0, -1], [.65, -.3], [0, .62], [-.65, -.3]], art: () => { poly('#ffd23f', 0, -1, .65, -.3, 0, -.3); poly('#ffd23f', 0, .62, -.65, -.3, 0, -.3); line('#8f2f28', .03, 0, -1, 0, .62); line('#8f2f28', .03, -.65, -.3, .65, -.3); line('#2f8cff', .04, 0, .62, .34, .8, .1, 1.02); for (const [x, y] of [[.18, .76], [.2, .93]]) poly('#2f8cff', x - .1, y - .07, x - .1, y + .07, x, y, x + .1, y + .07, x + .1, y - .07, x, y); }},
  house: {c: '#ffe0a3', pts: [[-.7, -.15], [0, -.95], [.7, -.15], [.7, .85], [-.7, .85]], art: () => { poly('#e5483b', -.86, -.1, 0, -1.04, .86, -.1); box(-.16, .25, .34, .6, .04, '#8a5a34'); el(.1, .56, .03, .03, '#ffd23f'); for (const x of [-.54, .28]) { box(x, .16, .28, .28, .03, '#7fd3ff'); line('#fff', .03, x + .14, .16, x + .14, .44); line('#fff', .03, x, .3, x + .28, .3); } face(0, -.38, .55); }},
  star: {c: '#ffc21f', pts: [0, 2, 4, 1, 3].map(k => [Math.sin(k * TAU / 5), -Math.cos(k * TAU / 5)]), art: () => { star(0, 0, 1, '#ffc21f'); star(0, 0, .74, '#ffd95e'); face(0, .02, .95); }},
  boat: {c: '#ffffff', pts: [[0, -1], [.58, .22], [.95, .22], [.55, .85], [-.55, .85], [-.95, .22], [-.04, .22]], art: () => { poly('#ff6b5e', 0, -1, .58, .22, -.04, .22); poly('#b5713d', -.95, .22, .95, .22, .55, .85, -.55, .85); line('#fff', .05, -.74, .42, .74, .42); line('#6b4632', .05, -.04, .22, 0, -1); for (const x of [-.75, -.25, .25, .75]) line('#2f8cff', .07, x - .25, .95, x, .84, x + .25, .95); face(0, .6, .5); }},
  crown: {c: '#ffc21f', pts: [[-.8, .7], [-.95, -.5], [-.42, .05], [0, -.8], [.42, .05], [.95, -.5], [.8, .7]], art: () => { box(-.82, .42, 1.64, .28, .06, '#f09a1a'); for (const [x, y, c] of [[-.95, -.5, '#f0433a'], [0, -.8, '#2f8cff'], [.95, -.5, '#f0433a'], [-.45, .56, '#2fb457'], [0, .56, '#f0433a'], [.45, .56, '#2fb457']]) el(x, y, .1, .1, c); face(0, .16, .6); }},
  tree: {c: '#2fa555', pts: [[0, -1], [.46, -.3], [.24, -.3], [.78, .58], [-.78, .58], [-.24, -.3], [-.46, -.3]], art: () => { box(-.14, .58, .28, .3, .03, '#8a5a34'); star(0, -1, .2, '#ffd23f'); for (const [x, y, c] of [[-.16, -.5, '#f0433a'], [.14, -.36, '#ffd23f'], [-.4, .36, '#2f8cff'], [.44, .38, '#f0433a'], [-.06, -.1, '#ff9cc8'], [.02, .46, '#ffd23f']]) el(x, y, .07, .07, c); face(0, .18, .55); }},
  heart: {c: '#f0476a', pts: [[0, -.4], [.4, -.8], [.88, -.55], [.88, 0], [0, .88], [-.88, 0], [-.88, -.55], [-.4, -.8]], art: () => { el(-.5, -.42, .16, .09, '#ff9db2', -.6); face(0, 0, .9); }},
  cat: {c: '#ff9f43', pts: [[-.75, -.9], [-.3, -.5], [.3, -.5], [.75, -.9], [.9, .2], [.6, .84], [-.6, .84], [-.9, .2]], art: () => { poly('#ffc9d6', -.66, -.66, -.4, -.4, -.68, -.3); poly('#ffc9d6', .66, -.66, .4, -.4, .68, -.3); for (const s of [-1, 1]) { el(s * .34, -.02, .12, .15, '#fff'); el(s * .32, .01, .07, .1, '#23302b'); for (const y of [.26, .38]) line('#7a4413', .025, s * .36, y, s * .84, y - .06 + (y - .26)); } poly('#f0476a', -.07, .2, .07, .2, 0, .29); line('#7a4413', .035, 0, .29, -.1, .46, -.22, .36); line('#7a4413', .035, 0, .29, .1, .46, .22, .36); }},
  car: {c: '#2f8cff', pts: [[-.95, .35], [-.9, -.1], [-.5, -.16], [-.25, -.62], [.35, -.62], [.6, -.16], [.92, -.06], [.95, .35]], art: () => { poly('#cdeeff', -.36, -.16, -.18, -.5, .02, -.5, .02, -.16); poly('#cdeeff', .1, -.16, .1, -.5, .3, -.5, .46, -.16); el(.9, .08, .06, .08, '#ffd23f'); el(-.9, .1, .04, .07, '#f0433a'); for (const x of [-.52, .52]) { el(x, .38, .23, .23, '#2b2f45'); el(x, .38, .1, .1, '#dfe5fb'); } }},
  fish: {c: '#ff8a3c', pts: [[-.95, 0], [-.45, -.5], [.15, -.5], [.5, -.12], [.95, -.5], [.95, .5], [.5, .12], [.15, .5], [-.45, .5]], art: () => { line('#fff', .13, -.2, -.42, -.06, 0, -.2, .42); line('#fff', .13, .2, -.36, .32, 0, .2, .36); el(-.55, -.12, .12, .13, '#fff'); el(-.58, -.1, .06, .07, '#23302b'); line('#8f3a12', .04, -.86, .13, -.76, .2, -.66, .14); poly('#ffb066', -.12, .1, .12, .02, .1, .28); }},
  rocket: {c: '#f4f6ff', pts: [[0, -1], [.35, -.5], [.35, .35], [.75, .85], [.25, .7], [-.25, .7], [-.75, .85], [-.35, .35], [-.35, -.5]], art: () => { poly('#f0433a', 0, -1, .35, -.5, -.35, -.5); poly('#f0433a', .35, .35, .75, .85, .25, .7); poly('#f0433a', -.35, .35, -.75, .85, -.25, .7); el(0, -.12, .23, .23, '#2447d8'); el(0, -.12, .17, .17, '#9fe0ff'); line('#f0433a', .07, -.32, .4, .32, .4); poly('#ffc21f', -.2, .72, .2, .72, 0, 1.06); poly('#ff8a3c', -.1, .72, .1, .72, 0, .92); }},
  plane: {c: '#58b7ff', pts: [[0, -1], [.2, -.3], [.95, .2], [.2, .26], [.56, .9], [-.56, .9], [-.2, .26], [-.95, .2], [-.2, -.3]], art: () => { poly('#f0433a', .2, .26, .56, .9, -.56, .9, -.2, .26, 0, .62); el(0, -.52, .11, .17, '#fff'); for (const s of [-1, 1]) { el(s * .5, .02, .08, .13, '#2447d8'); el(s * .72, .13, .05, .05, '#ffd23f'); } face(0, 0, .42); }},
};
const face = (x, y, k) => at(x, y, k / 46, () => smile(1));
const pencil = () => CATCH && (opts.pick === 'draw' || opts.pick === 'free'), FREE = () => CATCH && opts.pick === 'free';
const album = [];

function drawBegin() {
  album.length = 0; if (FREE()) return; // vẽ tự do: xem paint.js
  const tiers = [[], [], []]; for (const id of mixUp(Object.keys(PICS))) tiers[PICS[id].pts.length < 6 ? 0 : PICS[id].pts.length < 9 ? 1 : 2].push(id); // hình ít điểm trước, nhiều điểm sau
  const got = []; for (let i = 0; got.length < Math.min(run.goal, 12); i++) if (tiers[i % 3].length) got.push(tiers[i % 3].shift()); goal.list = got.sort((a, b) => PICS[a].pts.length - PICS[b].pts.length);
}
function drawNext() {
  if (goal.round >= run.goal) return arrive();
  const id = FREE() ? 'free' : goal.list[goal.round % goal.list.length]; Object.assign(goal, {what: id, at: time, until: 1e9, done: 0, first: 0}); goal.round++; sfx.beep(0);
  if (FREE()) return paintNext();
  for (const p of players) { const h = p.hd; Object.assign(h, {good: 0, key: false, k: 0, step: time, R: 0}); placePic(p); }
}
function placePic(p) { // hình nằm quanh người, vừa tầm với
  const h = p.hd, W = ratio(), near = players.filter(q => q !== p).map(q => Math.abs(q.hd.c[0] - h.c[0])), R = h.R || clamp(Math.min(stream ? 1.42 * h.S : .34, Math.min(9, ...near) / 2 - .1 * h.S), .12, .42), top = h.c[1] - .18 * h.S; // đủ to để các ngôi sao nằm xa thân người: tay che trước ngực thì máy khó thấy
  h.R = R; h.ax = clamp(h.c[0], R + .07, W - R - .07); h.ay = clamp(stream ? top : .5, R + .08, 1 - R - .08);
}
const dot = (p, i) => { const [x, y] = PICS[goal.what].pts[i], h = p.hd; return [h.ax + x * h.R, h.ay + y * h.R]; };
const hands = p => [...(stream && here(p, 500) ? p.hd.hands : [{on: false}, {on: false}]), {...mouse, on: mouse.x > -1 && p === players[0]}];

function drawPlay(dt) {
  if (goal.done) { if (time > goal.done && (!talking() || time > goal.done + 2.5)) drawNext(); return; }
  if (FREE()) return paintStep(dt);
  const n = PICS[goal.what].pts.length;
  for (const p of players) {
    const h = p.hd; if (h.good) continue;
    const off = h.c[0] - h.ax, slack = .9 * h.S; if (stream && Math.abs(off) > slack) h.ax = clamp(h.ax + (off - Math.sign(off) * slack) * Math.min(1, dt * 2), h.R + .07, ratio() - h.R - .07); // bé đi sang bên thì hình trôi theo
    const [x, y] = dot(p, h.k), slow = clamp((time - h.step - 8) / 10, 0, 1), reach = inkR(p) * (1 + slow * .5) + h.S * (.2 + slow * .25), hs = hands(p); // lâu quá chưa với tới thì ngôi sao to dần cho dễ chạm
    const far = hs.map(m => m.on ? Math.hypot(m.x - x, m.y - y) : 9), best = far.indexOf(Math.min(...far)); if (!hs[h.pen || 0].on || far[best] < far[h.pen || 0] - .5 * h.S) h.pen = best; // bút nằm ở tay gần ngôi sao hơn
    if (!(h.key || (far[best] < reach && time - h.step > .18))) continue;
    h.key = false; h.k++; h.step = lastJump = nagAt = time; sfx.star(h.k); sparkle(x, y, 10); if (solo()) say(() => String(h.k), 2); if (solo()) p.alt = goal.round - 1 + h.k / n;
    if (h.k < n) continue;
    h.good = time; const quick = !goal.first || time - goal.first < .35, pts = solo() ? 1 : quick ? 2 : 1; if (!goal.first) { goal.first = time; goal.until = time + 12; }
    p.pts += pts; if (solo()) tally(p.pts); else { p.alt += pts / 2; word(p, '+' + pts, pts > 1 ? '#ffe27a' : '#9dffb9'); } sfx.great(); for (let i = 0; i < n; i++) sparkle(...dot(p, i), 5);
  }
  if (players.every(p => p.hd.good) || time > goal.until) { album.push({id: goal.what}); goal.done = time + 2.2; sfx.win(); say(l => LANG[l].d_pic(LANG[l]['o_' + goal.what]), 3, 'f_done'); if (!solo()) callLeader(); }
}
const inkR = p => clamp(p.hd.S * .3, .036, .056);
const tally = n => { const c = $('count'); c.textContent = n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); };
const sparkle = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 190; bits.push({x: toX(x), y: toY(y), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 + Math.random() * 6, c: pick(['#ffc21f', '#fff', '#7fe0a0', '#ff7db0']), t: .6, g: 160, star: i % 2}); } };

function drawGuide() {
  if (FREE()) return paintGuide(); const back = players.some(p => p.near) ? T('back') : '';
  if (goal.done) tell(T('d_pic', T('o_' + goal.what))); else tell(solo() ? T('d_touch', players[0].hd.k + 1) : T('d_tip'), back);
}

/* ───── Vẽ ───── */
function drawPic(id, x, y, R, lit = 1) { // hình đã nối xong, có màu
  const q = PICS[id], path = () => { g.beginPath(); for (const p of q.pts) g.lineTo(...p); g.closePath(); };
  at(x, y, R, () => { g.lineJoin = 'round'; path(); g.lineWidth = .16; g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = lit; g.fillStyle = q.c; g.fill(); g.lineWidth = .05; g.strokeStyle = mix(q.c.length > 7 ? '#888888' : q.c, '#141a45', .45); g.stroke(); q.art(); g.globalAlpha = 1; });
}
function penAt(x, y, k, c, left) { at(x, y, k, () => { // đầu bút ở (0, 0), thân bút chếch xuống phía tay cầm
  g.rotate(left ? .65 : -.65); box(-14, 24, 28, 92, 5, '#fff'); poly('#fff', -14, 27, 0, -5, 14, 27); box(-10, 28, 20, 66, 2, c); box(-10, 28, 7, 66, 2, '#ffffff55'); box(-10, 94, 20, 8, 1, '#c9d2ea'); box(-10, 101, 20, 12, 5, '#ff9cb4'); poly('#f3cf9c', -10, 29, 0, 2, 10, 29); poly(c, -4, 12, 0, 0, 4, 12); }); }
function inkDraw(p, s) { // phần bút và nét vẽ của một người, gọi từ catchDraw
  const h = p.hd, k = s.h; if (state !== 'play' || !goal.what) return;
  const q = PICS[goal.what], n = q.pts.length, P = i => { const [x, y] = dot(p, i); return [toX(x), toY(y)]; }, ink = solo() ? '#ff5a8a' : p.c, stroke = (a, b, f = 1) => { const e = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; line('#fff', 19, ...a, ...e); line(ink, 11, ...a, ...e); };
  if (h.good) { const f = time - h.good, b = 1 + Math.exp(-f * 4) * Math.sin(f * 14) * .16; if (f < .35) { for (let i = 1; i < n; i++) stroke(P(i - 1), P(i)); stroke(P(n - 1), P(0), f / .35); } else drawPic(goal.what, toX(h.ax), toY(h.ay), h.R * k * b); return; }
  const r = inkR(p) * k, next = P(h.k), hs = hands(p), m = hs[h.pen || 0];
  if (h.k) { const a = P(h.k - 1); for (let i = 0; i < 7; i++) { const f = (i + (time * 1.3) % 1) / 7; el(lerp(a[0], next[0], f), lerp(a[1], next[1], f), 4.5, 4.5, '#fff27a'); } } // chấm chạy chỉ đường tới ngôi sao kế tiếp
  for (let i = 1; i < h.k; i++) stroke(P(i - 1), P(i)); if (h.k && m && m.on) stroke(P(h.k - 1), [toX(m.x), toY(m.y)]);
  for (let i = n; i--;) { const [x, y] = P(i); if (i < h.k) { el(x, y, r * .5, r * .5, '#fff'); el(x, y, r * .34, r * .34, ink); continue; }
    const on = i === h.k, z = on ? r * (1.3 + Math.sin(time * 6) * .12 + clamp((time - h.step - 8) / 10, 0, 1) * .5) : r * .82; g.globalAlpha = on ? 1 : .72; if (on) { g.globalAlpha = .4; el(x, y, z * 1.55, z * 1.55, '#fff'); g.globalAlpha = 1; } star(x, y, z * 1.16, '#fff'); star(x, y, z, on ? '#ffc21f' : '#b9c4ec'); text(String(i + 1), x, y + z * .4, z * 1.08, '#141a45', '#fff'); g.globalAlpha = 1; }
  if (m && m.on) penAt(toX(m.x), toY(m.y), clamp(h.S * k / 130, .6, 1.15), ink, (h.pen || 0) === 0);
}
function galleryDraw(W) { // cuối ván: treo các bức tranh lên dây
  if (!album.length || (!solo() && !FREE())) return; const show = album.slice(-12), n = show.length, rows = n > 6 ? 2 : 1, cols = Math.ceil(n / rows), w = Math.min(rows > 1 ? 168 : 224, (W - (rows > 1 ? 280 : 120)) / cols - 18), h = w * .72, y0 = 206;
  for (let r = 0; r < rows; r++) { const list = show.slice(r * cols, (r + 1) * cols), y = y0 + r * (h + 34), x0 = W / 2 - (list.length - 1) / 2 * (w + 18); line('#ffffffa0', 4, 0, y - 12, W / 2, y + 10, W, y - 12);
    list.forEach((a, i) => { const x = x0 + i * (w + 18) + (r && solo() ? (i < list.length / 2 ? -76 : 76) : 0); at(x, y, 1, /* hàng dưới chừa chỗ cho tên lửa */ () => { box(-w / 2, 0, w, h, 8, '#fff'); if (a.page) { const k = Math.min((w - 12) / a.page.width, (h - 12) / a.page.height); g.drawImage(a.page, -a.page.width * k / 2, h / 2 - a.page.height * k / 2, a.page.width * k, a.page.height * k); } else { box(-w / 2 + 6, 6, w - 12, h - 12, 5, '#d8efff'); drawPic(a.id, 0, h / 2, h * .38); } box(-6, -12, 12, 24, 3, '#ffc21f'); }, Math.sin(time * 1.6 + i + r) * .025); }); }
}
