// Nhận diện dáng người trên luồng riêng, để hình game không bị giật.
let lm, hd, files, chain = Promise.resolve();
const KEEP = [0, 7, 8, 11, 12, 23, 24, 13, 14, 15, 16, 19, 20, 25, 26, 27, 28]; // mũi, tai, vai, hông; khuỷu, cổ tay, ngón trỏ, gối, cổ chân
const TILE = 224; let sheet, pen; // mỗi bàn tay được cắt ra phóng to thành một ô, nên đứng xa máy vẫn nhận được
const onGpu = async make => { try { return await make('GPU'); } catch { return make('CPU'); } };
async function handle(m) {
  if (m.type === 'init') {
    files = {
      wasmLoaderPath: URL.createObjectURL(new Blob([m.loader], {type: 'text/javascript'})),
      wasmBinaryPath: URL.createObjectURL(new Blob([m.wasm], {type: 'application/wasm'})),
    };
    lm = await onGpu(delegate => Vision.PoseLandmarker.createFromOptions(files, {baseOptions: {modelAssetBuffer: new Uint8Array(m.model.slice(0)), delegate}, runningMode: 'VIDEO', numPoses: 1}));
    postMessage({type: 'ready'});
  } else if (m.type === 'hand') { // chỉ trò vẽ mới cần: bàn tay đang nắm hay đang xòe
    hd = await onGpu(delegate => Vision.HandLandmarker.createFromOptions(files, {baseOptions: {modelAssetBuffer: new Uint8Array(m.model.slice(0)), delegate}, runningMode: 'IMAGE', numHands: 4, minHandDetectionConfidence: .4, minHandPresenceConfidence: .4}));
    sheet = new OffscreenCanvas(TILE * 2, TILE * 2); pen = sheet.getContext('2d'); postMessage({type: 'hand'});
  } else if (m.type === 'n') await lm.setOptions({numPoses: m.n});
  else if (m.type === 'frame') {
    let people = [], grips = null;
    try { const found = lm.detectForVideo(m.bmp, m.t).landmarks; people = found.map(l => KEEP.map(i => [l[i].x, l[i].y, l[i].visibility])); if (m.hands && hd) grips = seeHands(m.bmp, found); } finally { m.bmp.close(); }
    postMessage({type: 'pose', t: m.t, people, grips});
  }
}
function seeHands(bmp, found) { // trả về, cho từng người, hai tay theo thứ tự trái phải của cơ thể: [x, y, độ xòe] hoặc null
  const W = bmp.width, H = bmp.height, boxes = []; pen.fillStyle = '#808080'; pen.fillRect(0, 0, sheet.width, sheet.height);
  found.slice(0, 2).forEach((l, p) => {
    const size = Math.max(Math.hypot((l[11].x - l[12].x) * W, (l[11].y - l[12].y) * H), Math.abs((l[11].y + l[12].y) / 2 - (l[7].y + l[8].y) / 2) * H * .9), R = size * .62;
    for (const s of [0, 1]) { // tâm lòng bàn tay nằm quá cổ tay một chút, theo hướng cẳng tay
      const e = l[13 + s], w = l[15 + s], x = (w.x + (w.x - e.x) * .3) * W, y = (w.y + (w.y - e.y) * .3) * H; if (x < -R * .6 || x > W + R * .6 || y < -R * .6 || y > H + R * .6) continue;
      pen.save(); pen.beginPath(); pen.rect(s * TILE, p * TILE, TILE, TILE); pen.clip(); pen.drawImage(bmp, x - R, y - R, R * 2, R * 2, s * TILE, p * TILE, TILE, TILE); pen.restore(); boxes.push({p, s, x, y, R});
    }
  });
  const out = found.map(() => [null, null]); if (!boxes.length) return out; const r = hd.detect(sheet);
  r.landmarks.forEach((l, i) => {
    const palm = [0, 5, 9, 13, 17], cx = palm.reduce((a, k) => a + l[k].x, 0) / 5 * 2, cy = palm.reduce((a, k) => a + l[k].y, 0) / 5 * 2, b = boxes.find(b => b.s === Math.floor(cx) && b.p === Math.floor(cy)); if (!b) return;
    const q = r.worldLandmarks[i], far = (a, c) => Math.hypot(q[a].x - q[c].x, q[a].y - q[c].y, q[a].z - q[c].z);
    const open = [[12, 9], [16, 13], [20, 17]].reduce((a, [tip, root]) => a + far(tip, root) / far(root, 0), 0) / 3, off = Math.hypot(cx - b.s - .5, cy - b.p - .5), old = out[b.p][b.s]; // ba ngón giữa, áp út, út; ngón trỏ chỉ ra vẫn tính là đang cầm bút
    if (!old || off < old[3]) out[b.p][b.s] = [(b.x + (cx - b.s - .5) * 2 * b.R) / W, (b.y + (cy - b.p - .5) * 2 * b.R) / H, open, off];
  });
  return out;
}
onmessage = e => { chain = chain.then(() => handle(e.data)).catch(err => postMessage({type: 'error', fatal: e.data.type === 'init', message: String(err && err.message || err)})); };
