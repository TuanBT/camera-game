/* ───── Vẽ tự do: bảng vẽ ảo. Màu, cỡ nét, cục tẩy có sẵn trên màn hình, đưa tay chạm vào là chọn ─────
   Hình camera được phóng to quanh từng người, để cả tờ giấy và mọi nút đều nằm trong tầm tay, không phải với.
   Bút: nắm tay (hay chỉ ngón trỏ) là vẽ, xòe bàn tay là nhấc bút. Máy nào không nhận được bàn tay thì dùng cách cũ: dừng tay một nhịp là đặt bút, giữ yên thêm là nhấc bút.
   Tọa độ trên giấy tính theo chiều cao tờ giấy: u ngang, v dọc. */
const PAINTS = {red: '#f0433a', orange: '#ff8a1f', yellow: '#ffc21f', green: '#2fb457', blue: '#2f8cff', purple: '#9b5cf0', pink: '#ff6fb5', black: '#2b2f45', rainbow: ''};
const WIDTHS = [.012, .025, .05], SHEET = 720; // bề rộng nét tính theo bề ngang giấy; SHEET: chiều cao giấy, tính bằng điểm ảnh
const REACH = r => r.w / r.h > 1.5 ? 3 : 2.6; // tờ giấy rộng bằng mấy lần vai: càng nhỏ thì tay càng ít phải với
const PUT = .2, LIFT = .62, DOT = .95; // giây giữ yên để đặt bút, để nhấc bút, và để nhấc bút khi chỉ chấm một chấm
const rainbow = d => 'hsl(' + Math.round(d * 420 % 360) + ' 92% 56%)', hueOf = (a, d = time * .35) => a.rub ? '#ff9cb4' : PAINTS[a.ink] || rainbow(d);

function paneOf(p) { // khung giấy: một mình thì cả màn hình, hai người thì mỗi người một nửa
  const s = stage(), gap = 18; if (players.length < 2) return s;
  const w = (s.w - gap) / 2, h = Math.min(s.h, w * .8); return {x: s.x + Math.round(p.lane) * (w + gap), y: s.y + (s.h - h) / 2, w, h};
}
function trayOf(r) { // các nút trên giấy
  const A = r.w / r.h, R = A * .033, inks = Object.keys(PAINTS), step = .079, list = inks.map((c, i) => ({id: c, kind: 'ink', x: A * (.5 + (i - (inks.length - 1) / 2) * step), y: A * .062, wait: .22}));
  WIDTHS.forEach((w, i) => list.push({id: 'w' + i, kind: 'width', i, x: A * .943, y: A * (.2 + i * .1), wait: .28}));
  list.push({id: 'rub', kind: 'rub', x: A * .057, y: A * .2, wait: .28}, {id: 'undo', kind: 'undo', x: A * .057, y: A * .31, wait: .45}, {id: 'done', kind: 'done', x: A * .057, y: A * .44, wait: 1.1}); return {R, list};
}
const hand0 = () => ({on: false, wait: true, u: 0, v: 0, seen: -9, trail: [], down: false, still: 0, air: 0, from: null, held: false, btn: '', since: 0, used: false});
function newSheet(p) {
  const r = paneOf(p), old = p.hd.art, c = document.createElement('canvas'); c.height = SHEET; c.width = Math.round(SHEET * r.w / r.h); const k = c.getContext('2d'); k.lineCap = k.lineJoin = 'round';
  p.hd.art = {ink: old ? old.ink : 'blue', size: old ? old.size : 1, rub: false, S: old ? old.S : p.hd.S, eye: old ? old.eye : null, cv: c, k, strokes: [], live: null, len: 0, done: 0, main: old ? old.main : 1, hands: [hand0(), hand0(), hand0()], hot: null, flash: {}};
}
function brushTrack(m, x, y, t, S) { // lọc rung bàn tay; máy nhận nhầm tay một hai nhịp thì bỏ qua
  const f = m.f = m.f || [euro(1.3, 14), euro(1.3, 14)]; if (f[0].x !== null && t - f[0].t < .25 && Math.hypot(x - f[0].x, y - f[1].x) > .85 * S && (m.odd = (m.odd || 0) + 1) < 3) return; if (m.odd >= 3) f[0].x = f[1].x = null; m.odd = 0; m.x = sift(f[0], x, t); m.y = sift(f[1], y, t);
}
function paintNext() { for (const p of players) newSheet(p); goal.tip = time; goal.told = 0; }

