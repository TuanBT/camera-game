// Nhận diện dáng người trên luồng riêng, để hình game không bị giật.
let lm, chain = Promise.resolve();
const KEEP = [0, 7, 8, 11, 12, 23, 24, 13, 14, 15, 16, 19, 20, 25, 26, 27, 28]; // mũi, tai, vai, hông; khuỷu, cổ tay, ngón trỏ, gối, cổ chân
async function handle(m) {
  if (m.type === 'init') {
    const files = {
      wasmLoaderPath: URL.createObjectURL(new Blob([m.loader], {type: 'text/javascript'})),
      wasmBinaryPath: URL.createObjectURL(new Blob([m.wasm], {type: 'application/wasm'})),
    };
    const make = delegate => Vision.PoseLandmarker.createFromOptions(files, {baseOptions: {modelAssetBuffer: new Uint8Array(m.model.slice(0)), delegate}, runningMode: 'VIDEO', numPoses: 1});
    try { lm = await make('GPU'); } catch { lm = await make('CPU'); }
    postMessage({type: 'ready'});
  } else if (m.type === 'n') await lm.setOptions({numPoses: m.n});
  else if (m.type === 'frame') {
    let people = [];
    try { people = lm.detectForVideo(m.bmp, m.t).landmarks.map(l => KEEP.map(i => [l[i].x, l[i].y, l[i].visibility])); } finally { m.bmp.close(); }
    postMessage({type: 'pose', t: m.t, people});
  }
}
onmessage = e => { chain = chain.then(() => handle(e.data)).catch(err => postMessage({type: 'error', fatal: e.data.type === 'init', message: String(err && err.message || err)})); };
