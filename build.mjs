// Dùng: node build.mjs
// Ra hai bản từ cùng một mã nguồn:
//   offline/  mỗi game một file HTML duy nhất, mở bằng Chrome là chơi, không cần mạng; file nào cũng đổi được sang các trò còn lại
//   docs/     bản web cho GitHub Pages; model, wasm và giọng đọc nằm riêng trong docs/assets
import {readFileSync as rd, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const at = p => new URL(p, import.meta.url), txt = p => rd(at(p), 'utf8');
const gz = data => gzipSync(data, {level: 9});
const js = s => s.replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL.*/g, '');
const face = (f, range) => `@font-face{font-family:'Baloo 2';font-weight:500 800;font-display:swap;src:url(data:font/woff2;base64,${rd(at('vendor/' + f)).toString('base64')}) format('woff2');unicode-range:${range}}`;
const fonts = face('baloo2-vietnamese.woff2', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB')
  + face('baloo2-latin.woff2', 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F');
const BUNDLE = js(txt('vendor/vision_bundle.js'));
const big = {MODEL: gz(rd(at('vendor/pose_landmarker_lite.task'))), WASM: gz(rd(at('vendor/vision_wasm_internal.wasm'))), HAND: gz(rd(at('vendor/hand_landmarker.task')))};
const icon = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(txt('web/icon.svg'))}">`;

const GAMES = ['jump', 'dodge', 'copy', 'run', 'catch', 'art'], LANGS = ['vi', 'en'];
function voices() { // câu chưa từng tạo thì dừng; câu đã bỏ cuộc (failed.json) thì chỉ cảnh báo, game vẫn hiện chữ
  const spokenPacks = new Function(txt('src/lang.js') + '\nreturn spokenPacks;')(), all = {};
  for (const lang of LANGS) {
    const index = JSON.parse(txt(`vendor/voice-${lang}/index.json`)), f = `vendor/voice-${lang}/failed.json`, given = existsSync(at(f)) ? JSON.parse(txt(f)) : []; all[lang] = {};
    for (const [pack, lines] of Object.entries(spokenPacks(lang))) { const box = all[lang][pack] = {}; for (const t of new Set(lines)) { const b = index[t] && rd(at(`vendor/voice-${lang}/${index[t]}`)); if (!b?.length && given.includes(t)) { console.warn(`CHƯA CÓ GIỌNG ${lang}: ${t}`); continue; } if (!b?.length) throw new Error(`Thiếu giọng đọc ${lang}: ${t}. Chạy: node voice.mjs`); box[t] = b.toString('base64'); } }
  }
  return all; // all[thứ tiếng][gói][câu] = MP3
}
const VOICE = voices();

for (const d of ['offline', 'docs/assets']) mkdirSync(at(d), {recursive: true});
for (const f of readdirSync(at('docs/assets'))) rmSync(at('docs/assets/' + f));
const assets = {}; // tên file có mã băm, để trình duyệt không dùng nhầm bản cũ
for (const [k, name, ext] of [['MODEL', 'pose-model', 'bin'], ['WASM', 'vision-wasm', 'bin'], ['HAND', 'hand-model', 'bin']]) {
  const f = `${name}.${createHash('sha1').update(big[k]).digest('hex').slice(0, 8)}.${ext}`; writeFileSync(at('docs/assets/' + f), big[k]); assets[k] = `data-src="../assets/${f}" data-size="${big[k].length}"`;
}

const voiceFile = {}; // giọng đọc: mỗi thứ tiếng một gói chung và một gói cho từng game; trang nào cũng biết hết địa chỉ, nhưng chơi trò nào mới tải gói của trò đó
for (const lang of LANGS) for (const pack of ['base', ...GAMES]) {
  const data = Buffer.from(JSON.stringify(VOICE[lang][pack])), f = `voice-${pack}-${lang}.${createHash('sha1').update(data).digest('hex').slice(0, 8)}.json`; writeFileSync(at('docs/assets/' + f), data); (voiceFile[lang] ||= {})[pack] = '../assets/' + f;
}
const voiceWeb = `data-src='${JSON.stringify(voiceFile)}'`, voiceAll = JSON.stringify(VOICE);

const fillIn = (html, part) => html.replace(/\{\{([A-Z]+)\}\}/g, (_, k) => { if (!(k in part)) throw new Error('Thiếu phần ' + k); return part[k]; });
const other = (game, title, about) => ({'data-game="jump"': `data-game="${game}"`, '<title>Phi hành gia nhí</title>': `<title>${title}</title>`, 'Nhảy trước camera để lái máy bay và tên lửa từ sân bay ra vũ trụ. Chơi một mình hoặc đua 2 người, tiếng Việt và tiếng Anh.': about});
const DODGE = other('dodge', 'Phi công nhí', 'Bước qua trái, qua phải trước camera để lái máy bay né chướng ngại vật. Chơi một mình hoặc đua 2 người, tiếng Việt và tiếng Anh.');
const COPY = other('copy', 'Làm theo phi hành gia', 'Nhìn phi hành gia rồi bắt chước động tác trước camera. Chơi một mình hoặc 2 người, tiếng Việt và tiếng Anh.');
const RUN = other('run', 'Ếch con nhảy ao sen', 'Ếch con ngồi trên lá sen, bé đứng chờ rồi nhảy đúng lúc trước camera để ếch sang lá kế tiếp. Chơi một mình hoặc đua 2 người, tiếng Việt và tiếng Anh.');
const CATCH = other('catch', 'Hái sao bằng tay', 'Với tay chạm vào những ngôi sao hiện quanh mình trên màn hình, học màu và số bằng tiếng Việt và tiếng Anh. 1 hoặc 2 người.');
const ART = other('art', 'Họa sĩ nhí', 'Vẽ bằng tay không trước camera: nối các ngôi sao thành hình hoặc vẽ tự do với bảng màu. 1 hoặc 2 người, tiếng Việt và tiếng Anh.');
const modules = {SPOT: 'spot', DODGE: 'dodge', COPY: 'copy', LANDS: 'lands', TRIP: 'trip', POND: 'pond', RUN: 'run', CATCH: 'catch', DRAW: 'draw', PAINT: 'paint', MENU: 'menu'}; // các phần chèn vào game.js
const game = js(txt('src/game.js').replace(/\/\/\{\{([A-Z]+)\}\}/g, (_, k) => txt(`src/${modules[k]}.js`)));
const part = {ICON: icon, GAME: game, LANG: js(txt('src/lang.js')), ART: js(txt('src/art.js')), LOADER: gz(rd(at('vendor/vision_wasm_internal.js'))).toString('base64'), WORKER: gz(BUNDLE + '\n' + txt('src/worker.js')).toString('base64')};
for (const [file, slug, swap] of [['Phi hanh gia nhi.html', 'phi-hanh-gia'], ['Phi cong nhi.html', 'phi-cong-nhi', DODGE], ['Lam theo phi hanh gia.html', 'lam-theo', COPY], ['Ech con nhay.html', 'ech-con', RUN], ['Hai sao bang tay.html', 'hai-sao', CATCH], ['Hoa si nhi.html', 've-tranh', ART]]) {
  let shell = txt('src/index.html');
  for (const [a, b] of Object.entries(swap || {})) { if (!shell.includes(a)) throw new Error('Không thấy: ' + a); shell = shell.replace(a, b); }
  const page = shell.replace('/*{{CSS}}*/', () => fonts + txt('src/style.css'));
  const offline = fillIn(page, {...part, HUB: '', MODEL: big.MODEL.toString('base64'), WASM: big.WASM.toString('base64'), HAND: big.HAND.toString('base64'), VOICES: voiceAll});
  const web = fillIn(page.replace('connect-src data: blob:', "connect-src 'self' data: blob:").replace(/>\{\{(MODEL|WASM|HAND|VOICES)\}\}</g, (_, k) => ` ${k === 'VOICES' ? voiceWeb : assets[k]}><`), {...part, HUB: '<a href="../" data-t="hub">Trang chủ</a>'});
  writeFileSync(at('offline/' + file), offline); mkdirSync(at('docs/' + slug), {recursive: true}); writeFileSync(at(`docs/${slug}/index.html`), web);
  console.log(`${file}: offline ${(offline.length / 1e6).toFixed(1)} MB, web ${(web.length / 1e6).toFixed(2)} MB`);
}
writeFileSync(at('docs/index.html'), fillIn(txt('web/index.html').replace('/*{{FONTS}}*/', () => fonts), {ICON: icon}));
for (const f of readdirSync(at('web/shots'))) { mkdirSync(at('docs/shots'), {recursive: true}); copyFileSync(at('web/shots/' + f), at('docs/shots/' + f)); }
writeFileSync(at('docs/.nojekyll'), '');
writeFileSync(at('docs/CNAME'), 'cameragame.buitientuan.com\n'); // tên miền riêng của GitHub Pages
console.log('docs/assets:', readdirSync(at('docs/assets')).join(', '));
