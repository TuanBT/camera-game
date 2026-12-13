/* ───── Ếch con nhảy ao sen: ếch tự chạy, bé đứng chờ rồi nhảy đúng lúc ─────
   Nhảy khi chưa tới vạch xanh thì ếch mệt; càng nhảy liên tục ếch càng không hết mệt. Chờ được thì mới qua được. */
const TRACKS = { // n: số vật cản; v: tốc độ; gap: khoảng chờ (giây); lure: tỉ lệ thứ vô hại, không cần nhảy
  easy: {n: 8, v: 300, gap: [3.4, 5], lure: 0}, mid: {n: 12, v: 350, gap: [2.6, 4.4], lure: .3}, hard: {n: 16, v: 410, gap: [2, 4], lure: .4},
};
const OPEN = 1.05, LATE = .14, HIGH = 170, course = []; // vạch xanh mở trước khi chạm bao nhiêu giây; nhảy muộn vẫn tha
const frogs = () => state === 'home' ? Math.min(.95, view.w / 1300) : [0, 1, .74, .6, .5][players.length];
const laneY = p => solo() ? 598 : [0, 0, 500, 420, 385][players.length] + p.i * [0, 0, 130, 108, 84][players.length];
const leadD = () => Math.max(...players.map(p => p.dist || 0));
const frogX = p => state === 'home' ? view.w * (.4 + side * .28) + (solo() ? 0 : (p.i - (players.length - 1) / 2) * 60) : (solo() ? view.w * .27 : 365) - clamp((leadD() - p.dist) * frogs(), 0, 190);
const nextUp = p => course[p.next], dueIn = p => { const o = nextUp(p); return o ? (o.d - p.dist) / Math.max(120, p.v) : 99; };
const hopY = p => { const f = (time - p.hopAt) / p.hopD; return f > 0 && f < 1 ? 4 * f * (1 - f) * p.hopH : 0; };