/* Phóng to quanh người. Lúc đang đặt bút thì khung hình đứng yên, nhấc bút rồi mới trôi theo người. */
function lookAt(p, r, dt) {
  const a = p.hd.art, W = ratio(), A = r.w / r.h; if (!stream) { a.eye = {x: 0, y: 0, w: A, h: 1}; a.unit = .43; return; }
  a.S = lerp(a.S, p.hd.S, Math.min(1, dt * 2)); let w = Math.min(W, REACH(r) * a.S), h = w / A; if (h > 1) { h = 1; w = A; }
  const to = {x: clamp(p.hd.c[0] - w / 2, 0, W - w), y: clamp(p.hd.c[1] - (A > 1.5 ? 1.15 : 1.35) * a.S, 0, 1 - h), w, h}, e = a.eye;
  if (!e || Math.abs(e.w / e.h - A) > .01) a.eye = to; else if (!a.live) { const d = Math.max(Math.abs(to.x + w / 2 - e.x - e.w / 2), Math.abs(to.y - e.y)) / a.S, z = Math.abs(w / e.w - 1); if (d > .3 || z > .12) a.glide = true; if (a.glide) { for (const f of 'xywh') e[f] = lerp(e[f], to[f], Math.min(1, dt * 3)); if (d < .05 && z < .03) a.glide = false; } }
  a.unit = a.S / a.eye.h; // một bề ngang vai, tính theo chiều cao giấy
}

