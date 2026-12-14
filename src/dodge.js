/* ───── Phi công nhí: bước qua trái, qua phải để lái, né chướng ngại vật ─────
   Đoạn này được build.mjs chèn vào game.js, dùng chung người chơi, camera, giọng đọc và hình vẽ. */
const COURSES = { // k0 → k1: bay từ đâu tới đâu; hard: tỉ lệ hàng bị chặn hai ô; gap: độ thưa
  sky: {k0: 0, k1: 2, hard: .35, gap: 1.12, kinds: ['bird', 'balloon', 'kite', 'bird']},
  storm: {k0: 2, k1: 3, hard: .6, gap: 1, kinds: ['storm', 'storm', 'bird', 'bolt']},
  space: {k0: 4, k1: 7, hard: .8, gap: .94, kinds: ['rock', 'rock', 'ufo', 'sat']},
};
const CRUISE = 2.6, HOP = .85, SIDE = .31; // bước mỗi giây; giây bay vọt; nửa bề ngang làn mà máy bay đi được
const rowsAhead = [], held = new Set();
const KEYS = [['ArrowLeft', 'ArrowRight', 'ArrowUp'], ['KeyA', 'KeyD', 'KeyW'], ['KeyF', 'KeyH', 'KeyT'], ['KeyJ', 'KeyL', 'KeyI']];
const hopF = p => { const f = (time - p.hopAt) / HOP; return f > 0 && f < 1 ? Math.sin(f * Math.PI) : 0; };

function dodgeBegin() {
  const c = COURSES[opts.course]; Object.assign(run, {k0: c.k0, k1: c.k1, goal: 160 * opts.len}); rowsAhead.length = 0;
  for (let d = 10; d < run.goal - 5;) {
    const f = d / run.goal, open = pick([-1, 0, 1]); let shut = [-1, 0, 1].filter(x => x !== open); if (Math.random() > c.hard * f * 1.2) shut = [pick(shut)];
    rowsAhead.push({d, star: Math.random() < .75 ? open : null, taken: new Set(), items: shut.map(x => ({x, k: pick(c.kinds), s: Math.random() * 6}))});
    d += lerp(5.4, 3.9, f) * c.gap;
  }
  for (const p of players) pilotReset(p);
}
const pilotReset = p => Object.assign(p, {px: 0, tx: 0, pv: 0, v: 0, bank: 0, hitAt: -9, hopAt: -9, starAt: -9, hits: 0, got: 0, row: 0, streak: 0, clean: true, trail: null});
function dodgeIntro() { setState('intro'); const [a, b] = T('d_' + opts.course); tell(a, b, 'tilt'); say(l => LANG[l]['d_' + opts.course].join('. '), 4); }
/* Lái theo vị trí. Lúc bắt đầu, máy ghi lại chỗ đứng của bé làm vạch giữa; đầu lệch khỏi vạch bao nhiêu thì máy bay lệch bấy nhiêu, đứng đâu máy bay ở đó.
   Đơn vị đo là cỡ người lúc bắt đầu, nên trẻ con hay người lớn đều phải đi quãng đường tương xứng với mình: TRAVEL lần bề ngang vai là từ giữa tới mép.
   Cỡ người đổi nhiều nghĩa là đã tiến lại gần hoặc lùi ra xa máy: máy bay chậm hẳn cho tới khi về đúng khoảng cách, để không ai ăn gian. */