function runBegin() {
  const c = TRACKS[opts.set]; course.length = 0; let d = c.v * 3.6, n = 0;
  while (n < c.n) {
    const lure = n > 0 && course.at(-1).k !== 'lure' && Math.random() < c.lure;
    course.push({d, k: lure ? 'lure' : pick(['log', 'stone', 'snail', 'hedgehog', 'shroom']), look: Math.floor(Math.random() * 5)}); if (!lure) n++;
    d += c.v * (lure ? 1.7 : lerp(...c.gap, Math.random() ** 1.3)); // lúc nhanh lúc chậm, để bé phải nhìn chứ không nhảy theo đà
  }
  Object.assign(run, {k0: 0, k1: 0, goal: 20, len: d + 160, n, day: 0});
  for (const p of players) Object.assign(p, {dist: 0, v: 0, next: 0, good: 0, hits: 0, early: 0, earlyAt: -9, streak: 0, tired: 0, hopAt: -9, hopD: .7, hopH: HIGH, clear: null, hitAt: -9, cue: 0, ducks: []});
}
function runIntro() { setState('intro'); const [a, b] = T('r_intro'); tell(a, b); sayKey('r_go', 4); }
function runStart() { for (const p of players) p.v = TRACKS[opts.set].v * .6; }
function runJump(p) {
  if (p.place || time < p.hopAt + p.hopD * .85) return;
  const o = nextUp(p), t = dueIn(p), real = o && o.k !== 'lure';
  if (time < p.tired) { // đang mệt mà còn nhảy thì mệt thêm
    p.tired = time + .85; p.earlyAt = time; p.wob = .5; p.early++; if (time - (p.puffAt || 0) > 1.6) { p.puffAt = time; sfx.oops(); if (solo()) sayKey('r_still', 2); } return;
  }
  if (real && t <= OPEN + (time - p.earlyAt > 1.7 ? .34 : 0)) { // chờ ngoan mà nhảy sớm một chút thì vẫn tính; nhảy loạn thì không
    p.clear = o; p.hopAt = time; p.hopD = clamp(t + .42, .72, 1.8); p.hopH = HIGH; p.push = 1; sfx.jump(3); return; }
  p.early++; p.earlyAt = time; p.streak = 0; p.hopAt = time; p.hopD = .42; p.hopH = 56; p.tired = time + .95; sfx.jump(0); word(p, T('r_early'), '#ffd98a'); if (solo() && p.early % 3 === 1) sayKey('r_wait', 2);
}
function runPlay(dt) {
  const c = TRACKS[opts.set], top = leadD(), kid = opts.boost && !solo() ? shortest() : null, ease = k => 1 - Math.exp(-dt * k);
  for (const p of players) {
    const want = p.place ? 0 : time - p.hitAt < .9 ? .22 : (time < p.tired ? .72 : 1) * (1 + .12 * p.dist / run.len) * (top - p.dist > 420 ? 1.14 : 1) * (p === kid ? 1.04 : 1);
    p.v = lerp(p.v, c.v * want, ease(want < .5 ? 12 : 3)); p.dist += p.v * dt; p.alt = Math.min(1, p.dist / run.len) * run.goal;
    const o = nextUp(p);
    if (o) {
      const t = dueIn(p);
      if (o.k === 'lure') { if (p.dist > o.d + 20) { p.next++; if (solo() && time - p.hopAt > 1.6) { word(p, T('r_calm'), '#9dffb9'); sfx.star(1); } } }
      else {
        if (solo() && p.cue !== o && t < OPEN + .22) { p.cue = o; sfx.beep(1); if (opts.set === 'easy' && time > p.tired) sayKey('goNow', 3); } // báo sớm hơn một chút vì bé cần thời gian phản ứng
        else if (solo() && opts.set === 'easy' && p.next < 3 && p.told !== o && t < 2.7 && t > 1.9) { p.told = o; sayKey('r_wait', 1); }
        if (p.clear === o && p.dist >= o.d) {
          p.next++; p.good++; p.streak++; sfx.star(p.good); sfx.great(); cheer(p, 12); word(p, p.streak > 1 ? T('onBeat')[p.streak % 2 + 1] : T('dodged'), '#ffe27a');
          if (p.good % 2 === 0) { p.ducks.push({d: p.dist - 420}); } if (solo()) { const n = $('count'); n.textContent = p.good; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); if (p.streak % 3 === 0) say(l => pick(LANG[l].onBeat.slice(1)), 1); }
        } else if (p.clear !== o && p.dist > o.d + p.v * LATE) { p.next++; p.hits++; p.streak = 0; p.hitAt = time; p.wob = 1.2; o['hit' + p.i] = time; sfx.bump(); word(p, T('bump'), '#ff8f86'); if (p.early > 1 && solo()) sayKey('r_wait', 1); }
      }
    }
    p.ducks.forEach((q, i) => { q.d = lerp(q.d, p.dist - 92 - i * 62, ease(2.4)); });
    if (p.dist >= run.len && !p.place) { p.place = ++run.rank; if (p.place === 1) run.firstAt = time; sfx.great(); cheer(p, 24); if (!solo()) say(l => p.place === 1 ? LANG[l].win(LANG[l]['c' + p.i]) : LANG[l].onBeat[1], 2); }
  }
  if (!run.near && run.len - top < c.v * 3) { run.near = true; sayKey('nearly', 1); }
  if (players.every(p => p.place) ? time - run.firstAt > (solo() ? .7 : 1.6) : run.firstAt && time - run.firstAt > 12) return arrive();
  if (!solo()) callLeader();
}
function runStars() { const r = players[0].good / run.n; return r >= .8 ? 3 : r >= .5 ? 2 : 1; }
function runLand() {
  run.res = [players[0].good, run.n]; if (!solo()) medals(); setState('end');
  if (solo()) { sayKey(run.stars > 1 ? 'r_final' : 'r_again', 4); const all = Object.keys(TRACKS); run.nextSet = all[(all.indexOf(opts.set) + 1) % all.length]; } else say(l => LANG[l].win(LANG[l]['c' + run.podium[0].i]), 4);
}
function runAgain() { if (run.nextSet && solo()) { opts.set = run.nextSet; persist(); paintTexts(); } begin(); runIntro(); }
function runGuide() { const p = players[0]; if (!solo() || p.place) return tell(''); tell(time < p.tired ? T('r_rest') : nextUp(p) && nextUp(p).k !== 'lure' && dueIn(p) < OPEN + .1 && p.clear !== nextUp(p) ? T('goNow') : p.clear === nextUp(p) ? '' : T('r_wait')); }
function runUpdate(dt) {
  const at0 = state === 'home' || state === 'find' || state === 'ready' || state === 'intro' || state === 'count';
  run.day = lerp(run.day || 0, at0 ? .05 : clamp(leadD() / (run.len || 1), 0, 1) * .95, 1 - Math.exp(-dt * 1.4)); pondX = at0 && state === 'home' ? time * 14 : leadD() * .9;
}

