/* ───── Hái sao bằng tay: sao hiện quanh hình bé, với tay chạm là hái ─────
   Khung camera chính là sân chơi. Tọa độ tính theo chiều cao khung hình, đã lật như soi gương. */
const HUES = {red: '#f0433a', yellow: '#ffc21f', blue: '#2f8cff', green: '#2fb457', purple: '#9b5cf0'};
const goal = {what: null, at: 0, until: 0, done: 0, first: 0, round: 0, left: 0, size: 1, last: null, again: false}, mouse = {x: -9, y: -9, down: false};
const ratio = () => stream && video.videoWidth ? video.videoWidth / video.videoHeight : 16 / 9;
const stage = () => { const h = Math.min(580, (view.w - 130) / ratio()), w = h * ratio(); return {x: 104 + (view.w - 130 - w) / 2, y: 92 + (580 - h) / 2, w, h}; };
const inPlay = () => ['intro', 'count', 'play', 'arrive'].includes(state);
const toX = x => { const s = stage(); return s.x + x * s.h; }, toY = y => { const s = stage(); return s.y + y * s.h; };
const handData = (i, n) => ({S: .15, c: [ratio() * (i + .5) / n, .5], hands: [{x: -9, y: -9, on: false}, {x: -9, y: -9, on: false}], stars: [], good: 0, key: false, oops: 0, head: [ratio() * (i + .5) / n, .3]});

function catchTrack(p, q, ms) {
  const h = p.hd, S = h.S = p.det.size, P = i => [(1 - q.l[i][0]) * q.a, q.l[i][1], q.l[i][2]];
  h.c = [(P(3)[0] + P(4)[0]) / 2, (P(3)[1] + P(4)[1]) / 2]; h.head = [(P(0)[0] * .35 + (P(1)[0] + P(2)[0]) / 2 * .65), q.head];
  for (const s of [0, 1]) { if (ART) { palmTrack(h.hands[s], P(7 + s), P(9 + s), q.grips && q.grips[s], q.a, ms / 1000, S); continue; } const w = P(9 + s), t = P(11 + s), m = h.hands[s], x = w[0] + (t[0] - w[0]) * 1.1, y = w[1] + (t[1] - w[1]) * 1.1, k = m.on ? .65 : 1; m.on = w[2] > .35; m.x = lerp(m.x, x, k); m.y = lerp(m.y, y, k); }
}
function catchBegin() {
  Object.assign(run, {k0: 4, k1: 4, goal: pencil() ? opts.pics : opts.len}); players.forEach((p, i) => { p.pts = 0; p.hd = handData(i, players.length); }); Object.assign(goal, {what: null, done: 0, round: 0, left: opts.len, last: null}); if (pencil()) drawBegin();
}
const introKey = () => FREE() ? 'f_' : pencil() ? 'd_' : 's_';
function catchIntro() { setState('intro'); const [a, b] = T(introKey() + 'intro'); tell(a, b); say(l => LANG[l][introKey() + 'go'], 4, 's_go'); }
const wish = l => { const w = goal.what; return opts.pick === 'all' ? LANG[l].s_all : opts.pick === 'color' ? LANG[l].s_color(LANG[l]['h_' + w]) : LANG[l].s_num(LANG[l].nums[w]); };
function catchNext() {
  if (pencil()) return drawNext();
  if (goal.left <= 0) return arrive();
  let set; if (opts.pick === 'color') set = mixUp(Object.keys(HUES)).slice(0, goal.round < 4 ? 2 : 3); else if (opts.pick === 'num') set = mixUp([1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, goal.round < 4 ? 5 : 9)).slice(0, goal.round < 4 ? 2 : 3); else set = goal.round < 2 ? ['a', 'b'] : ['a', 'b', 'c'];
  if (opts.pick === 'all') set.length = Math.min(set.length, goal.left); goal.size = opts.pick === 'all' ? set.length : 1; goal.left -= goal.size; // đếm đúng từng ngôi sao
  if (opts.pick !== 'all' && set[0] === goal.last) set.push(set.shift());
  Object.assign(goal, {what: set[0], last: set[0], at: time, until: time + 20, done: 0, first: 0, again: false}); goal.round++;
  for (const p of players) { Object.assign(p.hd, {good: 0, key: false}); plant(p, mixUp(set)); }
  if (opts.pick !== 'all' || goal.round % 3 === 1) say(wish, 3); sfx.beep(0);
}
const mixUp = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const starR = p => clamp(p.hd.S * .42, .055, .085);
/* Chỗ mọc sao: khắp khung hình chứ không chỉ quanh người, để bé phải bước qua bước lại, với lên cao, cúi xuống thấp.
   Mỗi lượt chọn một kiểu; ngôi đầu tiên luôn ở phía đối diện với chỗ bé vừa đứng. Người chơi đôi thì mỗi người một nửa khung hình */
