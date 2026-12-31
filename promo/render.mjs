// Renders the film in both shapes: the sound, the pictures in parts side by side, then one file of each.
//   node render.mjs                       both films into film/, with their posters
//   node render.mjs --draft               small and quick, into out/
//   node render.mjs --encode              joins the pictures of the last full render again, without drawing them
//   node render.mjs --only=tall           one shape (wide or tall)
//   node render.mjs --frames=300-420      only these frames, as pictures in out/ (with --draft or full size)
import { execFileSync, spawn } from 'node:child_process';
import { cpus } from 'node:os';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { readScenes } from './sound/scenes.mjs';

const PROMO = dirname(fileURLToPath(import.meta.url));
const flag = (name) => process.argv.find((arg) => arg === `--${name}` || arg.startsWith(`--${name}=`))?.split('=')[1] ?? process.argv.includes(`--${name}`);
const draft = flag('draft');
const encode = flag('encode');
const only = flag('only');
const FILMS = [['wide', 'Landscape'], ['tall', 'Portrait']].filter(([name]) => !only || name === only);
const { FPS, TOTAL } = await readScenes();
const [first, last] = flag('frames') ? String(flag('frames')).split('-').map(Number) : [0, TOTAL - 1];
const whole = !flag('frames');
/** The moment each poster is taken from, in seconds. */
const POSTER = { wide: 12.5, tall: 12.5 };

const browser = createRequire(import.meta.url)('playwright').chromium.executablePath();
const site = join(PROMO, '.work/site');
const sound = join(PROMO, '.work/patago.wav');
const run = (command, args) => new Promise((done, fail) => {
  const child = spawn(command, args, { cwd: PROMO, stdio: ['ignore', 'inherit', 'inherit'] });
  child.on('exit', (code) => (code ? fail(new Error(`${command} ${args.slice(0, 3).join(' ')} stopped with ${code}`)) : done()));
});

mkdirSync(join(PROMO, 'out'), { recursive: true });
if (!encode) execFileSync('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${site}`, '--log=error'], { cwd: PROMO, stdio: 'inherit' });
if (whole) await run('node', ['sound/make.mjs']);

for (const [name, id] of FILMS) {
  const started = Date.now();
  const folder = join(PROMO, whole ? `.work/frames-${name}` : `out/${name}-${first}-${last}`);
  if (!encode) {
    rmSync(folder, { recursive: true, force: true });
    const parts = Math.max(1, Math.min(cpus().length, Math.ceil((last - first + 1) / 8)));
    const size = Math.ceil((last - first + 1) / parts);
    await Promise.all(Array.from({ length: parts }, (_, part) => {
      const from = first + part * size;
      const to = Math.min(last, from + size - 1);
      if (from > to) return undefined;
      // Each part has its own browser. JPEG at 97 is far above what the film keeps, and much quicker than PNG.
      return run('npx', ['remotion', 'render', site, id, join(folder, `part-${part}`), '--sequence', `--frames=${from}-${to}`, '--image-format=jpeg', `--jpeg-quality=${draft ? 85 : 97}`, `--scale=${draft ? 1 / 3 : 1}`, '--concurrency=1', '--muted', `--browser-executable=${browser}`, '--chrome-mode=chrome-for-testing', '--log=error']);
    }));
    // One row of numbers for the encoder, whatever the parts were.
    const pictures = readdirSync(folder).sort().flatMap((part) => readdirSync(join(folder, part)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0])).map((file) => join(folder, part, file)));
    if (pictures.length !== last - first + 1) throw new Error(`${pictures.length} pictures, not ${last - first + 1}`);
    pictures.forEach((file, i) => renameSync(file, join(folder, `${String(first + i).padStart(4, '0')}.jpeg`)));
    for (const part of readdirSync(folder).filter((entry) => entry.startsWith('part-'))) rmSync(join(folder, part), { recursive: true });
  }
  if (whole) {
    const out = join(PROMO, draft ? 'out' : 'film', `patago-${name}.mp4`);
    mkdirSync(dirname(out), { recursive: true });
    // The exact rounding matters: without it every grey comes out a little green.
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(folder, '%04d.jpeg'), ...(existsSync(sound) ? ['-i', sound] : []),
      '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p', '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'veryslow', '-crf', draft ? '26' : '21', '-tune', 'animation', '-profile:v', 'high',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out]);
    if (!draft) await sharp(join(folder, `${String(Math.round(POSTER[name] * FPS)).padStart(4, '0')}.jpeg`)).webp({ quality: 88 }).toFile(join(PROMO, 'film', `patago-${name}.webp`));
    console.log(`${out}: ${(statSync(out).size / 1e6).toFixed(1)} MB, ${Math.round((Date.now() - started) / 1000)} s`);
  } else console.log(folder);
}