/* Nét vẽ: pts là [u, v, lúc, quãng đường đã đi]; dry: đã in xuống giấy tới điểm nào */
function ink(k, st, a, b, z, x, y, end) {
  const P = st.pts, X = i => x + P[i][0] * z, Y = i => y + P[i][1] * z, mx = i => (X(i - 1) + X(i)) / 2, my = i => (Y(i - 1) + Y(i)) / 2; if (b < a) return; k.lineCap = k.lineJoin = 'round'; k.lineWidth = st.w * z;
  if (P.length === 1) { k.fillStyle = st.c || rainbow(st.h); k.beginPath(); k.arc(X(0), Y(0), st.w * z * .6, 0, TAU); k.fill(); return; }
  if (st.c) { k.strokeStyle = st.c; k.beginPath(); a ? k.moveTo(mx(a), my(a)) : k.moveTo(X(0), Y(0)); for (let i = a; i < b; i++) k.quadraticCurveTo(X(i), Y(i), mx(i + 1), my(i + 1)); if (end) k.lineTo(X(b), Y(b)); k.stroke(); return; }
  for (const cap of ['round', 'butt']) for (let i = a; i < b; i++) { k.lineCap = cap; const c = k.createLinearGradient(i ? mx(i) : X(0), i ? my(i) : Y(0), mx(i + 1), my(i + 1) + .01), d0 = i ? (P[i - 1][3] + P[i][3]) / 2 : 0, d1 = (P[i][3] + P[i + 1][3]) / 2; for (let q = 0; q < 4; q++) c.addColorStop(q / 3, rainbow(st.h + lerp(d0, d1, q / 3))); k.strokeStyle = c; k.beginPath(); i ? k.moveTo(mx(i), my(i)) : k.moveTo(X(0), Y(0)); k.quadraticCurveTo(X(i), Y(i), mx(i + 1), my(i + 1)); if (end && i === b - 1) k.lineTo(X(b), Y(b)); k.stroke(); }
}
function soak(a, st, upTo, end) { a.k.globalCompositeOperation = st.rub ? 'destination-out' : 'source-over'; ink(a.k, st, st.dry, upTo, SHEET, 0, 0, end); a.k.globalCompositeOperation = 'source-over'; st.dry = upTo; }
function penDown(p, c) {
  const a = p.hd.art, r = paneOf(p); for (const q of a.hands) if (q !== c && q.down) penUp(p, q, false);
  a.live = {c: a.rub ? '#000' : PAINTS[a.ink], h: Math.random(), w: WIDTHS[a.size] * r.w / r.h * (a.rub ? 1.9 : 1), rub: a.rub, pts: [[c.u, c.v, time, 0]], dry: 0}; c.down = true; c.still = 0; c.trail.length = 0; a.main = a.hands.indexOf(c); if (a.main < 2) sfx.tap(5);
}
function penUp(p, c, away, trim = 0) { // away: tay vụt đi chỗ khác, cắt bỏ đoạn đường đi đó; trim: bỏ mấy phần giây cuối, lúc bàn tay đang xòe ra
  const a = p.hd.art, st = a.live; c.down = false; c.air = 0; c.from = [c.u, c.v]; c.trail.length = 0; a.live = null; if (!st) return; const P = st.pts; while (trim && P.length > st.dry + 2 && time - P.at(-1)[2] < trim) P.pop(); const n = P.length;
  if (away && !st.rub && n > 3) { // chỗ kết thúc thật là lúc tay chậm nhất ngay trước khi vụt đi
    const fast = i => Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / Math.max(.008, P[i][2] - P[i - 1][2]); let i0 = n - 1, top = 0, at0 = n - 1; while (i0 > 1 && P[n - 1][2] - P[i0 - 1][2] < 1.1) i0--;
    for (let i = Math.max(1, i0); i < n; i++) { const v = fast(i); if (v > top) { top = v; at0 = i; } } let cut = at0, low = 1e9; for (let i = at0; i >= Math.max(1, i0); i--) { const v = fast(i); if (v < low) { low = v; cut = i; } }
    if (top > 1.5 * a.unit && low < top * .5 && cut >= st.dry) P.length = Math.max(1, cut); else if (top > 1.5 * a.unit && i0 <= 1 && P[n - 1][3] < 1.6 * a.unit && low > 1.1 * a.unit) P.length = 0;
    if (P.length && P.length < n && P.at(-1)[3] < .1 * a.unit) P.length = 0; // cả nét chỉ là đường tay đi ngang qua
  }
  if (!P.length) return; a.strokes.push(st); if (byHand(c, a) && !st.rub && P.length > 8) { st.pts = iron(P); redraw(a); } else soak(a, st, P.length - 1, true); if (!st.rub) a.len += Math.max(.06, P.at(-1)[3]);
}
const byHand = (c, a) => a.hands.indexOf(c) < 2; // vẽ bằng tay, không phải bằng chuột
function iron(P) { // vuốt mượt nét vừa vẽ cho hết run tay; chỗ tay đi chậm như góc nhà thì giữ nguyên
  const N = 7, out = P.map((q, i) => { let u = 0, v = 0, w = 0; const n = Math.min(N, i, P.length - 1 - i); for (let j = -n; j <= n; j++) { const k = Math.exp(-j * j / 18); u += P[i + j][0] * k; v += P[i + j][1] * k; w += k; } return [u / w, v / w, q[2], q[3]]; }); return out;
}
function redraw(a) { a.k.clearRect(0, 0, a.cv.width, a.cv.height); for (const q of a.strokes) { q.dry = 0; soak(a, q, q.pts.length - 1, true); } }
function undo(a) { const st = a.strokes.pop(); if (!st) return false; if (!st.rub) a.len = Math.max(0, a.len - Math.max(.06, st.pts.at(-1)[3])); redraw(a); return true; }
function pressPot(p, b) {
  const a = p.hd.art, talk1 = f => solo() && say(f, 2); a.flash[b.id] = time; goal.used = true;
  if (b.kind === 'ink') { const same = a.ink === b.id && !a.rub; a.ink = b.id; a.rub = false; sfx.star(Object.keys(PAINTS).indexOf(b.id)); if (!same) talk1(l => LANG[l].f_color(LANG[l]['h_' + b.id])); }
  else if (b.kind === 'width') { const same = a.size === b.i; a.size = b.i; sfx.tap(b.i * 3); if (!same) talk1(l => LANG[l].f_width[b.i]); }
  else if (b.kind === 'rub') { if (!a.rub) talk1(l => LANG[l].f_rub); a.rub = true; sfx.tap(1); }
  else if (b.kind === 'undo') undo(a) ? sfx.oops() : sfx.tap(0);
  else if (a.done) { a.done = 0; sfx.tap(6); } else finishSheet(p);
}
function finishSheet(p) { const a = p.hd.art; if (a.done || a.len < .25) return; for (const c of a.hands) if (c.down) penUp(p, c, true); a.done = time; sfx.great(); }

