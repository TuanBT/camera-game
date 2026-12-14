'use strict';
{
const $ = id => document.getElementById(id);
const clock = () => performance.now() / 1000;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ───── Sáu game dùng chung file này ─────
   loadGame() đặt lại toàn bộ phần phụ thuộc vào game, nên đổi trò ngay tại chỗ được mà không phải tải lại trang */
const SLUG = {jump: 'phi-hanh-gia', dodge: 'phi-cong-nhi', copy: 'lam-theo', catch: 'hai-sao', art: 've-tranh', run: 'ech-con'}; // thư mục trên web, cũng là tên khóa lưu trên máy
const fork = (a, b) => (...x) => (TRIP() ? a : b)(...x); // Phi công nhí có hai bộ luật: Thám hiểm (trip.js) và bay thẳng (dodge.js)
const RULES = { // luật riêng, mỗi game một file. Phi hành gia nhí (jump) nằm luôn trong file này
  dodge: {begin: fork(tripBegin, dodgeBegin), intro: fork(tripIntro, dodgeIntro), start: dodgeStart, jump: fork(tripJump, dodgeJump), play: fork(tripPlay, dodgePlay), stars: fork(tripStars, dodgeStars), land: fork(tripLand, dodgeLand), again: fork(tripAgain, dodgeAgain), track: fork(tripTrack, dodgeTrack), guide: fork(tripGuide, dodgeGuide)},
  copy: {begin: copyBegin, intro: copyIntro, start: copyStart, jump: copyJump, play: copyPlay, stars: copyStars, land: copyLand, again: copyAgain, track: copyTrack, update: copyUpdate, guide: copyGuide},
  run: {begin: runBegin, intro: runIntro, start: runStart, jump: runJump, play: runPlay, stars: runStars, land: runLand, again: runAgain, update: runUpdate, guide: runGuide},
  catch: {begin: catchBegin, intro: catchIntro, start: catchNext, jump: p => { if (!stream) p.hd.key = true; }, play: catchPlay, stars: catchStars, land: catchLand, again: catchAgain, track: catchTrack, guide: catchGuide},
}; RULES.art = RULES.catch; // trò vẽ dùng chung khung chơi với Hái sao, phần bút vẽ nằm ở draw.js và paint.js
const LENGTHS = {jump: [1, 2, 3, 5], dodge: [1, 2, 3, 5], copy: [10, 20, 30, 50], run: [10, 20, 30, 50, 100], catch: [10, 20, 30, 50, 100], art: [1]}; // độ dài một ván: số lần dài gấp, số phút bay, số động tác, số lần nhảy, số ngôi sao
const PICTURES = [3, 5, 8, 12]; // độ dài của trò vẽ: số bức tranh
let GAME = '', DODGE = false, COPY = false, RUN = false, CATCH = false, ART = false, MOD = null, SUF = '', level = 0;

/* Trên máy chỉ lưu cài đặt, số cái nhảy trong ngày và sổ thám hiểm. Chặng đã qua và lựa chọn của ván chơi chỉ nằm trong visit:
   đổi trò qua lại thì còn, mở lại trình duyệt thì chơi lại từ đầu */
const PREFS = ['lang', 'voice', 'music', 'boost', 'sens', 'cam', 'out'], LASTING = ['day', 'jumps', 'book'], visit = {};
const opts = {}, saved = {}; // saved.book: những thứ đã chụp được trong Thám hiểm
const only = (o, keys) => Object.fromEntries(keys.filter(k => o && k in o).map(k => [k, o[k]]));
const persist = () => { try { localStorage.setItem(SLUG[GAME], JSON.stringify({opts: only(opts, PREFS), saved: only(saved, LASTING)})); } catch {} };
const opened = () => { let k = 0; while (k < 7 && saved.stars[k]) k++; return k; }; // chặng xa nhất đã mở
function loadGame(game, carry = {}) { // carry: lựa chọn mang theo từ trò vừa chơi
  if (GAME) visit[GAME] = {opts: {...opts}, stars: saved.stars};
  GAME = document.body.dataset.game = game; DODGE = game === 'dodge'; COPY = game === 'copy'; RUN = game === 'run'; ART = game === 'art'; CATCH = ART || game === 'catch'; // CATCH: khung camera chính là sân chơi
  MOD = RULES[game] || null; SUF = {dodge: 'D', copy: 'K', run: 'R', catch: 'S', art: 'A'}[game]; const lens = LENGTHS[game], was = visit[game] || {}; let kept = {};
  try { kept = JSON.parse(localStorage.getItem(SLUG[game])) || {}; } catch {}
  Object.assign(opts, {pics: 3, legs: 3, len: lens[game === 'catch' ? 1 : 0], mode: 'solo', n: MOD ? 1 : 2, course: DODGE ? 'trip' : 'sky', set: 'easy', pick: ART ? 'draw' : 'all', dest: 4, rule: 'straight', sens: 'vua', lang: 'vi', voice: 'vi', music: true, boost: true, cam: COPY ? 'l' : 'm', out: false}, only(kept.opts, PREFS), was.opts, carry);
  Object.assign(saved, {day: '', jumps: 0, book: {}}, only(kept.saved, LASTING), {stars: was.stars || [0, 0, 0, 0, 0, 0, 0, 0]});
  const d = new Date().toDateString(); if (saved.day !== d) { saved.day = d; saved.jumps = 0; }
  if (DODGE && opts.course === 'trip') { if (carry.n > 1) opts.course = 'sky'; else opts.n = 1; } // Thám hiểm chỉ có bản một người
  opts.n = MOD ? Math.min(opts.n, 2) : 2; // nhiều nhất 2 người: nhận dáng 3, 4 người cùng lúc thì laptop chạy không nổi
  if (MOD) opts.mode = opts.n === 1 ? 'solo' : 'race';
  $('len').textContent = ''; for (const v of lens) { const b = document.createElement('button'); b.dataset.v = v; if (game === 'jump') b.dataset.t = 'len' + v; else b.textContent = v; $('len').append(b); }
  if (DODGE && !$('cards').firstChild) buildBook();
  if (ART) loadHands();
  level = opened();
}
for (const v of PICTURES) { const b = document.createElement('button'); b.dataset.v = b.textContent = v; $('pics').append(b); }
for (const v of [2, 3, 4]) { // số nơi ghé trong một chuyến Thám hiểm
  const b = document.createElement('button'); b.dataset.v = b.textContent = v; $('legs').append(b); }
const NUMERIC = {n: 1, dest: 1, len: 1, pics: 1, legs: 1};

/* ───── Hai ngôn ngữ: chữ theo opts.lang, giọng theo opts.voice ───── */
const tr = (lang, key, a) => { const v = LANG[lang][key]; return typeof v === 'function' ? v(...a) : v; };
const own = key => SUF && LANG.vi[key + SUF] !== undefined ? key + SUF : key; // câu riêng của từng game, ví dụ nextD
const T = (key, ...a) => tr(opts.lang, own(key), a);
function paintTexts() {
  if (MOD) opts.mode = opts.n === 1 ? 'solo' : 'race';
  document.documentElement.lang = opts.lang; document.title = T('title'); document.body.dataset.mode = opts.mode; document.body.dataset.cam = opts.cam; document.body.dataset.pick = opts.pick; document.body.dataset.course = DODGE ? opts.course : '';
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t);
  for (const o of document.querySelectorAll('[data-opt]')) for (const b of o.children) b.setAttribute('aria-pressed', String(opts[o.dataset.opt]) === b.dataset.v);
  for (const b of document.querySelectorAll('[data-toggle]')) b.setAttribute('aria-pressed', opts[b.dataset.toggle]);
  $('note').textContent = T(opts.mode === 'solo' ? 'noteSolo' : FREE() ? 'noteF' : pencil() ? 'noteD' : 'noteRace'); $('nocam').textContent = T(opts.mode === 'solo' ? 'keysSolo' : 'keysRace');
  $('camsize').textContent = 'Camera: ' + T(opts.cam); $('camout').textContent = T(outWin ? 'dock' : 'undock');
  if (!$('start').disabled) $('start').textContent = T('start');
  if (errKey) $('error').textContent = T(errKey);
  paintMap(); if (DODGE) paintBook(); if (state === 'end') paintEnd();
  setTimeout(() => loadVoice(opts.voice), 60);
}
let errKey = '', outWin = null;
function fail(key) { errKey = key; $('error').hidden = !key; if (key) $('error').textContent = T(key); }

/* ───── Bản đồ chặng ───── */
const SPOTS = [[11, 84], [37, 88], [64, 82], [88, 66], [61, 50], [33, 54], [11, 32], [47, 17]];
$('route').setAttribute('d', 'M' + SPOTS.map(p => p.join(' ')).join(' L'));
SPOTS.forEach(([x, y], i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('i');
  b.style.left = x + '%'; b.style.top = y + '%'; c.width = c.height = 208; b.append(c, n, s); $('map').append(b);
  const keep = g; g = c.getContext('2d'); at(104, i === 7 ? 118 : 104, 1.5, () => body(i + 1)); g = keep;
  b.onclick = () => { level = i; paintMap(); };
});
function paintMap() {
  [...$('map').querySelectorAll('button')].forEach((b, i) => {
    b.disabled = i > opened(); b.setAttribute('aria-pressed', i === level); b.children[1].textContent = (i + 1) + '. ' + T('p' + (i + 1));
    stars(b.children[2], b.disabled ? -1 : saved.stars[i]);
  });
}
function stars(box, n) { box.textContent = ''; if (n >= 0) for (let i = 0; i < 3; i++) { const s = document.createElement(i < n ? 'b' : 'u'); s.textContent = '★'; box.append(s); } }

/* ───── Âm thanh ───── */
let ac, master, noise, nextNote = 0, noteI = 0;
function initAudio() {
  if (!ac) {
    ac = new AudioContext(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ac.resume();
}
const env = (at, dur, vol) => { const v = ac.createGain(); v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(vol, at + .012); v.gain.exponentialRampToValueAtTime(.0001, at + dur); v.connect(master); return v; };
function tone(f, at, dur, type = 'triangle', vol = .2, to = f) { if (!ac) return; const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + dur); o.connect(env(at, dur, vol)); o.start(at); o.stop(at + dur + .02); }
function hiss(at, dur, vol, f0, f1) { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = .9; b.frequency.setValueAtTime(f0, at); b.frequency.exponentialRampToValueAtTime(f1, at + dur); s.connect(b).connect(env(at, dur, vol)); s.start(at); s.stop(at + dur); }
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const A = () => ac ? ac.currentTime : 0;
const sfx = {
  jump: (k = 0) => { tone(220 + k * 45, A(), .24, 'sine', .34, 700 + k * 90); hiss(A(), .32, .22, 400, 2200); },
  star: n => { const f = SCALE[n % 8]; tone(f, A(), .2, 'triangle', .2); tone(f * 1.5, A() + .07, .28, 'triangle', .16); },
  great: () => [784, 988, 1319].forEach((f, i) => tone(f, A() + i * .06, .25, 'triangle', .2)),
  bump: () => { tone(170, A(), .3, 'sine', .5, 60); hiss(A(), .2, .3, 500, 150); },
  splash: () => { hiss(A(), .5, .34, 1500, 260); tone(460, A(), .18, 'sine', .2, 150); },
  oops: () => tone(392, A(), .4, 'triangle', .22, 196),
  tap: k => tone(560 * 2 ** (k / 12), A(), .09, 'sine', .2),
  beep: hi => tone(hi ? 1047 : 523, A(), hi ? .5 : .18, 'square', .07),
  snap: () => { hiss(A(), .05, .5, 5200, 3000); hiss(A() + .1, .09, .42, 3600, 1500); },
  whoosh: () => hiss(A(), .58, .42, 260, 3200),
  boing: () => { tone(180, A(), .34, 'sine', .42, 620); tone(260, A() + .04, .3, 'triangle', .12, 880); },
  warn: () => { tone(880, A(), .12, 'square', .06); tone(880, A() + .16, .12, 'square', .06); },
  thunder: () => hiss(A(), .58, .5, 220, 60),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, A() + i * .13, .38, 'triangle', .24)),
};
// "Twinkle, Twinkle, Little Star" (dân ca). 0 = ngân thêm một phách
const A1 = [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0], B1 = [67, 67, 65, 65, 64, 64, 62, 0], TUNE = [...A1, ...B1, ...B1, ...A1];
function note(at, d) { const m = TUNE[noteI % TUNE.length], hold = !TUNE[(noteI + 1) % TUNE.length]; noteI++; if (!m || !opts.music) return; const f = 440 * 2 ** ((m - 69) / 12); tone(f * 2, at, d * (hold ? 1.8 : .9), 'triangle', .05); tone(f / 2, at, d * .9, 'sine', .07); }
setInterval(() => {
  if (!ac || document.hidden || state === 'home') { nextNote = 0; return; }
  if (nextNote < ac.currentTime) nextNote = ac.currentTime + .05;
  while (nextNote < ac.currentTime + .5) { const d = run.fever ? .21 : state === 'play' ? .34 : .46; note(nextNote, d); nextNote += d; }
}, 120);

