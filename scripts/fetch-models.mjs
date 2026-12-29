// Downloads the background removal models used by the photo editor in /admin/.
// They stay out of git because of their size. The precise one is split into two parts,
// because Cloudflare serves static files only up to 25 MB.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const from = 'https://github.com/danielgatis/rembg/releases/download/v0.0.0';
const dir = 'public/models';
const models = [
  { name: 'u2netp', parts: 1, sha: '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8' },
  { name: 'silueta', parts: 2, sha: '75da6c8d2f8096ec743d071951be73b4a8bc7b3e51d9a6625d63644f90ffeedb' },
];

mkdirSync(dir, { recursive: true });
for (const m of models) {
  const files = Array.from({ length: m.parts }, (_, i) => `${dir}/${m.name}.${i}.bin`);
  if (files.every((f) => existsSync(f))) continue;
  let data;
  for (let attempt = 1; !data; attempt++) {
    try {
      const res = await fetch(`${from}/${m.name}.onnx`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt === 3) throw new Error(`Model ${m.name}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  const sha = createHash('sha256').update(data).digest('hex');
  if (sha !== m.sha) throw new Error(`Model ${m.name}: unexpected checksum ${sha}`);
  const size = Math.ceil(data.length / m.parts);
  files.forEach((f, i) => writeFileSync(f, data.subarray(i * size, (i + 1) * size)));
  console.log(`Model ${m.name} ready`);
}
