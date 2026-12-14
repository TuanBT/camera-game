/* ───── Chỗ đứng trước máy, dùng chung cho mọi trò ─────
   Hai người thì mỗi người một khung, nửa trái và nửa phải hình camera, để không ai che ai: vào đúng khung mới bắt đầu được.
   Đang chơi mà lấn sang khung bên kia hoặc tiến lên trước thì người đó chưa được tính (p.off), máy gọi về chỗ rồi chơi tiếp.
   Hái sao chơi một mình cũng giữ khoảng cách: đứng gần thì với một chỗ cũng tới mọi ngôi sao, hết phải bước qua bước lại.
   Mọi con số tính theo bề ngang vai của chính người đó, nên trẻ con hay người lớn đều theo cùng một luật. */
const NEAREST = {jump: [.42, .28], run: [.42, .28], dodge: [.42, .24], copy: [.42, .22], catch: [.22, .2], art: [.42, .28]}; // vai được rộng tới mấy phần chiều cao khung hình: một người, hai người. Trò dang tay hay bước ngang thì phải đứng xa hơn
const APART = {jump: 2.2, run: 2.2, dodge: 3, copy: 3.2, catch: 3, art: 2.6}; // hai người cách nhau ít nhất mấy lần vai
const afar = {cap: 0, loose: 1, bad: 0}; // phòng chật thì nới ra, xem giveRoom
const STARS = () => CATCH && !ART, duo = () => !!stream && players.length > 1, farCap = () => afar.cap || NEAREST[GAME][players.length > 1 ? 1 : 0];
const tooClose = p => p.det.size > farCap() * (state === 'play' ? p.close ? 1.03 : 1.12 : p.close ? 1 : 1.04); // hai ngưỡng lệch nhau một chút để khỏi chập chờn
const byX = () => [...players].sort((a, b) => a.x - b.x);
function inSlot(p) { // đứng gọn trong nửa khung hình của mình: không sát vạch giữa, không cụt ở mép
  const W = ratio(), S = p.det.size, d = (byX().indexOf(p) ? 1 : -1) * (p.x - .5) * W; return !p.close && d > APART[GAME] / 2 * S * afar.loose * (state === 'ready' ? .85 : 1) && (afar.loose < 1 || d < W / 2 - .5 * S);
}
function placing() { // câu cần nhắc trước khi chơi; rỗng là hai người đã đứng ổn
  if (players.some(p => p.close || (p.near && afar.loose === 1 && state === 'find'))) return 'back'; if (players.every(inSlot)) return '';
  const [a, b] = byX(); return (b.x - a.x) * ratio() < APART[GAME] / 2 * (a.det.size + b.det.size) * afar.loose ? 'apart' : 'inFrame';
}
function giveRoom(wrong) { // nhắc hơn 20 giây vẫn chưa được, chắc là phòng chật: lấy chỗ đang đứng làm giới hạn, hai người được đứng sát hơn
  if (!wrong) { afar.bad = 0; return; } if (!afar.bad) afar.bad = time; if (time - afar.bad < (afar.loose < 1 ? 8 : 22)) return; afar.bad = 0; afar.loose = Math.max(.3, afar.loose * .6); if (players.some(p => p.close)) afar.cap = 1.05 * Math.max(...players.map(p => p.det.size));
}
function takeSpots() { // ghi lại chỗ của từng người lúc vào ván
  const W = ratio(), L = byX(); for (const p of players) { p.slot = L.indexOf(p); p.offT = 0; p.off = ''; p.size1 = Math.min(p.det.size, farCap()); p.spotX = inSlot(p) ? p.x * W : W * (p.slot ? .75 : .25); }
  afar.mid = STARS() || !duo() ? W / 2 : clamp((L[0].spotX + L[1].spotX) / 2, W * .42, W * .58);
}
function spotStep(dt) {
  if (!duo() || state !== 'play') return; const W = ratio(), own = DODGE || STARS(); // hai trò này tự giữ khoảng cách, và được bước ngang tới sát vạch giữa
  for (const p of players) {
    if (p.place) { p.off = ''; continue; } if (!here(p, 400)) continue; const S = p.size1, d = (p.slot ? 1 : -1) * (p.x * W - afar.mid), was = !!p.off;
    const over = d < ((own ? .1 : .4) * afar.loose + (was ? .15 : 0)) * S, near = !own && p.det.size > Math.max(S * 1.3, farCap()) * (was ? .95 : 1.05);
    p.offT2 = over || near ? (p.offT2 || 0) + dt : 0; p.off = p.offT2 > .6 ? over ? 'over' : 'near' : '';
  }
}
function spotGuide() { // gọi người đứng sai về chỗ
  const p = duo() && players.find(p => p.off); if (!p) return false; tell(T('toSpot', T('c' + p.i)));
  const k = 'toSpot' + p.i; if (!(time - coach.said[k] < 6) && say(l => tr(l, 'toSpot', [LANG[l]['c' + p.i]]), 2)) coach.said[k] = time; return true;
}

