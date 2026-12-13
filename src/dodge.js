/* ───── Phi công nhí: nghiêng người để lái, né chướng ngại vật ─────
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
function dodgeStart() { for (const p of players) { p.pv = 0; p.moved = time; const s = p.lead; if (s) { s.home = s.f.x; s.bias = s.home - s.foot; } } run.tipAt = time; } // chỗ đang đứng là giữa làn
/* Lái bằng đầu: đầu lệch khỏi tâm bao nhiêu bề ngang vai. Cỡ người đo rất chậm, để máy đo lại cỡ người thì máy bay không giật theo.
   home: tâm; foot: chỗ đứng, đo ở hông, không thấy hông thì đo ở vai; bias: lúc đứng thẳng, đầu lệch với chỗ đứng bao nhiêu. */
function dodgeTrack(p, q, t) {
  const l = q.l, x = (1 - (l[0][0] * .3 + (l[1][0] + l[2][0]) * .35)) * q.a, k = l[5][2] > .6 && l[6][2] > .6 ? 5 : 3, foot = (1 - (l[k][0] + l[k + 1][0]) / 2) * q.a;
  const s = p.lead = p.lead || {f: euro(1.1, 3), size: q.size, home: x, foot, bias: x - foot, k};
  if (s.f.x !== null && t / 1000 - s.f.t > 1.5) Object.assign(s, {home: x, foot, bias: x - foot, k}); else if (s.k !== k) { s.bias += s.foot - foot; s.foot = foot; s.k = k; }
  s.size = lerp(s.size, q.size, .04); s.foot = lerp(s.foot, foot, .1); sift(s.f, x, t / 1000);
}
function steer(p, dt) { // -1 là mép trái, 1 là mép phải
  const s = p.lead; if (!s || s.f.x === null) return 0;
  const age = clamp(performance.now() / 1000 - s.f.t, 0, .12), x = s.f.x + s.f.v * (age + .07), off = (x - s.home) / s.size; // đoán trước một chút để bù độ trễ của camera
  s.bias = lerp(s.bias, s.f.x - s.foot, dt / 25); const walk = s.foot + s.bias - s.home, far = Math.abs(walk) / s.size;
  if (far > .9) s.home += walk * dt / 2.5; else if (Math.abs(off) < .3) s.home += walk * dt / 12; // chỉ dời tâm khi bé đã bước hẳn sang chỗ khác; đang nghiêng thì tâm đứng yên
  const u = Math.sign(off) * Math.max(0, Math.abs(off) - .04) / .46; return u / Math.cbrt(1 + Math.abs(u) ** 3); // gần giữa thì nhạy, ra mép thì êm
}
function dodgeJump(p) { if (time - p.hopAt < HOP + .9 || p.place) return; p.hopAt = time; p.push = 1; sfx.jump(p.i * 2); }

function glide(p, dt) { // lái theo người, hoặc theo phím
  const [L, R] = KEYS[p.i], key = (held.has(R) ? 1 : 0) - (held.has(L) ? 1 : 0);
  p.tx = stream && !key ? steer(p, dt) : key; const w = stream && !key ? 12 : 13; p.pv = (p.pv || 0) + (w * w * (p.tx - p.px) - 2 * w * (p.pv || 0)) * dt; p.px = clamp(p.px + p.pv * dt, -1.05, 1.05); // lò xo êm: có đà, không khựng, không lắc
  if (Math.abs(p.tx) > .3) p.moved = time;
  p.bank = lerp(p.bank, clamp(p.pv * .11, -.5, .5), 1 - Math.exp(-dt * 10));
}
function bonk(p) { p.hitAt = time; p.hits++; p.streak = 0; p.clean = false; p.wob = 1.2; sfx.bump(); word(p, T('bump'), '#ff8f86'); if (time - run.tipAt > 5) { run.tipAt = time; sayKey('careful', 1); } }

function dodgePlay(dt) {
  if (away()) return;
  const ease = k => 1 - Math.exp(-dt * k), top = Math.max(...players.map(p => p.alt)), kid = opts.boost && !solo() ? shortest() : null;
  for (const p of players) {
    glide(p, dt);
    if (p.place) continue;
    const since = time - p.hitAt, want = since < .5 ? .12 : 1 + (time - p.starAt < 1 ? .4 : 0) + (top - p.alt > 4 ? .12 : 0) + (p === kid ? .05 : 0);
    p.v = lerp(p.v, want, ease(since < .5 ? 14 : 1.9)); p.alt = Math.min(run.goal, p.alt + p.v * CRUISE * dt); if (p.push < .25 && p.v > .5) p.push = .25 + (p.v - 1) * .8;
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
  if (players.every(p => p.place) ? time - run.firstAt > (solo() ? .5 : 1.4) : run.firstAt && time - run.firstAt > 14) return arrive();
  if (opts.course === 'storm' && Math.random() < .004) { flash = 1; sfx.thunder(); }
  if (!solo()) callLeader();
}
function dodgeGuide() { const p = players.find(p => !p.place && time - p.moved > 4 && p.hitAt > p.moved); p ? coachSay(p.near ? 'back' : 'lean', {pose: p.near ? '' : 'tilt', every: 8, after: 0}) : tell(''); }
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
