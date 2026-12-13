// Tạo sẵn MP3 cho mọi câu nói của cả năm game: tiếng Việt giọng Hoài My, tiếng Anh giọng Ana.
// Dùng: node voice.mjs   (câu đã có file thì bỏ qua), sau đó: node build.mjs
// Câu hỏng đủ 6 lần được ghi vào failed.json và không tự thử nữa. Muốn thử lại: node voice.mjs --again
// Cần mạng, vì edge-tts gửi câu chữ lên dịch vụ đọc của Microsoft. Lúc chơi game thì không cần.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
const VOICES = {vi: 'vi-VN-HoaiMyNeural', en: 'en-US-AnaNeural'}, TTS = homedir() + '/.venvs/edge-tts/bin/edge-tts', TRIES = 6, GAP = 5000;
const spokenLines = new Function(readFileSync(new URL('src/lang.js', import.meta.url), 'utf8') + '\nreturn spokenLines;')();
const V1 = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'], E1 = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], E10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const read = { // số từ 1 đến 100 đọc thành chữ: hai mươi mốt, hai mươi tư, hai mươi lăm
  vi: n => { const t = Math.floor(n / 10), u = n % 10; return n === 100 ? 'một trăm' : ((t > 1 ? V1[t] + ' mươi ' : t ? 'mười ' : '') + (t && u === 5 ? 'lăm' : t > 1 && u === 1 ? 'mốt' : t > 1 && u === 4 ? 'tư' : V1[u])).trim(); },
  en: n => n === 100 ? 'one hundred' : n < 20 ? E1[n] : E10[Math.floor(n / 10)] + (n % 10 ? '-' + E1[n % 10] : ''),
}, NUM = (lang, n) => { const s = read[lang](n); return s[0].toUpperCase() + s.slice(1); };
const size = f => existsSync(f) ? statSync(f).size : 0;
let bad = 0;
for (const [lang, VOICE] of Object.entries(VOICES)) {
const dir = fileURLToPath(new URL(`vendor/voice-${lang}/`, import.meta.url)), lines = spokenLines(lang), index = {}, failed = []; let made = 0;
mkdirSync(dir, {recursive: true});
const given = !process.argv.includes('--again') && size(dir + 'failed.json') ? JSON.parse(readFileSync(dir + 'failed.json', 'utf8')) : [];
for (const text of lines) {
  const name = createHash('sha1').update(VOICE + '|' + text).digest('hex').slice(0, 12) + '.mp3', file = dir + name, part = file + '.part';
  for (let i = 1; i <= TRIES && !size(file) && !given.includes(text); i++) {
    if (i > 1) await new Promise(r => setTimeout(r, GAP));
    let why = 'file 0 byte';
    try { execFileSync(TTS, ['--voice', VOICE, '--text', /^\d+$/.test(text) ? NUM(lang, +text) : text, '--write-media', part], {stdio: 'pipe', timeout: 60000}); } catch (e) { why = String(e.stderr || e.message).trim().split('\n').pop().slice(0, 160); }
    if (size(part)) { renameSync(part, file); made++; } else { rmSync(part, {force: true}); console.log(`lần ${i}/${TRIES} hỏng (${why}): ${text}`); }
  }
  if (size(file)) index[text] = name; else failed.push(text);
}
writeFileSync(dir + 'index.json', JSON.stringify(index, null, 1));
writeFileSync(dir + 'failed.json', JSON.stringify(failed, null, 1));
console.log(`${lang} (${VOICE}): ${Object.keys(index).length}/${lines.length} câu có file, tạo mới ${made}`);
if (failed.length) { bad += failed.length; console.error('CÒN THIẾU:\n' + failed.join('\n')); }
}
if (bad) process.exit(1);
