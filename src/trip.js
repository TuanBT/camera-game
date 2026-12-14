/* ───── Thám hiểm: một kiểu chơi của Phi công nhí ─────
   Sao nhí bị lạc, bé bay từ sân bay qua một vùng trời rồi ra vũ trụ, tới ngã rẽ thì bước sang một bên để chọn đường, tìm đủ sao nhí rồi đưa về với sao mẹ.
   Đường bay ghép ngẫu nhiên từ các đoạn ngắn; thứ chụp được dán vào sổ, lưu ở saved.book. Hình vẽ nằm trong lands.js */
const TRIP = () => DODGE && opts.course === 'trip', ALBUM = Object.values(LANDS).flatMap(l => l.photos);
const trip = {salt: 0, phase: 'go', leg: -1, land: '', tone: 0, seen: [], moves: [], items: [], babies: 0, shots: [], from: 0, to: 0, gates: null, warp: null, event: null, card: null, mom: 0, hello: -9, tips: 0, gifts: 0, giftAt: 0, trips: 0};
const jumble = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const unseen = id => !saved.book[id], landName = (l, id) => LANG[l]['x_' + id], photoSay = (l, id) => LANG[l]['x_' + id].join('! ');

function tripBegin() {
  const p = players[0]; pilotReset(p); p.b = bodyData(); Object.assign(run, {k0: 0, k1: 0, goal: 1});
  Object.assign(trip, {salt: Math.floor(Math.random() * 1e4), phase: 'go', leg: -1, land: '', seen: [], moves: [], items: [], babies: 0, shots: [], from: 0, to: 5, gates: null, warp: null, event: null, card: null, mom: 0, nest: false, hello: -9, tips: 0, gifts: 0});
}
const scenery = () => trip.nest ? NEST : LANDS[trip.land];
function tripIntro() { setState('intro'); const [a, b] = T('d_trip'); tell(a, b, 'tilt'); if (trip.trips++) sayKey('x_more', 4); else say(l => LANG[l].d_trip.join('. '), 4); }
function tripTrack(p, q, t) { dodgeTrack(p, q, t); copyTrack(p, q, t); }

