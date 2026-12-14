/* ───── Đổi trò chơi ngay tại chỗ: camera, toàn màn hình và bộ nhận dáng vẫn giữ nguyên ─────
   Đang chơi thì ván chơi đứng lại, khung vàng tự chạy qua từng trò và đọc tên; tới trò mình thích thì nhảy một cái, không phải lại gần máy.
   Ở màn kết quả, giơ hai tay lên cao cũng mở được bảng này. */
const NIGHT = (a, b) => { const q = g.createLinearGradient(0, 0, 0, 200); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 240, 200); };
const TWINKLE = [[24, 30], [58, 74], [40, 132], [200, 26], [214, 92], [186, 140], [86, 22], [150, 40]];
const MENU = [ // tên, màu, hình trên thẻ (khung 240 × 200)
  {id: 'jump', name: 'title', c: '#f0433a', art: t => { NIGHT('#10164a', '#4a3fb8'); for (const [x, y] of TWINKLE) el(x, y, 2.6, 2.6, '#fff'); at(40, 168, .5, () => body(4)); at(128, 178 - Math.abs(Math.sin(t * 2.6)) * 12, .62, () => rocket(TEAM[0], null, t, .35), .16); }},
  {id: 'dodge', name: 'titleD', c: '#2447d8', art: t => { NIGHT('#36aeea', '#d3f2ff'); puff(44, 60, .6); puff(206, 176, .8); star(202, 48, 20, '#ffd23f', Math.sin(t * 2) * .2); at(116, 158, .74, () => plane(TEAM[1], null, t, .2), Math.sin(t * 2) * .24 - .12); }},
  {id: 'copy', name: 'titleK', c: '#1f8f43', art: t => { NIGHT('#1b2a6b', '#7c6ad0'); for (const [x, y] of TWINKLE) el(x, y, 2.6, 2.6, '#fff'); el(120, 214, 190, 40, '#e9dfc0'); at(120, 188, .6, () => suit({c: '#2fb457', d: '#1a7a3a'}, null, POSES[Math.sin(t * .9) > -.2 ? 'up' : 'wings'](t), t)); }},
  {id: 'catch', name: 'titleS', c: '#8a45e6', art: t => { NIGHT('#2a1766', '#8a45e6'); [[62, 62, 36, '#f0433a'], [178, 58, 32, '#2f8cff'], [122, 124, 52, '#ffc21f']].forEach(([x, y, r, c], i) => { const q = y + Math.sin(t * 2.4 + i * 2) * 5; star(x, q, r * 1.14, '#fff', Math.sin(t * 2 + i) * .12); star(x, q, r, c, Math.sin(t * 2 + i) * .12); at(x, q + r * .08, r / 46, () => smile(1)); }); }},
  {id: 'art', name: 'titleA', c: '#e07a12', art: t => { NIGHT('#ffe3a3', '#ffb35c'); at(120, 102, 1, () => { box(-92, -78, 184, 150, 14, '#fff'); g.lineWidth = 11; g.lineCap = 'round'; for (const [i, c] of ['#f0433a', '#ffc21f', '#2fb457', '#2f8cff'].entries()) { g.strokeStyle = c; g.beginPath(); g.arc(-6, 44, 74 - i * 13, Math.PI, Math.PI * (1 + clamp((t * .6 + .9) % 2.2, .25, 1))); g.stroke(); } el(58, -50, 13, 13, '#ffc21f'); const a = Math.PI * (1 + clamp((t * .6 + .9) % 2.2, .25, 1)); brush(-6 + Math.cos(a) * 74, 44 + Math.sin(a) * 74, .72, '#f0433a', false, 0); }, -.04); }},
  {id: 'run', name: 'titleR', c: '#e0337a', art: t => { NIGHT('#8fdcf6', '#eafbe0'); g.fillStyle = '#1c9aae'; g.fillRect(0, 128, 240, 72); lily(34, 146, 26); lotus(206, 150, .62, 1); at(118, 168, 1, () => leaf()); drawFrog(118, 164 - Math.max(0, Math.sin(t * 2.6)) * 14, {t, wave: 1}); }},
];
const DWELL = 2.8, LATE = .45; // khung vàng đậu ở mỗi trò mấy giây; nhảy trễ chừng này sau khi khung vừa chuyển thì vẫn tính trò trước
const menu = {on: false, live: false, i: -1, was: -1, at: 0, since: 0, turns: 0, moving: false, going: false, hold: 0, timers: []}, games = $('games');