function handStep(p, c, i, r, dt) {
  const a = p.hd.art, s = stage(), A = r.w / r.h, U = a.unit; let on, u, v, low = false, press = false;
  if (i < 2) { const m = p.hd.hands[i], e = a.eye; on = !!stream && here(p, 500) && m.on && !!e && !p.off; if (on) { u = (m.x - e.x) / e.h; v = (m.y - e.y) / e.h; low = m.y > p.hd.c[1] + (c.down ? 1.65 : 1.15) * a.S; } } // tay buông xuống là nghỉ
  else { u = (s.x + mouse.x * s.h - r.x) / r.h; v = (s.y + mouse.y * s.h - r.y) / r.h; on = mouse.x > -1 && u > -.02 && u < A + .02 && v > -.02 && v < 1.02; press = mouse.down; }
  if (on && i < 2 && (u < -.12 || u > A + .12 || v < -.12 || v > 1.12)) low = true;
  if (!on || low) { if (c.down && (low || time - c.seen > .35)) penUp(p, c, low); if (low || time - c.seen > .35) { c.on = false; c.wait = true; c.btn = ''; c.air = 0; c.trail.length = 0; c.from = null; } return; }
  u = clamp(u, 0, A); v = clamp(v, 0, 1); const k = i > 1 || !c.on ? 1 : 1 - Math.exp(-dt * 24); c.u = lerp(c.u, u, k); c.v = lerp(c.v, v, k); c.on = true; c.seen = time;
  // nút bấm
  const tray = trayOf(r); let best = null, near = 1e9; for (const b of tray.list) { if (a.done && b.kind !== 'done') continue; const d = Math.hypot(b.x - c.u, b.y - c.v) * (b.id === c.btn ? .8 : 1); if (d < near) { near = d; best = b; } }
  if (best && near < tray.R * (i > 1 ? 1.2 : 1.4) && !(c.down && i > 1)) {
    c.wait = true; if (c.down) penUp(p, c, true); if (c.btn !== best.id) { c.btn = best.id; c.since = time; c.used = i > 1 && press; } c.air = 0; c.trail.length = 0; c.from = null; const dead = best.kind === 'done' && !a.done && a.len < .25;
    if (i > 1 ? press && !c.was : !c.used && !dead && time - c.since > best.wait) { c.used = true; if (!dead) pressPot(p, best); } if (i < 2 && !c.used && !dead) a.hot = {id: best.id, f: (time - c.since) / best.wait}; c.was = press; return;
  }
  c.btn = ''; if (a.done) { c.was = press; return; }
  if (i > 1) { if (press && !c.down && !c.was) penDown(p, c); else if (!press && c.down) penUp(p, c, false); c.was = press; } // chuột: bấm giữ để vẽ
  else {
    c.trail.push([c.u, c.v, time]); while (c.trail.length && time - c.trail[0][2] > 1.3) c.trail.shift();
    let j = c.trail.length - 1; const tol = (c.down ? .075 : .1) * U; while (j >= 0 && Math.hypot(c.trail[j][0] - c.u, c.trail[j][1] - c.v) < tol) j--; c.still = time - (c.trail[j + 1] ? c.trail[j + 1][2] : time); // đã giữ yên bao lâu
    const grip = p.hd.hands[i].grip; c.grip = grip;
    if (grip === 'up') { c.wait = false; if (c.down) { penUp(p, c, false, .1); sfx.tap(-3); } }
    else if (grip) { if (!c.down && !a.hands[1 - i].down && near > tray.R * 1.7 && (!c.wait || c.still > .3)) { c.wait = false; penDown(p, c); } } // vừa chọn màu hay vừa đưa tay lên thì dừng một nhịp mới đặt bút, kẻo kéo theo một vệt
    else if (!c.down) {
      c.air += dt; if (c.from && Math.hypot(c.u - c.from[0], c.v - c.from[1]) > .22 * U) c.from = null; const other = a.hands[1 - i], busy = other.down && other.still < .35 && a.live && a.live.pts.at(-1)[3] > .15 * U;
      if (near < tray.R * 2.4) c.air = 0; // sát nút bấm thì chưa đặt bút, kẻo để lại chấm thừa
      else if (!busy && !c.from && v < 1 && (c.still > PUT || c.air > (c.held ? 1.25 : .75))) { if (other.down && a.live && a.live.pts.at(-1)[3] < .12 * U) { a.live = null; other.down = false; } c.held = false; penDown(p, c); }
    } else { const went = a.live.pts.at(-1)[3] > .22 * U; if (c.still > (went ? LIFT : DOT)) { c.held = true; penUp(p, c, false); sfx.tap(-3); return; } }
  }
  if (!c.down) return; const st = a.live, L = st.pts.at(-1), d = Math.hypot(c.u - L[0], c.v - L[1]); if (d > .0035) { st.pts.push([c.u, c.v, time, L[3] + d]); lastJump = nagAt = time; goal.drew = true; }
  if (st.rub) { if (st.pts.length - 1 > st.dry) soak(a, st, st.pts.length - 1, false); } else { let n = st.dry; while (n < st.pts.length - 2 && time - st.pts[n + 1][2] > 1.4) n++; if (n > st.dry + 40) soak(a, st, n, false); }
}
function paintStep(dt) {
  for (const p of players) { const a = p.hd.art, r = paneOf(p); lookAt(p, r, dt); a.hot = null; if (p.hd.key) { p.hd.key = false; finishSheet(p); } a.hands.forEach((c, i) => handStep(p, c, i, r, dt)); }
  if (players.every(p => p.hd.art.done)) {
    for (const p of players) { const a = p.hd.art, c = document.createElement('canvas'); c.height = SHEET / 2; c.width = a.cv.width / 2; c.getContext('2d').drawImage(a.cv, 0, 0, c.width, c.height); album.push({page: c}); p.pts++; p.alt++; }
    if (solo()) tally(players[0].pts); goal.done = time + 2.6; goal.first = time; sfx.win(); sayKey('f_done', 3); for (let i = 0; i < 40; i++) sparkle(Math.random() * ratio(), Math.random() * .7, 1);
  } else if (goal.told < 2 && players[0].hd.art.len > 2.5 && time - goal.tip > 24) { goal.tip = time; goal.told++; sayKey('f_turn', 2); }
}
function paintGuide() {
  const A = players.map(p => p.hd.art); if (goal.done) return tell(T('f_done')); if (A.some(a => a.done)) return tell(T('f_wait'));
  const len = Math.min(...A.map(a => a.len + (a.live ? a.live.pts.at(-1)[3] : 0))); const grip = players.some(p => p.hd.hands.some(m => m.grip)); tell(len < .3 ? T(stream && handsOn ? 'f_grip' : 'f_tip') : stream && (len < 2.5 || Math.floor(time / 6) % 2) ? T(grip ? 'f_grip' : 'f_hold') : T('f_end'), players.some(p => p.near) ? T('back') : '');
}

