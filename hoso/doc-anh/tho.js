/* Worker đọc chữ trong ảnh. Chỉ tải file cùng thư mục này, không gửi ảnh đi đâu. */
import * as ort from './ort.wasm.min.mjs';
import {PaddleOcrService, parseRecognitionDictionary} from './paddleocr.mjs';
const REC = [1, 2, 3, 4, 5, 6].map(i => `rec-${i}.bin`), MB = {rec:21159378, 'det.onnx':1780590, 'ort-wasm-simd-threaded.wasm':14848852}, TONG = Object.values(MB).reduce((a, b) => a + b);
let co = 0, may = null;
async function tai(f){
  const r = await fetch(new URL(f, import.meta.url)); if (!r.ok) throw new Error('tai ' + f);
  const d = r.body.getReader(), l = []; let n = 0;
  for (;;){ const {done, value} = await d.read(); if (done) break; l.push(value); n += value.length; co += value.length; postMessage({tai:Math.min(99, Math.round(co / TONG * 100))}); }
  const o = new Uint8Array(n); let i = 0; for (const x of l){ o.set(x, i); i += x.length; } return o.buffer;
}
async function mo(){
  co = 0;
  const [rec, det, wasm, chu] = await Promise.all([Promise.all(REC.map(tai)).then(l => new Blob(l).arrayBuffer()), tai('det.onnx'), tai('ort-wasm-simd-threaded.wasm'), fetch(new URL('chu.txt', import.meta.url)).then(r => r.text())]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.wasm.wasmPaths = {mjs:new URL('ort-wasm-simd-threaded.mjs', import.meta.url).href};
  return PaddleOcrService.createInstance({ort, modelPreset:'PP-OCRv6_small', detection:{modelBuffer:det}, recognition:{modelBuffer:rec, charactersDictionary:parseRecognitionDictionary(chu)}});
}
onmessage = async e => {
  try {
    may = may || mo(); const m = await may; postMessage({doc:1});
    const r = await m.recognize({width:e.data.w, height:e.data.h, data:new Uint8Array(e.data.d)});
    postMessage({xong:r.map(x => ({t:x.text, c:x.confidence, p:x.box.points || [{x:x.box.x, y:x.box.y}, {x:x.box.x + x.box.width, y:x.box.y}, {x:x.box.x + x.box.width, y:x.box.y + x.box.height}, {x:x.box.x, y:x.box.y + x.box.height}]}))});
  } catch(x){ may = null; postMessage({loi:String(x && x.message || x)}); }
};