/* Ghép đường bay cho một vùng đất: mỗi đoạn một trò, thứ tự xáo mỗi lần mỗi khác */
function tripBuild(from) {
  const L = LANDS[trip.land], list = trip.items = []; let d = from + 5; const put = o => list.push({d, ...o}), shoot = id => { put({k: 'photo', id, x: pick([-.8, .8]), snap: 0}); d += 9; };
  const [a, b, r] = L.photos, fresh = [a, b].filter(unseen), first = pick(fresh.length ? fresh : [a, b]), other = first === a ? b : a, lucky = Math.random() < (!unseen(r) ? .3 : fresh.length ? .3 : .7); // đủ hai thứ thường gặp rồi thì thứ hiếm dễ hiện hơn
  const left = L.moves.filter(m => !trip.moves.includes(m)), move = pick(left.length ? left : L.moves); trip.moves.push(move);
  const chunk = {
    row: () => { for (let i = 0; i < 3; i++) { const open = pick([-1, 0, 1]); let shut = [-1, 0, 1].filter(x => x !== open); if (Math.random() > .15 + trip.leg * .16) shut = [pick(shut)]; put({k: 'row', star: Math.random() < .75 ? open : null, items: shut.map(x => ({x, k: pick(L.foes), s: Math.random() * 6}))}); d += 4.7; } },
    trail: () => { const q = Math.random() * TAU, w = (.34 + Math.random() * .22) * pick([-1, 1]); for (let i = 0; i < 10; i++) { put({k: 'star', x: Math.sin(q + i * w) * .85}); d += .95; } d += 1.6; },
    hoops: () => { let x = pick([-.65, .65]); for (let i = 0; i < 3; i++) { put({k: 'hoop', x}); x = -Math.sign(x) * (.3 + Math.random() * .5); d += 3.5; } },
    photo: () => shoot(first), photo2: () => shoot(lucky ? r : other), baby: () => { put({k: 'baby', x: pick([-.7, .7]), n: trip.leg}); d += 5; }, event: () => { put({k: 'event', move}); d += 7; },
  };
  const fun = jumble(['trail', 'hoops']); let mid2 = jumble(['row', 'row', 'photo', 'photo2', 'event', 'baby', fun[1]]);
  while (Math.abs(mid2.indexOf('photo') - mid2.indexOf('photo2')) === 1) mid2 = jumble(mid2); // hai tấm ảnh không đi liền nhau
  for (const k of [fun[0], ...mid2]) chunk[k]();
  trip.from = from; trip.to = d;
}
function openFork(ids, p) { trip.phase = 'fork'; trip.gates = {d: p.alt + 7, ids: jumble(ids), lean: -1, held: 0, at: time, wait: 0}; trip.items = []; sayKey('x_fork', 3); sfx.beep(0); }
function enterLand(id, p) {
  const was = LANDS[trip.land], L = LANDS[id]; trip.leg++; Object.assign(trip, {land: id, tone: Math.floor(Math.random() * L.tones.length), salt: Math.floor(Math.random() * 1e4), phase: 'fly', gates: null, hello: time}); trip.seen.push(id); run.k0 = run.k1 = L.far ? 4 : 1;
  bits.length = words.length = 0; tripBuild(p.alt); L.far && !(was && was.far) ? sayKey('x_space', 3) : sayKey('x_at', 3, id);
}
function nextStop(p) { // hết một vùng: tới ngã rẽ, hoặc gặp sao mẹ
  if (trip.leg + 1 < opts.legs) return openFork(jumble(Object.keys(LANDS).filter(k => LANDS[k].far && !trip.seen.includes(k))).slice(0, 2), p);
  trip.items = []; trip.phase = 'warp'; trip.warp = {t: 0, i: -1, cut: false}; sfx.whoosh(); // bay vào trời sao, nơi sao mẹ đang đợi
}