/* Giọng đọc: MP3 tạo sẵn bằng voice.mjs, lúc chơi không gọi dịch vụ nào. Chỉ nạp thứ tiếng đang chọn; đổi tiếng thì mới nạp thêm.
   Câu chia thành gói dùng chung và gói của từng game: bản web tải gói nào khi cần gói đó, bản offline có sẵn hết trong file */
const clips = {vi: {}, en: {}}, voiceGot = new Set();
let talk = null, voiceBox = null; // câu đang nói; [thứ tiếng][gói]: địa chỉ của gói trên web, hoặc chính các câu nhúng sẵn trong file
function addClips(lang, pack) {
  const dec = new OfflineAudioContext(1, 1, 24000);
  for (const [text, b64] of Object.entries(pack)) dec.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer).then(buf => {
    const d = buf.getChannelData(0); let a = 0, z = d.length - 1, top = 0; // bỏ khoảng lặng hai đầu để câu ngắn vang lên ngay
    for (const v of d) top = Math.max(top, Math.abs(v));
    while (a < z && Math.abs(d[a]) < top * .03) a++; while (z > a && Math.abs(d[z]) < top * .02) z--;
    const from = Math.max(0, a / 24000 - .03); clips[lang][text] = {buf, from, dur: Math.min(buf.duration, z / 24000 + .12) - from, vol: .8 / (top || 1)};
  }).catch(err => console.error('Không đọc được giọng', lang, text, err));
}
function loadVoice(lang) {
  if (lang === 'off') return; const e = $('voices'), src = e.dataset.src; if (!voiceBox) { voiceBox = JSON.parse(src || e.textContent); e.textContent = ''; }
  for (const pack of ['base', GAME]) {
    const id = lang + pack, v = voiceBox[lang][pack]; if (voiceGot.has(id)) continue; voiceGot.add(id);
    if (!src) { addClips(lang, v); delete voiceBox[lang][pack]; continue; }
    fetch(v).then(r => { if (!r.ok) throw new Error(v + ' ' + r.status); return r.json(); }).then(p => addClips(lang, p)).catch(err => { voiceGot.delete(id); console.error(err); }); // rớt mạng thì lần bấm nút sau tải lại
  }
}
const talking = () => !!talk && ac.currentTime < talk.end;
function hush() { if (!talk) return; talk.v.gain.setTargetAtTime(0, ac.currentTime, .012); talk.src.stop(ac.currentTime + .07); talk = null; }
// rank cao thì được cắt lời câu đang nói; câu ít quan trọng sẽ nhường
// spare: câu nói thay khi câu này chưa có giọng đọc
function say(fn, rank = 1, spare = '') {
  const lang = opts.voice; if (lang === 'off' || !ac || (talking() && rank < talk.rank)) return false;
  const text = fn(lang), c = clips[lang][text] || (spare && clips[lang][tr(lang, spare, [])]); if (!c) { console.warn('Thiếu giọng đọc', lang, text); return false; }
  hush();
  const src = ac.createBufferSource(), v = ac.createGain(); src.buffer = c.buf; v.gain.value = c.vol; src.connect(v).connect(master); src.start(0, c.from, c.dur);
  talk = {src, v, rank, end: ac.currentTime + c.dur}; return true;
}
let owed = 0; // đếm số: bé nhảy nhanh hơn giọng đọc thì nói trọn số đang nói rồi nhảy tới số mới nhất, không cắt ngang
function countOut() { if (owed && !talking()) { const n = owed; owed = 0; say(() => String(n), 1); } }
function sayNumber(n) { owed = 0; say(() => String(n), 3); } // mốc chục thì luôn được đọc
const sayKey = (key, rank, ...a) => say(l => tr(l, key, a), rank);
/* Lời nhắc: bé chưa đọc được chữ nên câu nào hiện lên cũng được đọc, kèm hình bạn ếch làm mẫu. Câu phải đứng yên một lúc mới đọc, để khỏi lắp bắp khi máy nhận dáng chập chờn */
const coach = {key: '', since: 0, said: {}};
function coachSay(key, {pose = '', args = [], every = 9, after = .9, sub = ''} = {}) {
  tell(T(key, ...args), sub, pose); if (coach.key !== key) { coach.key = key; coach.since = time; }
  if (time - coach.since > after && !(time - coach.said[key] < every) && !talking() && sayKey(own(key), 1, ...args)) coach.said[key] = time;
}

/* ───── Nhận ra cú nhảy ───── */
const SENS = { // tính theo bề rộng vai: nâng người bao nhiêu thì tính là một cái nhảy
  nhun: {rise: .10, above: -9, vel: .5}, vua: {rise: .17, above: .08, vel: .9}, cao: {rise: .32, above: .20, vel: 1.4},
};
class JumpDetector {
  constructor() { this.reset(); }
  reset() { this.h = []; this.size = 0; this.n = 0; this.armed = true; this.armAt = 0; this.jumpAt = -1e9; this.peak = 0; }
  push(t, y, size, cfg) {
    const last = this.h.at(-1);
    if (last && (Math.abs(y - last.y) > 1.2 * this.size || t - last.t > 700)) this.reset(); // đổi người hoặc mất dấu
    this.n++; this.size = this.size ? lerp(this.size, size, Math.max(.05, 1 / this.n)) : size;
    this.h.push({t, y}); while (t - this.h[0].t > 3000) this.h.shift();
    if (!this.armed) {
      this.peak = Math.min(this.peak, y);
      if ((t - this.jumpAt > 250 && (y - this.peak) / this.size > cfg.rise * .5) || t - this.jumpAt > 1200) { this.armed = true; this.armAt = t; }
      return false;
    }
    if (t - this.h[0].t < 600) return false;
    const recent = this.h.filter(p => t - p.t <= 450 && p.t >= this.armAt), past = this.h.findLast(p => t - p.t >= 90);
    if (recent.length < 2 || !past) return false;
    const floor = this.h.map(p => p.y).sort((a, b) => a - b)[this.h.length >> 1];
    const rise = (Math.max(...recent.map(p => p.y)) - y) / this.size, above = (floor - y) / this.size, vel = (past.y - y) / this.size / ((t - past.t) / 1000);
    if (rise < cfg.rise || above < cfg.above || vel < cfg.vel) return false;
    this.armed = false; this.jumpAt = t; this.peak = y; return true;
  }
}

/* ───── Người chơi ───── */
const players = [];
function seat(n) {
  while (players.length > n) players.pop();
  while (players.length < n) { const f = document.createElement('canvas'); f.width = f.height = 160; const i = players.length; players.push({i, ...TEAM[i], wins: 0, lane: i, laneX: i, face: f, fx: f.getContext('2d'), det: new JumpDetector()}); }
  for (const p of players) { Object.assign(p, {seen: -1e9, since: 0, lead: null, x: .5, y: .5, hasFace: false, ready: false, near: false, close: false, tall: 0}); p.det.reset(); }
  Object.assign(afar, {cap: 0, loose: 1, bad: 0}); rewind();
}
function rewind() { for (const p of players) Object.assign(p, {alt: 0, disp: 0, push: 0, wob: 0, lift: 0, place: 0, doneAt: 0, jumpT: -9, dodgeAt: -9, squash: 9, out: 0, power: 0, hot: 0, off: '', offT2: 0}); }
const here = (p, ms = 1500) => !stream || performance.now() - p.seen < ms;