for (const [i, m] of MENU.entries()) {
  const b = m.b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'), s = document.createElement('small'), bar = document.createElement('i');
  c.width = 480; c.height = 400; m.g = c.getContext('2d'); b.style.setProperty('--c', m.c); b.append(c, n, s, bar); b.onclick = () => choose(i); $('gamelist').append(b);
}
function paintMenu() {
  const lost = menu.live && stream && !players.some(p => here(p, 1800));
  $('pick1').textContent = T('pickGame'); $('pick2').textContent = !menu.live ? '' : T(lost ? 'comeHere' : 'pickJump');
  for (const [i, m] of MENU.entries()) { m.b.children[1].textContent = LANG[opts.lang][m.name]; m.b.children[2].textContent = m.id === GAME ? T('playing') : ''; m.b.classList.toggle('hot', i === menu.i); }
  return lost;
}
function openMenu() {
  if (menu.on) return; menu.timers.forEach(clearTimeout); games.className = ''; if (games.open) games.close();
  const i = MENU.findIndex(m => m.id === GAME), live = state !== 'home', t = clock();
  Object.assign(menu, {on: true, live, i: live ? (i + 1) % MENU.length : -1, was: -1, at: t, since: t, turns: 0, moving: false, going: false, hold: 0, timers: []}); for (const p of players) p.late = 0;
  paintMenu(); games.showModal(); games.focus(); if (live) { hush(); say(l => LANG[l].pickGame + ' ' + LANG[l].pickJump, 4); }
}
function closeMenu() { // bảng mờ dần, ván chơi bên dưới chạy tiếp ngay
  if (!menu.on) return; menu.on = false; games.classList.add('out'); menu.timers.push(setTimeout(() => games.close(), 260));
}
function stepMenu(d) {
  const t = clock(), n = MENU.length; Object.assign(menu, {was: menu.i, i: menu.i < 0 ? MENU.findIndex(m => m.id === GAME) : (menu.i + d + n) % n, at: t, moving: true}); menu.turns++;
  if (ac) sfx.tap(menu.i * 2); if (menu.turns <= n * 2) nameIt(); // đọc tên hai vòng là đủ, sau đó chạy im lặng
}
function nameIt() { hush(); say(l => LANG[l][MENU[menu.i].name], 4); }
function choose(i) {
  if (!menu.on || menu.going) return; const m = MENU[i]; if (!m) return; if (m.id === GAME) return closeMenu();
  menu.going = true; if (menu.i !== i) { menu.i = i; nameIt(); } sfx.great(); paintMenu();
  const r = m.b.getBoundingClientRect(); games.style.setProperty('--dx', innerWidth / 2 - r.left - r.width / 2 + 'px');
  games.style.setProperty('--c', m.c); games.classList.add('going'); // thẻ được chọn bay vào giữa, màu của nó phủ kín màn hình, bên dưới đổi sang trò mới
  menu.timers.push(setTimeout(() => swapTo(m.id), 450), setTimeout(closeMenu, 1250));
}
function swapTo(game) {
  const live = state !== 'home', n = players.length; persist(); hushLater(); wipe = null; held.clear();
  loadGame(game, {...only(opts, PREFS.filter(k => k !== 'cam')), ...(live && {n, mode: n === 1 ? 'solo' : 'race'})}); persist();
  begin(live ? n : solo() ? 1 : opts.n); for (const p of players) p.wins = 0;
  setState(!live ? 'home' : stream ? 'find' : 'ready'); paintTexts(); fail('');
  if (location.protocol.startsWith('http')) try { history.replaceState(null, '', '../' + SLUG[game] + '/'); } catch {} // tải lại trang thì vẫn ở đúng trò này
}
const hushLater = () => { if (talk) talk.rank = 0; }; // tên trò đang đọc thì cho đọc hết, câu kế tiếp được quyền chen vào
function menuJump() { // nhảy trúng trò đang có khung vàng
  const t = clock(); if (menu.going || t - menu.since < 1.2) return; // vừa giơ tay xong hạ xuống, chưa tính
  choose(menu.moving && menu.was >= 0 && t - menu.at < LATE ? menu.was : menu.i);
}
function menuKey(e) {
  const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.code], pressed = document.activeElement.closest('#games button, #games a');
  if (d) { e.preventDefault(); games.focus(); if (!menu.going) stepMenu(d); } else if (!pressed && !e.repeat && /^(Space|Enter|Digit[12])$/.test(e.code)) { e.preventDefault(); if (menu.i >= 0) choose(menu.i); }
}
function menuFrame() {
  if (!games.open) return; const t = clock(), keep = g;
  for (const [i, m] of MENU.entries()) { // trò đang có khung vàng thì cử động
    const hot = i === menu.i || m.b.matches(':hover'); g = m.g; g.setTransform(2, 0, 0, 2, 0, 0); at(0, 0, 1, () => m.art(hot ? t : i + .6));
  } g = keep;
  if (!menu.on || menu.going) return; const lost = paintMenu(); if (!menu.live) return;
  if (!menu.moving) { if (t - menu.since > 1.2 && !talking() && !lost) { menu.moving = true; menu.at = t; nameIt(); } } // đọc xong lời mời mới bắt đầu chạy
  else if (lost) menu.at = t; else if (t - menu.at > DWELL && (!talking() || t - menu.at > DWELL + 1.5)) stepMenu(1);
  games.style.setProperty('--k', menu.moving ? clamp((t - menu.at) / DWELL, 0, 1) : 0);
}
games.oncancel = e => { e.preventDefault(); if (!menu.going) closeMenu(); }; games.onclose = () => { menu.on = false; document.activeElement.blur(); };
$('games-close').onclick = () => { if (!menu.going) closeMenu(); };

/* Giơ hai tay ở màn kết quả. Đo theo bề rộng vai như bên copy.js; phải giữ một giây, để bé nhảy ăn mừng không bị tính nhầm */
const armsUp = (p, k = 0) => stream && !!p.l && here(p, 300) && [0, 1].every(s => p.l[3 + s][1] - p.l[9 + s][1] > k * p.det.size && p.l[7 + s][1] > p.l[9 + s][1]);
function raiseHands(dt) {
  if (state !== 'end' || !run.asked) { menu.hold = 0; return; }
  for (const p of players) if (p.late && time - p.late > .5) { p.late = 0; if (!armsUp(p)) return again(); } // tay đã hạ: đó là cú nhảy
  menu.hold = clamp(menu.hold + (players.some(p => armsUp(p, 1)) ? dt : -dt * 2), 0, 1); $('swap').style.setProperty('--k', menu.hold);
  if (menu.hold >= 1) openMenu();
}
