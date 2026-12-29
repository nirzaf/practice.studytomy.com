/**
 * Copies Google Filament's web build into public/vendor/filament, so the 3D
 * view can load it as a plain script only when a learner turns 3D on.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const from = resolve('node_modules/filament');
const to = resolve('public/vendor/filament');
await mkdir(to, { recursive: true });
for (const file of ['filament.js', 'filament.wasm'])
  await copyFile(resolve(from, file), resolve(to, file));
console.log('Copied Filament to public/vendor/filament.');