/* ───── Hình ───── */
function brush(x, y, z, c, left, up) { // cọ vẽ: đầu cọ ở (0, 0); up: đang nhấc khỏi giấy
  if (up) { el(x, y, 9 * z, 9 * z, '#141a4555'); el(x, y, 5 * z, 5 * z, c); } at(x + (left ? -1 : 1) * up * 12 * z, y - up * 20 * z, z, () => { g.rotate(left ? .6 : -.6); box(-13, 30, 26, 104, 12, '#fff'); poly('#fff', -14, 34, 0, -6, 14, 34); box(-8, 44, 16, 86, 8, '#e9a23b'); box(-8, 44, 6, 86, 3, '#ffc877'); box(-10, 30, 20, 20, 3, '#aab4d6'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(13, 14, 12, 24, 9, 32); g.lineTo(-9, 32); g.bezierCurveTo(-12, 24, -13, 14, 0, 0); g.fill(); });
}
function rubber(x, y, z) { at(x, y, z, () => { g.rotate(-.5); box(-25, -16, 50, 32, 8, '#fff'); box(-21, -12, 42, 24, 5, '#ff9cb4'); box(0, -12, 21, 24, 5, '#5b7cff'); }); }
function trayDraw(p, r) {
  const a = p.hd.art, {R, list} = trayOf(r), H = r.h, X = b => r.x + b.x * H, Y = b => r.y + b.y * H, q = R * H, inks = list.filter(b => b.kind === 'ink'), x0 = X(inks[0]) - q * 1.5, yi = Y(inks[0]);
  if (!a.done) { const pad = (x, y, w, h) => { box(x, y + q * .12, w, h, q * 1.3, '#141a4522'); box(x, y, w, h, q * 1.3, '#ffffffee'); }; pad(x0, yi - q * 1.32, X(inks.at(-1)) - x0 + q * 1.5, q * 2.64); for (const [k, n] of [['width', 3], ['rub', 2]]) { const l = list.filter(b => b.kind === k || (k === 'rub' && b.kind === 'undo')), y0 = Y(l[0]) - q * 1.4; pad(X(l[0]) - q * 1.3, y0, q * 2.6, Y(l[n - 1]) - y0 + q * 1.4); } }
  for (const b of list) {
    if (a.done && b.kind !== 'done') continue; const x = X(b), y = Y(b), hot = a.hot && a.hot.id === b.id ? a.hot.f : 0, pop = Math.max(0, 1 - (time - (a.flash[b.id] || -9)) * 3), on = b.kind === 'ink' ? a.ink === b.id && !a.rub : b.kind === 'width' ? a.size === b.i : b.kind === 'rub' && a.rub, z = q * (1 + (on ? .16 : 0) + Math.min(.16, hot * .2) + pop * .25);
    if (b.kind === 'ink') { if (on) el(x, y, z * 1.12, z * 1.12, '#141a45'); el(x, y, z * .98, z * .98, '#fff'); if (PAINTS[b.id]) el(x, y, z * .84, z * .84, PAINTS[b.id]); else { const c = g.createConicGradient(0, x, y); for (let i = 0; i < 7; i++) c.addColorStop(i / 6, `hsl(${i * 60} 92% 56%)`); el(x, y, z * .84, z * .84, c); } el(x - z * .3, y - z * .36, z * .2, z * .12, '#ffffffb0', -.6); }
    else if (b.kind === 'done') { const ok = a.len + (a.live ? a.live.pts.at(-1)[3] : 0) > .25; g.globalAlpha = ok ? 1 : .35; el(x, y, z * 1.34, z * 1.34, '#fff'); el(x, y, z * 1.18, z * 1.18, a.done ? '#2f8cff' : '#2fb457'); if (a.done) brush(x - z * .5, y - z * .62, z / 78, '#fff', false, 0); else line('#fff', z * .3, x - z * .5, y + z * .04, x - z * .12, y + z * .42), line('#fff', z * .3, x - z * .12, y + z * .42, x + z * .56, y - z * .4); g.globalAlpha = 1; }
    else { el(x, y, z, z, on ? '#141a45' : '#eef2ff'); if (b.kind === 'width') el(x, y, z * [.2, .38, .62][b.i], z * [.2, .38, .62][b.i], on ? a.rub ? '#fff' : hueOf(a) : '#5b648f'); else if (b.kind === 'rub') rubber(x, y, z / 34); else { g.globalAlpha = a.strokes.length || a.live ? 1 : .35; g.lineWidth = z * .2; g.lineCap = 'round'; g.strokeStyle = '#141a45'; g.beginPath(); g.arc(x + z * .04, y + z * .08, z * .42, Math.PI * .95, Math.PI * 2.55); g.stroke(); poly('#141a45', x - z * .74, y - z * .04, x - z * .1, y - z * .1, x - z * .46, y + z * .42); g.globalAlpha = 1; } }
    if (hot) { const rr = z * (b.kind === 'done' ? 1.5 : 1.26); g.lineCap = 'round'; g.lineWidth = q * .24; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.stroke(); g.lineWidth = q * .18; g.strokeStyle = '#2fb457'; g.beginPath(); g.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, hot)); g.stroke(); }
  }
}
function handIcon(open, x, y, s) { at(x, y, s, () => { // bàn tay xòe hoặc nắm, cho bé chưa biết chữ
  const S = '#ffcf9e', D = '#c98650', F = open ? [[-20, -20, -30, -50], [-7, -26, -10, -62], [7, -26, 10, -61], [20, -19, 29, -48], [24, 6, 48, -14]] : [];
  for (const [k, c] of [[17, D], [12, S]]) { for (const [x1, y1, x2, y2] of F) line(c, k, x1, y1, x2, y2); } el(0, 2, 30, 30, D); el(0, 2, 27, 27, S); if (!open) { for (const q of [-18, -6, 6, 18]) { el(q, -16, 8.5, 11, D); el(q, -15, 6.5, 9, S); } line(D, 13, -22, 8, 6, 4); line(S, 8, -22, 8, 6, 4); } }); }