/* Hình đầu và vai bằng nét đứt là chỗ phải đứng; vòng vàng chạy từ đầu người chơi tới đó. k: chiều cao khung hình, X và Y đổi tọa độ sang nơi vẽ */
function ghost(k, X, Y, x, y, r, from) {
  const ring = (x, y, r, w, c) => { g.lineWidth = w * k; g.strokeStyle = c; g.beginPath(); g.arc(X(x), Y(y), r * k, 0, TAU); g.stroke(); }, body = (w, c) => { g.lineWidth = w * k; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.ellipse(X(x), Y(y + r * 2.35), r * 1.25 * k, r * 1.05 * k, 0, Math.PI, TAU); g.stroke(); };
  g.setLineDash([.034 * k, .026 * k]); for (const [w, c] of [[.02, '#141a45'], [.011, '#fff']]) { ring(x, y, r, w, c); body(w, c); } g.setLineDash([]);
  if (from) { const f = (time * .75) % 1, q = f * f * (3 - 2 * f); g.globalAlpha = 1 - f * .5; ring(lerp(from[0], x, q), lerp(from[1], y, q), lerp(from[2], r, q), .014, '#ffd23f'); g.globalAlpha = 1; }
}
function farGuide(p, k, X, Y) {
  const W = ratio(), S = p.det.size, hx0 = (1 - (p.l[0][0] * .35 + (p.l[1][0] + p.l[2][0]) / 2 * .65)) * W, hy = p.head - S * .1, z = Math.min(1, farCap() * .97 / S), far = hx0 * z + W / 2 * (1 - z); // lùi thẳng ra sau thì đầu thu nhỏ về phía giữa hình
  const x = players.length < 2 || (state === 'play' && !p.off) ? far : state === 'play' ? p.spotX : W * (byX().indexOf(p) ? .75 : .25); ghost(k, X, Y, x, .5 + (hy - .5) * z, .66 * S * z, [hx0, hy, .66 * S]);
}
function slotMarks(W, H) { // trên khung camera: hai khung đứng lúc chờ, và lối về của người đang đứng sai lúc chơi. Khung này bị lật gương nên tính ngược
  const A = ratio(), X = x => W - x * H, Y = y => y * H, seen = p => performance.now() - p.seen < 700 && p.l;
  if (state === 'play') { for (const p of players) if (p.off && seen(p)) farGuide(p, H, X, Y); return; }
  if (state !== 'find') return; if (players.length < 2) { if (STARS() && players[0].close && seen(players[0])) farGuide(players[0], H, X, Y); return; }
  const on = byX().filter(seen), slots = on.length > 1 ? on : on.length ? on[0].x < .5 ? [on[0], null] : [null, on[0]] : [null, null];
  slots.forEach((p, i) => { const good = p && inSlot(p), x = A * (i ? .75 : .25); g.globalAlpha = .2; g.fillStyle = good ? '#2fb457' : p ? p.c : '#fff'; g.fillRect(X(A * (i + 1) / 2), 0, A / 2 * H, H); g.globalAlpha = 1;
    if (good) { const y = H * .86, r = H * .06; el(X(x), y, r * 1.25, r * 1.25, '#fff'); el(X(x), y, r, r, '#2fb457'); line('#fff', r * .28, X(x) + r * .45, y - r * .05, X(x) + r * .1, y + r * .38); line('#fff', r * .28, X(x) + r * .1, y + r * .38, X(x) - r * .5, y - r * .4); } else if (p) farGuide(p, H, X, Y); else ghost(H, X, Y, x, .3, .6 * farCap()); });
  g.setLineDash([H * .04, H * .03]); line('#fff', H * .012, W / 2, 0, W / 2, H); g.setLineDash([]);
}
