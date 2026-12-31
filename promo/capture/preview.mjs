// One picture for each scene of both films, joined into out/preview-*.png.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROMO = join(dirname(fileURLToPath(import.meta.url)), '..');
const { build } = await import('esbuild');
const bundled = await build({ entryPoints: [join(PROMO, 'src/scenes.ts')], bundle: true, write: false, format: 'cjs' });
const module = { exports: {} };
new Function('module', 'exports', bundled.outputFiles[0].text)(module, module.exports);
const { SCENES, frames, TOTAL, FPS } = module.exports;
console.log(`${SCENES.length} scenes, ${TOTAL / FPS} seconds`);
mkdirSync(join(PROMO, 'out'), { recursive: true });
const site = join(PROMO, '.work/site');
const run = (...args) => execFileSync('npx', ['remotion', ...args, `--browser-executable=${createRequire(import.meta.url)('playwright').chromium.executablePath()}`, '--chrome-mode=chrome-for-testing', '--log=error'], { cwd: PROMO, stdio: 'inherit' });
execFileSync('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${site}`, '--log=error'], { cwd: PROMO, stdio: 'inherit' });
for (const [id, width, height] of [['Landscape', 640, 360], ['Portrait', 360, 640]]) {
  const tiles = [];
  let start = 0;
  for (const [i, scene] of SCENES.entries()) {
    // On the first tap of a scene when it has one, else in its middle.
    const tap = scene.steps.find((step) => step.tap)?.tap.at ?? scene.seconds * 0.6;
    const file = join(PROMO, `out/${id}-${i}.png`);
    run('still', site, id, file, `--frame=${start + Math.min(frames(tap), frames(scene.seconds) - 1)}`);
    start += frames(scene.seconds);
    tiles.push({ input: await sharp(file).resize(width, height).png().toBuffer(), left: (i % 5) * (width + 8), top: Math.floor(i / 5) * (height + 8) });
  }
  await sharp({ create: { width: 5 * (width + 8), height: 2 * (height + 8), channels: 3, background: '#777' } }).composite(tiles).png().toFile(join(PROMO, `out/preview-${id}.png`));
}
