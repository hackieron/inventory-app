// Measures a sound or a finished film: loudness, peaks, silence, and whether every tap is heard on its own frame.
//   node sound/check.mjs film/patago-wide.mp4
import { execFileSync, spawnSync } from 'node:child_process';
import { readScenes } from './scenes.mjs';

const file = process.argv[2] ?? '.work/patago.wav';
const { FPS, SECONDS, TAPS, CUES } = await readScenes();
const report = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:')[1];
const read = (name) => Number(report.match(new RegExp(`${name}:\\s+(-?[\\d.]+)`))[1]);
const [loud, range, peak] = [read('I'), read('LRA'), read('Peak')];
const RATE = 48000;
const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const data = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
const level = (from, to) => { let sum = 0; const [a, b] = [Math.max(0, Math.round(from * RATE)), Math.min(data.length, Math.round(to * RATE))]; for (let i = a; i < b; i++) sum += data[i] ** 2; return 10 * Math.log10(sum / Math.max(1, b - a) + 1e-12); };
console.log(`${file}\n  ${(data.length / RATE).toFixed(2)} s, ${loud} LUFS, range ${range} LU, true peak ${peak} dBTP`);
console.log(`  level by scene pair of bars: ${Array.from({ length: Math.floor(SECONDS / 4) }, (_, i) => level(i * 4, i * 4 + 4).toFixed(0)).join(' ')} dB`);
const quiet = []; for (let s = 0.5; s < SECONDS - 1.5; s += 0.1) if (level(s, s + 0.1) < -50) quiet.push(s.toFixed(1));
console.log(`  silent inside the film: ${quiet.join(', ') || 'nowhere'}; last 0.1 s ${level(SECONDS - 0.1, SECONDS).toFixed(0)} dB, a second before the end ${level(SECONDS - 1.6, SECONDS - 1.4).toFixed(0)} dB`);
// A tap has a click far above the music: the first 1 ms step in the high band near its time is where it is heard.
let [x1, y1] = [0, 0]; const high = new Float32Array(data.length); const r = Math.exp(-2 * Math.PI * 2500 / RATE);
for (let i = 0; i < data.length; i++) { y1 = r * (y1 + data[i] - x1); x1 = data[i]; high[i] = y1; }
let bad = loud < -15 || loud > -13 || peak > -1 || quiet.length > 0;
const events = [...Object.values(TAPS).map(({ id, at }) => [`tap ${id}`, at]), ['tent lands', CUES.home[1]], ['dot lands', CUES.dot[1]], ['name', CUES.name]];
for (const [name, at] of events) {
  const step = RATE / 1000; let [best, when] = [0, 0];
  for (let ms = -60; ms <= 60; ms++) { const i = Math.round(at * RATE + ms * step); let [a, b] = [1e-9, 1e-9]; for (let k = 0; k < step * 3; k++) { b += high[i + k] ** 2; a += high[i - k - 1] ** 2; } const rise = b - a; if (rise > best) { best = rise; when = ms; } }
  const off = Math.abs(when) > 1000 / FPS / 2; bad ||= off && name.startsWith('tap');
  console.log(`  ${name.padEnd(13)} ${at.toFixed(2)} s, frame ${Math.round(at * FPS)}: heard ${when >= 0 ? '+' : ''}${when} ms${off ? '  <- off' : ''}`);
}
process.exitCode = bad ? 1 : 0;