/* ───── Camera ───── */
const video = $('video'), hat = $('hat'), hx = hat.getContext('2d');
let stream = null, worker = null, busy = false, lastT = 0;
const net = {got: 0, all: 0}; // bản web tải model và wasm riêng, bản offline nhúng sẵn trong file
async function download(src, size) {
  net.all += size; const r = await fetch(src); if (!r.ok) throw new Error(src + ' ' + r.status); const parts = [];
  for (const rd = r.body.getReader(); ;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); net.got += value.length; if ($('start').disabled) $('start').textContent = T('loading') + ' ' + Math.min(99, Math.round(net.got / net.all * 100)) + '%'; }
  return new Blob(parts).arrayBuffer();
}
async function unpack(id) {
  const e = $(id), b64 = e.textContent, src = e.dataset.src; e.remove();
  const bytes = src ? await download(src, +e.dataset.size) : Uint8Array.fromBase64 ? Uint8Array.fromBase64(b64) : await (await fetch('data:application/octet-stream;base64,' + b64)).arrayBuffer();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const modelReady = (async () => {
  await new Promise(r => setTimeout(r, 150));
  const [model, wasm, loader, code] = await Promise.all(['gz-model', 'gz-wasm', 'gz-loader', 'gz-worker'].map(unpack));
  worker = new Worker(URL.createObjectURL(new Blob([code], {type: 'text/javascript'})));
  await new Promise((ok, no) => {
    worker.onerror = e => no(new Error(e.message));
    worker.onmessage = ({data: m}) => { if (m.type === 'ready') ok(); else if (m.type === 'hand') handsOn = true; else if (m.type === 'error') { busy = false; console.error(m.message); if (m.fatal) no(new Error(m.message)); } else { busy = false; if (stream) seePeople(m.people, m.t, m.grips); } };
    worker.postMessage({type: 'init', model, wasm, loader}, [model, wasm, loader]);
  });
})();
modelReady.catch(e => console.error(e));
let handsOn = false, handsAsked = false; // trò vẽ cần thêm phần nhận bàn tay nắm hay xòe; các trò khác không phải tải
function loadHands() { if (handsAsked) return; handsAsked = true; modelReady.then(() => unpack('gz-hand')).then(model => worker.postMessage({type: 'hand', model}, [model])).catch(e => console.error(e)); } // không tải được thì vẽ bằng cách giữ yên tay, xem handStep

function measure(l) { // từ 7 điểm mốc ra vị trí, độ cao và cỡ người
  if (![0, 3, 4].every(i => l[i][2] > .5)) return null;
  const a = video.videoWidth / video.videoHeight, midY = (i, j) => (l[i][1] + l[j][1]) / 2, sh = midY(3, 4), head = (l[0][1] + midY(1, 2)) / 2;
  let size = Math.max(Math.hypot((l[3][0] - l[4][0]) * a, l[3][1] - l[4][1]), (sh - head) * .9);
  if (l[5][2] > .6 && l[6][2] > .6) size = Math.max(size, (midY(5, 6) - sh) * .72);
  return {l, a, size, head, x: 1 - (l[3][0] + l[4][0]) / 2, y: (sh + head) / 2};
}
// Lọc One Euro: đứng yên thì lọc kỹ cho khỏi rung, di chuyển nhanh thì lọc nhẹ cho khỏi trễ. t tính bằng giây
const euro = (min, beta) => ({x: null, v: 0, t: 0, min, beta});
function sift(f, x, t) {
  const dt = t - f.t; if (f.x === null || dt > .5) { f.x = x; f.v = 0; f.t = t; return x; } if (dt <= 0) return f.x;
  const a = c => 1 / (1 + 1 / (TAU * c * dt)); f.v = lerp(f.v, (x - f.x) / dt, a(1.6)); f.x = lerp(f.x, x, a(f.min + f.beta * Math.abs(f.v))); f.t = t; return f.x;
}
function seePeople(list, t, grips) {
  let found = list.map((l, i) => { const q = measure(l); if (q && grips) q.grips = grips[i]; return q; }).filter(Boolean).sort((p, q) => q.size - p.size);
  found = found.filter((p, i) => !found.slice(0, i).some(q => Math.abs(p.x - q.x) * p.a < .5 * q.size && Math.abs(p.y - q.y) < .7 * q.size)); // một người bị thấy hai lần
  const pairs = [], done = new Set();
  for (const q of found) for (const p of players) { const d = Math.abs(p.x - q.x), gone = t - p.seen; if (gone < 60000 && d < (players.length === 1 ? 1 : gone > 1200 ? .35 : .16)) pairs.push([d + (gone > 400 ? .05 : 0), p, q]); }
  pairs.sort((a, b) => a[0] - b[0]);
  const link = (p, q) => { done.add(p); done.add(q); track(p, q, t); };
  for (const [, p, q] of pairs) if (!done.has(p) && !done.has(q)) link(p, q);
  for (const q of found) if (!done.has(q)) { const p = players.filter(p => !done.has(p) && t - p.seen > 900).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (p) { p.det.reset(); p.x = q.x; p.since = t; link(p, q); } }
  for (const p of players) if (t - p.seen > 900) p.since = 0;
  paintHats(t); $('cam').classList.toggle('seen', players.every(p => here(p, 400)));
}
function track(p, q, t) {
  if (!p.since) p.since = t;
  p.seen = t; p.x = lerp(p.x, q.x, .5); p.y = q.y; p.head = q.head; p.l = q.l; p.tall = p.tall ? lerp(p.tall, q.head, .1) : q.head;
  const jumped = p.det.push(t, q.y, q.size, SENS[opts.sens]);
  p.close = tooClose(p); p.near = p.close || q.head < .05;
  // cắt khuôn mặt đưa vào buồng lái
  const l = q.l, W = video.videoWidth, H = video.videoHeight, cx = (l[0][0] + (l[1][0] + l[2][0]) / 2) / 2 * W, cy = q.head * H, r = p.det.size * H * .62;
  p.fx.setTransform(-1, 0, 0, 1, 160, 0); p.fx.drawImage(video, cx - r, cy - r * 1.08, r * 2, r * 2, 0, 0, 160, 160); p.hasFace = true;
  if (MOD && MOD.track) MOD.track(p, q, t);
  if (jumped) onJump(p);
}
function paintHats(t) { // mũ phi hành gia trong khung camera
  const W = hat.width, H = hat.height, keep = g; g = hx; g.clearRect(0, 0, W, H); if (DODGE && ['ready', 'intro', 'count', 'play'].includes(state)) homeMarks(W, H);
  for (const p of players) if (t - p.seen < 300 && p.l) {
    const r = p.det.size * H * .66, x = (p.l[0][0] * .35 + (p.l[1][0] + p.l[2][0]) / 2 * .65) * W, y = p.head * H - r * .16;
    g.lineWidth = r * .24; g.strokeStyle = p.c; g.fillStyle = '#bfe9ff2e'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
    g.lineWidth = r * .07; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .87, 0, TAU); g.stroke();
    line(p.c, r * .1, x, y - r * 1.1, x, y - r * 1.42); el(x, y - r * 1.5, r * .15, r * .15, '#ffc21f');
    if (p.ready && state === 'ready' && opts.mode === 'race') { el(x, y + r * 1.75, r * .5, r * .5, '#2fb457'); line('#fff', r * .14, x + r * .22, y + r * 1.76, x + r * .06, y + r * 1.95); line('#fff', r * .14, x + r * .06, y + r * 1.95, x - r * .24, y + r * 1.56); }
  }
  slotMarks(W, H);
  g = keep;
  if (outWin && !outWin.closed) { const o = outWin.hat; if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } const c = o.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(hat, 0, 0); }
}

/* Tách camera ra cửa sổ riêng, để kéo sang màn hình khác. Phải gọi ngay trong lúc bấm nút, nếu không Chrome chặn. */
function popOut() {
  const w = window.open('', 'phi-hanh-gia-camera', 'popup,width=1000,height=600'); if (!w) return false;
  const d = w.document, add = (tag, css) => { const e = d.createElement(tag); e.style.cssText = css; d.body.append(e); return e; }, fill = 'position:fixed;inset:0;width:100%;height:100%;object-fit:contain;transform:scaleX(-1)';
  d.title = 'Camera'; d.body.textContent = ''; d.body.style.cssText = 'margin:0;background:#141a45;overflow:hidden';
  w.cam = add('video', fill); w.cam.muted = w.cam.autoplay = w.cam.playsInline = true; w.hat = add('canvas', fill);
  const tip = add('p', "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);margin:0;padding:10px 22px;border-radius:20px;background:#fff;color:#141a45;font:600 18px/1.35 system-ui,sans-serif;text-align:center;width:max-content;max-width:86vw;transition:opacity .6s"); tip.textContent = T('outHint');
  setTimeout(() => { tip.style.opacity = 0; }, 9000);
  d.ondblclick = () => { d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen().catch(() => {}); };
  w.addEventListener('keydown', onKey);
  outWin = w; if (stream) w.cam.srcObject = stream; document.body.classList.add('out'); return true;
}
function dockIn() { const w = outWin; outWin = null; document.body.classList.remove('out'); if (w && !w.closed) { w.cam.srcObject = null; w.close(); } paintTexts(); }
async function startCam() {
  const b = $('start'); if (opts.out && !outWin) popOut(); fail(''); b.disabled = true; b.textContent = T('loading'); initAudio(); loadVoice(opts.voice);
  let err = '';
  try {
    if (!navigator.mediaDevices) throw Object.assign(new Error(), {key: 'eBrowser'});
    const s = await navigator.mediaDevices.getUserMedia({audio: false, video: {width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}, facingMode: 'user'}});
    stream = s; s.getVideoTracks()[0].onended = () => { goHome(); fail('eLost'); };
    video.srcObject = s; if (outWin) outWin.cam.srcObject = s; await video.play();
    try { await modelReady; } catch (e) { throw Object.assign(e, {key: 'eModel'}); }
    if (stream === s) {
      const n = opts.mode === 'solo' ? 1 : opts.n; worker.postMessage({type: 'n', n}); busy = false;
      hat.width = video.videoWidth; hat.height = video.videoHeight; $('cam').style.aspectRatio = hat.width + '/' + hat.height;
      document.body.classList.add('live'); begin(n); setState('find'); paintTexts();
      const step = () => {
        if (stream !== s) return;
        if (!busy) { busy = true; createImageBitmap(video).then(bmp => { const t = lastT = Math.max(performance.now(), lastT + 1); worker.postMessage({type: 'frame', bmp, t, hands: ART && handsOn && !menu.on && state === 'play'}, [bmp]); }).catch(() => { busy = false; }); }
        video.requestVideoFrameCallback(step);
      };
      video.requestVideoFrameCallback(step);
    }
  } catch (e) { console.error(e); err = e.key || {NotAllowedError: 'eDeny', NotFoundError: 'eNone', NotReadableError: 'eBusy'}[e.name] || 'eBrowser'; }
  b.disabled = false; b.textContent = T('start');
  if (err) { goHome(); fail(err); }
}

/* ───── Luật chơi ───── */
const LEVELS = [ // mỗi đoạn: [kiểu chơi, số bước, nhanh chậm]; ride: mây hoặc hành tinh nhỏ bay tới trên đầu thì nhảy lên, trúng thì lên hẳn chỗ đó
  [['free', 24]], [['ride', 34, 1.7]], [['light', 26]], [['turbo', 40]], [['dodge', 24]],
  [['ride', 18, 1.8], ['ride', 26, 1], ['ride', 18, 1.8], ['ride', 26, .85]], [['light', 14], ['dodge', 12], ['light', 14]],
  [['ride', 20, 1.5], ['dodge', 12], ['light', 14], ['turbo', 22]],
];
const RACE_GOAL = {4: 30, 5: 42, 7: 56};
/* Mỗi cú nhảy nạp thêm năng lượng. Đầy bình thì Siêu tốc: mấy giây không còn vật cản hay đèn đỏ, cứ nhảy thật nhanh.
   Dọc đường có ba bạn thú chờ sẵn, bay tới nơi là bạn ấy lên tàu đi cùng. Chặng nhảy nhanh thì có bạch tuộc đuổi theo để chọc lét. */
