/* ───── Ếch con nhảy ao sen: ếch ngồi trên lá sen trôi theo dòng nước, bé đứng chờ rồi nhảy đúng lúc sang lá kế tiếp ─────
   Nhảy khi chưa tới đám bèo xanh thì ếch mệt; càng nhảy liên tục ếch càng không hết mệt. Chờ được thì mới qua được.
   Mỗi vật cản: d là chỗ lá của ếch chạm vào nó, mid là tâm vật cản, to là lá sen nằm ngay sau nó. */
const TRACKS = { // v: tốc độ dòng nước; gap: khoảng cách hai lần nhảy (giây); lure: tỉ lệ thứ vô hại, không cần nhảy; duo: tỉ lệ hai vật cản đi liền nhau, phải nhảy hai cái liên tiếp
  easy: {v: 300, gap: [3.6, 5], lure: 0, duo: .16}, mid: {v: 350, gap: [2.8, 4.5], lure: .3, duo: .3}, hard: {v: 410, gap: [2.4, 4.2], lure: .4, duo: .4},
};
const OPEN = 1.05, GRACE = .4, PAD = 84, HALF = 52, DOCK = 112, course = [], rings = []; // bèo xanh mở trước khi chạm bao nhiêu giây; lá đã mắc vào vật cản thì vẫn tha thêm một chút
const frogs = () => state === 'home' ? Math.min(.95, view.w / 1300) : [0, 1, .78, .66, .55][players.length];
const laneY = p => solo() || state === 'home' ? 600 : [0, 0, 432, 374, 340][players.length] + p.i * [0, 0, 170, 120, 92][players.length];
const leadD = () => Math.max(...players.map(p => p.dist || 0));
const frogX = p => state === 'home' ? view.w * (.4 + side * .26) : state === 'end' ? view.w / 2 - (PAD + DOCK) * frogs() : (solo() ? view.w * .23 : 330) + clamp((p.dist - p.cam) * frogs(), 0, 240) - p.lag;
const speed = p => TRACKS[opts.set].v * (1 + .12 * p.dist / run.len);
const nextUp = p => course[p.next], dueIn = p => { const o = nextUp(p); return o ? (o.d - p.dist) / speed(p) : 99; };
const isGo = p => { const o = nextUp(p); return !!o && o.k !== 'lure' && !p.trip && !p.fly && !p.place && time >= p.tired && dueIn(p) < OPEN + .1; };
const roomy = () => players.length < 3; // đông người thì bỏ vịt và ruồi cho đỡ rối, vì chúng chồng lên làn bên cạnh
const tallness = () => solo() ? 1 : .68; // nhiều người thì nhảy thấp hơn để không lấn sang làn trên
const ease3 = f => f * f * (3 - 2 * f);
const hopY = p => { if (p.fly) return flyY(p); const q = p.trip && p.trip.k === 'leap' ? p.trip : p.hop; const f = q ? (time - q.t0) / q.D : 0; return f > 0 && f < 1 ? 4 * f * (1 - f) * q.H : 0; };
const homeF = p => p.homeAt ? clamp((time - p.homeAt) / .75, 0, 1) : 0;

