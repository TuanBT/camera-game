'use strict';
{
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ───── Lựa chọn của phụ huynh ───── */
const opts = {hops: 20, sens: 'vua', music: true, voice: true};
try { Object.assign(opts, JSON.parse(localStorage.getItem('ech-nhay') || '{}')); } catch {}
const SENS = { // tính theo bề rộng vai: nâng người bao nhiêu thì tính là một cái nhảy
  nhun: {rise: .10, above: -9, vel: .5},
  vua: {rise: .17, above: .08, vel: .9},
  cao: {rise: .32, above: .20, vel: 1.4},
};
function paintOpts() {
  for (const g of document.querySelectorAll('[data-opt]')) for (const b of g.children) b.setAttribute('aria-pressed', String(opts[g.dataset.opt]) === b.dataset.v);
  for (const b of document.querySelectorAll('[data-toggle]')) b.setAttribute('aria-pressed', opts[b.dataset.toggle]);
}
function setOpt(k, v) { opts[k] = v; try { localStorage.setItem('ech-nhay', JSON.stringify(opts)); } catch {} paintOpts(); }

/* ───── Âm thanh ───── */
let ac, master, musicOn = false, nextNote = 0, noteI = 0;
function initAudio() {
  if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination); }
  ac.resume();
}
function tone(f, at, dur, type = 'triangle', vol = .2, to = f) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(master); o.start(at); o.stop(at + dur + .02);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const sfx = {
  jump: () => ac && tone(230, ac.currentTime, .22, 'sine', .4, 720),
  plop: () => ac && tone(430, ac.currentTime, .13, 'sine', .35, 120),
  fruit: n => { if (!ac) return; const f = SCALE[n % 8]; tone(f, ac.currentTime, .2, 'triangle', .22); tone(f * 1.5, ac.currentTime + .08, .3, 'triangle', .18); },
  quack: () => { if (ac) for (const d of [0, .17, .34]) tone(420, ac.currentTime + d, .12, 'sawtooth', .07, 260); },
  win: () => { if (ac) [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, ac.currentTime + i * .13, .35, 'triangle', .24)); },
};
// "Kìa con bướm vàng" (dân ca, Frère Jacques): [nốt MIDI, số phách]
const TUNE = [[60,1],[62,1],[64,1],[60,1],[60,1],[62,1],[64,1],[60,1],[64,1],[65,1],[67,2],[64,1],[65,1],[67,2],
  [67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],[67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],[60,1],[55,1],[60,2],[60,1],[55,1],[60,2]];
setInterval(() => {
  if (!ac || !musicOn || !opts.music || document.hidden) { nextNote = 0; return; }
  if (nextNote < ac.currentTime) nextNote = ac.currentTime + .05;
  while (nextNote < ac.currentTime + .6) {
    const [m, b] = TUNE[noteI++ % TUNE.length], f = 440 * 2 ** ((m - 69) / 12), d = b * .5;
    tone(f * 2, nextNote, d * .95, 'triangle', .045); if (b >= 1) tone(f / 2, nextNote, d * .8, 'sine', .07);
    nextNote += d;
  }
}, 150);
let voice = null;
const synth = window.speechSynthesis;
function pickVoice() { const v = synth ? synth.getVoices().filter(v => /^vi/i.test(v.lang)) : []; voice = v.find(x => x.localService) || null; }
pickVoice(); if (synth) synth.onvoiceschanged = pickVoice;
function say(text) {
  if (!opts.voice || !voice) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.pitch = 1.25; u.rate = 1.05; synth.speak(u);
}

/* ───── Nhận ra cú nhảy từ vị trí đầu và vai ───── */
class JumpDetector {
  constructor() { this.reset(); }
  reset() { this.h = []; this.size = 0; this.n = 0; this.armed = true; this.armAt = 0; this.jumpAt = -1e9; this.peak = 0; }
  // t: ms; y: độ cao đầu-vai (xuống là dương); size: bề rộng vai, cùng đơn vị với y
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
    const recent = this.h.filter(p => t - p.t <= 450 && p.t >= this.armAt);
    const past = this.h.findLast(p => t - p.t >= 90);
    if (recent.length < 2 || !past) return false;
    const ground = this.h.map(p => p.y).sort((a, b) => a - b)[this.h.length >> 1]; // mức đứng bình thường
    const rise = (Math.max(...recent.map(p => p.y)) - y) / this.size, above = (ground - y) / this.size;
    const vel = (past.y - y) / this.size / ((t - past.t) / 1000);
    if (rise < cfg.rise || above < cfg.above || vel < cfg.vel) return false;
    this.armed = false; this.jumpAt = t; this.peak = y;
    return true;
  }
}