const TRAVEL = 1.05, NEARER = 1.28, FARTHER = .76;
function dodgeStart() {
  for (const p of players) { p.pv = 0; p.moved = time; p.offT = p.astray = 0; const s = p.lead; if (s) { s.home = s.avg; s.size0 = s.size; } } run.tipAt = time;
  for (const p of players) if (p.lead) p.lead.reach = Math.min(TRAVEL * p.lead.size0, ...players.filter(q => q !== p && q.lead).map(q => Math.abs(q.lead.home - p.lead.home) / 2 - .15 * p.lead.size0).filter(d => d > .5 * p.lead.size0)); // hai người đứng sát nhau thì thu ngắn lại cho khỏi đụng
}
function dodgeTrack(p, q, t) {
  const l = q.l, x = (1 - (l[0][0] * .3 + (l[1][0] + l[2][0]) * .35)) * q.a, now = t / 1000, s = p.lead = p.lead || {f: euro(1.5, 7), raw: x, at: now, v: 0, size: q.size, avg: x, home: x, size0: q.size, reach: TRAVEL * q.size};
  s.a = q.a; s.size = lerp(s.size, q.size, .12); s.avg = lerp(s.avg, x, .07); const dt = now - s.at; s.v = dt > 0 && dt < .3 ? lerp(s.v, (x - s.raw) / dt, 1 - Math.exp(-dt / .05)) : 0; s.raw = x; s.at = now; sift(s.f, x, now); // avg: chỗ đứng trung bình trong nửa giây gần nhất, dùng làm vạch giữa
}
function steer(p) { // -1 là mép trái, 1 là mép phải
  const s = p.lead; if (!s || s.f.x === null) return 0;
  const age = clamp(performance.now() / 1000 - s.f.t, 0, .12); return clamp((s.f.x + s.v * (age + .05) - s.home) / s.reach, -1, 1); // đoán trước một chút để bù độ trễ của camera
}
function keepPlace(p, dt) { // đứng sai khoảng cách quá nửa giây thì nhắc; trả về tốc độ còn lại
  const s = p.lead; if (!stream || !s || !here(p, 700)) return 1; const k = s.size / s.size0, off = k > NEARER ? 1 : k < FARTHER ? -1 : 0;
  p.offT = off ? (p.offT || 0) + dt : 0; p.astray = p.offT > .6 ? off : 0; return p.astray || p.off ? .3 : 1;
}
function homeMarks(W, H) { // vạch giữa và hai mép của từng người, vẽ lên khung camera. Khung này bị lật gương nên tính ngược
  for (const p of players) { const s = p.lead; if (!s || !s.a) continue; const on = state === 'play', c0 = on ? s.home : s.avg, R = on ? s.reach : TRAVEL * s.size, X = x => (1 - x / s.a) * W, x1 = X(c0 + R), x2 = X(c0 - R), xh = X(s.f.x), y = H * .9;
    g.globalAlpha = .2; g.fillStyle = p.astray ? '#ff3b30' : p.c; g.fillRect(x1, 0, x2 - x1, H); g.globalAlpha = .95; g.setLineDash([H * .03, H * .025]); line('#fff', H * .009, X(c0), 0, X(c0), H); g.setLineDash([]);
    for (const x of [x1, x2]) line(p.c, H * .014, x, 0, x, H); line('#fff', H * .03, x1, y, x2, y); line(p.c, H * .016, x1, y, x2, y); el(clamp(xh, x1, x2), y, H * .042, H * .042, '#fff'); el(clamp(xh, x1, x2), y, H * .03, H * .03, p.c); g.globalAlpha = 1; }
}
function dodgeJump(p) { if (time - p.hopAt < HOP + .9 || p.place) return; p.hopAt = time; p.push = 1; sfx.jump(p.i * 2); }

function glide(p, dt) { // lái theo người, hoặc theo phím
  const [L, R] = KEYS[p.i], key = (held.has(R) ? 1 : 0) - (held.has(L) ? 1 : 0);
  p.tx = stream && !key ? steer(p) : key; const w = stream && !key ? 19 : 13; p.pv = (p.pv || 0) + (w * w * (p.tx - p.px) - 2 * w * (p.pv || 0)) * dt; p.px = clamp(p.px + p.pv * dt, -1.05, 1.05); // lò xo ngắn: bám sát người mà không giật
  if (Math.abs(p.tx) > .3) p.moved = time;
  p.bank = lerp(p.bank, clamp(p.pv * .1, -.5, .5), 1 - Math.exp(-dt * 10));
}
function bonk(p) { p.hitAt = time; p.hits++; p.streak = 0; p.clean = false; p.wob = 1.2; sfx.bump(); word(p, T('bump'), '#ff8f86'); if (time - run.tipAt > 5) { run.tipAt = time; sayKey('careful', 1); } }

