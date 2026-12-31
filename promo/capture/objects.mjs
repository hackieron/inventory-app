// The app's own 3D objects and room, drawn again from design/objects at several times the size.
// The capture hands these to the running app in place of its small copies, so close-ups stay sharp.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const PROMO = join(HERE, '..');
export const BIG = join(PROMO, '.work/objects');
const DESIGN = join(PROMO, '../design/objects');

/** The thing the story follows, and the pictures of it in one full turn. */
export const HERO = 'tent';
export const TURNS = 48;
/** The same tilt as design/objects/render.js gives each still. */
const TILT = { books: 0.1, drill: -0.35, key: -0.4, camera: 0.45, laptop: 0.5, projector: -0.4, mixer: 0.4 };

export async function drawObjects() {
  if (existsSync(join(BIG, 'done.webp'))) return;
  for (const folder of ['still', 'room', 'spin', 'turn']) mkdirSync(join(BIG, folder), { recursive: true });
  const { outputFiles } = await build({
    stdin: { contents: `${readFileSync(join(DESIGN, 'page.js'), 'utf8')}\nwindow.sharpness = (n) => r.setPixelRatio(n);`, resolveDir: DESIGN },
    bundle: true, write: false, nodePaths: [join(PROMO, 'node_modules')], logLevel: 'error',
  });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  page.on('pageerror', (error) => { throw error; });
  await page.setContent('<body></body>');
  await page.addScriptTag({ content: outputFiles[0].text });
  const save = async (name, data, change = (image) => image) =>
    change(sharp(Buffer.from(data.split(',')[1], 'base64'), { limitInputPixels: false })).webp({ quality: 90, alphaQuality: 95 }).toFile(join(BIG, `${name}.webp`));

  // The app's room is cut from the drawing at 60, 36 and is 1156x864 (design/README.md).
  await page.evaluate(() => sharpness(3));
  for (const light of [false, true]) {
    await save(light ? 'room-light' : 'room', await page.evaluate((on) => home(on), light), (image) => image.extract({ left: 180, top: 108, width: 3468, height: 2592 }));
  }
  const kinds = await page.evaluate(() => names);
  for (const kind of kinds) await save(`room/${kind}`, await page.evaluate((k) => sprite(k), kind));
  await page.evaluate(() => sharpness(1));
  for (const kind of kinds) await save(`still/${kind}`, await page.evaluate(([k, turn]) => one(k, turn, 0.3, 1000), [kind, TILT[kind] ?? -0.5]));
  await save(`spin/${HERO}`, await page.evaluate((k) => spin(k, 24, 1080), HERO));
  for (let turn = 0; turn < TURNS; turn++) {
    await save(`turn/${String(turn).padStart(2, '0')}`, await page.evaluate(([k, angle]) => one(k, angle, 0.3, 1200, 1.1), [HERO, -0.5 + (turn / TURNS) * Math.PI * 2]));
  }
  await browser.close();
  await sharp({ create: { width: 1, height: 1, channels: 3, background: '#000' } }).webp().toFile(join(BIG, 'done.webp'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await drawObjects();