/* ───── Camera và nhận diện dáng người (chạy hết trên máy) ───── */
const video = $('video'), hat = $('hat'), hx = hat.getContext('2d');
const detector = new JumpDetector();
let stream = null, seenAt = -1e9, seenSince = 0, tooNear = false, lastTs = 0;
async function unpack(id) {
  const el = $(id), b64 = el.textContent, src = el.dataset.src; el.remove();
  const bytes = src ? await (await fetch(src)).arrayBuffer() : Uint8Array.fromBase64 ? Uint8Array.fromBase64(b64) : await (await fetch('data:application/octet-stream;base64,' + b64)).arrayBuffer();
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const modelReady = (async () => {
  await new Promise(r => setTimeout(r, 120)); // để màn hình chính hiện ra trước
  const [model, wasm, loader] = await Promise.all(['gz-model', 'gz-wasm', 'gz-loader'].map(unpack));
  const files = {
    wasmLoaderPath: URL.createObjectURL(new Blob([loader], {type: 'text/javascript'})),
    wasmBinaryPath: URL.createObjectURL(new Blob([wasm], {type: 'application/wasm'})),
  };
  const make = delegate => Vision.PoseLandmarker.createFromOptions(files, {
    baseOptions: {modelAssetBuffer: new Uint8Array(model.slice(0)), delegate}, runningMode: 'VIDEO', numPoses: 1,
  });
  try { return await make('GPU'); } catch (e) { console.warn('GPU không dùng được, chuyển sang CPU', e); return make('CPU'); }
})();
modelReady.catch(e => console.error(e));

function drawHat(lm) { // đội mũ ếch cho bé trong khung camera
  const W = hat.width, H = hat.height; hx.clearRect(0, 0, W, H); if (!lm) return;
  const p = i => [lm[i].x * W, lm[i].y * H], [ax, ay] = p(7), [bx, by] = p(8);
  const r = Math.max(Math.hypot(ax - bx, ay - by), detector.size * H * .5) * .62;
  hx.save(); hx.translate((ax + bx) / 2, (ay + by) / 2); hx.rotate(Math.atan2(ay - by, ax - bx));
  hx.fillStyle = '#57b947'; hx.beginPath(); hx.ellipse(0, -r * .62, r * 1.12, r * .95, 0, Math.PI, TAU); hx.fill();
  for (const s of [-1, 1]) for (const [c, k] of [['#57b947', .48], ['#fff', .35], ['#16352b', .19]]) { hx.fillStyle = c; hx.beginPath(); hx.arc(s * r * .6, -r * 1.55, r * k, 0, TAU); hx.fill(); }
  hx.restore();
}
function onPose(lm, now) {
  const ok = lm && [0, 11, 12].every(i => lm[i].visibility > .55);
  $('cam').classList.toggle('seen', !!ok); drawHat(ok ? lm : null);
  if (!ok) { if (now - seenAt > 500) seenSince = 0; return; }
  if (!seenSince) seenSince = now;
  seenAt = now;
  const a = video.videoWidth / video.videoHeight, midY = (i, j) => (lm[i].y + lm[j].y) / 2;
  const sh = midY(11, 12), head = (lm[0].y + midY(7, 8)) / 2;
  let size = Math.hypot((lm[11].x - lm[12].x) * a, lm[11].y - lm[12].y); // bé quay nghiêng thì vai hẹp lại, dùng thêm thân và đầu
  size = Math.max(size, (sh - head) * .9);
  if (lm[23].visibility > .6 && lm[24].visibility > .6) size = Math.max(size, (midY(23, 24) - sh) * .72);
  const jumped = detector.push(now, (sh + head) / 2, size, SENS[opts.sens]);
  tooNear = detector.size > .42 || head < .07;
  if (jumped) jump();
}
async function watch(s) {
  const lmk = await modelReady;
  const step = () => {
    if (stream !== s) return;
    if (video.readyState >= 2) {
      const now = Math.max(performance.now(), lastTs + 1); lastTs = now;
      if (hat.width !== video.videoWidth) { hat.width = video.videoWidth; hat.height = video.videoHeight; $('cam').style.aspectRatio = hat.width + '/' + hat.height; }
      const r = lmk.detectForVideo(video, now); onPose(r.landmarks[0], now);
    }
    video.requestVideoFrameCallback(step);
  };
  video.requestVideoFrameCallback(step);
}
const CAM_ERR = {
  NotAllowedError: 'Camera đang bị chặn. Bấm biểu tượng camera trên thanh địa chỉ để cho phép. Nếu vẫn không được, mở Cài đặt hệ thống, Quyền riêng tư và bảo mật, Camera, rồi bật cho Chrome.',
  NotFoundError: 'Không tìm thấy camera trên máy này.',
  NotReadableError: 'Camera đang được ứng dụng khác dùng. Tắt Zoom, FaceTime hoặc ứng dụng đó rồi thử lại.',
};
async function startCam() {
  const b = $('start'); $('error').hidden = true; b.disabled = true; b.textContent = 'Đang chuẩn bị…'; initAudio();
  try {
    if (!navigator.mediaDevices) throw new Error('Trình duyệt này không mở được camera từ file. Hãy mở bằng Google Chrome.');
    stream = await navigator.mediaDevices.getUserMedia({audio: false, video: {width: {ideal: 640}, height: {ideal: 480}, frameRate: {ideal: 30}, facingMode: 'user'}});
    stream.getVideoTracks()[0].onended = () => { goHome(); fail('Camera vừa bị ngắt. Bấm nút để bật lại.'); };
    video.srcObject = stream; await video.play(); await modelReady;
    detector.reset(); seenSince = 0; seenAt = -1e9; document.body.classList.add('live'); resetRound(); setState('find'); watch(stream);
  } catch (e) { console.error(e); goHome(); fail(CAM_ERR[e.name] || e.message || 'Không bật được camera.'); }
  b.disabled = false; b.textContent = 'Bật camera và chơi';
}
function fail(msg) { $('error').textContent = msg; $('error').hidden = false; }

/* ───── Luật chơi ───── */
const GAP = 300, PAD_Y = 560, HOP = .5, HIGH = 200;
const frog = {pad: 0, t: -1, queue: 0, x: 0, y: PAD_Y, land: 9}, ducks = [], bits = [], rings = [];
let state = 'home', stateAt = 0, hops = 0, day = .06, camX = 0, zoom = 1.5, anchor = .7, lastJump = 0, nagAt = 0, time = 0;
function setState(s) { state = s; stateAt = time; document.body.dataset.state = s; bubble(''); musicOn = s !== 'home'; lastJump = nagAt = time; }
function bubble(t) { if ($('bubble').textContent !== t) $('bubble').textContent = t; }
function score() { $('count').textContent = hops; $('bar').style.width = hops / opts.hops * 100 + '%'; }
function resetRound() { frog.pad = 0; frog.t = -1; frog.queue = 0; frog.x = 0; frog.y = PAD_Y; camX = 0; hops = 0; ducks.length = bits.length = rings.length = 0; score(); }
function goHome() {
  if (stream) { const s = stream; stream = null; for (const t of s.getTracks()) { t.onended = null; t.stop(); } video.srcObject = null; }
  document.body.classList.remove('live'); if (synth) synth.cancel(); resetRound(); setState('home');
}
function jump() {
  if (state === 'ready') { setState('play'); hop(); }
  else if (state === 'play') { if (hops + frog.queue >= opts.hops) return; if (frog.t >= 0) frog.queue = Math.min(2, frog.queue + 1); else hop(); }
  else if (state === 'end' && time - stateAt > 3.5) { resetRound(); setState('play'); hop(); }
}
function hop() {
  frog.t = 0; lastJump = nagAt = time; hops++; bubble(''); score(); sfx.jump(); say(String(hops));
  const c = $('count'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
}
function landed() {
  frog.pad++; frog.t = -1; frog.land = 0; sfx.plop(); rings.push({x: frog.pad * GAP, t: 0});
  if (hops % 5 === 0) { ducks.push({x: camX - view.w, t: rnd(hops) * 6}); sfx.quack(); }
  if (hops >= opts.hops) {
    frog.queue = 0; setState('end'); sfx.win(); say('Giỏi quá! Bé nhảy được ' + hops + ' cái rồi!');
    $('endTitle').textContent = 'Giỏi quá! ' + hops + ' cái nhảy!'; $('endHint').textContent = 'Nghỉ một chút nhé…';
    burst(camX, 120, 90, 700);
  } else if (frog.queue) { frog.queue--; hop(); }
}
function burst(x, y, n, spread) { for (let i = 0; i < n; i++) bits.push({x: x + (Math.random() - .5) * spread, y, vx: (Math.random() - .5) * 340, vy: -Math.random() * 360, r: 5 + Math.random() * 8, a: Math.random() * 6, c: ['#ffd23f', '#f783ac', '#fffdf0', '#7bd389'][i & 3], t: 0}); }
function guide() { // lời nhắc theo tình huống
  const now = performance.now(), lost = now - seenAt > 1500, live = !!stream;
  if (state === 'find') {
    if (lost) bubble('Bé đứng trước máy nhé'); else if (tooNear) bubble('Lùi ra xa một chút nhé');
    else { bubble('Đứng yên một chút…'); if (seenSince && now - seenSince > 1300) { setState('ready'); say('Nhảy một cái để bắt đầu nào!'); } }
  } else if (state === 'ready') {
    if (live && lost) setState('find'); else bubble('Nhảy một cái để bắt đầu!');
  } else if (state === 'play' && frog.t < 0) {
    if (live && lost) { bubble('Bé đâu rồi? Đứng trước máy nhé'); if (time - nagAt > 7) { nagAt = time; say('Bé đâu rồi?'); } }
    else if (time - lastJump > 5) { bubble(live && tooNear ? 'Lùi ra xa một chút nhé' : 'Nhảy lên nào!'); if (time - nagAt > 7) { nagAt = time; say('Nhảy lên nào!'); } }
    else bubble('');
  } else if (state === 'end' && time - stateAt > 3.5) $('endHint').textContent = 'Nhảy một cái để chơi lại';
}

/* ───── Vẽ ───── */
const cv = $('scene'), g = cv.getContext('2d'), view = {w: 1280, h: 720, s: 1};
function resize() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; view.s = cv.height / view.h; view.w = cv.width / view.s; }
addEventListener('resize', resize); resize();
const el = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fill(); };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.lineTo(p[2], p[3]); g.stroke(); };
const HZ = 400;
const KEYS = ['top', 'low', 'far', 'near', 'bank', 'water', 'lite', 'sun'];
const SKY = [ // sáng, trưa, xế chiều, hoàng hôn, chạng vạng, tối
  ['#86d3f2', '#fff0bd', '#9ccbc4', '#68ab95', '#3f8f5f', '#3aaeb0', '#86dccf', '#fff6c9'],
  ['#36aeea', '#c4eefc', '#83bcc4', '#4f9f86', '#2f8a52', '#1c9aae', '#6bd3d6', '#fff3a6'],
  ['#f5a6b8', '#ffe2a6', '#b7a8c6', '#7d93a6', '#3f7f58', '#7c9ccb', '#ffdcb4', '#fff3bd'],
  ['#ee6f4a', '#ffd27d', '#c9797a', '#8d556c', '#4c5548', '#c05a68', '#ffb774', '#fff0b0'],
  ['#6d4596', '#f3949b', '#7d5a94', '#55407a', '#333f52', '#664a90', '#f3a8b2', '#fff0c4'],
  ['#18225a', '#4b519f', '#39437e', '#283265', '#1b3646', '#1b386c', '#5a80bd', '#fdf6d8'],
].map(r => r.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))));
function palette(p) {
  const k = p * (SKY.length - 1), i = Math.min(SKY.length - 2, Math.floor(k)), f = k - i, o = {};
  KEYS.forEach((n, j) => { o[n] = 'rgb(' + SKY[i][j].map((v, c) => Math.round(lerp(v, SKY[i + 1][j][c], f))) + ')'; });
  return o;
}
function tiles(px, gap, fn) { const off = camX * px, n0 = Math.floor((off - view.w - gap) / gap), n1 = Math.ceil((off + view.w * 1.2 + gap) / gap); for (let i = n0; i <= n1; i++) fn(i, i * gap - off + view.w * anchor); }
function karst(x, w, h) { g.beginPath(); g.moveTo(x - w / 2, HZ); g.bezierCurveTo(x - w * .44, HZ - h * .8, x - w * .3, HZ - h, x - w * .02, HZ - h); g.bezierCurveTo(x + w * .28, HZ - h, x + w * .3, HZ - h * .5, x + w / 2, HZ); g.fill(); }
function palm(x, h, c) {
  line(c, 7, x, HZ, x + 8, HZ - h / 2, x + 3, HZ - h);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, l = 46; line(c, 8, x + 3, HZ - h, x + 3 + Math.cos(a) * l * .7, HZ - h + Math.sin(a) * l * .9 - 8, x + 3 + Math.cos(a) * l, HZ - h + Math.sin(a) * l * .5 + 18); }
}
function house(x) {
  g.fillStyle = '#6b4632'; for (const d of [-34, -12, 12, 34]) g.fillRect(x + d - 3, HZ - 26, 6, 30);
  g.fillStyle = '#e9c48c'; g.fillRect(x - 42, HZ - 66, 84, 42); g.fillStyle = '#6b4632'; g.fillRect(x - 9, HZ - 54, 18, 30);
  g.fillStyle = '#c8452f'; g.beginPath(); g.moveTo(x - 60, HZ - 62); g.quadraticCurveTo(x - 36, HZ - 72, x - 26, HZ - 102); g.lineTo(x + 26, HZ - 102); g.quadraticCurveTo(x + 36, HZ - 72, x + 60, HZ - 62); g.fill();
}
function lotus(x, y, s, open) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const petal = (a, l, w, c) => { g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-w, -l * .35, -w * .7, -l * .8, 0, -l); g.bezierCurveTo(w * .7, -l * .8, w, -l * .35, 0, 4); g.fill(); g.restore(); };
  for (const a of [-1.25, 1.25, -.8, .8]) petal(a * open, 44, 17, '#f48fb5');
  if (open > .5) el(0, -22, 12, 9, '#ffd23f');
  for (const a of [-.95, .95, -.42, .42, 0]) petal(a * open, 38 + (1 - open) * 8, 16, a === 0 ? '#ffd3e2' : '#fbb3cd');
  g.restore();
}
function pad(x, y, r, hue = 0) {
  const rx = r, ry = r * .3, [a, b, c] = hue ? ['#2c7f4b', '#55b25c', '#3f9a50'] : ['#24703f', '#4aa653', '#378c47'];
  const shape = (dy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + dy); g.ellipse(x, y + dy, rx, ry, 0, -.95, TAU - 1.25); g.closePath(); g.fill(); };
  shape(9, a); shape(0, b);
  for (let i = 0; i < 8; i++) { const t = -.6 + i * .72; line(c, 3, x, y, x + Math.cos(t) * rx * .84, y + Math.sin(t) * ry * .84); }
}
const FRUIT = [
  () => { el(0, 0, 25, 24, '#f08a24'); el(-9, -9, 7, 5, '#ffc073', -.6); el(9, -25, 12, 6, '#3b9a4a', -.5); },
  () => { el(-9, 0, 17, 22, '#e5383b'); el(9, 0, 17, 22, '#e5383b'); el(-12, -8, 5, 7, '#ff8a8a', .3); line('#6b4632', 5, 0, -18, 5, -33); el(14, -30, 11, 6, '#3b9a4a', -.4); },
  () => { g.fillStyle = '#2f9e4f'; g.beginPath(); g.arc(0, -10, 34, 0, Math.PI); g.fill(); g.fillStyle = '#f5f8d8'; g.beginPath(); g.arc(0, -10, 28, 0, Math.PI); g.fill(); g.fillStyle = '#ee4b55'; g.beginPath(); g.arc(0, -10, 24, 0, Math.PI); g.fill(); for (const [x, y] of [[-12, -3], [0, 4], [12, -3]]) el(x, y, 2.5, 4, '#3a1b1b'); },
  () => { g.fillStyle = '#ffcf33'; g.beginPath(); g.moveTo(-28, -14); g.quadraticCurveTo(-12, 12, 26, -14); g.lineTo(31, -9); g.quadraticCurveTo(4, 40, -33, -8); g.fill(); line('#7a5523', 6, 27, -14, 30, -20); },
  () => { g.fillStyle = '#e8304f'; g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-36, 4, -28, -22, 0, -15); g.bezierCurveTo(28, -22, 36, 4, 0, 28); g.fill(); for (const [x, y] of [[-12, -4], [2, -3], [13, -3], [-6, 8], [7, 8]]) el(x, y, 2, 3, '#ffe08a'); for (const a of [-.8, 0, .8]) el(a * 13, -18, 10, 5, '#3b9a4a', a); },
];
function duck(x, y, t, dance) {
  const b = Math.sin(t * 3) * 3 - (dance ? Math.abs(Math.sin(t * 7)) * 22 : 0);
  g.strokeStyle = '#ffffff70'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 17, 42, 8, 0, 0, TAU); g.stroke();
  g.save(); g.translate(x, y + b); g.scale(1.08, 1.08);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-34, -12); g.quadraticCurveTo(-30, 17, 2, 17); g.quadraticCurveTo(32, 16, 28, -8); g.quadraticCurveTo(-8, -6, -34, -12); g.fill();
  el(17, -27, 19, 18, '#ffd23f'); el(-3, 1, 15, 9, '#f2b21d', .15 + Math.sin(t * 6) * .12);
  el(38, -23, 10, 5, '#ee7a1c'); el(22, -32, 3.6, 4.4, '#23302b'); el(23.3, -33.5, 1.3, 1.3, '#fff'); el(12, -21, 5, 3.4, '#ff9d7a'); g.restore();
}
function drawFrog(x, y, {air = 0, sx = 1, sy = 1, rot = 0, t = 0, wave = 0}) {
  const A = '#57b947', D = '#3d9a3a', L = '#d9f0a6';
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy);
  for (const s of [-1, 1]) {
    if (air) { line(D, 19, s * 30, -28, s * 64, -22, s * 52, 12); el(s * 60, 17, 22, 9, A, s * .5); }
    else { el(s * 47, -22, 27, 22, D, s * -.3); el(s * 50, -5, 28, 10, A); }
  }
  el(0, -42, 47, 40, A); el(0, -34, 33, 30, L);
  for (const s of [-1, 1]) {
    const up = air || (s > 0 ? wave : 0);
    if (up) { const w = air ? 0 : Math.sin(t * 11) * 10; line(D, 15, s * 36, -54, s * 64, -62, s * 72 + w, -104); el(s * 72 + w, -107, 11, 10, A); }
    else { line(D, 15, s * 33, -48, s * 38, -24, s * 24, -8); el(s * 23, -5, 14, 7, A); }
  }
  for (const s of [-1, 1]) el(s * 29, -119, 23, 23, A);
  el(0, -87, 59, 39, A);
  const blink = t % 3.7 < .13;
  for (const s of [-1, 1]) {
    if (blink) line('#23402d', 5, s * 29 - 13, -119, s * 29, -113, s * 29 + 13, -119);
    else { el(s * 29, -120, 17, 17, '#fff'); el(s * 29 + 3, -119 - air * 4, 10, 11, '#16352b'); el(s * 29 + 7, -124 - air * 4, 3.6, 3.6, '#fff'); }
    el(s * 41, -80, 10, 7, '#f79ab0'); el(s * 5, -93, 2, 2, D);
  }
  if (air) { g.fillStyle = '#7c2231'; g.beginPath(); g.arc(0, -83, 20, 0, Math.PI); g.fill(); g.save(); g.clip(); el(0, -62, 13, 9, '#f2788c'); g.restore(); }
  else line('#23402d', 5, -23, -80, 0, -60, 23, -80);
  g.restore();
}