function runBegin() {
  const c = TRACKS[opts.set], kinds = ['turtle', 'log', 'buffalo', 'stone', 'croc'], from = Math.floor(Math.random() * 5); course.length = rings.length = 0; sprites.clear(); let d = c.v * 3.8, n = 0, duos = 0;
  while (n < opts.len) {
    const last = course.at(-1), second = !!last && last.twin === 1, lure = n > 0 && !second && last.k !== 'lure' && Math.random() < c.lure, twin = second ? 2 : !lure && n > 1 && n < opts.len - 1 && last.twin !== 2 && (Math.random() < c.duo || (!duos && n >= opts.len / 2)) ? 1 : 0; if (twin === 1) duos++;
    course.push({d, mid: d + PAD + HALF - 6, to: d + PAD * 2 + HALF * 2 - 6, twin, k: lure ? 'lure' : kinds[(from + n) % 5], look: Math.floor(Math.random() * 5)}); if (!lure) n++;
    d += c.v * (twin === 1 ? 1.95 : lure ? 1.7 : lerp(...c.gap, Math.random() ** 1.3)); // lúc nhanh lúc chậm, để bé phải nhìn chứ không nhảy theo đà
  }
  Object.assign(run, {k0: 0, k1: 0, goal: 20, len: d + 160, n, day: 0});
  for (const p of players) Object.assign(p, {dist: 0, cam: 0, lag: 0, v: 0, next: 0, good: 0, hits: 0, early: 0, earlyAt: -9, streak: 0, tired: 0, hop: null, trip: null, left: null, stuck: 0, landAt: -9, homeAt: 0, hitAt: -9, cue: 0, told: 0, ducks: [], fly: null, flies: 0, row4: 0, calm: 0});
}
function runIntro() { setState('intro'); const [a, b] = T('r_intro'); tell(a, b); sayKey('r_go', 4); }
function runStart() { for (const p of players) p.v = TRACKS[opts.set].v * .6; }
/* Cứ bốn cú nhảy đúng lúc thì chuồn chuồn tới cõng ếch bay qua hai vật cản. Lúc này không phải chờ nữa: nhảy càng nhiều, ếch bắt được càng nhiều đom đóm */
function callFly(p) {
  let j = p.next, n = 0; while (j < course.length) { if (course[j].k !== 'lure' && ++n === 2) break; j++; } if (n < 2 || (course[j].twin === 1)) return; // sắp hết đường, hoặc sẽ đáp xuống giữa một cặp đôi thì thôi
  const a = p.dist, b = course[j].to, D = clamp((b - a) / (speed(p) * 1.9), 4.2, 6.5), N = Math.round(D * 2.6); p.row4 = 0; p.hop = null; p.left = {d: p.dist, at: time};
  p.fly = {t0: time, a, b, j, D, flap: -9, eat: 0, bugs: Array.from({length: N}, (_, i) => ({d: lerp(a + 260, b - 120, i / (N - 1)), h: 150 + Math.random() * 120, got: 0}))};
  sfx.whoosh(); sfx.great(); if (solo()) sayKey('r_fly', 3); word(p, T('r_up'), '#ffe27a', true);
}
const flyF = p => clamp((time - p.fly.t0) / p.fly.D, 0, 1), flyY = p => { const f = flyF(p), k = ease3(clamp(Math.min(f, 1 - f) * 7, 0, 1)), q = time - p.fly.flap; return k * (150 * tallness() + Math.sin(time * 3) * 9 + (q < .45 ? Math.sin(q / .45 * Math.PI) * 46 : 0)); };
function flyStep(p) {
  const q = p.fly, f = flyF(p); p.dist = lerp(q.a, q.b, f - Math.sin(f * TAU) / TAU * .7); if (f < 1) return;
  p.good += course.slice(p.next, q.j + 1).filter(o => o.k !== 'lure').length; p.fly = null; p.next = q.j + 1; p.stuck = 0; p.landAt = time; p.calm = time + 1.3; p.tired = 0; p.v = speed(p) * .7; ripple(p, p.dist, 1.4); splash(p, 9); sfx.jump(1); // vừa nhảy liên tục xong nên cho một nhịp để dừng lại
  if (solo()) { $('count').textContent = p.good; sayKey('r_wait', 2); }
}
function flap(p) { // mỗi cú nhảy: vỗ cánh và bắt con gần nhất
  const q = p.fly; q.flap = time; sfx.jump(2 + q.eat % 5); const b = q.bugs.filter(b => !b.got && b.d - p.dist > -90 && b.d - p.dist < 420).sort((x, y) => x.d - y.d)[0]; if (!b) return;
  b.got = time; q.eat++; p.flies++; sfx.star(q.eat); cheer(p, 7); word(p, '+' + q.eat, '#ffe27a');
}
function runJump(p) {
  if (p.fly) return flap(p); if (time < p.calm) return;
  if (p.place || p.trip || (p.hop && time < p.hop.t0 + p.hop.D * .85)) return;
  const o = nextUp(p), t = dueIn(p), real = o && o.k !== 'lure';
  if (time < p.tired) { // đang mệt mà còn nhảy thì mệt thêm
    p.tired = time + 1.1; p.earlyAt = time; p.wob = .5; p.early++; if (time - (p.puffAt || 0) > 1.6) { p.puffAt = time; sfx.oops(); if (solo()) sayKey('r_still', 2); } return;
  }
  if (real && t <= OPEN + (time - p.earlyAt > 1.7 ? .34 : 0)) { // chờ ngoan mà nhảy sớm một chút thì vẫn tính; nhảy loạn thì không
    const span = o.to - p.dist; p.trip = {k: 'leap', t0: time, D: clamp(span / (speed(p) * 1.75), .78, 1.15), H: (140 + span * .1) * tallness(), a: p.dist, b: o.to, o};
    p.left = {d: p.dist, at: time}; p.hop = null; p.push = 1; ripple(p, p.dist); sfx.jump(3); return; }
  p.early++; p.earlyAt = time; p.streak = 0; p.hop = {t0: time, D: .42, H: 56}; p.tired = time + 1.25; sfx.jump(0); word(p, T('r_early'), '#ffd98a'); if (solo() && p.early % 3 === 1) sayKey('r_wait', 2);
}
const ripple = (p, d, k = 1) => rings.push({p, d, at: time, k});
function splash(p, n) { const z = frogs(), x = frogX(p), y = laneY(p) + 14 * z; for (let i = 0; i < n; i++) bits.push({x: x + (Math.random() - .5) * 90 * z, y, vx: (Math.random() - .5) * 260 * z, vy: -(160 + Math.random() * 300) * z, r: (4 + Math.random() * 7) * z, c: i % 3 ? '#d9f6ff' : '#8fdcf0', t: .9, g: 900 * z}); }
function runPlay(dt) {
  const c = TRACKS[opts.set], top = leadD(), kid = opts.boost && !solo() ? shortest() : null, ease = k => 1 - Math.exp(-dt * k);
  if (away() && players.every(p => !p.trip && !p.hop && !p.fly)) return; // bé đi đâu đó thì lá sen đứng đợi
  for (const p of players) {
    const o = nextUp(p), q = p.trip, real = o && o.k !== 'lure';
    if (p.hop && time > p.hop.t0 + p.hop.D) { p.hop = null; p.landAt = time; ripple(p, p.dist); splash(p, 4); }
    if (p.fly) flyStep(p);
    else if (q) { // đang trên đường sang lá kế tiếp: bay qua, hoặc rơi xuống nước rồi bơi qua
      const f = clamp((time - q.t0) / q.D, 0, 1); p.dist = lerp(q.a, q.b, q.k === 'leap' ? f : ease3(clamp((f - .14) / .64, 0, 1)));
      if (q.k === 'fall' && !q.up && f > .8) { q.up = true; splash(p, 8); sfx.jump(1); }
      if (f >= 1) {
        p.trip = null; p.next++; p.stuck = 0; p.landAt = time; p.v = speed(p) * (q.k === 'leap' ? 1 : .6); ripple(p, p.dist, 1.3); splash(p, 7);
        if (q.k === 'leap') {
          p.good++; p.streak++; p.row4++; sfx.star(p.good); sfx.great(); cheer(p, 12); word(p, p.good % 10 === 0 ? praise(p.good) : p.streak > 1 ? T('onBeat')[p.streak % 2 + 1] : T('r_over'), '#ffe27a'); if (p.good % 2 === 0 && p.ducks.length < 8) p.ducks.push({d: p.dist - 480});
          if (solo()) { const n = $('count'); n.textContent = p.good; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); if (p.good % 10 === 0) sayNumber(p.good); else if (p.streak % 3 === 0) say(l => pick(LANG[l].onBeat.slice(1)), 1); }
          if (p.row4 >= 4) callFly(p);
        }
      }
    } else {
      const want = p.place ? 0 : (time < p.tired ? .72 : 1) * (top - p.dist > 420 ? 1.14 : 1) * (p === kid ? 1.04 : 1); p.v = lerp(p.v, speed(p) * want, ease(3)); p.dist = Math.min(run.len, p.dist + p.v * dt);
      if (o && !real && p.dist > o.mid) { p.next++; if (solo() && time - p.earlyAt > 1.6) { word(p, T('r_calm'), '#9dffb9'); sfx.star(1); } }
      if (real) {
        const t = dueIn(p);
        if (solo() && p.cue !== o && t < OPEN + .22) { p.cue = o; sfx.beep(1); if (opts.set === 'easy' && time > p.tired) sayKey('goNow', 3); } // báo sớm hơn một chút vì bé cần thời gian phản ứng
        else if (solo() && o.twin === 1 && p.told !== o && t < 2.9) { p.told = o; sayKey('r_two', 2); word(p, '×2', '#ffe27a'); }
        else if (solo() && opts.set === 'easy' && p.next < 3 && p.told !== o && t < 2.7 && t > 1.9) { p.told = o; sayKey('r_wait', 1); }
        if (p.dist >= o.d) { // lá mắc vào vật cản
          p.dist = o.d; if (!p.stuck) { p.wob = .8; ripple(p, o.d + PAD); o['bump' + p.i] = time; } p.stuck += dt;
          if (p.stuck > GRACE) { p.trip = {k: 'fall', t0: time, D: 1.9, a: o.d, b: o.to, o}; p.left = {d: o.d, at: time}; p.hop = null; p.hits++; p.streak = 0; p.hitAt = time; ripple(p, o.d, 1.5); splash(p, 18); sfx.bump(); sfx.splash(); word(p, T('r_splash'), '#bdf0ff'); if (p.early > 1 && solo()) sayKey('r_wait', 1); }
        }
      }
    }
    p.alt = Math.min(1, p.dist / run.len) * run.goal; p.cam = lerp(p.cam, p.dist, ease(4)); p.lag = lerp(p.lag, solo() ? 0 : clamp((top - p.dist) * frogs() * .5, 0, 150), ease(2.2));
    p.ducks.forEach((q, i) => { q.d = lerp(q.d, p.dist - 128 - i * 62, ease(5)); });
    if (p.dist >= run.len && !p.place) { p.place = ++run.rank; p.homeAt = time; if (p.place === 1) run.firstAt = time; sfx.great(); sfx.jump(3); cheer(p, 24); if (!solo()) say(l => p.place === 1 ? LANG[l].win(LANG[l]['c' + p.i]) : LANG[l].onBeat[1], 2); }
  }
  if (!run.near && run.len - top < c.v * 3) { run.near = true; sayKey('nearly', 1); }
  if (run.firstAt && time - run.firstAt > (solo() ? .9 : 1.8)) return arrive(); // một người về tới nhà là xong
  if (!solo()) callLeader();
}
function runStars() { const r = players[0].good / run.n; return r >= .8 ? 3 : r >= .5 ? 2 : 1; }
function runLand() {
  run.res = [players[0].good, run.n]; if (!solo()) medals(); setState('end'); rings.length = 0;
  if (solo()) { sayKey(run.stars > 1 ? 'r_final' : 'r_again', 4); const all = Object.keys(TRACKS); run.nextSet = all[(all.indexOf(opts.set) + 1) % all.length]; } else say(l => LANG[l].win(LANG[l]['c' + run.podium[0].i]), 4);
}
function runAgain() { if (run.nextSet && solo()) { opts.set = run.nextSet; persist(); paintTexts(); } begin(); runIntro(); }
function runGuide() { const p = players[0]; if (!solo() || p.place) return tell(''); if (p.fly) return tell(T('r_fly'), '', 'jump'); tell(p.trip ? '' : time < p.tired ? T('r_rest') : isGo(p) ? T('goNow') : T('r_wait')); }
function runUpdate(dt) {
  const at0 = ['home', 'find', 'ready', 'intro', 'count'].includes(state);
  run.day = lerp(run.day || 0, at0 ? .05 : clamp(leadD() / (run.len || 1), 0, 1) * .95, 1 - Math.exp(-dt * 1.4)); pondX = state === 'home' ? time * 14 : Math.max(...players.map(p => p.cam || 0)) * .9;
  for (let i = rings.length; i--;) if (time - rings[i].at > 1.3) rings.splice(i, 1);
}

