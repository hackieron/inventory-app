// Draws the saved positions over every screen, and puts the loose pieces on a loud colour, so both can be judged by eye.
// Writes contact sheets to out/.
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROMO = join(dirname(fileURLToPath(import.meta.url)), '..');
const { phone, shots, pieces } = JSON.parse(readFileSync(join(PROMO, 'src/shots.json'), 'utf8'));
mkdirSync(join(PROMO, 'out'), { recursive: true });
const S = 1.6;
const sheet = async (name, tiles, across, width, height, background) => {
  const rows = Math.ceil(tiles.length / across);
  await sharp({ create: { width: across * width, height: rows * height, channels: 3, background } })
    .composite(tiles.map((input, i) => ({ input, left: (i % across) * width, top: Math.floor(i / across) * height }))).png().toFile(join(PROMO, 'out', `${name}.png`));
  console.log(`out/${name}.png`);
};

const width = Math.round(phone.width * S), height = Math.round(phone.height * S);
const tiles = [];
for (const [name, { file, marks }] of Object.entries(shots)) {
  const { width: w, height: h } = await sharp(join(PROMO, 'public', file)).metadata();
  if (w !== phone.width * phone.scale || h !== phone.height * phone.scale) throw new Error(`${file} is ${w}x${h}`);
  for (const [key, b] of Object.entries(marks)) {
    if (b.x < -1 || b.y < -1 || b.x + b.width > phone.width + 1 || b.y + b.height > phone.height + 1) console.log(`${name}: ${key} runs off the screen`, b);
  }
  const boxes = Object.entries(marks).map(([key, b]) => `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="none" stroke="#f0f" stroke-width="1.5"/><text x="${b.x + 2}" y="${b.y + 9}" font-size="9" font-family="sans-serif" fill="#f0f">${key}</text>`).join('');
  const over = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${phone.width} ${phone.height}">${boxes}<text x="8" y="20" font-size="14" font-family="sans-serif" fill="#0ff">${name}</text></svg>`);
  tiles.push(await sharp(join(PROMO, 'public', file)).resize(width, height).composite([{ input: over }]).png().toBuffer());
}
for (let i = 0; i < tiles.length; i += 5) await sheet(`marks-${i / 5 + 1}`, tiles.slice(i, i + 5), 5, width, height, '#000');

for (const theme of ['dark', 'light']) {
  const loose = [];
  for (const { files } of Object.values(pieces)) loose.push(await sharp(join(PROMO, 'public', files[theme])).resize(420, 260, { fit: 'inside' }).png().toBuffer());
  await sheet(`pieces-${theme}`, loose, 5, 430, 270, theme === 'dark' ? '#5b2bd0' : '#e58bd0');
}