function update(dt) {
  time += dt; frog.land += dt;
  if (frog.t >= 0) {
    const was = frog.t; frog.t += dt / HOP;
    if (was < .5 && frog.t >= .5) { sfx.fruit(hops); burst((frog.pad + .5) * GAP, PAD_Y - HIGH - 100, 12, 40); }
    if (frog.t >= 1) landed();
  }
  const t = Math.max(0, frog.t); frog.x = (frog.pad + t) * GAP; frog.y = PAD_Y - 4 * HIGH * t * (1 - t);
  if (state === 'end') frog.y -= Math.abs(Math.sin(time * 6)) * 50;
  const home = state === 'home' || state === 'find' || (state === 'ready' && !!stream), wide = view.w > 1000, k = 1 - Math.exp(-dt * 5);
  camX = lerp(camX, frog.x, k); zoom = lerp(zoom, home && wide ? 1.42 : 1, k); anchor = lerp(anchor, home && wide ? .71 : .45, k);
  day = lerp(day, home ? .06 : hops / opts.hops, 1 - Math.exp(-dt * 1.2));
  ducks.forEach((d, i) => { d.t += dt; d.x = lerp(d.x, frog.x + 70 - i * 88, 1 - Math.exp(-dt * 2.2)); });
  for (const b of bits) { b.t += dt; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; }
  for (const r of rings) r.t += dt;
  while (bits.length && bits[0].t > 3) bits.shift(); while (rings.length && rings[0].t > 1.6) rings.shift();
  if (state === 'end' && bits.length < 60 && Math.random() < .3) burst(camX, -20, 5, view.w);
}
function draw() {
  const c = palette(day), W = view.w;
  g.setTransform(view.s, 0, 0, view.s, 0, 0);
  g.translate(W * anchor, 600); g.scale(zoom, zoom); g.translate(-W * anchor, -600);
  const sky = g.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, c.top); sky.addColorStop(1, c.low);
  g.fillStyle = sky; g.fillRect(-W, -300, W * 3, HZ + 300);
  const night = clamp((day - .72) / .25, 0, 1);
  if (night) { g.globalAlpha = night; for (let i = 0; i < 60; i++) el(rnd(i) * W, rnd(i + 99) * 300, 1.5 + rnd(i + 7) * 2 + Math.sin(time * 2 + i) * .7, 1.5 + rnd(i + 7) * 2, '#fffbe0'); g.globalAlpha = 1; }
  const sunX = W * lerp(.5, .66, day), sunY = day < .75 ? lerp(150, 330, (day / .75) ** 2) : lerp(330, 130, clamp((day - .75) / .25, 0, 1));
  g.globalAlpha = .25; el(sunX, sunY, 88, 88, c.sun); g.globalAlpha = 1; el(sunX, sunY, 58, 58, c.sun);
  if (night) { g.globalAlpha = night; el(sunX + 22, sunY - 12, 48, 48, c.top); g.globalAlpha = 1; }
  g.globalAlpha = .85 - night * .6; tiles(.08, 430, (i, x) => { const y = 90 + rnd(i) * 130; el(x, y, 74, 22, '#fff'); el(x - 22, y - 17, 34, 24, '#fff'); el(x + 20, y - 11, 28, 19, '#fff'); }); g.globalAlpha = 1;
  g.fillStyle = c.far; tiles(.15, 210, (i, x) => karst(x, 200 + rnd(i) * 150, 110 + rnd(i + 50) * 150));
  g.fillStyle = c.near; tiles(.28, 330, (i, x) => karst(x + rnd(i) * 120, 190 + rnd(i + 3) * 140, 60 + rnd(i + 70) * 105));
  tiles(.42, 260, (i, x) => { if (((i % 4) + 4) % 4 === 1) house(x); else { palm(x, 85 + rnd(i) * 55, c.bank); if (rnd(i + 5) > .4) palm(x + 44, 60 + rnd(i + 8) * 40, c.bank); } });
  g.fillStyle = c.bank; g.fillRect(-W, HZ - 9, W * 3, 22); tiles(.42, 74, (i, x) => el(x, HZ - 6, 48, 13 + rnd(i) * 9, c.bank));
  g.fillStyle = c.water; g.fillRect(-W, HZ + 10, W * 3, 500);
  g.globalAlpha = .55; for (let i = 0; i < 7; i++) { const w = 130 - i * 11 + Math.sin(time * 1.6 + i) * 20; el(sunX + Math.sin(time + i * 2) * 8, HZ + 28 + i * 20, w / 2, 4.5, c.lite); }
  g.globalAlpha = .4; tiles(.8, 190, (i, x) => { const y = HZ + 45 + rnd(i) * 265; el(x + Math.sin(time * .8 + i) * 14, y, 30 + rnd(i + 2) * 42, 3 + (y - HZ) / 130, c.lite); }); g.globalAlpha = 1;
  tiles(.62, 240, (i, x) => { const y = HZ + 46 + rnd(i) * 22; pad(x, y, 40 + rnd(i + 4) * 14, 1); if (rnd(i + 9) > .45) lotus(x + 30, y - 2, .62, 1); });
  // lá sen chính, hoa và quả
  const X = wx => wx - camX + W * anchor, first = Math.floor((camX - W) / GAP), last = Math.ceil((camX + W) / GAP);
  for (const r of rings) for (const d of [0, .25]) { const q = (r.t - d) / 1.3; if (q > 0 && q < 1) { g.strokeStyle = 'rgba(255,255,255,' + (1 - q) * .8 + ')'; g.lineWidth = 5; g.beginPath(); g.ellipse(X(r.x), PAD_Y + 6, 115 + q * 110, 34 + q * 34, 0, 0, TAU); g.stroke(); } }
  for (let i = first; i <= last; i++) {
    const on = i === frog.pad && frog.t < 0, dip = on ? Math.exp(-frog.land * 5) * Math.cos(frog.land * 16) * 13 : 0, y = PAD_Y + Math.sin(time * 1.4 + i * 1.7) * 3 + dip;
    const done = i < frog.pad || (on && i > 0); // ếch tới thì sen nở
    lotus(X(i * GAP) + 122, y + 4, 1.12, done ? (on ? clamp(frog.land * 3, .12, 1) : 1) : .12);
    pad(X(i * GAP), y, 108 + rnd(i + 30) * 8);
    const left = opts.hops - hops + (frog.t >= 0 && frog.t < .5 ? 1 : 0), ahead = i - (frog.t >= .5 ? frog.pad + 1 : frog.pad);
    if (ahead >= 0 && (ahead < left || state === 'home') && state !== 'end') { g.save(); g.translate(X((i + .5) * GAP), PAD_Y - HIGH - 105 + Math.sin(time * 2.4 + i) * 7); g.rotate(Math.sin(time * 1.8 + i) * .12); g.scale(1.25, 1.25); FRUIT[((i % 5) + 5) % 5](); g.restore(); }
  }
  // ếch
  const air = frog.t >= 0 ? 1 : 0, sq = air ? 0 : Math.exp(-frog.land * 7) * Math.cos(frog.land * 18) * .22, br = Math.sin(time * 2.6) * .018;
  const dance = state === 'end', bob = air ? 0 : Math.sin(time * 1.4 + frog.pad * 1.7) * 3 + Math.exp(-frog.land * 5) * Math.cos(frog.land * 16) * 13;
  g.globalAlpha = .22; el(X(frog.x), PAD_Y + 2 + bob, 62 - (PAD_Y - frog.y) * .12, 14, '#0f3d33'); g.globalAlpha = 1;
  drawFrog(X(frog.x), frog.y + bob, {air: air || (dance && Math.abs(Math.sin(time * 6)) > .35) ? 1 : 0, sx: 1 + sq - br, sy: 1 - sq + br + (air ? .06 : 0), rot: air ? (frog.t - .5) * .4 : 0, t: time, wave: !air && (state === 'home' || state === 'ready' || time - lastJump > 5)});
  ducks.forEach((d, i) => duck(X(d.x), 655 + (i & 1) * 12, d.t, dance));
  for (const b of bits) { g.save(); g.globalAlpha = clamp(3 - b.t, 0, 1); g.translate(X(b.x), b.y); g.rotate(b.a); el(0, 0, b.r, b.r * .55, b.c); g.restore(); }
  tiles(1.35, 620, (i, x) => { pad(x, 722, 150, 1); if (i & 1) lotus(x + 120, 716, 1.7, 1); });
  if (night) for (let i = 0; i < 16; i++) { const x = rnd(i) * W + Math.sin(time * .6 + i) * 50, y = 320 + rnd(i + 40) * 300 + Math.cos(time * .8 + i * 2) * 26; g.globalAlpha = night * (.5 + .5 * Math.sin(time * 3 + i)) * .35; el(x, y, 15, 15, '#f6ff9a'); g.globalAlpha *= 2.6; el(x, y, 4, 4, '#fbffd0'); g.globalAlpha = 1; }
}
let prev = performance.now();
function frame(now) { const dt = clamp((now - prev) / 1000, 0, .05); prev = now; update(dt); guide(); draw(); requestAnimationFrame(frame); }

/* ───── Nút bấm ───── */
$('start').onclick = startCam;
$('nocam').onclick = () => { initAudio(); resetRound(); setState('ready'); };
$('stop').onclick = goHome;
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const grp = b.closest('[data-opt]'); if (grp) setOpt(grp.dataset.opt, grp.dataset.opt === 'hops' ? +b.dataset.v : b.dataset.v);
  if (b.dataset.toggle) setOpt(b.dataset.toggle, !opts[b.dataset.toggle]);
  b.blur(); // để phím cách không bấm lại nút
});
addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && state !== 'home') { e.preventDefault(); if (!e.repeat) jump(); } });
cv.addEventListener('pointerdown', jump);
paintOpts(); score(); requestAnimationFrame(frame);
}
