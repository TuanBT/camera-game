/* ───── Làm theo phi hành gia: nhìn nhân vật rồi bắt chước động tác ─────
   Đoạn này được build.mjs chèn vào game.js, dùng chung người chơi, camera, giọng đọc và hình vẽ. */
const SETS = { // k: nơi tập; sec: thời gian chờ mỗi động tác
  easy: {k: 4, sec: 15, list: ['up', 'wings', 'squat', 'jump', 'head', 'clap', 'wave', 'nose']},
  mid: {k: 5, sec: 12, list: ['up', 'wings', 'squat', 'jump', 'head', 'clap', 'wave', 'nose', 'hips', 'tilt', 'freeze']},
  hard: {k: 7, sec: 9, list: ['up', 'wings', 'squat', 'jump', 'head', 'clap', 'wave', 'nose', 'hips', 'tilt', 'freeze', 'leg', 'run']},
};
const HOLD = {freeze: 2.2, leg: 1}, TIMES = {jump: 1, clap: 3, run: 6}, LEGS = {leg: 1, run: 1}; // giữ mấy giây, hoặc làm mấy lần
const move = {id: '', at: 0, until: 0, done: 0, first: 0, again: false, queue: [], pose: null};

/* Hình nhân: gốc ở chân, đơn vị vẽ. e, h: khuỷu tay và bàn tay [ra ngoài, lên xuống]; f: bàn chân; low: ngồi thấp; lift: rời đất; rot: nghiêng người */
const fig = (a = {}) => ({e: [[62, -122], [62, -122]], h: [[58, -86], [58, -86]], f: [[24, 0], [24, 0]], low: 0, lift: 0, rot: 0, ...a});
const both = (e, h, a) => fig({e: [e, e], h: [h, h], ...a});
const POSES = {
  up: t => both([68, -208], [64 + Math.sin(t * 7) * 5, -272]),
  wings: t => both([94, -160], [142, -162 + Math.sin(t * 5) * 6]),
  squat: t => both([72, -140], [78, -100], {low: .55 + .45 * Math.min(1, Math.abs(Math.sin(t * 2.2)) * 1.6)}),
  jump: t => { const k = Math.abs(Math.sin(t * 4.4)); return both([84, -150 - k * 30], [104, -150 - k * 90], {lift: k * 74}); },
  head: () => both([98, -214], [38, -250]),
  clap: t => both([74, -126], [lerp(5, 58, Math.abs(Math.sin(t * 6))), -142]),
  wave: t => fig({e: [[62, -122], [86, -182]], h: [[58, -86], [92 + Math.sin(t * 8) * 20, -250]]}),
  nose: () => fig({e: [[62, -122], [88, -146]], h: [[58, -86], [10, -196]]}),
  hips: () => both([100, -124], [46, -96]),
  tilt: t => both([94, -160], [142, -162], {rot: Math.sin(t * 2.4) * .34}),
  freeze: () => both([60, -120], [56, -84]),
  leg: () => fig({e: [[92, -164], [92, -164]], h: [[134, -176], [134, -176]], f: [[8, 0], [34, -60]]}),
  run: t => { const k = Math.sin(t * 9), a = Math.max(0, k), b = Math.max(0, -k); return fig({e: [[76, -124], [76, -124]], h: [[70, -110 - b * 50], [70, -110 - a * 50]], f: [[22, -a * 62], [22, -b * 62]], lift: Math.abs(k) * 8}); },
};
function ease2(a, b, k) { // trộn hai dáng để cử động mềm
  for (const n of ['e', 'h', 'f']) for (const s of [0, 1]) for (const i of [0, 1]) a[n][s][i] = lerp(a[n][s][i], b[n][s][i], k);
  for (const n of ['low', 'lift', 'rot']) a[n] = lerp(a[n], b[n], k); return a;
}
function suit({c, d}, face, q, t) { // người mặc đồ du hành
  const hip = -92 + q.low * 44;
  g.save(); g.translate(0, -q.lift);
  for (const s of [0, 1]) { const m = s ? 1 : -1, [fx, fy] = q.f[s], x = m * fx, y = fy - 9; line('#e3e8fb', 31, m * 19, hip + 4, m * (fx + 10 + q.low * 46 + (fy < -8 ? 26 : 0)), (hip + y) / 2 + (fy < -8 ? -12 : 0), x, y - 8); el(x + m * 5, y, 23, 13, c); }
  g.translate(0, hip); g.rotate(q.rot); g.translate(0, 92);
  box(-37, -176, 74, 92, 24, d); // bình khí sau lưng
  box(-43, -168, 86, 86, 30, '#fff'); box(-43, -104, 86, 15, 7, c); box(-22, -150, 44, 32, 9, '#dfe5fb'); el(-10, -134, 6, 6, '#f0433a'); el(8, -134, 6, 6, '#34d058');
  const arm = s => { const m = s ? 1 : -1, [ex, ey] = q.e[s], [hx, hy] = q.h[s]; line('#fff', 27, m * 38, -152, m * ex, ey); line('#fff', 27, m * ex, ey, m * hx, hy); line(c, 27, m * lerp(ex, hx, .78), lerp(ey, hy, .78), m * lerp(ex, hx, .86), lerp(ey, hy, .86)); el(m * hx, hy, 16, 16, d); };
  const front = [0, 1].map(s => Math.hypot(q.h[s][0], q.h[s][1] + 208) < 62 || q.h[s][0] < 36); // tay đưa ra trước mặt thì vẽ đè lên mũ
  for (const s of [0, 1]) if (!front[s]) arm(s);
  line(c, 5, 0, -258, 0, -274); el(0, -278, 7, 7, '#ffc21f'); el(0, -208, 53, 52, '#fff'); el(0, -208, 47, 46, d); pilot(0, -208, 42, face, t);
  for (const s of [0, 1]) if (front[s]) arm(s);
  g.restore();
}