/* ───── Vẽ ───── */
const sprites = new Map(); // lá sen và bèo có nhiều nét: vẽ một lần ra ảnh rồi dùng lại, để dành sức máy cho việc nhận dáng người
function sprite(key, w, h, fn) { // w, h: nửa bề rộng, nửa chiều cao; tâm ở (0, 0)
  key += '|' + view.s; let c = sprites.get(key);
  if (!c) { if (sprites.size > 150) sprites.clear(); c = document.createElement('canvas'); c.width = Math.ceil(w * 2 * view.s); c.height = Math.ceil(h * 2 * view.s); const was = g; g = c.getContext('2d'); g.scale(view.s, view.s); g.translate(w, h); fn(); g = was; sprites.set(key, c); }
  g.drawImage(c, -w, -h, w * 2, h * 2);
}
const pad = k => sprite('lá' + k % 4, 98, 40, () => leaf(k % 4));
const foam = (w, a = .55) => { g.globalAlpha = a; el(0, 4, w, 13, '#e6fbff'); g.globalAlpha = 1; };
const sleepy = t => { for (let i = 0; i < 3; i++) { const f = (t * .45 + i / 3) % 1; g.globalAlpha = Math.min(1, 3 - f * 3) * .95; text('z', 14 + f * 34, -58 - f * 52, 15 + f * 15, '#fff'); } g.globalAlpha = 1; };
const BLOCKS = { // những thứ nằm trong ao; phần dưới mặt nước thì không vẽ
  log: () => { foam(66); box(-52, -34, 104, 42, 19, '#8a5a34'); el(-38, -13, 14, 21, '#d9a871'); g.lineWidth = 3; g.strokeStyle = '#a87443'; for (const r of [5, 10]) { g.beginPath(); g.ellipse(-38, -13, r * .65, r, 0, 0, TAU); g.stroke(); } line('#6f4526', 4, -12, -22, 34, -22); line('#6f4526', 4, 2, -8, 38, -8); line('#4d8f3c', 5, 20, -34, 24, -48, 34, -54); el(40, -58, 12, 7, '#6cc95a', -.4); el(20, -54, 10, 6, '#57b947', .6); },
  stone: () => { foam(64); g.fillStyle = '#8593a6'; g.beginPath(); g.moveTo(-52, 5); g.quadraticCurveTo(-52, -34, -20, -50); g.quadraticCurveTo(20, -66, 40, -34); g.quadraticCurveTo(54, -12, 52, 5); g.quadraticCurveTo(0, 18, -52, 5); g.fill(); el(-14, -37, 17, 7, '#b5c0cf', -.4); g.fillStyle = '#6fb552'; g.beginPath(); g.moveTo(-6, -56); g.quadraticCurveTo(26, -62, 41, -33); g.quadraticCurveTo(26, -38, 20, -28); g.quadraticCurveTo(12, -42, 2, -38); g.quadraticCurveTo(0, -48, -6, -56); g.fill(); },
  turtle: t => { const b = Math.sin(t * 2) * 2; foam(68); el(-28 + Math.sin(t * 3) * 5, 3, 17, 7, '#9fbf52', .3); el(30 - Math.sin(t * 3) * 5, 3, 16, 7, '#9fbf52', -.3); line('#b3d15f', 19, -32, -4, -44, -10 + b, -42, -24 + b); el(-42, -30 + b, 16, 14, '#b3d15f'); el(-47, -33 + b, 4, 5, '#23302b'); el(-46, -35 + b, 1.5, 1.5, '#fff'); line('#5f7a2c', 3, -55, -24 + b, -50, -20 + b, -44, -23 + b);
    g.fillStyle = '#a8672f'; g.beginPath(); g.moveTo(-32, 2); g.bezierCurveTo(-30, -66, 46, -66, 50, 2); g.quadraticCurveTo(8, 13, -32, 2); g.fill(); g.fillStyle = '#d4954c'; for (const [x, y, r] of [[8, -34, 13], [-14, -16, 9], [31, -16, 9], [9, -9, 10]]) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * .8); g.fill(); } line('#7d4a20', 5, -32, 2, 8, 13, 50, 2); },
  croc: t => { foam(72); const A = '#5f9a56', D = '#437a41'; for (const x of [6, 22, 38]) poly(D, x - 9, -22, x, -40, x + 9, -22); box(-12, -30, 64, 38, 17, A); box(-56, -18, 62, 24, 11, A); el(-48, -19, 8, 6, A); el(-50, -20, 2.6, 2, '#24402a'); line('#2f5a30', 3, -54, -5, -20, 0, 4, -9); for (const x of [-46, -34, -22]) poly('#fff', x - 4, -5, x + 4, -4, x, 3); for (const x of [-8, 10]) { el(x, -32, 11, 11, A); line('#24402a', 3.5, x - 6, -32, x, -27, x + 6, -32); } sleepy(t); },
  buffalo: t => { foam(66); const A = '#6a6472', D = '#4d4856', e = Math.sin(t * 2.4) > .86 ? 5 : 0; for (const s of [-1, 1]) { line('#e8dcc0', 12, s * 16, -50, s * 62, -56, s * 40, -90); line('#cdbd98', 5, s * 49, -72, s * 46, -82); el(s * 38, -38 - e, 15, 8, D, s * (.3 - e * .06)); } g.fillStyle = A; g.beginPath(); g.moveTo(-34, 5); g.bezierCurveTo(-42, -70, 42, -70, 34, 5); g.quadraticCurveTo(0, 15, -34, 5); g.fill(); el(0, -53, 13, 8, D); el(0, -6, 27, 15, '#b7a6a8'); for (const s of [-1, 1]) { el(s * 9, -8, 4, 5, '#4d4046'); line('#26222c', 3.5, s * 17 - 6, -32, s * 17, -27, s * 17 + 6, -32); } }, // trâu ngâm mình
  lure: (t, k) => { if (k & 1) { lily(-16, 4, 46, 1); line('#3d8f4a', 7, 0, 4, 5, -24, Math.sin(t * 1.6) * 3, -44); at(Math.sin(t * 1.6) * 3, -44, 1.05, () => lotus(0, 0, 1, 1), Math.sin(t * 1.6) * .05); } // hoa sen và cá chép: cứ để yên, không cần nhảy
    else { const f = (t * .62) % 1 / .5; if (f < 1) at(lerp(34, -34, f), 4 - 4 * f * (1 - f) * 84, 1, () => { el(0, 0, 25, 13, '#ff8a3c'); poly('#ffb066', 20, 0, 42, -15, 42, 15); el(2, 5, 15, 6, '#ffd9ae'); poly('#ffb066', -2, -11, 12, -11, 10, -21); el(-15, -3, 4, 4.5, '#23302b'); el(-16, -4.5, 1.4, 1.4, '#fff'); }, lerp(.9, -.9, f)); for (const s of [-1, 1]) at(s * 36, 2, .9, () => foam(19 + 6 * Math.sin(t * 5), (s > 0) === (f < .5 || f > 1.5) ? .6 : .3)); } },
};
function snack(t, night) { const w = Math.abs(Math.sin(t * 22)); if (night > 0) { g.globalAlpha = night * (.3 + .2 * Math.sin(t * 5)); el(0, 4, 34, 34, '#fff6a0'); g.globalAlpha = 1; } for (const s of [-1, 1]) { g.globalAlpha = .85; el(s * 12, -9, 13, 5 + w * 5, '#eafcff', s * -.55); g.globalAlpha = 1; } el(0, 0, 8, 9, '#3c3550'); el(0, 7, 8, 7, night > .3 ? '#ffe75a' : '#6b5f8c'); for (const s of [-1, 1]) el(s * 5, -7, 4, 4, '#e5383b'); } // ruồi ban ngày, đom đóm ban đêm
function duckweed(a, b, y, z, key, go) { // đám bèo xanh: ếch trôi vào đây thì nhảy
  const w = b - a, n = Math.max(2, Math.round(w / z / 46)); g.globalAlpha = go ? .95 : .8;
  for (let i = 0; i <= n; i++) { const q = rnd(key * 13 + i), edge = i === 0 || i === n ? .62 : 1; el(clamp(a + w * i / n, a + 24 * z, b - 20 * z), y + (q - .5) * 9 * z, (38 + q * 12) * edge * z, (16 + q * 7) * edge * z, go ? '#8aee3c' : '#8fd455'); } g.globalAlpha = 1;
  for (let i = 0; i < n * 11; i++) { const r = rnd(key * 91 + i), q = rnd(key * 37 + i * 3) * 2 - 1, s = (4.5 + rnd(i + key) * 4) * z, in0 = Math.min(1, .45 + Math.min(r, 1 - r) * w / z / 60); el(a + r * w, y + q * 23 * z * in0, s, s * .52, go ? ['#dcff97', '#a6fa55', '#5fca26'][i % 3] : ['#bdee84', '#7cc645', '#5ea838'][i % 3]); }
}
function runScene(W, H) {
  const day = run.day || 0, c = pondColors(day), z = frogs(), home = state === 'home', end = state === 'end', party = end && !solo(), topY = Math.min(...players.map(laneY)) - 62 * z, sunX = W * lerp(.46, .58, day), night = clamp((day - .72) / .25, 0, 1); hz = party ? 420 : topY - (solo() || home ? 130 : 70);
  const s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, c.top); s.addColorStop(1, c.low); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (night) { g.globalAlpha = night; for (let i = 0; i < 60; i++) el(rnd(i) * W, rnd(i + 99) * hz * .8, 1.5 + rnd(i + 7) * 2, 1.5 + rnd(i + 7) * 2, '#fffbe0'); g.globalAlpha = 1; }
  const moon = day > .74, sunY = moon ? lerp(hz + 60, 120, clamp((day - .74) / .18, 0, 1) ** .6) : lerp(130, hz + 60, (day / .74) ** 2.4); g.globalAlpha = .25; el(sunX, sunY, 78, 78, c.sun); g.globalAlpha = 1; // mặt trời lặn hẳn sau núi rồi trăng mới lên
  if (moon) { g.save(); g.beginPath(); g.rect(sunX - 90, sunY - 90, 180, 180); g.ellipse(sunX + 21, sunY - 11, 43, 43, 0, 0, TAU); g.clip('evenodd'); el(sunX, sunY, 52, 52, c.sun); g.restore(); } else el(sunX, sunY, 52, 52, c.sun);
  g.globalAlpha = .85 - night * .6; tiles(.05, 430, (i, x) => { const y = 70 + rnd(i) * 110; el(x, y, 74, 22, '#fff'); el(x - 22, y - 17, 34, 24, '#fff'); el(x + 20, y - 11, 28, 19, '#fff'); }); g.globalAlpha = 1;
  g.fillStyle = c.far; tiles(.1, 210, (i, x) => karst(x, 200 + rnd(i) * 150, 80 + rnd(i + 50) * 130)); g.fillStyle = c.near; tiles(.2, 330, (i, x) => karst(x + rnd(i) * 120, 190 + rnd(i + 3) * 140, 45 + rnd(i + 70) * 85));
  tiles(.34, 260, (i, x) => { if (((i % 4) + 4) % 4 === 1) hut(x); else { palm(x, 80 + rnd(i) * 45, c.bank); if (rnd(i + 5) > .4) palm(x + 44, 55 + rnd(i + 8) * 35, c.bank); } });
  // mặt nước: từ bờ xa tới sát mép màn hình, không còn bờ ở phía trước
  g.fillStyle = c.bank; g.fillRect(0, hz - 9, W, 20); const deep = g.createLinearGradient(0, hz, 0, H); deep.addColorStop(0, c.water); deep.addColorStop(1, c.deep); g.fillStyle = deep; g.fillRect(0, hz + 10, W, H);
  g.globalAlpha = .18 + night * .1; for (let i = 0; i < 7; i++) el(sunX + Math.sin(time * 1.3 + i) * 5, hz + 22 + i * 15, 56 - i * 4, 3.5, c.sun); g.globalAlpha = 1; // bóng mặt trời dưới nước
  g.globalAlpha = .45; for (let r = 0; r < 7; r++) { const k = r / 6, y = lerp(hz + 24, H - 14, k ** 1.3); tiles(lerp(.4, 1.2, k) / .9, 250 + r * 34, (i, x) => el(x + rnd(i * 7 + r) * 190 + Math.sin(time + i) * 5, y + rnd(i + r * 9) * 18, (26 + rnd(i + r) * 36) * lerp(.7, 1.25, k), 2.6 + k * 1.2, c.lite)); } g.globalAlpha = 1;
  if (solo() || home) tiles(.42, 300, (i, x) => { const y = hz + 34 + rnd(i) * 22; lily(x, y, 25 + rnd(i + 4) * 9, 0); if (rnd(i + 9) > .4) lotus(x + 18, y - 1, .42, 1); }); // sen mọc xa, nhỏ, sát bờ bên kia
  if (party) podiums(W); else for (const p of home ? players.slice(0, 1) : players) { lane(p, W, z, day, night); }
  if (party) for (const p of players) frogDraw(p, z * 1.1); else if (solo() || home) tiles(1.35, 620, (i, x) => { const y = H + 6; lily(x, y, 104, 1); if (rnd(i + 2) > .35) lotus(x + 60, y - 8, 1.05, 1); lotus(x - 62, y - 2, .8, .3); }); // sen ở gần, sát mép dưới
}
function lane(p, W, z, day, night) {
  const y = laneY(p), w = y + 10 * z, x0 = frogX(p), X = d => x0 + (d - p.dist) * z, see = (x, m) => x > -m && x < W + m, on = !['home', 'find', 'ready'].includes(state), q = p.trip, next = nextUp(p), go = isGo(p) && state === 'play';
  if (!solo() && state !== 'home') { const ry = y + 44 * z; line('#ffffff66', 3, -10, ry, W + 10, ry); const n0 = Math.floor((p.dist - x0 / z) / 150); for (let i = n0; X(i * 150) < W + 30; i++) { const by = ry + Math.sin(time * 2 + i) * 1.6; el(X(i * 150), by, 11 * z + 2, 7 * z + 2, i & 1 ? '#fff' : p.c); } } // dây phao ngăn làn, như đường bơi
  if (on) {
    course.forEach((o, i) => { if (o.k !== 'lure' && i >= p.next && !(q && q.o === o)) { const b = X(o.mid) - (HALF - 16) * z, a = X(o.d - TRACKS[opts.set].v * (1 + .12 * o.d / run.len) * (OPEN + .1)); if (b > -60 && a < W + 60) at((a + b) / 2, w, 1, () => sprite('bèo' + i + (go && i === p.next), (b - a) / 2 + 14, 46, () => duckweed((a - b) / 2, (b - a) / 2, 0, z, i + 1, go && i === p.next))); } });
    for (const r of rings) if (r.p === p) { const f = (time - r.at) / 1.3, x = X(r.d); if (see(x, 200)) for (const k of [0, .22]) if (f > k) { g.globalAlpha = (1 - f) * .8; g.strokeStyle = '#f0fdff'; g.lineWidth = 4 * z; g.beginPath(); g.ellipse(x, w, (PAD + (f - k) * 110 * r.k) * z, (20 + (f - k) * 30 * r.k) * z, 0, 0, TAU); g.stroke(); } } g.globalAlpha = 1;
    if (p.left) { const x = X(p.left.d), f = time - p.left.at; if (see(x, 110)) at(x - Math.min(34, f * 60) * z, w, z, () => pad(0), Math.sin(f * 9) * .1 * Math.exp(-f * 1.6)); else p.left = null; } // lá vừa rời, bị đạp lùi lại
    course.forEach((o, i) => {
      const x = X(o.mid); if (!see(x, 330)) return; const hit = time - (o['bump' + p.i] || -99);
      if (o.k === 'lure') return at(x, w - 24 * z, z * .95, () => BLOCKS.lure(time + i * .37, o.look));
      const lx = X(o.to), ridden = i < p.next; if (!ridden) { if (go && i === p.next) { g.globalAlpha = .5 + .3 * Math.sin(time * 9); el(lx, w + 3 * z, (PAD + 15) * z, 31 * z, '#fff27a'); g.globalAlpha = 1; } at(lx, w + Math.sin(time * 2 + i) * 1.5 * z, z, () => pad(i)); }
      at(x + (hit < .5 ? Math.sin(hit * 40) * 5 * (1 - hit * 2) * z : 0), w + Math.sin(time * 1.7 + i) * 1.6 * z, z, () => BLOCKS[o.k](time + i));
      if (!ridden && roomy()) { const f = q && q.o === o && q.k === 'leap' ? (170 - (o.mid - p.dist)) / 110 : 0, fx = x + Math.sin(time * 2.1 + i) * 9 * z, fy = y - 232 * z * tallness() + Math.cos(time * 3.1 + i) * 7 * z; if (f < 1) { if (f > 0) { const mx = runX(p) + 6 * z, my = y - (hopY(p) + 78) * z, k = Math.min(1, f * 2); line('#f2788c', 8 * z, mx, my, lerp(mx, fx, k), lerp(my, fy, k)); el(lerp(mx, fx, k), lerp(my, fy, k), 8 * z, 8 * z, '#f2788c'); } if (f < .5) at(fx, fy, z * 1.15, () => snack(time + i, night)); } } // ếch thè lưỡi bắt ruồi lúc bay ngang
    });
    const dx = X(run.len + PAD - 4); if (dx < W + 80) dock(dx, w, z, night);
    if (go) { const a = x0, b = X(next.to), h = (128 + (next.to - p.dist) * .1) * z * tallness(); for (let i = 0; i < 9; i++) { const f = (i + (time * 1.6) % 1) / 9; if (f > .1) { const r = (4 + 4 * f) * z; el(lerp(a, b, f), y - 40 * z - 4 * f * (1 - f) * h + 34 * z * f, r + 2.5 * z, r + 2.5 * z, '#1f6f3a'); el(lerp(a, b, f), y - 40 * z - 4 * f * (1 - f) * h + 34 * z * f, r, r, '#fff27a'); } } } // đường chấm chỉ chỗ ếch sắp nhảy tới
  } else if (state === 'home') { const a = x0 + 205 * z, b = x0 + 420 * z; at(a, w, z, () => BLOCKS.turtle(time)); at(b, w, z, () => pad(1)); at(b + 4 * z, w - 8 * z, z * .9, () => lotus(0, 0, 1, 1)); }
  // lá sen chở ếch
  const air = q || p.fly ? 1 : 0, dip = Math.exp(-(time - p.landAt) * 5) * Math.sin((time - p.landAt) * 16) * 9, tired = time < p.tired && state === 'play', jam = p.stuck && !q ? Math.sin(time * 34) * .035 : 0;
  if (!air) at(x0, w + (dip + Math.sin(time * 2 + p.i) * 1.6) * z, z, () => pad(p.next), Math.sin(time * 1.5 + p.i) * .012 + (tired ? Math.sin(time * 8) * .05 : 0) + jam);
  if (state !== 'home' && roomy()) p.ducks.forEach((k, i) => { const dx = x0 + (k.d - p.dist) * z; if (see(dx, 60)) { g.globalAlpha = .5; el(dx, w + 35 * z, 42 * z, 8 * z, '#e6fbff'); g.globalAlpha = 1; at(dx, w + 22 * z, z * .92, () => duckling(0, 0, time + i, state === 'end')); } }); // vịt con bơi theo sau, ở phía gần người xem nên đi vòng qua trước mặt vật cản
  bugsDraw(p, x0, y, z); if (q && q.k === 'fall') swim(p, (time - q.t0) / q.D, x0, y, z); else frogDraw(p, z, dip);
}
function bugsDraw(p, x0, y, z) { // đom đóm bay quanh lúc chuồn chuồn cõng ếch
  const q = p.fly; if (!q) return; for (const b of q.bugs) { const x = x0 + (b.d - p.dist) * z, v = y - (b.h + 60) * z * tallness() + Math.sin(time * 4 + b.d) * 8 * z, f = b.got ? (time - b.got) / .22 : 0; if (f >= 1 || x < -60 || x > view.w + 60) continue;
    if (b.got) { const mx = x0 + 8 * z, my = y - (hopY(p) + 78) * z, k = Math.min(1, f * 2); line('#f2788c', 8 * z, mx, my, lerp(mx, x, k), lerp(my, v, k)); el(lerp(mx, x, k), lerp(my, v, k), 9 * z, 9 * z, '#f2788c'); } if (f < .5) at(x, v, z * 1.35, () => snack(time + b.d, 1)); }
}
function dragonfly(x, y, s, t) { at(x, y, s, () => { // chuồn chuồn cõng ếch
  const w = Math.sin(t * 46) * .32; for (const [dx, a, l] of [[-2, -.5, 92], [10, .1, 84]]) for (const m of [-1, 1]) { g.globalAlpha = .72; el(dx + m * l * .52, -16 + m * 0 + a * 22, l * .56, 13, '#d9f6ff', m * (a + w)); g.globalAlpha = 1; }
  line('#1f7fa8', 17, 8, -4, -70, 6, -132, 22); for (let i = 0; i < 5; i++) el(-30 - i * 23, 1 + i * 4.6, 5, 8, '#7fe3ff'); el(16, -6, 25, 20, '#2f9fd0'); el(46, -10, 22, 20, '#2f9fd0'); for (const m of [0, 1]) { el(48 + m * 14, -19, 11, 13, '#fff'); el(52 + m * 14, -18, 5.5, 7, '#16243b'); } line('#16243b', 3, 44, 1, 52, 5, 60, 0);
  for (const m of [4, 24]) line('#1f7fa8', 5, m, 10, m - 4, 30, m + 4, 44); }); }