function dodgePlay(dt) {
  if (away()) return;
  const ease = k => 1 - Math.exp(-dt * k), top = Math.max(...players.map(p => p.alt)), kid = opts.boost && !solo() ? shortest() : null;
  for (const p of players) {
    glide(p, dt);
    if (p.place) continue;
    const since = time - p.hitAt, want = since < .5 ? .12 : 1 + (time - p.starAt < 1 ? .4 : 0) + (top - p.alt > 4 ? .12 : 0) + (p === kid ? .05 : 0);
    const held = keepPlace(p, dt); p.v = lerp(p.v, want * held, ease(since < .5 ? 14 : held < 1 ? 4 : 1.9)); p.alt = Math.min(run.goal, p.alt + p.v * CRUISE * dt); if (p.push < .25 && p.v > .5) p.push = .25 + (p.v - 1) * .8;
    const r = rowsAhead[p.row];
    if (r && Math.abs(r.d - p.alt) < .42) {
      if (r.star !== null && !r.taken.has(p.i) && Math.abs(p.px - r.star) < .62) { r.taken.add(p.i); p.got++; p.starAt = time; p.push = 1; sfx.star(p.got); cheer(p, 8); if (solo()) { $('count').textContent = p.got; } }
      if (!hopF(p) && since > 1.4) for (const it of r.items) if (Math.abs(p.px - it.x) < .52) {
        bonk(p); break;
      }
    }
    if (r && p.alt > r.d + .42) { p.row++; if (p.clean && ++p.streak % 5 === 0) { word(p, T('dodged'), '#9dffb9'); cheer(p, 8); if (solo()) say(l => pick(LANG[l].onBeat), 1); } p.clean = true; }
    if (p.alt >= run.goal) { p.place = ++run.rank; if (p.place === 1) run.firstAt = time; sfx.great(); cheer(p, 24); if (!solo()) say(l => p.place === 1 ? LANG[l].win(LANG[l]['c' + p.i]) : LANG[l].onBeat[1], 2); }
    if (!run.near && run.goal - p.alt < 14) { run.near = true; sayKey('nearly', 1); }
  }
  if (run.firstAt && time - run.firstAt > (solo() ? .5 : 1.6)) return arrive(); // một người về đích là xong
  if (opts.course === 'storm' && Math.random() < .004) { flash = 1; sfx.thunder(); }
  if (!solo()) callLeader();
}
function astray() { const p = players.find(p => p.astray); if (p) coachSay(p.astray > 0 ? 'spotBack' : 'spotUp', {every: 6, after: .2}); return !!p; }
function dodgeGuide() { if (astray()) return; const p = players.find(p => !p.place && time - p.moved > 4 && p.hitAt > p.moved); p ? coachSay(p.near ? 'back' : 'lean', {pose: p.near ? '' : 'tilt', every: 8, after: 0}) : tell(''); }
function dodgeStars() { const h = players[0].hits / opts.len; return h < 3 ? 3 : h < 7 ? 2 : 1; }
function dodgeLand() {
  const k = run.k1; run.res = [players[0].got, players[0].hits];
  if (!solo()) medals(); const places = players.map(p => p.place); rewind(); players.forEach((p, i) => Object.assign(p, {place: places[i], px: 0, bank: 0, hopAt: -9}));
  run.k0 = run.k1 = k; camAlt = 0; setState('end');
  if (solo()) { say(l => tr(l, 'arrivedSay', [placeIn(l, k)]), 4); const all = Object.keys(COURSES); run.nextCourse = all[(all.indexOf(opts.course) + 1) % all.length]; }
  else say(l => LANG[l].win(LANG[l]['c' + run.podium[0].i]), 4);
}
function dodgeAgain() { if (run.nextCourse && solo()) { opts.course = run.nextCourse; persist(); paintTexts(); } begin(); if (solo()) dodgeIntro(); else { setState('count'); count = 4; } }

