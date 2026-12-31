// The app's own 3D objects and room, drawn again from design/objects at several times the size.
// The capture hands these to the running app in place of its small copies, so close-ups stay sharp.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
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
export const TURNS = 144;
/** The hero leaving its place in the room for the turntable: the camera comes round and down, one picture a step. */
export const RISE = 48;
/** The same tilt as design/objects/render.js gives each still. */
const TILT = { books: 0.1, drill: -0.35, key: -0.4, camera: 0.45, laptop: 0.5, projector: -0.4, mixer: 0.4 };

export async function drawObjects() {
  if (existsSync(join(BIG, 'done.webp'))) return;
  for (const folder of ['still', 'room', 'spin', 'turn', 'rise']) mkdirSync(join(BIG, folder), { recursive: true });
  const { outputFiles } = await build({
    stdin: { contents: `${readFileSync(join(DESIGN, 'page.js'), 'utf8')}\nwindow.sharpness = (n) => r.setPixelRatio(n);
      // From sprite() at 0 to one(kind, -.5, .3, _, 1.1) at 1: same thing, same light, one camera between the two.
      window.rise = (n, p, sz) => {
        const mix = (a, b) => a + (b - a) * p;
        r.setSize(sz, sz);
        const s = stage(), o = O[n](), b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), R = b.getSize(new T.Vector3()).length() / 2;
        o.position.set(-c.x * p, 0, -c.z * p);
        const pivot = new T.Group(); pivot.add(o); pivot.rotation.y = mix(.35, -.5); s.add(pivot);
        const flat = Math.hypot(EYE[0], EYE[2]);
        const round = mix(Math.atan2(EYE[0], EYE[2]), 0), up = mix(Math.atan2(EYE[1] - 1, flat), .3), half = mix(1, 12) * Math.PI / 180;
        const end = R / Math.sin(12 * Math.PI / 180) * .93 * 1.1 * Math.tan(12 * Math.PI / 180);
        const tall = SV * (end / SV) ** p, d = tall / Math.tan(half);
        const aim = new T.Vector3(mix(SA[0], 0), mix(SA[1], c.y), mix(SA[2], 0));
        const cam = new T.PerspectiveCamera(half * 360 / Math.PI, 1, .1, 400);
        cam.position.set(aim.x + Math.sin(round) * Math.cos(up) * d, aim.y + Math.sin(up) * d, aim.z + Math.cos(round) * Math.cos(up) * d);
        cam.lookAt(aim); r.render(s, cam); return r.domElement.toDataURL();
      };`, resolveDir: DESIGN },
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
    await save(`turn/${String(turn).padStart(3, '0')}`, await page.evaluate(([k, angle]) => one(k, angle, 0.3, 1200, 1.1), [HERO, -0.5 + (turn / TURNS) * Math.PI * 2]));
  }
  for (let step = 0; step <= RISE; step++) {
    await save(`rise/${String(step).padStart(3, '0')}`, await page.evaluate(([k, p]) => rise(k, p, 1080), [HERO, step / RISE]));
  }
  await browser.close();
  await sharp({ create: { width: 1, height: 1, channels: 3, background: '#000' } }).webp().toFile(join(BIG, 'done.webp'));
}

export function copyObjects() {
  const folders = { still: 'still', room: 'room', turn: `${HERO}-turn`, rise: `${HERO}-rise` };
  for (const [from, to] of Object.entries(folders)) {
    const folder = join(PROMO, 'public/objects', to);
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    for (const file of readdirSync(join(BIG, from))) copyFileSync(join(BIG, from, file), join(folder, file));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { await drawObjects(); copyObjects(); }