/* ───── Vẽ ───── */
const BLOCKS = {
  log: () => { box(-46, -44, 92, 44, 20, '#8a5a34'); el(-36, -22, 15, 22, '#d9a871'); g.lineWidth = 3; g.strokeStyle = '#a87443'; for (const r of [5, 10]) { g.beginPath(); g.ellipse(-36, -22, r * .7, r * 1.2, 0, 0, TAU); g.stroke(); } line('#6f4526', 4, -8, -30, 30, -30); line('#6f4526', 4, 2, -15, 36, -15); el(22, -46, 15, 7, '#57b947', -.2); },
  stone: () => { g.fillStyle = '#8b97a8'; g.beginPath(); g.moveTo(-48, 0); g.quadraticCurveTo(-50, -38, -18, -52); g.quadraticCurveTo(22, -66, 40, -34); g.quadraticCurveTo(52, -12, 48, 0); g.fill(); el(-12, -38, 16, 7, '#b5c0cf', -.4); el(24, -14, 9, 5, '#76828f'); },
  snail: t => { line('#e8b88a', 20, -34, -10, 36, -10); line('#e8b88a', 15, 34, -12, 44, -34); for (const q of [38, 52]) { line('#e8b88a', 4, 44, -38, q, -56 + Math.sin(t * 3 + q) * 2); el(q, -58, 4.5, 4.5, '#3a2a1c'); } el(-6, -34, 33, 31, '#c8643f'); g.lineWidth = 6; g.strokeStyle = '#8f3f25'; g.beginPath(); g.arc(-6, -34, 19, 0, 4.6); g.stroke(); g.beginPath(); g.arc(-4, -34, 8, 1, 5.6); g.stroke(); },
  hedgehog: t => { g.fillStyle = '#6d5140'; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI, r = i % 2 ? 56 : 42; g.lineTo(6 + Math.cos(a) * r, -8 + Math.sin(a) * r); } g.lineTo(50, 0); g.lineTo(-44, 0); g.fill(); el(-36, -13, 20, 14, '#ecc9a0'); el(-55, -14, 5, 5, '#2b1d15'); el(-40, -19, 3.2, 3.8, '#2b1d15'); el(-26, -2 + Math.sin(t * 8) * 1.5, 8, 4, '#ecc9a0'); el(26, -2 - Math.sin(t * 8) * 1.5, 8, 4, '#ecc9a0'); },
  shroom: () => { box(-13, -34, 26, 34, 9, '#fff3dc'); g.fillStyle = '#e5383b'; g.beginPath(); g.ellipse(0, -32, 46, 36, 0, Math.PI, TAU); g.fill(); el(0, -32, 46, 7, '#c22b2f'); for (const [x, y, r] of [[-22, -46, 7], [4, -54, 9], [26, -43, 6]]) el(x, y, r, r * .8, '#fff'); },
  lure: (t, k) => { if (k & 1) { for (const [x, c] of [[-24, '#ffd23f'], [0, '#ff9cc0'], [24, '#fff']]) { line('#3d9a3a', 4, x, 0, x + Math.sin(t * 2 + x) * 3, -22); for (let i = 0; i < 5; i++) el(x + Math.sin(t * 2 + x) * 3 + Math.cos(i * TAU / 5) * 7, -27 + Math.sin(i * TAU / 5) * 7, 5, 5, c); el(x + Math.sin(t * 2 + x) * 3, -27, 4, 4, '#e89b00'); } } // hoa và bươm bướm: cứ để yên, không cần nhảy
    else { const w = Math.abs(Math.sin(t * 9)), y = -112 + Math.sin(t * 2.4) * 12; for (const s of [-1, 1]) { el(s * 15 * w, y - 9, 16 * w + 2, 17, '#ff8fc0', s * .3); el(s * 12 * w, y + 11, 12 * w + 2, 11, '#ffc1dd', s * -.3); } line('#4a3350', 5, 0, y - 13, 0, y + 14); } },
};
function runScene(W, H) {
  const day = run.day || 0, c = pondColors(day), z = frogs(), lanes = players.map(laneY), topY = Math.min(...lanes) - 62 * z, sunX = W * lerp(.46, .58, day), night = clamp((day - .72) / .25, 0, 1); hz = topY - (solo() ? 140 : 84);
  const s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, c.top); s.addColorStop(1, c.low); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (night) { g.globalAlpha = night; for (let i = 0; i < 60; i++) el(rnd(i) * W, rnd(i + 99) * hz * .8, 1.5 + rnd(i + 7) * 2, 1.5 + rnd(i + 7) * 2, '#fffbe0'); g.globalAlpha = 1; }
  const sunY = day < .75 ? lerp(130, hz - 60, (day / .75) ** 2) : lerp(hz - 60, 120, clamp((day - .75) / .25, 0, 1)); g.globalAlpha = .25; el(sunX, sunY, 78, 78, c.sun); g.globalAlpha = 1; el(sunX, sunY, 52, 52, c.sun); if (night) { g.globalAlpha = night; el(sunX + 20, sunY - 10, 43, 43, c.top); g.globalAlpha = 1; }
  g.globalAlpha = .85 - night * .6; tiles(.05, 430, (i, x) => { const y = 70 + rnd(i) * 110; el(x, y, 74, 22, '#fff'); el(x - 22, y - 17, 34, 24, '#fff'); el(x + 20, y - 11, 28, 19, '#fff'); }); g.globalAlpha = 1;
  g.fillStyle = c.far; tiles(.1, 210, (i, x) => karst(x, 200 + rnd(i) * 150, 80 + rnd(i + 50) * 130)); g.fillStyle = c.near; tiles(.2, 330, (i, x) => karst(x + rnd(i) * 120, 190 + rnd(i + 3) * 140, 45 + rnd(i + 70) * 85));
  tiles(.34, 260, (i, x) => { if (((i % 4) + 4) % 4 === 1) hut(x); else { palm(x, 80 + rnd(i) * 45, c.bank); if (rnd(i + 5) > .4) palm(x + 44, 55 + rnd(i + 8) * 35, c.bank); } });
  g.fillStyle = c.bank; g.fillRect(0, hz - 9, W, 20); g.fillStyle = c.water; g.fillRect(0, hz + 10, W, topY - hz);
  g.globalAlpha = .5; tiles(.5, 190, (i, x) => { const y = hz + 24 + rnd(i) * (topY - hz - 30); el(x, y, 30 + rnd(i + 2) * 42, 3, c.lite); }); g.globalAlpha = 1;
  if (solo()) tiles(.55, 240, (i, x) => { const y = hz + 44 + rnd(i) * 50; lily(x, y, 40 + rnd(i + 4) * 14, 1); if (rnd(i + 9) > .45) lotus(x + 30, y - 2, .62, 1); });
  // bờ ao
  g.fillStyle = mix('#6cc04a', '#23503f', clamp(day * 1.1 - .1, 0, 1)); g.beginPath(); g.moveTo(0, H); g.lineTo(0, topY + 10); for (let x = 0; x <= W + 60; x += 60) g.quadraticCurveTo(x + 15, topY + (((x + Math.floor(pondX / 60) * 60) / 60) & 1 ? 2 : 14), x + 60, topY + 8); g.lineTo(W + 60, H); g.fill();
  for (const p of state === 'home' ? players.slice(0, 1) : players) lanePath(p, W, z, day);
  if (state === 'end' && !solo()) { const ord = [...players]; for (const p of ord) { const x = runX(p), h = podiumH(p), w = Math.min(190, (W - 160) / players.length * .8); box(x - w / 2, 640 - h, w, h + 60, 14, p.c); box(x - w / 2, 640 - h, w, 14, 7, '#ffffff66'); if (h > 40) text(String(p.place), x, 664 - h / 2, 46, '#fff', p.d); } }
  for (const p of [...players].sort((a, b) => laneY(a) - laneY(b))) runner(p, z);
}
function lanePath(p, W, z, day) {
  const y = laneY(p), x0 = frogX(p), X = d => x0 + (d - p.dist) * z, on = state === 'play' || state === 'arrive', dirt = mix('#e9c98f', '#8a7a6a', clamp(day * 1.1 - .1, 0, 1));
  box(-40, y - 13 * z, W + 80, 40 * z, 18 * z, mix('#b98f55', '#5d5048', clamp(day * 1.1 - .1, 0, 1))); box(-40, y - 15 * z, W + 80, 33 * z, 16 * z, dirt); if (!solo() && state !== 'home') box(-40, y + 19 * z, W + 80, 6, 3, p.c);
  for (let i = Math.floor((p.dist - x0 / z) / 170); X(i * 170) < W + 50; i++) { el(X(i * 170 + rnd(i) * 90), y + 4 * z, 11 * z, 3.4 * z, '#0000001c'); }
  if (state === 'home' || state === 'end' || state === 'find' || state === 'ready') return;
  const far = X(run.len); if (far < W + 220) { at(far + 110 * z, y - 2 * z - hz * z * 1.55 + 0, 1, () => {}); g.save(); g.translate(far + 120 * z, y - 6 * z); g.scale(1.55 * z, 1.55 * z); g.translate(0, -hz); hut(0); g.restore(); }
  course.forEach((o, i) => {
    const x = X(o.d); if (x < -90 || x > W + 320) return; const hit = o['hit' + p.i], passed = i < p.next;
    if (o.k !== 'lure' && !passed) { // vạch xanh: tới đây mới nhảy
      const a = X(o.d - p.v * (OPEN + .1)), b = x - 46 * z, ready = dueIn(p) < OPEN + .1 && i === p.next; if (b > a) { g.globalAlpha = ready ? .95 : .6; box(a, y - 11 * z, b - a, 25 * z, 12 * z, ready ? '#34d058' : '#8fe0a2'); g.globalAlpha = 1; for (let q = a + 24 * z; q < b - 18 * z; q += 46 * z) poly('#ffffffd0', q, y + 8 * z, q + 11 * z, y - 5 * z, q + 22 * z, y + 8 * z); }
    }
    if (o.k !== 'lure' && !(passed && !hit)) at(x, y - 218 * z + Math.sin(time * 2.4 + i) * 6, z * (hit ? .9 : 1.05), () => FRUIT[o.look](), Math.sin(time * 1.8 + i) * .12);
    const q = hit ? time - hit : 0; at(x + q * 260 * z, y + 2 * z - (hit ? Math.max(0, q * 420 - q * q * 700) * z : 0), z * 1.06, () => BLOCKS[o.k](time + i, o.look), hit ? Math.min(q * 5, 1.5) : 0);
  });
}
const runX = p => state === 'end' && !solo() ? view.w / 2 + (p.i - (players.length - 1) / 2) * Math.min(230, (view.w - 160) / players.length) : state === 'end' ? view.w * .5 : frogX(p) + (state === 'arrive' ? Math.min(125, (time - stateAt) * 170) * frogs() : 0);
const runY = p => state === 'end' && !solo() ? 640 - podiumH(p) : laneY(p);
function runner(p, z) {
  const x = runX(p), y0 = runY(p), up = hopY(p), moving = state === 'play' || state === 'arrive', party = state === 'end' && (solo() || p.place === 1), tired = time < p.tired && state === 'play', hurt = time - p.hitAt < 1.2;
  const step = moving && !up ? Math.abs(Math.sin(time * (tired ? 5 : 9) + p.i)) * (tired ? 4 : 13) : party ? Math.abs(Math.sin(time * 5)) * 42 : 0, y = y0 - (up + step) * z, sq = up ? -.06 : Math.sin(time * (tired ? 7 : 2.6)) * (tired ? .06 : .02), s = z * (state === 'end' && !solo() ? .9 : 1);
  if (state !== 'home') (state === 'end' ? (solo() ? p.ducks : []) : p.ducks).forEach((q, i) => { const dx = state === 'end' ? x + (i & 1 ? 1 : -1) * (130 + (i >> 1) * 78) : x + (q.d - p.dist) * z; if (dx > -60) at(dx, y0 - 14 * z, Math.max(.6, z), () => duckling(0, 0, time + i, state === 'end')); });
  g.globalAlpha = .22; el(x, y0 + 2, (60 - up * .12) * s, 12 * s, '#0f3d33'); g.globalAlpha = hurt && Math.sin(time * 38) > .2 ? .45 : 1;
  drawFrog(x, y, {air: up > 12 || (party && step > 16) ? 1 : 0, sx: s * (1 + sq), sy: s * (1 - sq), rot: (moving ? .05 : 0) + Math.sin(p.wob * 17) * p.wob * .25, t: time + p.i, wave: !moving && !party}); g.globalAlpha = 1;
  if (!solo()) { line(p.c, 11 * s, x - 34 * s, y - 52 * s, x, y - 40 * s, x + 34 * s, y - 52 * s); if (p.hasFace && stream && here(p, 4000)) { const q = 30 * Math.max(.75, s); el(x - 96 * s, y0 - 112 * s, q + 4, q + 4, p.c); pilot(x - 96 * s, y0 - 112 * s, q, p.face, time); } } // khăn quàng màu đội và khuôn mặt người chơi
  if (tired) for (let i = 0; i < 3; i++) { const f = (time * .8 + i / 3) % 1; g.globalAlpha = 1 - f; el(x + (66 + f * 34) * s, y - (92 + f * 46) * s, (7 + f * 9) * s, (6 + f * 7) * s, '#fff'); g.globalAlpha = 1; }
  if (state === 'play' && !p.place && !up) sign(solo() ? x : x - 96 * s, y0 - (solo() ? 196 : 34) * s, solo() ? 31 : 34 * s, tired ? 'rest' : nextUp(p) && nextUp(p).k !== 'lure' && dueIn(p) < OPEN + .1 ? 'go' : 'wait'); // nhiều người thì biển nằm sau lưng ếch, không đè làn trên
  const best = !solo() && (state === 'end' ? p.place === 1 : state === 'play' && p.dist > 400 && players.every(q => q === p || q.dist < p.dist - 30)); if (best) crown(x, y - 146 * s, .8);
}
function sign(x, y, r, k) { // biển báo cho bé chưa biết chữ: đỏ là chờ, xanh là nhảy
  const go = k === 'go', q = r * (go ? 1.12 + Math.sin(time * 16) * .08 : 1); el(x, y, q + 5, q + 5, '#fff'); el(x, y, q, q, go ? '#2fb457' : k === 'rest' ? '#f08a24' : '#e5383b');
  if (go) { poly('#fff', x - q * .5, y + q * .02, x, y - q * .58, x + q * .5, y + q * .02); box(x - q * .17, y - q * .1, q * .34, q * .62, 3, '#fff'); } else { box(x - q * .4, y - q * .46, q * .27, q * .92, 4, '#fff'); box(x + q * .13, y - q * .46, q * .27, q * .92, 4, '#fff'); }
}
