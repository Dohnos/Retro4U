import * as ort from 'onnxruntime-web/wasm';
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

/** Runs the background removal model (U²-Net, Apache 2.0) in the browser. Photos never leave the device. */
ort.env.wasm.numThreads = 1; // more threads need cross-origin isolation headers
ort.env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.origin).href };

export type Model = 'silueta' | 'u2netp';
const parts: Record<Model, number> = { silueta: 2, u2netp: 1 };
const sizes: Record<Model, number> = { silueta: 44173029, u2netp: 4574861 };
const sessions = new Map<Model, Promise<ort.InferenceSession>>();

async function download(base: string, model: Model) {
  const cache = await caches.open('retro4u-models').catch(() => undefined);
  const out = new Uint8Array(sizes[model]);
  let at = 0;
  for (let i = 0; i < parts[model]; i++) {
    const url = `${base}/models/${model}.${i}.bin`;
    const hit = await cache?.match(url);
    const res = hit ?? await fetch(url);
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const copy = hit ? undefined : res.clone();
    const saving = copy && cache?.put(url, copy).catch(() => {});
    const reader = res.body.getReader();
    for (let r = await reader.read(); !r.done; r = await reader.read()) {
      out.set(r.value, at);
      at += r.value.length;
      postMessage({ progress: at / out.length });
    }
    await saving;
  }
  if (at !== out.length) throw new Error('Incomplete model');
  return out;
}

onmessage = async (e: MessageEvent<{ base: string; model: Model; input: Float32Array }>) => {
  const { base, model, input } = e.data;
  try {
    if (!sessions.has(model)) sessions.set(model, download(base, model).then((bytes) => ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] })));
    const session = await sessions.get(model)!;
    postMessage({ progress: 1 });
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, 320, 320]) });
    const mask = Float32Array.from(out[session.outputNames[0]].data as Float32Array);
    postMessage({ mask }, { transfer: [mask.buffer] });
  } catch (err) {
    sessions.delete(model);
    postMessage({ error: String(err) });
  }
};
