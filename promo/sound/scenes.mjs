// Reads src/scenes.ts, so the sound and the render use the film's own times.
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function readScenes() {
  const file = join(dirname(fileURLToPath(import.meta.url)), '../src/scenes.ts');
  const bundled = await build({ entryPoints: [file], bundle: true, write: false, format: 'cjs' });
  const module = { exports: {} };
  new Function('module', 'exports', bundled.outputFiles[0].text)(module, module.exports);
  return module.exports;
}