const FEVER = {solo: 4.6, race: 3.4}, PALS = ['cat', 'rabbit', 'bear', 'penguin', 'pig', 'chick'], pals = [], foe = {on: false, alt: 0, at: -9};
const hot = p => time < (p.hot || 0);
function charge(p, n) { if (hot(p)) return; p.power = clamp((p.power || 0) + n, 0, 1); if (p.power >= 1 && run.goal - p.alt > 3) fever(p); }
function fever(p) {
  p.hot = time + FEVER[solo() ? 'solo' : 'race']; p.burst = 0; flash = .8; sfx.whoosh(); sfx.great(); cheer(p, 26); word(p, T('fever'), '#ffe27a', true);
  if (solo()) { run.fever = true; ride.on = light.on = foe.on = false; ride.old = []; rocks.length = 0; sayKey('feverSay', 3); }
}
function cool(p) { p.hot = 0; p.power = 0; if (solo() && run.fever) { run.fever = false; if (run.goal - p.alt > 1) enterSeg(); } }
function pickPals() { // ba bạn khác nhau, đứng rải đều trên đường bay
  pals.length = 0; if (MOD || !solo() || level > 7) return; const who = PALS.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]);
  [.22, .5, .8].forEach((f, i) => pals.push({k: who[i][1], alt: Math.round(run.goal * f) + .5, side: i & 1 ? 1 : -1, got: 0, x: 0, y: 0}));
}
function palsPlay(p) { for (const q of pals) if (!q.got && p.disp > q.alt - .35) { q.got = time; sfx.great(); cheer(p, 16); if (!run.fever) sayKey('pal_' + q.k, 2); } }
function foePlay(p, dt) { // càng nhảy chậm bạch tuộc càng tới gần; chạm vào thì chỉ bị chọc lét rồi nó tụt lại
  if (!foe.on || away()) return; foe.alt = Math.max(foe.alt + dt * (1.15 + Math.min(.5, (time - foe.at) * .02)), p.alt - 5.5);
  if (p.alt - foe.alt < .7) { foe.alt = p.alt - 5; foe.hit = time; p.wob = 1.3; p.power = Math.max(0, (p.power || 0) - .2); run.bad++; sfx.boing(); word(p, T('tickle'), '#e3b5ff'); }
}
const plan = () => { const L = LEVELS[level] || []; return L.length > 1 ? Array(opts.len).fill(L).flat() : L.map(([k, n, P]) => [k, n * opts.len, P]); }; // chơi dài hơn: chặng nhiều đoạn thì lặp lại các đoạn, chặng một kiểu thì thêm bước
const praise = n => n % 10 ? pick(T('onBeat').slice(1)) : n + '!'; // cứ mười cái thì hiện số cho bé thấy mình đã đi xa tới đâu
const away = () => !!stream && !run.firstAt && players.every(p => !here(p, 1800)); // cả nhà ra khỏi khung hình thì ván chơi đứng đợi
const run = {plan: [], k0: 0, k1: 1, goal: 10, seg: 0, segFrom: 0, good: 0, bad: 0, heat: 0, jumps: 0, rank: 0, firstAt: 0, stars: 0, leader: -1, leadSay: 0, near: false};
const ride = {on: false, P: 1.7, at: 0, side: 1, n: 0, old: [], hot: false}, light = {on: false, col: 'green', until: 0, from: 0, storm: -1}, rocks = [];
let state = 'home', stateAt = 0, time = 0, scroll = 0, camAlt = 0, soloX = .5, side = 0, room = 1, wipe = null, flash = 0, lastJump = 0, nagAt = 0, shown = '', count = 0;
const bits = [], words = [];
const solo = () => opts.mode === 'solo', seg = () => run.plan[run.seg], kind = () => state !== 'play' || MOD ? '' : run.fever ? 'fever' : solo() ? (seg() || [''])[0] : opts.rule === 'lights' ? 'light' : 'race';
function setState(s) { state = s; stateAt = lastJump = nagAt = time; document.body.dataset.state = s; tell(''); coach.said = {}; if (s !== 'play') { ride.on = light.on = foe.on = run.fever = false; ride.old = []; rocks.length = owed = 0; } }
function tell(a, b = '', pose = '') { const k = a + '|' + b + '|' + pose; if (k === shown) return; shown = k; const e = $('bubble'); $('tell1').textContent = a; $('tell2').textContent = b; demo.play = a ? pose : ''; e.classList.toggle('posed', !!demo.play); e.classList.toggle('off', !a); }
const demo = {play: '', end: ''}; // động tác bạn ếch đang làm mẫu cạnh câu chữ, và trên bảng kết quả
function demoDraw() { for (const [id, k] of [['demo', demo.play], ['demoEnd', state === 'end' ? demo.end : ''], ['demoSwap', state === 'end' && stream && demo.end ? 'up' : '']]) { const c = $(id); if (c.hidden = !k) continue; const keep = g; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); at(110, 212, .56, () => suit({c: '#2fb457', d: '#1a7a3a'}, null, POSES[k](time), time)); g = keep; } }
function shout(s) { const e = $('big'); e.textContent = s; e.classList.remove('pop'); void e.offsetWidth; if (s) e.classList.add('pop'); }
function word(p, s, c = '#fff', top = false) { // chữ bay lên của một người. Hai câu tới sát nhau thì chỉ giữ một, câu top (Siêu tốc, Bay lên) được ưu tiên
  const i = words.findIndex(w => w.p === p && w.t < .45); if (i >= 0) { if (words[i].top && !top) return; words.splice(i, 1); } words.push({p, top, x: shipX(p), y: shipY(p) - 250 * shipS(), s, c, t: 0});
}
function begin(n, same = false) { // bày đường bay mới
  if (!same) seed = 1 + Math.floor(Math.random() * 900); // mỗi ván một phong cảnh: mây, sao, núi, đồ trang trí đổi chỗ
  if (n) seat(n); else rewind();
  Object.assign(run, {seg: 0, segFrom: 0, good: 0, bad: 0, heat: 0, jumps: 0, rank: 0, firstAt: 0, stars: 0, leader: -1, leadSay: 0, near: false});
  if (MOD) MOD.begin(); else if (solo()) Object.assign(run, {k0: level, k1: Math.min(8, level + 1), plan: plan(), goal: level > 7 ? 1 : plan().reduce((a, s) => a + s[1], 0)});
  else Object.assign(run, {k0: 0, k1: opts.dest, goal: RACE_GOAL[opts.dest] * opts.len});
  camAlt = 0; bits.length = words.length = rocks.length = 0; $('count').textContent = '0'; shout(''); pickPals();
}
function goHome() {
  if (stream) { const s = stream; stream = null; for (const t of s.getTracks()) { t.onended = null; t.stop(); } video.srcObject = null; }
  document.body.classList.remove('live'); if (outWin) dockIn(); closeMenu(); hush(); wipe = null; level = Math.min(level, opened()); begin(solo() ? 1 : opts.n); for (const p of players) p.wins = 0; setState('home'); paintMap();
}
function intro() { setState('intro'); const [a, b] = T('l' + level); tell(T('stage', level + 1) + ': ' + a, b, 'jump'); say(l => tr(l, 'stage', [level + 1]) + '. ' + LANG[l]['l' + level].join('. '), 4); }
function enterSeg() {
  if (run.fever) return; const [k, , P] = seg(); ride.on = light.on = foe.on = false; // đang Siêu tốc thì đợi hết rồi mới vào đoạn mới
  if (k === 'ride') { if (run.seg) sayKey(P < 1.2 ? 'fast' : 'slow', 3); Object.assign(ride, {on: true, P}); nextRide(.3); }
  if (k === 'light') lights('green', 5);
  if (k === 'turbo') { Object.assign(foe, {on: true, alt: players[0].alt - 5, at: time, hit: -9}); sayKey('chase', 3); if (run.seg) word(players[0], T('turbo'), '#ffc21f'); }
  if (k === 'dodge') { light.next = time + .4; if (run.seg) sayKey('watchRock', 3); }
}
const rise = () => run.k0 > 2 ? 3 : 2; // lên mấy bước: tên lửa cao hơn máy bay nên hành tinh phải ở xa hơn
function nextRide(wait) { ride.at = time + wait; ride.side = -ride.side; ride.n++; ride.hot = false; }
function rideU(t) { // chỗ của đám mây so với máy bay: 0 là ngay trên đầu, ±1 là ngoài mép. Trôi vào, đậu lại một lát, trôi qua, rồi quay lại
  const a = ride.P * .42, b = ride.P * .95, c = a + b + a, q = Math.max(0, t - ride.at), s = ride.side * (Math.floor(q / c) & 1 ? -1 : 1), f = q % c, e = x => x * x * (3 - 2 * x);
  return f < a ? s * (1 - e(f / a)) : f < a + b ? 0 : -s * e((f - a - b) / a);
}
function lights(col, sec) { Object.assign(light, {on: true, col, from: time, until: time + sec}); if (col === 'red') { sayKey('stopNow', 3); sfx.oops(); } else if (time - stateAt > 1 && col === 'green') { sayKey('goNow', 3); sfx.beep(1); } }
function takeoff() { setState('play'); takeSpots(); shout(T('go')); sfx.beep(1); sayKey('go', 3); setTimeout(() => shout(''), 700); if (MOD) MOD.start(); else if (solo()) enterSeg(); else if (opts.rule === 'lights') lights('green', 6); }

function onJump(p) {
  if (menu.on) return menuJump();
  if (state === 'ready') {
    p.push = .6; p.squash = 0; sfx.jump(p.i * 2);
    if (solo()) return MOD ? MOD.intro() : intro();
    p.ready = true; if (players.every(q => q.ready)) { if (MOD) return MOD.intro(); setState('count'); count = 4; }
  } else if (state === 'play') { lastJump = nagAt = time; if (p.off) { sfx.oops(); p.wob = .7; return; } MOD ? MOD.jump(p) : solo() ? soloJump(p) : raceJump(p); }
  else if (state === 'end' && time - stateAt > (solo() ? 4 : 6)) { if (armsUp(p)) p.late = time; else again(); } // đang giơ tay thì có thể bé muốn đổi trò, chờ nửa giây cho rõ
}
function again() { if (MOD) return MOD.again(); begin(); if (solo()) intro(); else { setState('count'); count = 4; } }
function climb(p, n, power = 1) { p.alt = Math.min(run.goal, p.alt + n); p.push = power; p.squash = 0; const x = shipX(p), y = shipY(p); for (let i = 0; i < 5 * power; i++) bits.push({x: x + (Math.random() - .5) * 60, y, vx: (Math.random() - .5) * 150, vy: 90 + Math.random() * 160, r: 9 + Math.random() * 14, c: '#ffffffb0', t: 0, g: 0}); }
function cheer(p, n = 14) { const x = shipX(p), y = shipY(p) - 130 * shipS(); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 120 + Math.random() * 260; bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6 + Math.random() * 8, c: pick(['#ffc21f', '#fff', '#ff7db0', '#7fe0a0']), t: 0, g: 300, star: i % 2}); } }
function soloJump(p) {
  const gap = time - p.jumpT; p.jumpT = time; run.jumps++; saved.jumps++;
  const k = kind(); if (p.alt >= run.goal) return;
  const c = $('count'); c.textContent = run.jumps; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  if (k === 'fever') { run.good++; run.heat = 1; p.burst++; climb(p, 1, 2); sfx.jump(p.burst % 9); sfx.star(p.burst); cheer(p, 9); return; }
  if (k === 'light' && light.col === 'red' && time - light.from > .7) { run.bad++; p.wob = 1; p.power = Math.max(0, p.power - .2); sfx.oops(); word(p, T('oops'), '#ff8f86'); return; }
  if (k === 'dodge') { sfx.jump(2); p.push = .8; p.dodgeAt = time; return; } // rocksPlay lo phần né: có đá là qua luôn
  if (k === 'ride') {
    const on = Math.min(Math.abs(rideU(time)), stream ? Math.abs(rideU(time - .16)) : 9) < .4; ride.old.push({n: ride.n, u: rideU(time), alt: p.alt + rise(), at: time, won: on});
    if (on) { run.good++; climb(p, rise(), 1.4); sfx.boing(); sfx.star(run.good); word(p, pick(T('onBeat')), '#ffe27a'); cheer(p, 10); if (run.good % 4 === 0) say(l => pick(LANG[l].onBeat), 1); } else { run.bad++; climb(p, 1, .8); sfx.jump(0); }
    nextRide(.12); charge(p, on ? .25 : .05);
  } else if (k === 'turbo') { const fast = gap < .95; fast ? run.good++ : run.bad++; run.heat = Math.min(1, run.heat + (fast ? .3 : .1)); climb(p, 1, 1 + run.heat); sfx.jump(Math.round(run.heat * 8)); charge(p, fast ? .09 : .05); }
  else { gap < 1.6 || k === 'light' || run.jumps === 1 ? run.good++ : run.bad++; climb(p, 1); sfx.jump(run.jumps % 6); if (k === 'free') { owed = run.jumps; if (owed % 10 === 0) sayNumber(owed); else countOut(); } charge(p, .125); }
}
function raceJump(p) {
  if (p.alt >= run.goal) return;
  p.jumpT = time;
  if (kind() === 'light' && light.col === 'red' && time - light.from > .7) { p.alt = Math.max(0, p.alt - 1); p.wob = 1; sfx.oops(); word(p, T('slip'), '#ff8f86'); return; }
  const top = Math.max(...players.map(q => q.alt)), kid = opts.boost && p === shortest();
  const back = top - p.alt > 2.5; climb(p, (kid ? 1.25 : 1) * (back ? 1.3 : 1) * (hot(p) ? 1.7 : 1), hot(p) ? 1.8 : 1); sfx.jump(hot(p) ? 4 + p.burst++ % 5 : p.i * 2); if (hot(p)) cheer(p, 5); // ai tụt xa được gió đẩy nhẹ
  charge(p, kid || back ? .17 : .125);
}
function shortest() { // người có đầu thấp nhất trong hình, nếu thấp hơn hẳn
  if (!stream) return null; const s = [...players].sort((a, b) => b.tall - a.tall); return s.length > 1 && s[0].tall - s[1].tall > .06 ? s[0] : null;
}
function arrive() { setState('arrive'); sfx.win(); if (solo()) { if (MOD) { run.stars = MOD.stars(); return; } const r = run.good / Math.max(1, run.good + run.bad); run.stars = r >= .75 ? 3 : r >= .45 ? 2 : 1; } }
function medals() { const order = [...players].sort((a, b) => (a.place || 9) - (b.place || 9) || b.alt - a.alt); order.forEach((p, i) => { p.place = i + 1; }); order[0].wins++; run.podium = order; return order; }
function land() { // cắt sang cảnh đã hạ cánh
  if (MOD) MOD.land();
  else if (solo()) {
    const past = level, was = saved.stars[past]; saved.stars[past] = Math.max(was, run.stars); const n = run.stars, friends = pals.filter(q => q.got); level = past + 1; begin(); pals.splice(0, 9, ...friends); run.stars = n; run.past = past; persist();
    setState('end'); say(l => past === 7 ? LANG[l].final : tr(l, 'arrivedSay', [placeIn(l, past + 1)]), 4);
    if (past === 7) { run.k0 = run.k1 = 8; level = 8; }
  } else {
    const order = medals();
    rewindKeepPlace(); run.k0 = run.k1 = opts.dest; camAlt = 0; setState('end'); say(l => tr(l, 'winSay', [LANG[l]['c' + order[0].i], placeIn(l, opts.dest)]), 4);
  }
  bits.length = words.length = 0; paintEnd();
}
function rewindKeepPlace() { const pl = players.map(p => p.place); rewind(); players.forEach((p, i) => { p.place = pl[i]; }); }
const onward = () => TRIP() ? 'x_next' : !solo() || pencil() ? 'rematch' : !MOD && run.past === 7 ? 'again' : 'next'; // câu mời chơi tiếp, vừa hiện vừa đọc
function paintEnd() {
  const waited = time - stateAt > (solo() ? 4 : 6); demo.end = waited ? 'jump' : ''; $('swap').hidden = !waited || !stream;
  if (TRIP()) { const n = trip.shots.filter(s => s.isNew).length; stars($('stars'), -1); $('endTitle').textContent = T('x_done'); $('endHint').textContent = waited ? T('x_next') : T('x_res', n, ALBUM.filter(id => !unseen(id)).length, ALBUM.length); }
  else if (solo() && DODGE) { stars($('stars'), run.stars); $('endTitle').textContent = T('arrived', placeIn(opts.lang, run.k1)); $('endHint').textContent = waited ? T('next') : T('result', ...run.res); }
  else if (solo() && MOD) { stars($('stars'), run.stars); $('endTitle').textContent = T(pencil() ? 'doneP' : 'done'); $('endHint').textContent = waited ? T(pencil() ? 'rematch' : 'next') : T(pencil() ? 'resultP' : 'result', ...run.res); }
  else if (FREE()) { stars($('stars'), -1); $('endTitle').textContent = T('doneF'); $('endHint').textContent = T(waited ? 'rematch' : 'rest'); }
  else if (solo()) {
    stars($('stars'), run.stars); $('endTitle').textContent = run.past === 7 ? T('home') : T('arrived', placeIn(opts.lang, run.past + 1));
    $('endHint').textContent = waited ? T(run.past === 7 ? 'again' : 'next') : T('today', saved.jumps) + ' ' + T(run.past === 3 ? 'water' : 'rest');
  } else { stars($('stars'), -1); $('endTitle').textContent = T('win', T('c' + run.podium[0].i)); $('endHint').textContent = T(waited ? 'rematch' : 'rest'); }
}