const SPREAD = { // [ngang, dọc]: ngang từ -1 (xa về phía trái) tới 1 (xa về phía phải), dọc từ 0 (trên) tới 1 (dưới)
  near: [[.35, .22], [-.42, .55], [-.3, .16]], across: [[.95, .35], [-.9, .6], [.1, .1]], high: [[.7, .08], [-.75, .1], [0, .04]], low: [[.75, .92], [-.8, .88], [.95, .5]],
  slope: [[.95, .08], [-.95, .95], [.05, .08]], slope2: [[.95, .95], [-.95, .06], [-.4, .5]], run: [[1, .3], [.85, .8], [-1, .45]], ring: [[.8, .2], [-.6, .12], [-.85, .85]],
};
function plant(p, set) {
  const h = p.hd, W = ratio(), n = players.length, r = starR(p), i = [...players].sort((a, b) => a.hd.c[0] - b.hd.c[0]).indexOf(p), lo = W * i / n + r * 1.5, hi = W * (i + 1) / n - r * 1.5, top = r * 1.6, low = 1 - r * 1.7;
  const kinds = goal.round < 3 ? ['near', 'ring'] : Object.keys(SPREAD).slice(1), kind = h.kind = pick(kinds.filter(k => k !== h.kind)), home = (lo + hi) / 2, side = h.c[0] > home + .02 ? -1 : h.c[0] < home - .02 ? 1 : -(h.side || 1); h.side = side; h.stars = [];
  set.forEach((id, k) => {
    const [u, v] = SPREAD[kind][k % 3], wide = (hi - lo) / 2; let best = null, score = -1e9;
    for (let q = 0; q < 14; q++) { // thử vài chỗ quanh điểm đã định, tránh mặt bé, tránh tay đang giơ và tránh ngôi sao khác
      const x = clamp(home + side * u * wide + (Math.random() - .5) * .22 * (q ? 1 + q * .08 : 0), lo, hi), y = clamp(lerp(top, low, v) + (Math.random() - .5) * .16 * (q ? 1 + q * .08 : 0), top, low);
      const face = Math.hypot(h.head[0] - x, h.head[1] - y), far = Math.min(9, ...h.stars.map(s => Math.hypot(s.x - x, s.y - y))), hand = Math.min(9, ...h.hands.map(m => m.on ? Math.hypot(m.x - x, m.y - y) : 9)), sc = Math.min(face, h.S * .95) * 3 + Math.min(far, r * 4) * 3 + Math.min(hand, h.S * .8) * 2 - Math.hypot(x - home - side * u * wide, y - lerp(top, low, v)) * .6;
      if (sc > score) { score = sc; best = [x, y]; } }
    const drift = goal.round > 4 && Math.random() < .5 ? .07 : 0; // về sau có ngôi sao lững lờ trôi
    h.stars.push({id, x: best[0], y: best[1], x0: best[0], lo, hi, drift, born: time + k * .12, got: 0, shake: -9});
  });
}
const right = s => opts.pick === 'all' || s.id === goal.what;
function grab(p, s) {
  if (s.got || time - s.born < .35) return;
  if (!right(s)) { if (time - s.shake > 1.1) { s.shake = time; sfx.oops(); if (time - p.hd.oops > 2.5) { p.hd.oops = time; if (solo()) sayKey('s_wrong', 2); } } return; }
  s.got = p.hd.last = time; if (solo()) { p.pts++; p.alt++; const c = $('count'); c.textContent = p.pts; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); if (p.pts % 10 === 0) { word(p, praise(p.pts), '#ffe27a'); cheer(p, 24); if (opts.pick !== 'num') sayNumber(p.pts); } }
  sfx.star(p.hd.stars.filter(x => x.got).length + p.pts); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, v = 130 + Math.random() * 170; bits.push({x: toX(s.x), y: toY(s.y), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6 + Math.random() * 6, c: pick(['#ffc21f', '#fff', '#7fe0a0', '#ff7db0']), t: .5, g: 160, star: i % 2}); }
}
function catchPlay(dt) {
  if (away() || (solo() && players[0].close)) goal.until += dt;
  if (pencil()) return drawPlay(dt);
  if (goal.done) { if (time > goal.done && (!talking() || time > goal.done + 2)) catchNext(); return; }
  for (const p of players) {
    const h = p.hd; if (h.good) continue; if (stream && (p.close || p.off)) { h.last = time; continue; } const reach = starR(p) + h.S * .2;
    for (const s of h.stars) if (!s.got) { if (time - Math.max(goal.at, h.last || 0) > 10 && right(s) && Math.hypot(s.x - h.c[0], s.y - h.c[1]) > h.S * 1.9) { s.x0 = lerp(s.x0, h.c[0], dt * .35); s.y = lerp(s.y, h.c[1] - h.S * .3, dt * .35); } s.x = clamp(s.x0 + Math.sin((time - s.born) * 1.1) * s.drift * 1.6, s.lo, s.hi); } // lâu quá chưa với tới (phòng chật, vướng đồ) thì ngôi sao từ từ trôi lại vừa tầm với
    if (here(p, 500)) for (const s of h.stars) for (const m of [...(stream ? h.hands : []), {...mouse, on: true}]) if (m.on && Math.hypot(m.x - s.x, m.y - s.y) < reach) grab(p, s);
    if (h.key) { h.key = false; const s = h.stars.find(x => !x.got && right(x)); if (s) { s.born = -9; grab(p, s); } }
    if (!h.stars.every(s => s.got || !right(s))) continue;
    h.good = time; lastJump = nagAt = time; const quick = !goal.first || time - goal.first < .35, n = solo() ? 1 : quick ? 2 : 1; if (!goal.first) { goal.first = time; goal.until = Math.min(goal.until, time + 6); }
    sfx.great(); if (!solo()) { p.pts += n; p.alt += n / 2 * goal.size; word(p, '+' + n, n > 1 ? '#ffe27a' : '#9dffb9'); } else if (p.pts % 10 >= goal.size) word(p, pick(T('onBeat').slice(1)), '#ffe27a');
  }
  if (!goal.again && !goal.first && time - goal.at > 8) { goal.again = true; say(wish, 2); }
  if (players.every(p => p.hd.good) || time > goal.until) { goal.done = time + (goal.first ? .9 : .4); if (goal.first) { if (solo() ? goal.round % 2 === 0 && !talking() : Math.random() < .4) say(l => pick(LANG[l].onBeat.slice(1)), 2); else if (!solo()) callLeader(); } }
}
function catchStars() { const r = players[0].pts / run.goal; return r >= .8 ? 3 : r >= .5 ? 2 : 1; }
function catchLand() {
  run.res = [players[0].pts, run.goal]; const kid = !solo() && opts.boost && shortest(); if (kid) kid.alt += .01; if (FREE()) players.forEach(p => { p.place = 4; }); else if (!solo()) medals(); // vẽ chung thì không ai nhất, mọi người đứng ngang nhau
   const keep = players.map(p => [p.place, p.hd]); rewind(); players.forEach((p, i) => { [p.place, p.hd] = keep[i]; p.hd.stars = []; });
  camAlt = 0; setState('end'); if (pencil() && (solo() || FREE())) say(l => LANG[l][FREE() ? 'f_final' : 'd_final'], 4, 'f_final'); else if (solo()) { sayKey('s_final', 4); const all = ['all', 'color', 'num']; run.nextPick = all[(all.indexOf(opts.pick) + 1) % all.length]; } else say(l => LANG[l].win(LANG[l]['c' + run.podium[0].i]), 4);
}
function catchAgain() { if (run.nextPick && solo() && !pencil()) { opts.pick = run.nextPick; persist(); paintTexts(); } begin(); catchIntro(); }
function catchGuide() { if (pencil()) return goal.what && drawGuide(); if (players.some(p => p.close)) return coachSay('back', {every: 6, after: .3}); if (goal.what) tell(wish(opts.lang)); }