function gripHelp(r) { // nắm tay là vẽ, xòe tay là nhấc bút
  const x = r.x + r.w / 2, y = r.y + r.h - 62, w = Math.min(380, r.w - 120), k = w / 380; at(x, y, k, () => { box(-190, -46, 380, 92, 30, '#ffffffe8'); handIcon(false, -140, 8, .78); line('#ff5a8a', 10, -92, 16, -72, -12, -52, 16, -32, -12); line('#dfe5fb', 4, 0, -30, 0, 30); handIcon(true, 50, 16, .78); brush(128, 6, .42, '#ff5a8a', false, 1); });
}
function paintDraw() {
  const s = stage(); for (const p of players) {
    const a = p.hd.art; if (!a) { newSheet(p); continue; } const r = paneOf(p), many = !solo(), A = r.w / r.h; if (state !== 'play' || goal.done) lookAt(p, r, 1 / 60); const e = a.eye;
    g.save(); box(r.x - 8, r.y - 8, r.w + 16, r.h + 16, 30, many ? p.c : '#fff'); g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 23); g.clip(); g.fillStyle = '#fffdf7'; g.fillRect(r.x, r.y, r.w, r.h);
    const fin = a.done ? Math.min(1, (time - a.done) * 3) : 0;
    if (stream && video.videoWidth && e) { const H = video.videoHeight, W = ratio(); g.globalAlpha = .46 * (1 - fin); g.save(); g.translate(r.x + r.w, r.y); g.scale(-1, 1); g.drawImage(video, (W - e.x - e.w) * H, e.y * H, e.w * H, e.h * H, 0, 0, r.w, r.h); g.restore(); g.globalAlpha = 1; } // bé thấy mình mờ mờ sau tờ giấy, nét vẽ thì rõ
    g.drawImage(a.cv, r.x, r.y, r.w, r.h); if (a.live && !a.live.rub) ink(g, a.live, a.live.dry, a.live.pts.length - 1, r.h, r.x, r.y, true);
    if (!FREE()) inkDraw(p, r); else if (!goal.done) { trayDraw(p, r); if (stream && handsOn && state === 'play' && !a.done && a.len < .9) gripHelp(r); }
    if (!solo() && !FREE()) { const x = r.x + r.w - 46, y = r.y + 46; el(x, y, 32, 29, p.c); text(String(p.pts), x, y + 14, 40, '#fff', p.d); }
    if (FREE() && state === 'play' && !goal.done && !a.done) a.hands.forEach((c, i) => {
      if (!c.on) return; const x = r.x + c.u * r.h, y = r.y + c.v * r.h, z = clamp(a.unit * r.h / 190, .42, 1.1), other = a.hands[1 - a.main], main = i === a.main || (i > 1) || !a.hands[a.main].on; if (c.btn || !main) { const q = 15 * z; el(x, y, q * 1.5, q * 1.5, '#ffffffa0'); g.lineWidth = q * .4; g.strokeStyle = many ? p.c : '#141a45'; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); return; }
      const up = c.down ? 0 : c.grip ? 1 : clamp(1 - c.still / PUT, .35, 1), need = c.down && a.live && !c.grip ? a.live.pts.at(-1)[3] > .22 * a.unit ? LIFT : DOT : 0, f = need && i < 2 ? clamp((c.still - .2) / (need - .2), 0, 1) : 0; a.rub ? rubber(x, y - (c.down ? 0 : 12 * z), 1.15 * z) : brush(x, y, z * .92, hueOf(a, a.live ? a.live.h + a.live.pts.at(-1)[3] : undefined), i === 0, up);
      if (f) { const q = 34 * z; g.lineCap = 'round'; g.lineWidth = 9 * z; g.strokeStyle = '#ffffffd0'; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); g.lineWidth = 6 * z; g.strokeStyle = '#2f8cff'; g.beginPath(); g.arc(x, y, q, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke(); } // vòng này khép lại là nhấc bút
    });
    g.restore();
  }
}