/* ───── Diễn biến theo thời gian ───── */
function guide() {
  const now = performance.now();
  if (state === 'find') {
    const got = players.filter(p => here(p, 700)).length;
    const wrong = got < players.length ? '' : duo() ? placing() : players.some(p => p.near) ? 'back' : ''; if (got === players.length && !wrong) giveRoom(false);
    if (got < players.length) time - stateAt > 6 && Math.floor(time / 8) % (solo() ? 2 : 3) === 1 ? coachSay('closer') : !solo() && time - stateAt > 6 && Math.floor(time / 8) % 3 === 2 ? coachSay('inFrame') : solo() ? coachSay('comeHere') : coachSay('missing', {args: [players.length - got]}); // đứng xa quá thì máy không nhận ra, nhất là bé
    else if (wrong) { coachSay(wrong); if (duo() || STARS()) giveRoom(true); }
    else if (DODGE && solo() && players[0].lead && Math.abs(players[0].lead.avg / players[0].lead.a - .5) > .2 && time - stateAt < 14) coachSay('center'); // nhắc mãi không được (camera đặt lệch) thì vẫn cho chơi
    else { coachSay('still', {after: 2.2}); if (players.every(p => p.since && now - p.since > 1300)) { setState('ready'); for (const p of players) p.ready = false; sayKey(solo() ? 'jumpStart' : 'allJump', 3); } }
  } else if (state === 'ready') {
    if (stream && (players.some(p => !here(p, 2500) || (STARS() && p.close)) || (duo() && players.every(p => here(p, 700)) && placing()))) setState('find'); else coachSay(solo() ? 'jumpStart' : 'allJump', {pose: 'jump', after: 5});
  } else if (state === 'play') {
    const gone = players.find(p => !here(p, 1800) && !p.place), wait = light.on && light.col === 'red';
    if (spotGuide()); else if (gone) { tell(solo() ? T('where') : T('whereRace', T('c' + gone.i))); if (time - nagAt > 6) { nagAt = time; solo() ? sayKey('where', 2) : say(l => tr(l, 'whereRace', [LANG[l]['c' + gone.i]]), 2); } }
    else if (MOD && MOD.guide) MOD.guide();
    else if (time - lastJump > 5 && !wait && kind() !== 'dodge') coachSay(players.some(p => p.near) ? 'back' : 'up', {pose: 'jump', every: 6, after: 0});
    else tell('');
  } else if (state === 'end' && time - stateAt > (solo() ? 4 : 6) && !run.asked) { run.asked = true; if (!MOD && solo() && level > 7) level = 0; paintEnd(); }
  if (state === 'end' && run.asked) { const k = own(onward()), free = time - stateAt < 60 && !talking(); if (free && !(time - coach.said[k] < 14) && sayKey(k, 1)) coach.said[k] = time; else if (free && stream && time - coach.said[k] > 5 && !(time - coach.said.swap < 28) && sayKey('swap', 1)) coach.said.swap = time; }
  if (state !== 'end') run.asked = false;
}
function update(dt) {
  time += dt; flash = Math.max(0, flash - dt * 3); run.heat = run.fever ? 1 : Math.max(0, run.heat - dt * .35);
  if (state === 'intro' && time - stateAt > 4.2 && (!talking() || time - stateAt > 10)) takeoff(); // đọc xong lời hướng dẫn mới bay
  if (state === 'count') { const c = 3 - Math.floor((time - stateAt) / .95); if (c !== count) { count = c; if (c > 0) { shout(String(c)); sfx.beep(0); say(() => String(c), 3); } else takeoff(); } }
  spotStep(dt);
  if (state === 'play') { MOD ? MOD.play(dt) : play(dt); countOut(); }
  raiseHands(dt);
  if (state === 'arrive' && time - stateAt > 1.5 && !wipe) wipe = {t: 0, cut: false};
  if (wipe) { wipe.t += dt / .9; if (wipe.t > .5 && !wipe.cut) { wipe.cut = true; land(); } if (wipe && wipe.t >= 1) wipe = null; }
  const ease = k => 1 - Math.exp(-dt * k);
  for (const p of players) {
    p.disp = DODGE ? p.alt : lerp(p.disp, p.alt, ease(6)); p.push = Math.max(0, p.push - dt * 1.7); p.wob = Math.max(0, p.wob - dt * 1.4); p.squash += dt; if (p.place && state === 'play') p.out += dt * 260;
    p.lift = lerp(p.lift, kind() === 'dodge' && time - p.jumpT < .85 ? 1 : 0, ease(kind() === 'dodge' && time - p.jumpT < .85 ? 13 : 5));
  }
  if (state === 'find' || state === 'ready' || state === 'home') [...players].sort((a, b) => (stream ? a.x - b.x : a.i - b.i)).forEach((p, i) => { p.lane = i; }); // xếp làn đúng thứ tự đứng
  for (const p of players) p.laneX = lerp(p.laneX, p.lane, ease(6));
  side = lerp(side, state === 'home' && innerWidth > 960 ? 1 : 0, ease(5));
  if (outWin && outWin.closed) { opts.out = false; persist(); dockIn(); } // người lớn tự đóng cửa sổ camera
  const big = !CATCH && stream && !outWin && opts.cam !== 's' && !['home', 'find', 'ready'].includes(state);
  room = lerp(room, big ? clamp(1 - ($('cam').offsetWidth + 34) / innerWidth, .45, 1) : 1, ease(6)); fitPanels();
  soloX = lerp(soloX, stream && !outWin && (state === 'find' || state === 'ready') ? .8 : .5, ease(5));
  if (MOD && MOD.update) MOD.update(dt);
  const top = COPY || RUN || CATCH ? 0 : solo() ? players[0].disp : Math.max(...players.map(p => p.disp)); camAlt = lerp(camAlt, top, ease(9));
  for (const b of bits) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  for (const w of words) { w.t += dt; w.y -= dt * 60; }
  for (const L of [bits, words]) for (let i = L.length; i--;) if (L[i].t > (L === bits ? 1.6 : 1.2)) L.splice(i, 1);
  if (state === 'end' && Math.random() < .25) bits.push({x: Math.random() * view.w, y: -20, vx: (Math.random() - .5) * 120, vy: 60, r: 8 + Math.random() * 7, c: pick(TEAM).c, t: -2.4, g: 70, star: Math.random() < .5});
}
function play(dt) {
  for (let i = rocks.length; i--;) if (rocks[i].res && time - rocks[i].at > .9) rocks.splice(i, 1);
  if (light.on && time > light.until) light.col === 'green' ? lights('yellow', .8) : light.col === 'yellow' ? lights('red', 2.6) : lights('green', 4 + Math.random() * 2);
  if (light.on && light.col === 'red' && Math.random() < .02) { flash = 1; sfx.thunder(); }
  if (solo()) {
    const p = players[0], s = seg();
    if (p.alt >= run.goal) { if (run.goal - p.disp < .25) arrive(); return; }
    if (p.alt - run.segFrom >= s[1]) { run.segFrom += s[1]; run.seg++; enterSeg(); }
    if (!run.near && s[0] !== 'free' && run.goal - p.alt <= 3) { run.near = true; sayKey('nearly', 2); }
    if (kind() === 'dodge') rocksPlay(p); foePlay(p, dt); palsPlay(p); if (run.fever && !hot(p)) cool(p);
  } else {
    for (const p of players) if (p.alt >= run.goal && !p.place) { p.place = ++run.rank; if (p.place === 1) { run.firstAt = time; } sfx.great(); cheer(p, 24); say(l => p.place === 1 ? LANG[l].win(LANG[l]['c' + p.i]) : LANG[l].onBeat[1], 2); }
    for (const p of players) if (p.hot && !hot(p)) cool(p);
    if (run.firstAt && time - run.firstAt > 1.6) return arrive(); // một người về đích là xong, không bắt người kia nhảy tiếp
    callLeader();
  }
}
function callLeader() {
  {
    const lead = [...players].sort((a, b) => b.alt - a.alt);
    if (!run.firstAt && lead[0].alt - lead[1].alt > .9 && lead[0].i !== run.leader && time - run.leadSay > 4 && time - stateAt > 2) { run.leadSay = time - 3; if (say(l => LANG[l].lead(LANG[l]['c' + lead[0].i]), 1)) { run.leader = lead[0].i; run.leadSay = time; } }
  }
}
function rocksPlay(p) { // đá vừa ló ra là nhảy né được ngay, không phải đợi nó bay tới nơi; đứng yên mãi thì mới bị cộp
  let r = rocks.find(r => !r.res);
  if (!r) { if (time < light.next) return; const fly = Math.max(1.9, 2.6 - run.good * .04), old = rocks.at(-1); r = {side: old ? old.side : Math.random() < .5 ? -1 : 1, from: time, hit: time + fly, fly, cue: false, res: '', at: 0}; rocks.push(r); }
  if (!r.cue && time - r.from > .5) { r.cue = true; sfx.warn(); } // bé chưa nhảy thì mới nhắc
  if (time - p.dodgeAt < .5 && time - r.from > .16) { Object.assign(r, {d: rockAt(r), res: 'ok', at: time}); p.dodgeAt = -9; light.next = time + .12; run.good++; climb(p, 1, 1.2); charge(p, .2); sfx.star(run.good); cheer(p, 8); word(p, T('dodged'), '#9dffb9'); }
  else if (time > r.hit + .18) { Object.assign(r, {res: 'hit', at: time}); light.next = time + .8; run.bad++; p.wob = 1.3; sfx.bump(); word(p, T('bump'), '#ff8f86'); } // nhảy muộn một chút vẫn tính
}
const rockAt = r => Math.max(0, 1 - (time - r.from) / r.fly); // còn cách tàu bao xa: 1 là ngoài mép màn hình, 0 là tới nơi