/* Đo dáng người thật, lấy bề rộng vai làm đơn vị, nên đứng gần hay xa đều như nhau. Hình đã lật như soi gương: 0 là bên trái màn hình */
function copyTrack(p, q, t) {
  const S = p.det.size, P = i => [(1 - q.l[i][0]) * q.a / S, q.l[i][1] / S, q.l[i][2]], pair = i => [P(i), P(i + 1)], out = (s, a, b) => (s ? 1 : -1) * (a[0] - b[0]);
  const sh = pair(3), hp = pair(5), el2 = pair(7), wr = pair(9), tip = pair(11), kn = pair(13), an = pair(15), nose = P(0), ear = [(P(1)[0] + P(2)[0]) / 2, (P(1)[1] + P(2)[1]) / 2], b = p.b;
  const mid2 = (sh[0][1] + sh[1][1]) / 2, dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
  b.h.push({t, y: mid2, pts: [nose, wr[0], wr[1]]}); while (t - b.h[0].t > 2600) b.h.shift();
  b.legs = lerp(b.legs, Math.min(kn[0][2], kn[1][2], an[0][2], an[1][2]) > .5 && Math.max(q.l[15][1], q.l[16][1]) < 1.02 ? 1 : 0, .08);
  if (b.stand === null) b.stand = b.h.map(x => x.y).sort((x, y) => x - y)[b.h.length >> 1];
  const drop = mid2 - b.stand, up = [0, 1].map(s => nose[1] - wr[s][1]), side = [0, 1].map(s => out(s, wr[s], sh[s])), el3 = [0, 1].map(s => out(s, el2[s], sh[s])), was = b.h.findLast(x => t - x.t >= 300);
  const gap = dist(wr[0], wr[1]), knee = kn[0][1] - kn[1][1], ankle = an[0][1] - an[1][1], level = (wr[1][1] - wr[0][1]) / Math.max(.5, wr[1][0] - wr[0][0]), all = f => f(0) && f(1);
  const still = was && [nose, wr[0], wr[1]].every((x, i) => dist(x, was.pts[i]) < .16);
  b.ok = {
    up: all(s => up[s] > .35 && el2[s][1] - wr[s][1] > .45),
    wings: all(s => Math.abs(wr[s][1] - sh[s][1]) < .55 && side[s] > .8),
    tilt: all(s => side[s] > .6 && Math.abs(wr[s][1] - sh[s][1]) < 1.2) && Math.abs(level) > .24,
    squat: drop > .62,
    head: all(s => Math.abs(wr[s][0] - ear[0]) < .95 && up[s] > -.15 && up[s] < 1.2 && el3[s] > side[s] + .12),
    wave: [0, 1].some(s => up[s] > -.15 && wr[1 - s][1] > sh[1 - s][1] + .35),
    nose: [0, 1].some(s => (dist(tip[s], nose) < .65 || dist(wr[s], nose) < .55) && up[s] < .25),
    hips: all(s => el3[s] > .24 && side[s] < el3[s] - .08 && wr[s][1] > sh[s][1] + .65 && wr[s][1] < hp[s][1] + .35),
    leg: Math.abs(ankle) > .4,
    freeze: still,
  };
  if (b.shut) { b.edge = Math.min(b.edge, gap); if (gap > b.edge + .2) { b.shut = false; b.edge = gap; } } // hai tay vừa tách ra
  else { b.edge = Math.max(b.edge, gap); if (gap < .8 && gap < b.edge - .2) { b.shut = true; b.edge = gap; b.claps++; } } // vừa chụm lại
  const stride = (knee + ankle) / 2; if (Math.abs(stride) > .16 && Math.sign(stride) !== b.step) { b.step = Math.sign(stride); b.steps++; } // đổi chân
  // dáng cho hình nhân có mặt của người chơi
  const K = 70, lim = (v, m) => clamp(v, -m, m), J = (s, pt) => [38 + lim(out(s, pt, sh[s]) * K, 120), -152 + lim((pt[1] - sh[s][1]) * K, 125)], lifted = s => b.legs > .5 ? clamp(((s ? ankle : -ankle) - .18) * 60, 0, 66) : 0;
  b.want = fig({e: [0, 1].map(s => J(s, el2[s])), h: [0, 1].map(s => J(s, wr[s])), f: [0, 1].map(s => [24, -lifted(s)]), low: clamp(drop / 1.1, 0, 1), lift: clamp(-drop * 80, 0, 90), rot: clamp(Math.atan2(sh[1][1] - sh[0][1], sh[1][0] - sh[0][0]), -.36, .36)});
}
const bodyData = () => ({h: [], stand: null, legs: 0, ok: {}, shut: false, edge: 0, claps: 0, step: 0, steps: 0, jumps: 0, want: null, fig: fig(), hold: 0, good: 0, key: false});