const ITEM = {
  balloon: () => { g.scale(.74, .74); DECOR.balloon(); }, kite: t => { g.scale(.8, .8); DECOR.kite(t); }, ufo: t => { g.scale(.82, .82); DECOR.ufo(t); }, sat: t => { g.scale(.72, .72); DECOR.sat(t); }, rock: t => rock(46, t * .5),
  bird: t => { const w = Math.sin(t * 9) * 20; for (const s of [-1, 1]) { g.fillStyle = '#e8842c'; g.beginPath(); g.moveTo(s * 20, -6); g.quadraticCurveTo(s * 48, -26 - w, s * 64, -4 - w); g.quadraticCurveTo(s * 44, 10, s * 20, 14); g.fill(); } el(0, 2, 32, 31, '#ff9f43'); el(0, 13, 21, 18, '#ffe3b8'); for (const s of [-1, 1]) { el(s * 11, -8, 9, 10, '#fff'); el(s * 10, -6, 4.5, 5.5, '#141a45'); line('#8a4a12', 4, s * 20, -21, s * 5, -17); } poly('#ffd23f', -8, 3, 8, 3, 0, 15); },
  storm: t => { puff(0, 12, .9, '#4a527e'); puff(0, 7, .82, '#5f6898'); for (const s of [-1, 1]) { el(s * 14, 0, 6, 7, '#fff'); el(s * 13, 1, 3.2, 4, '#141a45'); line('#2a305a', 4, s * 23, -13, s * 8, -7); } line('#2a305a', 4, -8, 15, 0, 9, 8, 15); if (Math.sin(t * 8) > -.2) poly('#ffd23f', 4, 30, -12, 56, 0, 56, -8, 78, 16, 49, 4, 49, 13, 30); },
  bolt: t => { const k = 1 + Math.sin(t * 12) * .08; g.scale(k, k); g.globalAlpha *= .35; el(0, 0, 50, 50, '#fff3a6'); g.globalAlpha /= .35; poly('#ffc21f', 10, -48, -26, 8, -3, 8, -12, 48, 28, -12, 5, -12, 18, -48); },
};
function dodgeDraw(H) {
  const cw = laneW(), size = Math.min(62, cw * .13);
  for (const p of players) {
    const x0 = laneX(p), y0 = flightY(p) - 88 * shipS();
    g.save(); g.beginPath(); g.rect(x0 - cw / 2, -200, cw, H + 400); g.clip();
    for (const r of rowsAhead) {
      const y = y0 - (r.d - p.alt) * 100; if (y < -110 || y > H + 110 || p.place) continue;
      if (r.star !== null && !r.taken.has(p.i)) star(x0 + r.star * cw * SIDE, y, size * .5 + Math.sin(time * 5 + r.d) * 2, '#ffd23f', Math.sin(time * 2 + r.d) * .25);
      for (const it of r.items) at(x0 + it.x * cw * SIDE + Math.sin(time * 2 + it.s) * cw * .012, y, size / 46, () => ITEM[it.k](time + it.s));
    }
    g.restore();
  }
  if (!solo()) for (let i = 1; i < players.length; i++) { const x = mid() + (i - players.length / 2) * cw; g.setLineDash([2, 26]); line('#ffffff8c', 7, x, -20 + (camAlt * 100) % 28, x, H + 40); g.setLineDash([]); }
  if (opts.course === 'storm') { g.globalAlpha = .4; for (let i = 0; i < 60; i++) { const y = (rnd(i) * 900 + time * (900 + rnd(i + 3) * 400)) % 860 - 70, x = rnd(i + 9) * view.w * 1.1 - y * .12; line('#cfe0ff', 3, x, y, x - 5, y + 34); } g.globalAlpha = 1; }
}