function dock(x, w, z, night) { // cầu gỗ và nhà sàn: tới đây là ếch về tới nhà
  at(x, w, z, () => {
    g.globalAlpha = .4; el(205, 12, 230, 18, '#0f3d33'); g.globalAlpha = 1; for (const q of [18, 130, 250, 372]) { box(q - 8, -36, 16, 56, 5, '#6b4632'); g.globalAlpha = .6; el(q, 18, 17, 5, '#e6fbff'); g.globalAlpha = 1; }
    g.save(); g.translate(286, -34); g.scale(1.75, 1.75); g.translate(0, -hz); hut(0); g.restore(); if (night > .2) { g.globalAlpha = night; box(271, -130, 31, 52, 2, '#ffd95e'); g.globalAlpha = 1; }
    box(-6, -42, 412, 17, 7, '#c98f5a'); box(-6, -30, 412, 8, 4, '#96633a'); for (let q = 34; q < 400; q += 42) line('#96633a', 3, q, -40, q, -29);
    for (const q of [186, 392]) { line('#6b4632', 5, q, -42, q, -128); el(q, -118, 13, 15, '#e5383b'); el(q, -118, 5, 15, '#ff8a6a'); if (night > .2) { g.globalAlpha = night * .35; el(q, -118, 32, 32, '#ffd95e'); g.globalAlpha = 1; } }
  });
}
function podiums(W) { for (const p of players) { const x = runX(p), h = podiumH(p) + 26, w = Math.min(170, (W - 160) / players.length * .72), y = 668; g.globalAlpha = .55; el(x, y + 4, w * .66, 17, '#e6fbff'); g.globalAlpha = 1; box(x - w / 2 + 12, y - h, w - 24, h + 8, 10, p.c); box(x - w / 2 + 12, y - h, 16, h + 8, 8, '#ffffff40'); at(x, y - h, w / 168, () => pad(p.i)); if (h > 70) text(String(p.place), x, y + 16 - h / 2, 46, '#fff', p.d); } } // bục là những chiếc lá sen mọc cao thấp
const runX = p => state === 'end' && !solo() ? view.w / 2 + (p.i - (players.length - 1) / 2) * Math.min(230, (view.w - 160) / players.length) : state === 'end' ? view.w / 2 : frogX(p) + ease3(homeF(p)) * (PAD + DOCK) * frogs();
const runY = p => { if (state === 'end' && !solo()) return 662 - podiumH(p) - 26; const f = state === 'end' ? 1 : homeF(p), z = frogs(); return laneY(p) - (30 * f + 4 * f * (1 - f) * 92) * z; };
function swim(p, f, x, y, z) { // rơi tõm xuống nước, lặn qua bên dưới vật cản, ló mắt lên rồi trèo lên lá kế tiếp
  const lip = y + 50 * z, deep = f < .16 ? ease3(f / .16) * 165 : f < .62 ? 165 : f < .7 ? lerp(165, 76, ease3((f - .62) / .08)) : f < .82 ? 76 + Math.sin(time * 12) * 3 : 0, k = clamp((f - .82) / .18, 0, 1);
  if (f >= .7) at(x + (p.trip.b - p.dist) * z, y + 10 * z, z, () => pad(p.next + 1));
  if (f > .1 && f < .68) for (let i = 0; i < 6; i++) { const q = (time * 1.5 + i / 6) % 1; g.globalAlpha = (1 - q) * .9; el(x + (rnd(i) - .5) * 80 * z, lip + (10 - q * 26) * z, (4 + rnd(i + 3) * 7) * z, (4 + rnd(i + 3) * 6) * z, '#e6fbff'); } g.globalAlpha = 1;
  if (deep < 160) { g.save(); if (!k) { g.beginPath(); g.rect(x - 220 * z, 0, 440 * z, lip); g.clip(); } const up = k ? (1 - k) * 60 - Math.sin(k * Math.PI) * 66 : deep + 24; drawFrog(x, y + up * z, {air: k || f < .16 ? 1 : 0, sx: z, sy: z, rot: f < .16 ? f * 2.2 : 0, t: time, look: 1}); g.restore(); if (!k) { g.globalAlpha = .7; el(x, lip + 2 * z, 74 * z, 9 * z, '#e6fbff'); g.globalAlpha = 1; } if (!solo()) scarf(p, x, y + up * z, z, !k); }
}
function scarf(p, x, y, s, wet) { if (!wet) line(p.c, 11 * s, x - 34 * s, y - 52 * s, x, y - 40 * s, x + 34 * s, y - 52 * s); if (p.hasFace && stream && here(p, 4000)) { const q = 30 * Math.max(.75, s), fy = runY(p) - 118 * s; el(x - 104 * s, fy, q + 4, q + 4, p.c); pilot(x - 104 * s, fy, q, p.face, time); } } // khăn quàng màu đội và khuôn mặt người chơi
function frogDraw(p, z, dip = 0) {
  const x = runX(p), y0 = runY(p), up = hopY(p), q = p.trip, f = q ? clamp((time - q.t0) / q.D, 0, 1) : 0, hf = homeF(p), leap = !!q || (hf > 0 && hf < 1), party = state === 'end' && (solo() || p.place === 1) || hf >= 1, tired = time < p.tired && state === 'play', go = state === 'play' && isGo(p);
  const step = party ? Math.abs(Math.sin(time * 5)) * 42 : 0, y = y0 - (up + step - dip) * z, sq = up ? -.06 : go ? .09 + Math.sin(time * 14) * .03 : Math.sin(time * (tired ? 7 : 2.6)) * (tired ? .06 : .02), s = z; // sắp tới lúc nhảy thì ếch hơi khuỵu xuống lấy đà
  if (!leap) { g.globalAlpha = .2; el(x, y0 + 5 * s, 54 * s, 9 * s, '#0f3d33'); g.globalAlpha = 1; }
  drawFrog(x, y, {air: up > 12 || leap || step > 16 ? 1 : 0, sx: s * (1 + sq), sy: s * (1 - sq), rot: (q ? lerp(-.2, .26, f) : 0) + Math.sin(p.wob * 17) * p.wob * .14, t: time + p.i, wave: !party && !leap && state !== 'play', look: state === 'play' && !party ? 1 : 0});
  if (!solo() && state !== 'home') scarf(p, x, y, s);
  if (p.fly) dragonfly(x - 6 * s, y - 170 * s, s * 1.15, time);
  if (tired) for (let i = 0; i < 3; i++) { const f = (time * .8 + i / 3) % 1; g.globalAlpha = 1 - f; el(x + (66 + f * 34) * s, y - (92 + f * 46) * s, (7 + f * 9) * s, (6 + f * 7) * s, '#fff'); g.globalAlpha = 1; }
  if (state === 'play' && !p.place && !up && !q) sign(solo() ? x : x - 104 * s, y0 - (solo() ? 196 : 24) * s, solo() ? 31 : 34 * s, tired ? 'rest' : go ? 'go' : 'wait'); // nhiều người thì biển nằm sau lưng ếch, không đè làn trên
  const best = !solo() && (state === 'end' ? p.place === 1 : state === 'play' && p.dist > 400 && players.every(q => q === p || q.dist < p.dist - 30)); if (best) crown(x, y - 146 * s, .8);
}
function sign(x, y, r, k) { // biển báo cho bé chưa biết chữ: đỏ là chờ, xanh là nhảy
  const go = k === 'go', q = r * (go ? 1.12 + Math.sin(time * 16) * .08 : 1); el(x, y, q + 5, q + 5, '#fff'); el(x, y, q, q, go ? '#2fb457' : k === 'rest' ? '#f08a24' : '#e5383b');
  if (go) { poly('#fff', x - q * .5, y + q * .02, x, y - q * .58, x + q * .5, y + q * .02); box(x - q * .17, y - q * .1, q * .34, q * .62, 3, '#fff'); } else { box(x - q * .4, y - q * .46, q * .27, q * .92, 4, '#fff'); box(x + q * .13, y - q * .46, q * .27, q * .92, 4, '#fff'); }
}