/* ───── Vẽ ───── */
const cv = $('scene'), sc = cv.getContext('2d'), view = {w: 1280, h: 720, s: 1};
g = sc;
function resize() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; view.s = cv.height / view.h; view.w = cv.width / view.s; }
addEventListener('resize', resize); resize();
//{{SPOT}}
//{{DODGE}}
//{{COPY}}
//{{LANDS}}
//{{TRIP}}
//{{POND}}
//{{RUN}}
//{{CATCH}}
//{{DRAW}}
//{{PAINT}}
//{{MENU}}
const STEP = () => DODGE ? 100 : solo() ? 150 : 92;
const base = () => COPY ? 606 : TRIP() && state === 'end' ? 522 : DODGE ? lerp(606, 545, clamp(camAlt / 2, 0, 1)) : solo() ? lerp(606, 530, clamp(camAlt / 2, 0, 1)) : lerp(606, 400, clamp(camAlt / 3, 0, 1));
const free = () => view.w * room, mid = () => free() / 2 + 45 * (DODGE && !solo() && state !== 'home' ? 1 : Math.min(1, (1 - room) * 4)); // bề rộng còn trống và tâm của nó
const laneW = () => COPY ? Math.min((copyWide() - (state === 'home' ? 0 : 96)) / players.length, 250) : DODGE ? Math.min((free() - 96) / players.length, solo() ? 700 : state === 'play' ? 420 : 300) : Math.min(view.w * (players.length > 3 ? .205 : .235), room > .995 ? 1e9 : (free() - 96) / players.length);
const shipS = () => COPY ? copyS() : RUN ? frogs() * .62 : CATCH && inPlay() ? .5 : DODGE ? Math.min(solo() ? .68 : .6, laneW() * (solo() || state === 'home' ? .0023 : .0019)) : solo() ? .92 : Math.min([1, .95, .82, .68, .56][players.length] * clamp(view.w / 1150, .5, 1), room > .995 ? 9 : laneW() * .0032) * (1 - side * .2);
let panelKey = '';
function fitPanels() { const x = (mid() / view.w * 100).toFixed(1), k = x + '|' + room.toFixed(2); if (k === panelKey) return; panelKey = k; const s = document.body.style; s.setProperty('--cx', x + '%'); s.setProperty('--aw', (room * 100 - 1.5).toFixed(1) + 'vw'); }
const shipX = p => COPY ? copyX(p) : RUN ? runX(p) : ART && inPlay() ? paneMid(p) : CATCH && inPlay() ? toX(p.hd.c[0]) : laneX(p) + (DODGE ? p.px * laneW() * SIDE : 0);
const laneX = p => DODGE && state === 'home' ? mid() + (p.laneX - (players.length - 1) / 2) * Math.min(laneW(), 190) + view.w * side * .165 : solo() ? mid() + view.w * (soloX - .5) : mid() + (p.laneX - (players.length - 1) / 2) * laneW() * (1 - side * .27) + view.w * side * .165 + (players.length > 3 && !DODGE ? 14 * room : 0);
const flightY = p => base() + clamp((Math.max(...players.map(q => q.alt)) - p.alt) * 12, 0, 80) - p.out;
const podiumH = p => [0, 150, 96, 56, 26][p.place] || 0;
function shipY(p) {
  if (COPY) return copyY(p);
  if (RUN) return runY(p) - hopY(p) * frogs();
  if (CATCH && inPlay()) return toY(p.hd.c[1]) + 40;
  if (state === 'end' && !solo()) return 606 - podiumH(p);
  if (DODGE) return flightY(p) - hopF(p) * 34;
  const b = base(); if (solo()) return b + (camAlt - p.disp) * STEP() - p.lift * 165;
  const gap = Math.max(0, camAlt - p.disp) * STEP(); return b + 262 * (1 - Math.exp(-gap / 262)) - p.out;
}
const uAt = alt => run.k0 + (run.k1 - run.k0) * clamp(alt / run.goal, 0, 1);
function ship(p) {
  const u = uAt(p.disp), x = shipX(p), y = shipY(p), dance = state === 'end', s = shipS();
  const bounce = p.squash < .7 ? Math.exp(-p.squash * 6) * Math.sin(p.squash * 18) * .16 : 0, fly = p.disp > .1 || state === 'arrive';
  let dx = Math.sin(time * 1.7 + p.i) * (fly ? 7 : 0), dy = fly ? Math.sin(time * 2.3 + p.i * 2) * 6 : 0, sz = s, rot = Math.sin(time * 1.3 + p.i) * (fly ? .035 : 0) + Math.sin(p.wob * 17) * p.wob * .3;
  if (dance && (solo() || p.place === 1)) dy -= Math.abs(Math.sin(time * 5)) * 26;
  if (state === 'arrive' && (solo() || p.place)) { const a = clamp((time - stateAt) / 1.4, 0, 1) ** 2; dy -= a * 300; sz *= 1 - a * .85; }
  if (DODGE) { rot += p.bank + p.px * .06; sz *= 1 + hopF(p) * .34; if (time - p.hitAt < 1.4 && Math.sin(time * 38) > .2) g.globalAlpha = .45; }
  if (!solo() && state === 'find' && !here(p, 700)) g.globalAlpha = .45;
  if (!fly && p.lift < .05) { const a = g.globalAlpha; g.globalAlpha = a * .25; el(x, y + 2, 92 * s, 12 * s, '#000'); g.globalAlpha = a; }
  if (!MOD) trail(p); g.save(); g.translate(x + dx, y + dy); g.rotate(rot); g.scale(sz * (1 - bounce), sz * (1 + bounce));
  const face = p.hasFace && stream && here(p, 4000) ? p.face : null;
  (u >= 2.98 ? rocket : plane)(p, face, time, state === 'arrive' || hot(p) && state === 'play' ? Math.max(1.2, p.push) : fly || p.lift > .05 || p.push > 0 ? p.push : -1); g.restore(); g.globalAlpha = 1;
  if (!solo()) {
    const lead = state === 'play' && p.alt > 1 && players.every(q => q === p || q.alt < p.alt);
    if (lead || (dance && p.place === 1)) crown(x + dx, y + dy - (u >= 2.98 ? 252 : 178) * s, .95);
  }
  if (u > 2.9 && u < 2.98 && state === 'play') for (let i = 0; i < 3; i++) el(x + (Math.random() - .5) * 150, y - 110 * s + (Math.random() - .5) * 130, 46, 42, '#fff'); // khói khi đổi sang tên lửa
}
function rail() {
  const x = 54, y0 = 648, y1 = solo() ? 212 : 96, Y = a => lerp(y0, y1, clamp(a / run.goal, 0, 1));
  line('#141a45', 26, x, y0, x, y1); line('#ffffff40', 12, x, y0, x, y1);
  if (solo()) { line('#ffc21f', 12, x, y0, x, Y(players[0].disp)); let a = 0; for (const s of MOD ? [] : run.plan) { a += s[1]; if (a < run.goal) el(x, Y(a), 7, 7, '#fff'); } }
  if (RUN) { lily(x, y0 + 8, 34); at(x, y1 + 14, .62, () => { g.translate(0, -hz); hut(0); }); } else if (CATCH || COPY) { star(x, y1 - 14, 45, '#fff'); star(x, y1 - 14, 39, '#ffc21f'); text(String(run.goal), x, y1 - 4, run.goal > 99 ? 24 : 30, '#141a45', '#ffe9a8'); } // đích là số cần đạt, ghi ngay trên ngôi sao
  else { at(x, y0 + 6, .42, () => body(run.k0)); at(x, y1 - 16, .56, () => body(run.k1, time)); }
  for (const p of [...players].sort((a, b) => a.alt - b.alt)) { const y = Y(p.disp), q = x + (solo() ? 0 : 4); el(q, y, 18, 18, '#fff'); el(q, y, 14, 14, p.c); }
}
function draw() {
  const W = view.w, H = view.h, u = uAt(camAlt), b = base(), st = STEP();
  g.setTransform(view.s, 0, 0, view.s, 0, 0);
  if (state === 'home' && solo() && !MOD) return homeSky(W, H);
  if (RUN) runScene(W, H); else if (TRIP()) tripScene(W, H);
  else {
  scroll = camAlt * st + (b - 606) + run.k0 * 2600;
  const rush = clamp(run.heat + (solo() ? 0 : .12 * (state === 'play')), 0, 1), rows = sky(u, scroll, W, H, time, rush);
  const local = scroll - run.k0 * 2600;
  if (!MOD) rows(.55, 330, (j, y) => { const k = clamp(Math.floor(uAt(camAlt + (500 - y) / st / .55)), 0, run.k0 > 7 ? 8 : 7), L = DECOR_AT[k], left = j & 1; if (y > 480 - local * .55 && local < 700) return; at(W * (left ? .12 + rnd(j) * .17 : .72 + rnd(j) * .17) + (left ? 60 : 0) + Math.sin(time * .5 + j) * 24, y, .95, () => DECOR[L[Math.floor(rnd(j + 4) * 3)]](time + j)); });
  if (rush > .3) { g.globalAlpha = (rush - .3) * .8; for (let i = 0; i < 22; i++) { const y = (rnd(i) * 1500 + time * (1300 + rnd(i + 4) * 900)) % 1000 - 140; line('#fff', 4, W * rnd(i * 7), y, W * rnd(i * 7), y + 120); } g.globalAlpha = 1; }
  // nơi đến
  if (state !== 'end' && run.k1 > run.k0) { const y = b - (run.goal - camAlt) * st - (solo() ? 350 : 330); if (y > -260) at(mid(), y, 2.3 + Math.sin(time * 2) * .04, () => body(run.k1, time)); }
  ground(run.k0, b + camAlt * st, W, time, mid());
  if (DODGE) { if (state === 'play') dodgeDraw(H); } else if (!COPY && solo() && state !== 'end' && state !== 'arrive') track1(W, b, st);
  if (state === 'end') {
    if (solo()) COPY || flag(mid() + 130, 606, players[0].c, time);
    else for (const p of players) { const h = podiumH(p), x = shipX(p), w = Math.min(230, laneW() * .82); box(x - w / 2, 606 - h, w, h + 40, 14, p.c); box(x - w / 2, 606 - h, w, 14, 7, '#ffffff66'); if (h > 40) text(String(p.place), x, 606 - h / 2 + 24, Math.min(60, w * .4), '#fff', p.d); for (let i = 0; i < Math.min(6, p.wins); i++) cup(x + (i - (Math.min(6, p.wins) - 1) / 2) * 34, 682, 1); }
  }
  if (state === 'end' && pencil()) galleryDraw(W);
  for (const r of rocks) drawRock(r, W);
  if (COPY) copyDraw(); else if (CATCH && inPlay()) catchDraw(W); else { if (!MOD) foeDraw(); for (const p of [...players].sort((a, b) => a.disp - b.disp)) { ship(p); powerBar(p); } if (!MOD && solo()) palsDraw(b, st); }
  }
  for (const q of bits) { g.globalAlpha = clamp(1.6 - Math.max(0, q.t), 0, 1); if (q.star) star(q.x, q.y, q.r, q.c, q.t * 3); else el(q.x, q.y, q.r * (q.g ? 1 : 1 + q.t), q.r * (q.g ? 1 : 1 + q.t), q.c); } g.globalAlpha = 1;
  if (light.on) storm(W, H, u);
  for (const w of words) { g.globalAlpha = clamp((1.2 - w.t) * 3, 0, 1); text(w.s, clamp(w.x, 170, free() - 170), w.y, (RUN && !solo() ? 30 : 50) * Math.min(1, .5 + w.t * 5), w.c); } g.globalAlpha = 1;
  if (state === 'play' || state === 'intro' || state === 'count') TRIP() ? tripRail() : rail();
  if (flash > 0) { g.globalAlpha = flash * .35; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (wipe) { const R = Math.hypot(W, H) / 1.8, f = wipe.t; g.fillStyle = GROUND[run.k1] || '#fff'; g.beginPath(); if (f < .5) g.arc(W / 2, H * .4, R * f * 2, 0, TAU); else { g.rect(0, 0, W, H); g.arc(W / 2, H * .5, R * (f - .5) * 2, 0, TAU, true); } g.fill(); }
}
function text(s, x, y, size, c, edge = '#141a45') { g.font = `800 ${size}px 'Baloo 2',sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * .24; g.strokeStyle = edge; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function trail(p) { // vệt cầu vồng sau đuôi lúc Siêu tốc
  if (!hot(p) || state !== 'play') return; const x = shipX(p), y = shipY(p), s = shipS(), H = view.h + 40, C = ['#ff5a5a', '#ff9f43', '#ffe14d', '#5fe08a', '#4db8ff', '#b07cff'], w = 19 * s, fade = Math.min(1, (p.hot - time) * 2, (H - y) / 60);
  g.globalAlpha = .85 * clamp(fade, 0, 1); C.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = w + 1; g.lineCap = 'butt'; g.beginPath(); for (let q = y - 40 * s; q <= H; q += 22) g.lineTo(x + (i - 2.5) * w + Math.sin(q * .02 - time * 13) * 9 * s * Math.min(1, (q - y) / 90 + .5), q); g.stroke(); }); g.globalAlpha = 1;
  const G = g.createRadialGradient(x, y - 110 * s, 20, x, y - 110 * s, 260 * s); G.addColorStop(0, '#fff6b0'); G.addColorStop(1, '#fff6b000'); g.globalAlpha = .6 + .15 * Math.sin(time * 18); g.fillStyle = G; g.fillRect(x - 260 * s, y - 370 * s, 520 * s, 520 * s); g.globalAlpha = 1;
}
function powerBar(p) { // bình năng lượng ngay dưới tàu: đầy là Siêu tốc
  if (MOD || state !== 'play' || p.place || p.alt < .5) return; const s = Math.max(.62, shipS()), on = hot(p), f = p.full = lerp(p.full || 0, on ? clamp((p.hot - time) / FEVER[solo() ? 'solo' : 'race'], 0, 1) : p.power || 0, .18), w = 190 * s, h = 24 * s, x = shipX(p) - w / 2 + 12 * s, y = Math.min(shipY(p) + 58 * s, view.h - 40);
  box(x - 5 * s, y - 5 * s, w + 10 * s, h + 10 * s, 17 * s, '#141a45'); box(x, y, w, h, 12 * s, '#ffffff38'); if (f > .04) box(x, y, Math.max(h, w * f), h, 12 * s, on ? `hsl(${time * 500 % 360} 95% 62%)` : f > .75 ? '#ff9f1f' : '#ffc21f');
  const k = 1 + (on || f > .75 ? Math.sin(time * 16) * .1 : 0); at(x - 2 * s, y + h / 2, s * k, () => { el(0, 0, 25, 25, '#141a45'); el(0, 0, 20, 20, '#ffc21f'); poly('#fff', 4, -15, -10, 3, -1, 3, -4, 15, 10, -3, 1, -3); });
}
const palHead = { // các bạn thú đi cùng, vẽ quanh gốc (0, 0), bán kính chừng 30
  cat: () => { for (const s of [-1, 1]) { poly('#ff9f43', s * 27, -8, s * 24, -36, s * 6, -24); poly('#ffc9d6', s * 22, -14, s * 21, -29, s * 11, -22); } el(0, 0, 30, 27, '#ff9f43'); el(0, 9, 14, 10, '#ffe3c2'); for (const s of [-1, 1]) for (const y of [5, 11]) line('#a85b16', 2, s * 17, y, s * 33, y - 3); },
  rabbit: () => { for (const s of [-1, 1]) { el(s * 12, -36, 8, 23, '#fff', s * .16); el(s * 12, -35, 4, 16, '#ffb3cb', s * .16); } el(0, 0, 29, 27, '#fff'); el(0, 10, 13, 9, '#ffe9f0'); },
  bear: () => { for (const s of [-1, 1]) { el(s * 22, -21, 11, 11, '#9a6236'); el(s * 22, -21, 6, 6, '#e2b48a'); } el(0, 0, 30, 28, '#9a6236'); el(0, 9, 14, 11, '#e2b48a'); },
  penguin: () => { el(0, 0, 30, 29, '#2b3a67'); for (const s of [-1, 1]) el(s * 9, -1, 13, 14, '#fff'); el(0, 10, 18, 13, '#fff'); },
  pig: () => { for (const s of [-1, 1]) poly('#f48fb5', s * 26, -12, s * 26, -32, s * 8, -24); el(0, 0, 30, 27, '#ffb3cb'); el(0, 9, 12, 9, '#f48fb5'); for (const s of [-1, 1]) el(s * 4.5, 9, 2.6, 3.6, '#b04a74'); },
  chick: () => { for (const r of [-.5, 0, .5]) el(Math.sin(r) * 12, -30, 4, 9, '#ffb300', r); el(0, 0, 28, 27, '#ffd93d'); poly('#ff8a1f', -8, 5, 8, 5, 0, 15); },
};
function pal(k, x, y, s, t) { at(x, y, s, () => { palHead[k](); const blink = (t + k.length) % 3.1 < .12; for (const q of [-1, 1]) { if (blink) line('#16352b', 3, q * 11 - 4, -5, q * 11 + 4, -5); else { el(q * 11, -5, 4.4, 5.4, '#16243b'); el(q * 11 + 1.6, -7, 1.6, 1.6, '#fff'); } el(q * 20, 4, 5, 3.4, '#ff7d9c90'); } if (k !== 'pig' && k !== 'chick') line('#16243b', 2.6, -5, 11, 0, 15, 5, 11); }, Math.sin(t * 2.4) * .09); }
const bubble = (x, y, r, a = 1) => { g.globalAlpha = .3 * a; el(x, y, r, r, '#dff4ff'); g.globalAlpha = .9 * a; g.lineWidth = r * .07; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); el(x - r * .42, y - r * .46, r * .2, r * .11, '#fff', -.7); g.globalAlpha = 1; };
function palsDraw(b, st) {
  const p = players[0], s = shipS(), x0 = shipX(p), y0 = shipY(p), slot = [[-142, -8], [146, -4], [-150, -104]];
  if (state === 'end') { pals.forEach((q, i) => { const x = mid() - (158 + i * 92), hop = Math.abs(Math.sin(time * 5 + i)) * 24; g.globalAlpha = .2; el(x, 607, 34, 7, '#000'); g.globalAlpha = 1; pal(q.k, x, 572 - hop, 1.15, time + i); }); return; }
  if (!['intro', 'play', 'arrive'].includes(state)) return; let n = 0;
  for (const q of pals) {
    if (!q.got) { const y = b - (q.alt - camAlt) * st - 90; if (y < -90 || y > view.h + 90) continue; q.x = x0 + q.side * 152 + Math.sin(time * 1.6) * 10; q.y = y + Math.sin(time * 2.2) * 8; bubble(q.x, q.y, 50); pal(q.k, q.x, q.y + 4, 1, time); continue; }
    const [dx, dy] = slot[n++], away = state === 'arrive' ? clamp((time - stateAt) / 1.4, 0, 1) ** 2 : 0; q.x = lerp(q.x, x0 + dx * s + Math.sin(time * 2 + n) * 6, .14); q.y = lerp(q.y, y0 + dy * s + Math.sin(time * 2.6 + n * 2) * 7 - away * 300, .14); const k = (.8 + Math.max(0, .5 - (time - q.got)) * .9) * (1 - away * .8); bubble(q.x, q.y, 43 * k); pal(q.k, q.x, q.y + 3, .84 * k, time + n);
  }
}
function foeDraw() { // bạch tuộc tinh nghịch ngoi lên từ mép dưới màn hình
  if (!foe.on || state !== 'play') return; const p = players[0], gap = p.alt - foe.alt, near = clamp((3.4 - gap) / 2.6, 0, 1), since = time - foe.hit, x = mid() + Math.sin(time * .9) * 90 * (1 - near), y = foe.y = lerp(foe.y || 900, 648 + gap * 34 - near * 70 - (since < .7 ? 90 : 0), .12), A = '#a45be0', D = '#7b3bb8';
  for (let i = 0; i < 6; i++) { const m = i < 3 ? -1 : 1, k = i % 3, w = Math.sin(time * 5 + i * 1.7), tx = x + m * (86 + k * 46), ty = y - (70 + (2 - k) * 34) * (.45 + near * .75) + w * 12; line(D, 30 - k * 4, x + m * 40, y + 20, x + m * (70 + k * 40), y + 26, tx, ty); line(A, 22 - k * 4, x + m * 40, y + 20, x + m * (70 + k * 40), y + 26, tx, ty); }
  el(x, y, 96, 84, D); el(x, y - 5, 92, 80, A); for (const [dx, dy, r] of [[-52, -38, 10], [48, -46, 12], [10, -66, 8]]) el(x + dx, y + dy, r, r * .8, '#c88bf5');
  for (const m of [-1, 1]) { el(x + m * 30, y - 16, 24, 27, '#fff'); el(x + m * 30 + clamp((shipX(p) - x) * .05, -7, 7), y - 26, 11, 13, '#16243b'); el(x + m * 30 + 4, y - 31, 4, 4, '#fff'); el(x + m * 58, y + 14, 12, 8, '#ff9ccf'); } g.fillStyle = '#3d1666'; g.beginPath(); g.arc(x, y + 18, 18 + near * 8, 0, Math.PI); g.fill(); el(x, y + 30 + near * 4, 9, 6, '#ff7d9c');
}
function track1(W, b, st) { // sao trên đường bay, và mây hoặc hành tinh nhỏ để nhảy lên
  rideDraw(W, b, st, false); rideDraw(W, b, st, true);
  const p = players[0], n0 = Math.max(1, Math.floor(camAlt) - 2);
  for (let n = n0; n <= Math.min(run.goal, camAlt + 5); n++) {
    const y = b - (n - camAlt) * st;
    if (n > p.disp + .3) { if (n < run.goal) star(shipX(p), y - (ride.on ? 42 : 108), 19 + Math.sin(time * 4 + n) * 2, '#ffd23f', Math.sin(time * 2 + n) * .2); }
  }
  const got = Math.floor(p.disp + .3); if (got > (run.got || 0) && got < run.goal && state === 'play') sfx.star(got); run.got = got;
}
const PEBBLE = [['#ff9fce', '#d96aa0'], ['#8fe3b4', '#4fb07c'], ['#ffc07a', '#d98a3c'], ['#9fc6ff', '#5f8ed9'], ['#c9a6ff', '#9069d6']];
function perch(n, x, y, space, t) { // chỗ đậu: đám mây, ngoài vũ trụ thì là hành tinh nhỏ. y là mặt trên
  if (!space) { puff(x, y + 34, 1.5, '#d6ecfb'); puff(x, y + 27, 1.5); at(x, y + 14, 1.05, () => smile(1)); return; }
  const [a, b] = PEBBLE[n % 5]; el(x, y + 62, 64, 64, b); el(x - 6, y + 56, 56, 56, a); el(x - 30, y + 34, 11, 8, b); el(x + 34, y + 72, 9, 7, b); el(x + 22, y + 26, 6, 5, b); at(x, y + 62, 1.15, () => smile(1)); if (n % 3 === 1) { g.strokeStyle = '#ffe9a8'; g.lineWidth = 8; g.beginPath(); g.ellipse(x, y + 62, 96, 20, -.16, -.2, Math.PI + .2); g.stroke(); }
}
function rideDraw(W, b, st, front) {
  const p = players[0], x0 = shipX(p), space = run.k0 > 2, reach = Math.max(x0, free() - x0) + 190, Y = alt => b - (alt - camAlt) * st + 8;
  if (!front) { // chỗ vừa rời: nhảy trúng thì máy bay đậu lên đó, nhảy hụt thì nó trôi đi
    for (const o of ride.old) { const q = time - o.at, sit = o.won && o === ride.old.at(-1), squash = o.won ? Math.max(0, 1 - Math.abs(q - .42) * 4) * 22 : 0; if (o.won && !sit) o.drop = (o.drop || 0) + 4; const x = o.won ? x0 : x0 + (o.u + (o.u < 0 ? -1 : 1) * q * 1.4) * reach; if (Math.abs(x - x0) < reach * 1.1) perch(o.n, x, Y(o.alt) + squash + (o.drop || 0), space, time); }
    while (ride.old.length > 3) ride.old.shift(); return;
  }
  if (!ride.on || time < ride.at || p.alt + 1 > run.goal) return; const u = rideU(time), hot = Math.abs(u) < .4, y = Y(Math.min(run.goal, p.alt + rise())) + Math.sin(time * 3) * 5, x = x0 + u * reach;
  if (hot && !ride.hot) sfx.tap(7); ride.hot = hot; if (hot) { g.globalAlpha = .45; el(x, y + (space ? 62 : 22), space ? 86 : 124, space ? 86 : 74, '#5dff8a'); g.globalAlpha = 1; } perch(ride.n, x, y, space, time);
  if (hot) { const w = Math.sin(time * 16) * 7; for (const s of [-1, 1]) for (const [k, c] of [[19, '#141a45'], [11, '#5dff8a']]) { const ax = x0 + s * 118, ay = shipY(p) - 120 + w; line(c, k, ax - 24, ay + 22, ax, ay - 4); line(c, k, ax, ay - 4, ax + 24, ay + 22); } } // mũi tên xanh hai bên: nhảy được rồi
}
function drawRock(r, W) { // far: đá ló ra ngay ở mép màn hình, dù tàu đang đứng lệch sang một bên
  const p = players[0], x0 = shipX(p), y0 = base() + (camAlt - p.disp) * STEP() - 70, far = (r.side > 0 ? W - x0 : x0) + 50, q = time - r.at, f = rockAt(r);
  let x = x0 + r.side * f * far, y = y0 - Math.sin((1 - f) * Math.PI) * 24;
  if (r.res === 'hit') { x = x0 + r.side * (60 + q * 620); y = y0 - q * 260 + q * q * 900; }
  else if (r.res === 'ok') { x = x0 + r.side * (r.d * far - q * W * 1.9); y = y0 + 40 + Math.min(q, .3) * 260; } // vụt qua bên dưới lúc tàu nhảy lên
  if (!r.res && time - r.from > .16) { g.globalAlpha = .4; el(x, y, 74, 74, '#34d058'); g.globalAlpha = 1; const u = Math.sin(time * 18) * 8; poly('#34d058', x0 - 46, y0 - 250 + u, x0, y0 - 306 + u, x0 + 46, y0 - 250 + u); }
  for (let i = 1; i < 4; i++) { g.globalAlpha = .22 / i; el(x + r.side * i * 44, y, 42 - i * 7, 34 - i * 6, '#ffb27a'); } g.globalAlpha = 1;
  at(x, y, 1, () => rock(52, time * -r.side));
}
function storm(W, H, u) {
  const red = light.col === 'red', c = {red: '#ff3b30', yellow: '#ffc21f', green: '#34d058'}[light.col];
  light.storm = lerp(light.storm, red ? 1 : 0, .07);
  if (light.storm > .02) {
    if (u < 3.2) for (const [dx, dy, s] of [[-230, 10, 1.5], [0, -14, 2], [240, 14, 1.5]]) puff(mid() + dx, lerp(-150, 118 + dy, light.storm), s, dx ? '#5b648f' : '#474f7a');
    else for (let i = 0; i < 9; i++) { const q = (time * .9 + rnd(i)) % 1; g.globalAlpha = light.storm; at(W * (rnd(i + 3) * 1.3 - q * .4), -80 + q * 900, .8, () => DECOR.comet(time)); g.globalAlpha = 1; }
    if (red && u < 3.2 && Math.sin(time * 9) > .3) { const q = mid(); poly('#ffd23f', q + 190, 150, q + 160, 222, q + 184, 222, q + 164, 290, q + 222, 202, q + 196, 202, q + 222, 150); }
  }
  g.strokeStyle = c; g.globalAlpha = red ? .9 : .5; g.lineWidth = red ? 26 : 14; g.strokeRect(0, 0, W, H); g.globalAlpha = 1;
  if (solo()) trafficLight(mid() + Math.min(290, free() - mid() - 62), 430, 1.35, light.col); else trafficLight(mid(), 104, 1, light.col);
}
function homeSky(W, H) {
  const q = g.createLinearGradient(0, 0, 0, H); for (const [o, c] of [[0, '#090d36'], [.45, '#2440a6'], [.8, '#3f9fe8'], [1, '#a5e0fb']]) q.addColorStop(o, c); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const y = rnd(i + 50) * H * .62; g.globalAlpha = (1 - y / H / .66) * (.6 + .4 * Math.sin(time * 2 + i)); el(W * rnd(i), y, 1.4 + rnd(i + 7) * 2.2, 1.4 + rnd(i + 7) * 2.2, '#fff'); } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) puff((W * rnd(i) + time * (6 + i)) % (W + 240) - 120, H + 8 - rnd(i + 3) * 34, .9 + rnd(i + 6) * .5);
  const [x, y] = SPOTS[Math.min(7, level)], m = $('map').getBoundingClientRect(), k = view.h / innerHeight; if (!m.width) return;
  at((m.left + m.width * x / 100) * k + 88, (m.top + m.height * y / 100) * k - 8 + Math.sin(time * 2) * 5, .36, () => (level > 2 ? rocket : plane)(TEAM[0], null, time, .4), .12);
}
let prev = performance.now();
function frame(now) { const dt = clamp((now - prev) / 1000, 0, .05); prev = now; if (!menu.on || state === 'home') { update(dt); guide(); } draw(); demoDraw(); menuFrame(); requestAnimationFrame(frame); }

/* ───── Nút bấm ───── */
$('start').onclick = startCam;
$('nocam').onclick = () => { initAudio(); loadVoice(opts.voice); fail(''); begin(solo() ? 1 : opts.n); setState('ready'); sayKey(solo() ? 'jumpStart' : 'allJump', 3); };
$('stop').onclick = () => { if (state === 'end' && level > 7) level = 0; goHome(); };
$('games-open').onclick = openMenu;
$('camsize').onclick = () => { opts.cam = {s: 'm', m: 'l', l: 's'}[opts.cam]; persist(); paintTexts(); };
$('camout').onclick = () => {
  if (outWin) { opts.out = false; dockIn(); } else if (popOut()) { opts.out = true; paintTexts(); } else { $('camout').textContent = T('blocked'); setTimeout(paintTexts, 4000); }
  persist();
};
addEventListener('pagehide', () => { if (outWin) outWin.close(); });
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const o = b.closest('[data-opt]');
  if (o) {
    const k = o.dataset.opt, v = NUMERIC[k] ? +b.dataset.v : b.dataset.v; opts[k] = v;
    if (k === 'lang') { if (opts.voice !== 'off') opts.voice = v; if (state !== 'end') shown = ''; if (state === 'intro') { const [x, y] = T(DODGE ? 'd_' + opts.course : COPY ? 'k_intro' : RUN ? 'r_intro' : CATCH ? introKey() + 'intro' : 'l' + level); tell(MOD ? x : T('stage', level + 1) + ': ' + x, y, DODGE ? 'tilt' : MOD ? '' : 'jump'); } } // đổi chữ thì đổi giọng theo; giọng vẫn chỉnh riêng được
    if (DODGE && k === 'course' && v === 'trip') opts.n = 1; if (DODGE && k === 'n' && v > 1 && opts.course === 'trip') opts.course = 'sky';
    if (MOD) opts.mode = opts.n === 1 ? 'solo' : 'race';
    if (state === 'home' && (k === 'mode' || k === 'n' || k === 'dest' || k === 'course' || k === 'set' || k === 'pick' || k === 'len' || k === 'pics')) begin(solo() ? 1 : opts.n, true);
  }
  if (b.dataset.toggle) opts[b.dataset.toggle] = !opts[b.dataset.toggle];
  if (o || b.dataset.toggle) { persist(); paintTexts(); }
  b.blur();
});
addEventListener('keydown', onKey); addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear());
function onKey(e) {
  if (menu.on) return menuKey(e);
  if (DODGE && state !== 'home') { held.add(e.code); const j = KEYS.findIndex(k => k[2] === e.code); if (/^Arrow/.test(e.code)) e.preventDefault(); if (j > 0 && !e.repeat && players[j]) return onJump(players[j]); }
  if (state === 'home' || e.repeat) return;
  const i = e.code === 'Space' || e.code === 'ArrowUp' ? 0 : /^Digit[12]$/.test(e.code) ? +e.code[5] - 1 : -1;
  if (players[i]) { e.preventDefault(); if (COPY && state === 'play') players[i].b.key = true; else if (CATCH && state === 'play') players[i].hd.key = true; else onJump(players[i]); }
}
if (document.fonts) document.fonts.load("800 40px 'Baloo 2'", 'Đúng nhịp');
loadGame(document.body.dataset.game);
begin(solo() ? 1 : opts.n); paintTexts(); requestAnimationFrame(frame);
}