/* ───── Luật chơi ───── */
function copyBegin() {
  const s = SETS[opts.set]; Object.assign(run, {k0: s.k, k1: s.k, goal: opts.len}); for (const p of players) { p.pts = 0; p.b = bodyData(); }
  const q = []; while (q.length < opts.len + 3) q.push(...s.list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
  Object.assign(move, {id: '', done: 0, queue: q, pose: fig(), round: 0, won: 0});
}
function copyIntro() { setState('intro'); const [a, b] = T('k_intro'); tell(a, b); sayKey('k_go', 4); }
function copyStart() { nextMove(); }
function nextMove() {
  if (move.round >= run.goal) return arrive();
  const legs = !stream || players.every(p => p.b.legs > .6), fits = x => x !== move.id && (legs || !LEGS[x]) && !(x === 'jump' && move.id === 'squat'); // đứng dậy sau khi ngồi dễ bị tính nhầm là nhảy
  const i = Math.max(0, move.queue.findIndex(fits)), last = move.id; move.id = move.queue.splice(i, 1)[0];
  Object.assign(move, {at: time, until: time + SETS[opts.set].sec, done: 0, first: 0, again: false}); move.round++;
  for (const p of players) { if (last !== 'squat') p.b.stand = null; Object.assign(p.b, {hold: 0, good: 0, claps: 0, steps: 0, jumps: 0, key: false}); }
  sayKey('k_' + move.id, 3); sfx.beep(0);
}
function copyJump(p) { p.b.jumps++; if (!stream) p.b.key = true; }
function progress(p, dt) { // 0 đến 1: đã làm được bao nhiêu phần động tác
  const b = p.b, kid = opts.boost && !solo() && p === shortest(), n = TIMES[move.id]; if (b.key) return 1;
  if (n) return ({jump: b.jumps, clap: b.claps, run: b.steps}[move.id]) / (kid ? Math.max(1, n - 1) : n);
  b.hold = b.ok[move.id] && here(p, 400) ? b.hold + dt : Math.max(0, b.hold - dt * 1.5); return b.hold / ((HOLD[move.id] || .45) * (kid ? .7 : 1));
}
function copyPlay(dt) {
  if (away()) move.until += dt;
  if (move.done) { if (time > move.done && (!talking() || time > move.done + 2.5)) nextMove(); return; }
  if (time - move.at < .7) { for (const p of players) Object.assign(p.b, {claps: 0, steps: 0, jumps: 0}); return; } // chờ bé kịp nhìn động tác mới
  for (const p of players) {
    if (p.b.good) continue; p.b.part = clamp(progress(p, dt), 0, 1); if (p.b.part < 1) continue;
    p.b.good = time; lastJump = nagAt = time; const quick = !move.first || time - move.first < .35; if (!move.first) { move.first = time; move.until = Math.min(move.until, time + 5); }
    const n = solo() ? 1 : quick ? 2 : 1; p.pts += n; p.alt += solo() ? 1 : n / 2; p.squash = 0; sfx.star(p.pts); cheer(p, 18);
    word(p, solo() ? praise(p.pts) : '+' + n, n > 1 || solo() ? '#ffe27a' : '#9dffb9');
    if (solo()) { const c = $('count'); c.textContent = p.pts; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  }
  if (!move.again && !move.first && time - move.at > SETS[opts.set].sec * .5) { move.again = true; sayKey('k_' + move.id, 2); }
  if (players.every(p => p.b.good) || time > move.until) {
    move.done = time + (move.first ? 1.1 : .6); if (move.first) { move.won++; sfx.great(); if (solo() || Math.random() < .5) solo() && players[0].pts % 10 === 0 ? sayNumber(players[0].pts) : say(l => pick(LANG[l].onBeat.slice(1)), 2); else callLeader(); } else sayKey('k_skip', 2);
  }
}
function copyStars() { const r = move.won / run.goal; return r >= .8 ? 3 : r >= .5 ? 2 : 1; }
function copyLand() {
  run.res = [move.won, run.goal]; const kid = !solo() && opts.boost && shortest(); if (kid) kid.alt += .01; // bằng điểm thì nhường bé
  if (!solo()) medals(); const keep = players.map(p => [p.place, p.b]); rewind(); players.forEach((p, i) => { [p.place, p.b] = keep[i]; });
  camAlt = 0; setState('end');
  if (solo()) { sayKey('k_final', 4); const all = Object.keys(SETS); run.nextSet = all[(all.indexOf(opts.set) + 1) % all.length]; } else say(l => LANG[l].win(LANG[l]['c' + run.podium[0].i]), 4);
}
function copyAgain() { if (run.nextSet && solo()) { opts.set = run.nextSet; persist(); paintTexts(); } begin(); copyIntro(); }
function copyGuide() { if (players.some(p => p.near) && !move.done && time - move.at > 3) coachSay('back', {after: 1.5, every: 12}); else tell(T('k_' + move.id)); }

/* ───── Vẽ ───── */
const copyFace = p => p.hasFace && stream && here(p, 4000) ? p.face : null;
const copyWide = () => state === 'home' ? Math.min(760, free() * .6) : free(); // bề ngang dành cho các hình nhân
const copyMid = () => mid() + view.w * side * .165;
const leadS = () => solo() ? Math.min(1.5, copyWide() / 640) : Math.min(.9, copyWide() / 420);
const copyS = p => solo() ? leadS() * .74 : alone() && stream && !outWin ? .5 : Math.min(.66, laneW() / 260); // lúc chờ, khung camera to nên hình nhân nhỏ lại
const alone = () => state === 'find' || state === 'ready'; // lúc này khung camera đang to, chỉ hiện người chơi
const copyX = p => solo() ? alone() && stream ? mid() + view.w * (soloX - .5) : copyMid() + (alone() ? 0 : 150 * leadS()) : copyMid() + (p.laneX - (players.length - 1) / 2) * laneW();
const copyY = p => state === 'end' && !solo() ? 606 - podiumH(p) : solo() || alone() ? 612 : 578;
function copyUpdate(dt) {
  const k = 1 - Math.exp(-dt * 11), dance = both([84, -186], [98 + Math.sin(time * 9) * 12, -246], {lift: Math.abs(Math.sin(time * 5)) * 22}), on = state === 'play' && move.id;
  ease2(move.pose, state === 'end' || state === 'arrive' || (on && move.done && move.first) ? dance : on ? POSES[move.id](time) : state === 'home' ? POSES.wave(time) : fig(), k);
  for (const p of players) {
    const b = p.b, happy = state === 'end' || state === 'arrive' ? (solo() || p.place < 2) : b.good && time - b.good < .9;
    ease2(b.fig, happy ? dance : stream && b.want && here(p, 1200) ? b.want : on && b.good ? POSES[move.id](time) : fig(), happy ? k : Math.min(1, k * 1.8));
  }
}
function copyDraw() {
  const t = time, s = leadS(), cx = copyMid(), LEAD = {c: '#2fb457', d: '#1a7a3a'};
  if (!alone() && !(state === 'end' && !solo())) {
    const x = solo() ? cx - 112 * s : cx, y = solo() ? 612 : 352;
    if (!solo()) { for (const i of [-1, 1]) el(x + i * 60, y + 34 + Math.sin(t * 9 + i) * 3, 13, 18, '#ffc21f'); el(x, y + 15, 138, 23, '#59618a'); el(x, y + 5, 138, 20, '#c9d2ea'); } else shade(x, y, s, move.pose);
    at(x, y, s, () => suit(LEAD, null, move.pose, t));
  }
  for (const p of players) {
    const x = copyX(p), y = copyY(p), z = copyS(p), b = p.b, top = y + (b.fig.low * 44 - b.fig.lift) * z; shade(x, y, z, b.fig);
    if (!solo() && state === 'find' && !here(p, 700)) g.globalAlpha = .45; at(x, y, z, () => suit(p, copyFace(p), b.fig, t + p.i)); g.globalAlpha = 1;
    if (state === 'play' && !move.done && !b.good && b.part > 0 && time - move.at > .7) ring(x, top - 208 * z, 66 * z, b.part);
    if (b.good && state === 'play') tick(x + 66 * z, top - 262 * z, 25 * Math.min(1, (time - b.good) * 6));
    if (!solo() && state === 'play') { text(String(p.pts), x, y + 52, 44, '#fff', p.d); }
    const best = players.every(q => q === p || q.pts < p.pts); if (!solo() && (state === 'end' ? p.place === 1 : state === 'play' && best)) crown(x, top - 272 * z, .9);
  }
}
const shade = (x, y, s, q) => { g.globalAlpha = .22; el(x, y + 2, (74 - q.lift * .3) * s, 11 * s, '#000'); g.globalAlpha = 1; };
const ring = (x, y, r, f) => { g.lineWidth = 11; g.strokeStyle = '#ffffff80'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = '#34d058'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke(); };
const tick = (x, y, r) => { el(x, y, r, r, '#2fb457'); line('#fff', r * .28, x - r * .45, y, x - r * .1, y + r * .4); line('#fff', r * .28, x - r * .1, y + r * .4, x + r * .5, y - r * .4); };