/* ───── Vẽ ───── */
const bigStar = (x, y, r, s) => { // ngôi sao có mặt cười, có màu hoặc có số
  const c = opts.pick === 'color' ? HUES[s.id] : '#ffc21f', t = time + x; g.globalAlpha *= .35; el(x, y, r * (1.5 + Math.sin(t * 4) * .1), r * (1.5 + Math.sin(t * 4) * .1), '#fff'); g.globalAlpha /= .35;
  star(x, y, r * 1.14, '#fff', Math.sin(t * 2) * .12); star(x, y, r, c, Math.sin(t * 2) * .12); if (opts.pick === 'num') text(String(s.id), x, y + r * .42, r * 1.15, '#141a45', '#fff'); else at(x, y + r * .08, r / 46, () => smile(1));
};
function catchDraw(W) {
  if (ART) return paintDraw();
  const s = stage(); g.save(); box(s.x - 8, s.y - 8, s.w + 16, s.h + 16, 34, '#fff'); g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, 27); g.clip();
  if (stream && video.videoWidth) { g.save(); g.translate(s.x + s.w, s.y); g.scale(-1, 1); g.drawImage(video, 0, 0, s.w, s.h); g.restore(); }
  else { const q = g.createLinearGradient(0, s.y, 0, s.y + s.h); q.addColorStop(0, '#10164a'); q.addColorStop(1, '#3b4fb8'); g.fillStyle = q; g.fillRect(s.x, s.y, s.w, s.h); for (let i = 0; i < 70; i++) el(s.x + rnd(i) * s.w, s.y + rnd(i + 80) * s.h, 1 + rnd(i + 5) * 2, 1 + rnd(i + 5) * 2, '#ffffffb0'); for (const p of players) at(toX(p.hd.c[0]), toY(.86), 1.05 * Math.min(1, 2.6 / players.length), () => suit(p, null, POSES.wave(time + p.i), time + p.i)); }
  for (const p of players) {
    const h = p.hd, k = s.h; if (stream && here(p, 300)) { const r = h.S * .66 * k, x = toX(h.head[0]), y = toY(h.head[1]) - r * .16; g.lineWidth = r * .22; g.strokeStyle = p.c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); line(p.c, r * .1, x, y - r * 1.1, x, y - r * 1.4); el(x, y - r * 1.48, r * .15, r * .15, '#ffc21f');
      for (const m of h.hands) if (m.on) { const q = h.S * .24 * k; g.globalAlpha = .4; el(toX(m.x), toY(m.y), q * 1.5, q * 1.5, '#fff'); g.globalAlpha = 1; g.lineWidth = q * .34; g.strokeStyle = p.c; g.beginPath(); g.arc(toX(m.x), toY(m.y), q, 0, TAU); g.stroke(); } }
    if (state === 'play' && !goal.done) for (const q of h.stars) { if (q.got || time < q.born) continue; const grow = Math.min(1, (time - q.born) * 4), sh = time - q.shake < .6 ? Math.sin(time * 50) * 8 : 0; g.globalAlpha = h.good || (stream && (p.close || p.off)) ? .3 : 1; bigStar(toX(q.x) + sh, toY(q.y) + Math.sin(time * 2.6 + q.x * 9) * 4, starR(p) * k * grow, q); if (!solo()) { g.lineWidth = 5; g.strokeStyle = p.c; g.beginPath(); g.arc(toX(q.x) + sh, toY(q.y), starR(p) * k * 1.45 * grow, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    if (stream && (p.close || p.off) && state === 'play' && here(p, 300)) farGuide(p, k, toX, toY);
    if (!solo()) { const x = clamp(toX(h.c[0]), s.x + 50, s.x + s.w - 50); el(x, s.y + s.h - 34, 30, 27, p.c); text(String(p.pts), x, s.y + s.h - 20, 38, '#fff', p.d); }
  }
  g.restore();
  if (state === 'play' && goal.what && opts.pick !== 'all') { const x = s.x + 62, y = s.y + 64; el(x, y, 56, 56, '#fff'); bigStar(x, y + 2, 34, {id: goal.what}); } // hình mẫu cho bé chưa biết chữ
}
cv.addEventListener('pointermove', e => { const s = stage(), k = view.h / innerHeight; mouse.x = (e.clientX * k - s.x) / s.h; mouse.y = (e.clientY * k - s.y) / s.h; }); cv.addEventListener('pointerdown', e => { mouse.down = true; cv.dispatchEvent(new PointerEvent('pointermove', e)); }); addEventListener('pointerup', () => { mouse.down = false; }); cv.addEventListener('pointerleave', () => { mouse.x = -9; });