function tripJump(p) {
  const e = trip.event; if (e && !e.done && time - e.at > .3) { p.b.jumps++; if (!stream) p.b.key = true; p.hopAt = -9; }
  dodgeJump(p);
}
function tripPlay(dt) {
  if (away()) { if (trip.event) trip.event.at += dt; return; }
  const p = players[0], since = time - p.hitAt, ease = k => 1 - Math.exp(-dt * k); let want = 1 + (time - p.starAt < 1 ? .35 : 0);
  if (!trip.warp) glide(p, dt);
  if (trip.phase === 'fork') want = forkPlay(p, dt);
  if (trip.phase === 'warp') want = 1.1;
  if (trip.event) want = eventPlay(p, dt);
  if (since < .5) want = .12; if (!trip.event) want *= keepPlace(p, dt);
  p.v = lerp(p.v, want, ease(since < .5 ? 14 : want < .5 ? 5 : 2.2)); p.alt += p.v * CRUISE * dt; if (p.push < .25 && p.v > .5) p.push = .25 + (p.v - 1) * .8;
  if (trip.gifts && time > trip.giftAt) { trip.gifts--; trip.giftAt = time + .16; scoop(p); }
  if (trip.card && time - trip.card.at > 3) trip.card = null;
  if (trip.warp) warpPlay(p, dt);
  else if (trip.phase === 'go' && p.alt > 5) openFork(Object.keys(LANDS).filter(k => !LANDS[k].far), p);
  else if (trip.phase === 'fly') { for (const it of trip.items) if (!it.off && it.d - p.alt < 8) meet(it, p, dt, since); if (p.alt > trip.to && !trip.event) nextStop(p); }
  else if (trip.phase === 'mom' && trip.mom - p.alt < 2.6) arrive();
}
function meet(it, p, dt, since) { // gặp từng thứ trên đường
  const rel = it.d - p.alt, near = Math.abs(p.px - it.x);
  if (it.k === 'star') { if (Math.abs(rel) < .4 && near < .5) { it.off = true; scoop(p); } }
  else if (it.k === 'hoop') { if (rel < 0) { it.off = true; if (near < .44) { it.won = time; scoop(p); sfx.great(); p.starAt = time; } } }
  else if (it.k === 'row') {
    if (Math.abs(rel) < .42) { if (it.star !== null && Math.abs(p.px - it.star) < .62) { it.star = null; scoop(p); } if (!hopF(p) && since > 1.4) for (const q of it.items) if (Math.abs(p.px - q.x) < .52) { bonk(p); break; } }
    if (rel < -.42) it.off = true;
  } else if (it.k === 'photo') {
    if (rel < 6.5) it.d += CRUISE * .4 * p.v * dt; // bay cùng một quãng cho bé kịp lại gần
    if (rel < 5.5 && !it.told) { it.told = true; if (trip.tips < 2) { trip.tips++; sayKey('x_photo', 2); } }
    if (rel < 3 && rel > -.6 && near < .78) { it.snap += dt; if (it.snap > .3) snapIt(it, p); }
    if (rel < -1.6) it.off = true;
  } else if (it.k === 'baby') {
    if (rel < 5.5 && !it.told) { it.told = true; sayKey('x_see', 2); }
    if (rel < 4) it.x = lerp(it.x, p.px, 1 - Math.exp(-dt * .35)); // sao nhí cũng bơi lại phía bé một chút
    if (Math.abs(rel) < .6 && near < .6) { it.off = true; trip.babies++; p.starAt = time; cheer(p, 22); sfx.great(); sayKey('x_got', 3); }
    else if (rel < -1) { it.d = p.alt + 7; it.told = false; trip.to = Math.max(trip.to, it.d + 3); } // lỡ mất thì sao nhí bay vòng lại, không bao giờ mất hẳn
  } else if (it.k === 'event' && rel < 0) {
    it.off = true; Object.assign(p.b, {hold: 0, claps: 0, jumps: 0, stand: null, key: false}); trip.event = {move: it.move, at: time, part: 0, done: 0, again: false}; sayKey('x_' + it.move, 3); sfx.beep(0);
  }
}
function scoop(p) { p.got++; p.starAt = Math.max(p.starAt, time - .5); p.push = 1; sfx.star(p.got); cheer(p, 8); const c = $('count'); c.textContent = p.got; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
function snapIt(it, p) {
  const isNew = unseen(it.id); it.off = true; saved.book[it.id] = (saved.book[it.id] || 0) + 1; persist(); paintBook();
  flash = 1.6; sfx.snap(); if (isNew) sfx.great(); cheer(p, isNew ? 18 : 8); trip.card = {id: it.id, at: time, isNew}; if (!trip.shots.some(s => s.id === it.id)) trip.shots.push({id: it.id, isNew});
  say(l => photoSay(l, it.id), 2);
}

/* Bất ngờ giữa đường: bạn ếch làm mẫu, bé làm theo. Làm được thì có quà; không làm thì một lát sau vẫn bay tiếp */
function eventPlay(p, dt) {
  const e = trip.event, b = p.b, q = time - e.at;
  if (e.done) { if (time - e.done > (e.miss ? .5 : 1.5)) trip.event = null; return e.miss ? 1 : 1.5; }
  if (q < .6) { Object.assign(b, {claps: 0, hold: 0}); return .3; }
  if (e.move === 'jump') e.part = b.jumps; else if (e.move === 'clap') e.part = b.claps / 3; else { b.hold = b.ok[e.move] && here(p, 400) ? b.hold + dt : Math.max(0, b.hold - dt * 1.5); e.part = b.hold / .45; }
  if (b.key) e.part = 1; p.moved = lastJump = time;
  if (e.part >= 1) { e.done = time; trip.gifts = 6; trip.giftAt = time + .25; sfx.great(); cheer(p, 24); say(l => pick(LANG[l].onBeat.slice(1)), 3); if (e.move === 'wings') sfx.whoosh(); }
  else if (q > 5 && !e.again) { e.again = true; sayKey('x_' + e.move, 2); } else if (q > 10) { e.done = time; e.miss = true; }
  return .22;
}

/* Ngã rẽ: hai cổng có hình, bước sang bên nào thì bay vào cổng đó */
function forkPlay(p, dt) {
  const G = trip.gates, rel = G.d - p.alt, lean = p.px < -.3 ? 0 : p.px > .3 ? 1 : -1; p.moved = time;
  if (lean !== G.lean) { G.lean = lean; G.held = 0; if (lean >= 0 && time - G.at > 1.4) { sfx.tap(lean ? 7 : 4); say(l => landName(l, G.ids[lean]), 3); } }
  if (lean >= 0) G.held += dt; if (rel < 2.7) G.wait += dt;
  if (G.wait > 6 && !G.again) { G.again = true; sayKey('x_fork', 2); }
  if (rel < 2.7 && (G.held > .55 || G.wait > 12)) { const i = lean >= 0 ? lean : p.px > 0 ? 1 : 0; trip.phase = 'warp'; trip.warp = {t: 0, i, id: G.ids[i], cut: false}; sfx.whoosh(); sfx.great(); }
  return clamp((rel - 2.3) / 2.4, 0, 1);
}
function warpPlay(p, dt) {
  const w = trip.warp; w.t += dt / 1.3; if (!w.cut && w.id) p.px = lerp(p.px, w.i ? .95 : -.95, 1 - Math.exp(-dt * 7)); p.pv = 0;
  if (w.t > .5 && !w.cut) { w.cut = true; if (w.id) { enterLand(w.id, p); p.px = 0; } else { trip.nest = true; trip.phase = 'mom'; trip.mom = p.alt + 9; trip.card = null; sayKey('x_mom', 3); } } if (w.t >= 1) trip.warp = null;
}
function tripStars() { return 0; }
function tripLand() { trip.phase = 'end'; trip.event = trip.card = null; players[0].px = players[0].bank = 0; setState('end'); sayKey('x_final', 4); }
function tripAgain() { begin(); tripIntro(); }
function tripGuide() {
  if (!trip.event && astray()) return;
  const p = players[0], e = trip.event; if (e && !e.done) return tell(T('x_' + e.move)); if (trip.phase === 'fork') return tell(T('x_fork'), '', 'tilt');
  dodgeGuide();
}

/* ───── Vẽ ───── */
const plain = (s, x, y, size, c) => { g.font = `800 ${size}px 'Baloo 2',sans-serif`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y); };
function label(s, x, y, w, size, c) { // tên dài thì ngắt làm hai dòng cho vừa khung
  g.font = `800 ${size}px 'Baloo 2',sans-serif`; let rows = [s]; if (g.measureText(s).width > w) { const a = s.split(' '), k = Math.ceil(a.length / 2); rows = [a.slice(0, k).join(' '), a.slice(k).join(' ')].filter(Boolean); }
  const z = Math.min(size, size * w / Math.max(...rows.map(r => g.measureText(r).width))); rows.forEach((r, i) => plain(r, x, y + (i - (rows.length - 1) / 2) * z * 1.02 + z * .34, z, c));
}
function photoCard(id, isNew) { // tấm ảnh dán sổ, rộng 150
  const [a, b] = LANDS[landOf(id)].tones[0]; box(-78, -88, 156, 190, 12, '#141a4540'); box(-75, -92, 150, 186, 12, '#fff'); g.save(); g.beginPath(); g.roundRect(-65, -82, 130, 124, 7); g.clip(); const q = g.createLinearGradient(0, -82, 0, 42); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-65, -82, 130, 124); at(0, -20, .8, () => PHOTOS[id](time)); g.restore();
  label(T('x_' + id)[0], 0, 67, 134, 22, '#141a45'); if (rare(id)) star(58, -76, 13, '#ffb300'); if (isNew) for (let i = 0; i < 5; i++) { const t = (time * .8 + i / 5) % 1; g.globalAlpha = 1 - t; star(Math.cos(i * 1.9) * (70 + t * 34), -16 + Math.sin(i * 1.9) * (84 + t * 30), 9, '#ffd23f', t * 3); g.globalAlpha = 1; }
}
const tripX = x => laneX(players[0]) + x * laneW() * SIDE, tripY = d => flightY(players[0]) - 88 * shipS() - (d - players[0].alt) * 100;
function tripScene(W, H) {
  const p = players[0], L = scenery(), b = base();
  if (L) L.draw(W, H, time, L.tones[trip.nest ? 0 : trip.tone]); else { sky(clamp(camAlt * .05, 0, .6), camAlt * 100 + b - 606, W, H, time, 0); ground(0, b + camAlt * 100, W, time, mid()); }
  if (state === 'end') return tripEnd(W);
  if (state === 'play' || state === 'arrive') {
    if (trip.mom) at(mid(), tripY(trip.mom) - 60, 1.15, () => motherStar(time));
    if (trip.gates) gatesDraw(); itemsDraw(H); if (trip.event) eventDraw();
  }
  if (state !== 'home') for (let i = 0; i < trip.babies; i++) babyFly(i); ship(p);
  for (const it of trip.items) if (it.k === 'hoop') hoopDraw(it, 0);
  if (state !== 'play') return;
  if (trip.card) { const q = time - trip.card.at, f = clamp((q - 2.1) / .6, 0, 1), s = q < .3 ? .5 + q * 2.6 : 1.25 + Math.sin(time * 3) * .02; at(lerp(mid(), 54, f * f), lerp(260, 600, f * f), s * (1 - f * .85), () => photoCard(trip.card.id, trip.card.isNew), (1 - f) * -.05); }
  const q = time - trip.hello; if (q < 2.6 && trip.land) { g.globalAlpha = clamp((2.6 - q) * 2, 0, 1); const s = landName(opts.lang, trip.land), z = Math.min(70, free() * 1.5 / s.length); text(s, mid(), 250, z * Math.min(1, .6 + q * 2), '#fff'); g.globalAlpha = 1; }
  if (trip.warp) warpDraw(W, H);
}
function babyFly(i) { // bay theo hai bên như đàn chim
  const p = players[0], s = i & 1 ? 1 : -1, row = i >> 1, x = shipX(p), y = shipY(p), f = p.trail = p.trail || []; f[i] = f[i] || {x: x + s * 60, y: y - 200};
  f[i].x = lerp(f[i].x, x + s * (112 + row * 62), .09); f[i].y = lerp(f[i].y, y - 26 + row * 52 + Math.sin(time * 3 + i * 2) * 8, .12); at(f[i].x, f[i].y, .95, () => babyStar(i, time));
}
function hoopDraw(it, back) { // vòng bay: nửa sau vẽ trước máy bay, nửa trước vẽ sau, để thấy máy bay chui qua
  const y = tripY(it.d), won = it.won ? clamp((time - it.won) * 1.6, 0, 1) : 0; if (y < -60 || y > 760 || won >= 1) return; g.save(); g.translate(tripX(it.x), y); g.globalAlpha = 1 - won; g.scale(1 + won * .7, 1 + won * .7);
  for (const [w, c] of [[17, '#141a45'], [11, it.won ? '#8dff9d' : '#ffc21f'], [4, '#fff3b0']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 0, 82, 25, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); } g.restore();
}
function itemsDraw(H) {
  const p = players[0], size = Math.min(62, laneW() * .13);
  for (const it of trip.items) {
    const y = tripY(it.d), x = tripX(it.x || 0); if (y < -150 || y > H + 130) continue;
    if (it.k === 'hoop') hoopDraw(it, 1);
    else if (it.k === 'row') { if (it.star !== null) star(tripX(it.star), y, size * .5, '#ffd23f', Math.sin(time * 2 + it.d) * .25); for (const q of it.items) at(tripX(q.x) + Math.sin(time * 2 + q.s) * 6, y, size / 46, () => ITEM[q.k](time + q.s)); }
    else if (it.off) continue;
    else if (it.k === 'star') star(x, y, 25 + Math.sin(time * 5 + it.d) * 2, '#ffd23f', Math.sin(time * 2 + it.d) * .25);
    else if (it.k === 'baby') at(x, y + Math.sin(time * 2.4) * 8, 1.15, () => { g.globalAlpha = .3; el(0, 0, 52, 52, '#dff4ff'); g.globalAlpha = 1; babyStar(it.n, time); g.strokeStyle = '#ffffffd0'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.stroke(); line('#fff', 5, -34, -20, -30, -32, -18, -38); });
    else if (it.k === 'photo') at(x, y + Math.sin(time * 1.8 + it.d) * 6, 1.02, () => {
      const on = it.snap > 0, k = it.d - p.alt < 5.5; g.globalAlpha = .26; el(0, 0, 92, 92, '#fff'); el(0, 0, 72, 72, '#fff'); g.globalAlpha = 1; PHOTOS[it.id](time);
      if (k) { const r = on ? 78 : 92 + Math.sin(time * 7) * 5; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const [w, c] of [[11, '#141a45'], [6, on ? '#5dff8a' : '#fff']]) { line(c, w, sx * r, sy * r, sx * (r - 26), sy * r); line(c, w, sx * r, sy * r, sx * r, sy * (r - 26)); } } // khung ngắm của máy ảnh
    });
  }
}
function gatesDraw() {
  const G = trip.gates, y = tripY(G.d), r = Math.min(112, laneW() * .165); if (y < -r * 2) return;
  G.ids.forEach((id, i) => {
    const L = LANDS[id], on = G.lean === i, s = (on ? 1.1 + Math.sin(time * 8) * .03 : G.lean >= 0 ? .88 : 1 + Math.sin(time * 3 + i * 2) * .02) * r / 100, x = tripX(i ? .98 : -.98);
    at(x, y, s, () => {
      if (on) { g.globalAlpha = .4; el(0, 0, 132, 132, '#fff3a6'); g.globalAlpha = 1; } for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + time * .8; el(Math.cos(a) * 112, Math.sin(a) * 112, 11, 11, k & 1 ? '#ffc21f' : '#f0433a'); } el(0, 0, 108, 108, '#fff');
      g.save(); g.beginPath(); g.arc(0, 0, 97, 0, TAU); g.clip(); const q = g.createLinearGradient(0, -97, 0, 97); q.addColorStop(0, L.tones[0][0]); q.addColorStop(1, L.tones[0][1]); g.fillStyle = q; g.fillRect(-97, -97, 194, 194); if (L.far) for (let k = 0; k < 16; k++) el(rnd(k) * 190 - 95, rnd(k + 40) * 190 - 95, 2.4, 2.4, '#fff'); at(0, 0, 1.06, () => L.icon(time)); g.restore();
    });
    text(landName(opts.lang, id), x, y + r * 1.5, Math.min(32, r * 3.5 / landName(opts.lang, id).length * 1.05), '#fff');
  });
  const p = players[0]; if (trip.phase === 'fork' && G.lean < 0) for (const s of [-1, 1]) { const x = shipX(p) + s * (118 + (time * 60) % 26), yy = shipY(p) - 62; for (const [w, c] of [[17, '#141a45'], [9, '#fff']]) { line(c, w, x, yy - 18, x + s * 16, yy); line(c, w, x + s * 16, yy, x, yy + 18); } } // mũi tên nhắc nghiêng sang hai bên
}
function warpDraw(W, H) { // vòng tròn màu của vùng mới mở ra từ cổng, che cả màn hình rồi mở vào cảnh mới
  const w = trip.warp, L = w.id ? LANDS[w.id] : NEST, R = Math.hypot(W, H), p = players[0], G = trip.gates, x = G ? tripX(w.i ? .98 : -.98) : shipX(p), y = G ? tripY(G.d) : shipY(p) - 60; g.beginPath();
  if (!w.cut) { const r = R * clamp((w.t - .16) / .32, 0, 1) ** 1.5; if (!r) return; g.arc(x, y, r, 0, TAU); } else { g.rect(0, 0, W, H); g.arc(x, y, R * clamp((w.t - .54) / .46, 0, 1), 0, TAU, true); } g.fillStyle = L.tones[0][1]; g.fill();
}
function eventDraw() {
  const e = trip.event, q = time - e.at, f = e.done ? time - e.done : 0, far = LANDS[trip.land].far, cx = mid(), slide = 1 - clamp(q / .5, 0, 1) ** .5, gone = f ** 2 * 900, wall = 322 - slide * 420;
  if (e.move === 'wings') { const k = e.done && !e.miss ? 2.4 : 1; g.globalAlpha = .7 * clamp(q * 2, 0, 1) * clamp(2 - f * 1.4, 0, 1); for (let i = 0; i < 26; i++) { const y = (rnd(i) * 900 + time * (520 + rnd(i + 3) * 420) * k) % 900 - 90, x = cx + (rnd(i + 9) - .5) * laneW() * 1.1 + Math.sin(y * .012 + i) * 24; line(far ? '#ffe08a' : '#fff', 6, x, y, x + 10, y + 34 * k, x, y + 74 * k); } g.globalAlpha = 1; }
  if (e.move === 'up') for (let i = 0; i < 9; i++) { const t = (time * (.34 + rnd(i) * .3) + rnd(i + 5)) % 1, won = e.done && !e.miss, x = cx + (rnd(i + 2) - .5) * laneW() * 1.15; won ? star(lerp(x, shipX(players[0]), t * t), lerp(-40, shipY(players[0]) - 70, t), 20, '#ffd23f', t * 6) : at(x + 130 - t * 260, -60 + t * 620, .62, () => DECOR.comet(time + i)); }
  if (e.move === 'clap') { const c = far ? ['#7d62b8', '#9a7fd0'] : ['#7784b4', '#9ba7d0'], out = e.done && !e.miss ? 1 : clamp(e.part, 0, 1) * .6; for (let i = 0; i < 11; i++) { const s = i & 1 ? 1 : -1, x = cx + (i - 5) * laneW() * .098, push = s * (out * 60 + (e.done ? f * 900 : 0)); g.globalAlpha = e.done ? clamp(1 - f, 0, 1) : .96; puff(x + push + Math.sin(time * 1.5 + i) * 9, wall + (i % 3) * 24 + (e.miss ? f * 600 : 0), 1.2 + rnd(i) * .4, c[i % 2]); } g.globalAlpha = 1; }
  if (e.move === 'jump') for (const i of [-1, 0, 1]) at(cx + i * laneW() * .3, wall + (i ? 0 : -12) + (e.done ? f * 1100 : 0), laneW() / 440, () => far ? rock(62, time * .3 + i) : ITEM.storm(time + i));
  const y = 268 - slide * 420 - (e.done ? gone : 0); // bạn ếch đứng trên ván bay làm mẫu
  for (const s of [-1, 1]) poly('#ff9433', cx + s * 38 - 10, y + 20, cx + s * 38 + 10, y + 20, cx + s * 38, y + 46 + Math.sin(time * 30 + s) * 7); el(cx, y + 13, 84, 15, '#59618a'); el(cx, y + 6, 84, 13, '#c9d2ea');
  at(cx, y, .66, () => suit({c: '#2fb457', d: '#1a7a3a'}, null, e.done && !e.miss ? POSES.up(time) : POSES[e.move](time), time)); if (!e.done && e.part > 0) ring(cx, y - 137, 46, clamp(e.part, 0, 1));
}
function tripEnd(W) {
  const n = trip.shots.length, cx = mid(), ring2 = front => { for (let i = 0; i < trip.babies; i++) { const a = time * .9 + i / trip.babies * TAU, z = Math.sin(a); if (z > 0 === front) at(cx + Math.cos(a) * 184, 284 + z * 54, .9 + z * .18, () => babyStar(i, time)); } };
  ring2(false); at(cx, 256, .82, () => motherStar(time)); ring2(true); // sao nhí bay vòng quanh sao mẹ
  ship(players[0]); const gap = Math.min(112, (free() - 40) / Math.max(1, n)); trip.shots.forEach((s, i) => { const q = clamp((time - stateAt - .5 - i * .3) * 3, 0, 1); if (q) at(cx + (i - (n - 1) / 2) * gap, 648 - gap * .57 + (1 - q) * 160, gap / 168, () => photoCard(s.id, s.isNew), (rnd(i + 1) - .5) * .12); });
}
function tripRail() { // bản đồ nhỏ: nơi đã qua có hình, nơi chưa tới là dấu hỏi
  const x = 56, y0 = 654, y1 = 222, N = opts.legs + 1, Y = k => lerp(y0, y1, k / N), n = trip.leg + 1, p = players[0], pos = trip.phase === 'mom' ? n + clamp(1 - (trip.mom - p.alt) / 9, 0, 1) * .7 + .3 : n + clamp((p.alt - trip.from) / Math.max(1, trip.to - trip.from), 0, 1) * .62;
  line('#141a45', 16, x, y0, x, y1); line('#ffffff66', 7, x, y0, x, y1); line('#ffc21f', 7, x, y0, x, Y(pos));
  for (let k = 0; k <= N; k++) { const y = Y(k), id = trip.seen[k - 1], on = k === n; el(x, y, on ? 35 : 30, on ? 35 : 30, on ? '#ffc21f' : '#fff'); el(x, y, on ? 29 : 26, on ? 29 : 26, '#2a3a86'); if (!k) at(x, y + 2, .34, () => body(0)); else if (k === N) star(x, y, 17, '#ffd23f', Math.sin(time * 2) * .1); else if (id) at(x, y, .36, () => LANDS[id].icon(time)); else text('?', x, y + 12, 34, '#fff'); if (k && k < N && trip.babies >= k) at(x + 33, y - 17, .5, () => babyStar(k - 1, time)); }
  const y = Y(pos); el(x, y, 15, 15, '#fff'); el(x, y, 11, 11, p.c);
}

/* Sổ thám hiểm ở màn hình chính */
function buildBook() {
  for (const [k, L] of Object.entries(LANDS)) {
    const col = document.createElement('div'), h = document.createElement('b'); h.dataset.t = 'x_' + k; col.append(h);
    for (const id of L.photos) { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 180; b.dataset.id = id; b.append(c); if (rare(id)) { const s = document.createElement('i'); s.textContent = '★'; b.append(s); } const keep = g; g = c.getContext('2d'); at(90, 92, 1.05, () => PHOTOS[id](.9)); g = keep; b.style.setProperty('--a', L.tones[0][0]); b.style.setProperty('--b', L.tones[0][1]); b.onclick = () => { initAudio(); $('fact').textContent = T('x_' + id).join(': '); say(l => photoSay(l, id), 4); }; col.append(b); }
    $('cards').append(col);
  }
}
function paintBook() { const n = ALBUM.filter(id => !unseen(id)).length; for (const b of $('cards').querySelectorAll('button')) b.disabled = unseen(b.dataset.id), b.title = b.disabled ? '' : T('x_' + b.dataset.id)[0]; $('fact').textContent = T('x_count', n, ALBUM.length); }
