// The film's music and small sounds, made from nothing but arithmetic: no samples, no downloads, nothing to license.
//   node sound/make.mjs            writes .work/patago.wav (48 kHz, stereo, about -14 LUFS, peaks under -1.5 dBTP)
// The times come from src/scenes.ts, so every tap, landing and scene change is heard on its own frame.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readScenes } from './scenes.mjs';

const { SECONDS, TAPS, CUES, LANDINGS } = await readScenes();
const RATE = 48000;
const N = Math.round(SECONDS * RATE);
const BEAT = 0.5;
const BAR = 4 * BEAT;
const TAU = Math.PI * 2;

/** The same "random" every time, so the file is the same every time. */
let seed = 7;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };

const bus = () => [new Float32Array(N), new Float32Array(N)];
const dry = bus();
const wet = bus();
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
/** Note names, "D5" and so on, to pitches. */
const note = (name) => { const [, letter, sharp, octave] = name.match(/^([A-G])(#?)(\d)$/); return 12 * (Number(octave) + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter] + (sharp ? 1 : 0); };

/** Adds one voice. `sample(s, i)` gets the seconds since it began; `room` is how much of it goes to the reverb. */
function play(at, length, { gain = 1, pan = 0, room = 0.2 }, sample) {
  const start = Math.round(at * RATE);
  const count = Math.min(Math.round(length * RATE), N - start);
  const [left, right] = [Math.cos((pan + 1) * Math.PI / 4) * gain, Math.sin((pan + 1) * Math.PI / 4) * gain];
  for (let i = Math.max(0, -start); i < count; i++) {
    const value = sample(i / RATE, i);
    dry[0][start + i] += value * left; dry[1][start + i] += value * right;
    wet[0][start + i] += value * left * room; wet[1][start + i] += value * right * room;
  }
}
const soft = (s, attack) => (s < attack ? 0.5 - 0.5 * Math.cos(Math.PI * s / attack) : 1);
/** A two-pole band filter for noise. */
function band(frequency, q) {
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (x, f = frequency) => {
    const w = TAU * f / RATE, alpha = Math.sin(w) / (2 * q), a0 = 1 + alpha;
    const y = (alpha * (x - x2) + 2 * Math.cos(w) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

// ---- the instruments ----
/** Slow and round, under everything. */
function pad(at, length, notes, gain) {
  notes.forEach((pitch, n) => [-0.05, 0.06].forEach((off, side) => {
    const f = hz(pitch + off);
    play(at - 0.12, length + 1.3, { gain, pan: (side ? 0.55 : -0.55) * (n % 2 ? 1 : -1), room: 0.45 }, (s) => {
      const shape = soft(s, 0.6) * (s > length ? Math.max(0, 1 - (s - length) / 1.3) ** 2 : 1);
      const p = TAU * f * s;
      return shape * (Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.1 * Math.sin(3 * p) + 0.04 * Math.sin(4 * p)) * (1 + 0.08 * Math.sin(TAU * 0.3 * s + n));
    });
  }));
}
/** A soft electric piano. */
function keys(at, pitch, gain, pan = 0, long = 1.5) {
  const f = hz(pitch);
  play(at, long * 2.4, { gain, pan, room: 0.35 }, (s) => {
    const p = TAU * f * s;
    return soft(s, 0.004) * Math.exp(-s / (long * 0.42)) * Math.min(1, (long * 2.4 - s) * 20) * Math.sin(p + 1.25 * Math.exp(-s * 5) * Math.sin(p) + 0.34 * Math.exp(-s * 20) * Math.sin(7 * p));
  });
}
/** A wooden bar, struck. */
function wood(at, pitch, gain, pan = 0, room = 0.3) {
  const f = hz(pitch);
  play(at, 1.1, { gain, pan, room }, (s) => soft(s, 0.0015) * (Math.exp(-s * 6.5) * Math.sin(TAU * f * s) + 0.36 * Math.exp(-s * 26) * Math.sin(TAU * f * 3.93 * s) + 0.1 * Math.exp(-s * 70) * Math.sin(TAU * f * 9.2 * s)) * Math.min(1, (1.1 - s) * 20));
}
/** A small bronze gong, as in a kulintang: the film's bell. */
function gong(at, pitch, gain, pan = 0) {
  const f = hz(pitch);
  play(at, 2.6, { gain, pan, room: 0.6 }, (s) => soft(s, 0.003) * Math.min(1, (2.6 - s) * 4) * (Math.exp(-s * 2.2) * Math.sin(TAU * f * s) + 0.35 * Math.exp(-s * 3.4) * Math.sin(TAU * f * 2.01 * s) + 0.16 * Math.exp(-s * 6) * Math.sin(TAU * f * 2.98 * s) + 0.08 * Math.exp(-s * 12) * Math.sin(TAU * f * 4.17 * s)));
}
function bass(at, pitch, length, gain) {
  const f = hz(pitch);
  play(at, length + 0.15, { gain, room: 0.03 }, (s) => soft(s, 0.012) * Math.exp(-s * 1.1) * Math.min(1, Math.max(0, (length + 0.15 - s) / 0.15)) * (Math.sin(TAU * f * s) + 0.32 * Math.sin(2 * TAU * f * s) + 0.12 * Math.sin(3 * TAU * f * s)));
}
const kick = (at, gain) => play(at, 0.32, { gain, room: 0.05 }, (s) => soft(s, 0.002) * Math.exp(-s * 15) * Math.sin(TAU * (50 * s + 2.1 * (1 - Math.exp(-s * 32)))));
function shaker(at, gain, pan) {
  const filter = band(7200, 0.9);
  play(at - 0.012, 0.11, { gain, pan, room: 0.15 }, (s) => filter(noise()) * soft(s, 0.02) * Math.exp(-Math.max(0, s - 0.02) * 48));
}
function brush(at, gain) {
  const filter = band(1900, 0.8);
  play(at, 0.2, { gain, pan: 0.12, room: 0.4 }, (s) => filter(noise()) * soft(s, 0.002) * Math.exp(-s * 30));
}
/** Air, for things that travel. */
function air(from, to, gain, low, high, pan = [0, 0]) {
  const filter = band(low, 1.1);
  const length = to - from;
  const start = Math.round(from * RATE);
  for (let i = 0; i < length * RATE && start + i < N; i++) {
    const p = i / (length * RATE);
    const value = filter(noise(), low * (high / low) ** Math.sin(Math.PI * p * 0.75)) * Math.sin(Math.PI * p) ** 2 * gain;
    const side = pan[0] + (pan[1] - pan[0]) * p;
    const [l, r] = [Math.cos((side + 1) * Math.PI / 4) * value, Math.sin((side + 1) * Math.PI / 4) * value];
    dry[0][start + i] += l; dry[1][start + i] += r; wet[0][start + i] += l * 0.35; wet[1][start + i] += r * 0.35;
  }
}
/** A fingertip on glass: a small body and a small click. */
function tap(at, gain = 1) {
  const filter = band(3200, 1.2);
  play(at, 0.12, { gain: 0.42 * gain, room: 0.12 }, (s) => soft(s, 0.0008) * (Math.exp(-s * 60) * Math.sin(TAU * (210 * s + 1.1 * (1 - Math.exp(-s * 90)))) + 2.6 * Math.exp(-s * 230) * filter(noise())));
}
/** Something set down on wood. */
function put(at, gain, pan) {
  const filter = band(620, 1.4);
  play(at, 0.16, { gain, pan, room: 0.2 }, (s) => soft(s, 0.001) * (Math.exp(-s * 45) * Math.sin(TAU * 135 * s) * 0.9 + Math.exp(-s * 75) * filter(noise()) * 1.6));
}

// ---- the tune: G major, one chord a bar, a bar is 2 s ----
const chords = {
  G: { root: 'G2', notes: ['G3', 'B3', 'D4', 'A4'] }, C: { root: 'C2', notes: ['G3', 'B3', 'C4', 'E4'] }, Em: { root: 'E2', notes: ['G3', 'B3', 'D4', 'E4'] },
  Am: { root: 'A2', notes: ['G3', 'A3', 'C4', 'E4'] }, D: { root: 'D2', notes: ['F#3', 'A3', 'D4', 'E4'] }, Ds: { root: 'D2', notes: ['G3', 'A3', 'C4', 'E4'] }, GB: { root: 'B2', notes: ['G3', 'B3', 'D4', 'G4'] },
};
const SONG = ['G', 'C', 'Em', 'Am', 'Ds', 'G', 'C', 'Em', 'C', 'D', 'Am', 'D', 'GB', 'C', 'D', 'Em', 'C', 'GB', 'Am', 'D', 'G', 'C', 'Am', 'Ds', 'G'];
// How full each bar is: 0 only air under it, 1 the piano walks, 2 with the soft drum.
const FULLNESS = [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1, 0, 0];
const WALK = [0, 2, 3, 1, 2, 3, 1, 2];
SONG.forEach((name, bar) => {
  const at = bar * BAR;
  const chord = chords[name];
  const notes = chord.notes.map(note);
  const last = bar === SONG.length - 1;
  const full = FULLNESS[bar];
  pad(at, last ? 2.6 : BAR, notes, last ? 0.024 : full ? 0.017 : 0.015);
  bass(at, note(chord.root) + (note(chord.root) < 40 ? 12 : 0), last ? 3 : full === 2 ? 0.7 : 1.7, full === 2 ? 0.15 : full ? 0.11 : 0.075);
  if (full) WALK.forEach((step, i) => {
    if (full === 1 && i % 2) return;
    keys(at + i * BEAT / 2 + (i % 2 ? 0.012 : 0), notes[step] + 12, 0.062 * (i % 4 === 0 ? 1.15 : 0.85), i % 2 ? 0.35 : -0.3, 0.9);
  });
  if (full === 2) {
    bass(at + 1.25, note(chord.root) + (note(chord.root) < 40 ? 12 : 0), 0.5, 0.1);
    for (const beat of [0, 2]) kick(at + beat * BEAT, 0.28);
    for (const beat of [1, 3]) brush(at + beat * BEAT, 0.26);
    for (let i = 0; i < 8; i++) shaker(at + i * BEAT / 2, i % 2 ? 0.26 : 0.16, 0.3);
  }
});

/** Three notes for the three syllables of the name. It is heard when the tent is found, when it is back, and at the end. */
function name(at, gain, step = BEAT / 2) {
  ['D5', 'E5', 'G5'].forEach((pitch, i) => { gong(at + i * step, note(pitch), gain * (i === 2 ? 1.15 : 0.9), [-0.25, 0.25, 0][i]); wood(at + i * step, note(pitch), gain * 0.8, 0); });
}

// A few notes of melody between the events, always out of the way of them.
for (const [at, pitch, long] of [[4.5, 'B4', 1.6], [5, 'D5', 1.6], [6, 'E5', 2], [8, 'C5', 1.6], [8.5, 'E5', 1.6], [9.5, 'D5', 1.8],
  [14.5, 'G5', 1.4], [15, 'E5', 1.4], [15.5, 'D5', 2], [16.5, 'E5', 1.4], [17, 'G5', 2], [18.5, 'F#5', 1.4], [19, 'A5', 2],
  [26.5, 'E5', 1.4], [27, 'G5', 1.4], [27.5, 'B5', 2], [30, 'A5', 1.4], [30.5, 'G5', 1.4], [31, 'E5', 2],
  [38.5, 'A5', 1.4], [39, 'F#5', 1.4], [39.5, 'D5', 1.8], [42, 'G5', 1.4], [42.5, 'E5', 1.4], [43, 'B4', 2]]) keys(at, note(pitch), 0.1, 0.1, long);

// ---- what is seen, heard ----
const RISING = ['G4', 'B4', 'D5', 'A4', 'B4', 'E5', 'D5', 'C5', 'E5', 'G5', 'B4', 'D5'];
LANDINGS.forEach(([kind, at], i) => {
  const pan = ((i * 5) % 7) / 7 - 0.43;
  if (kind === 'tent') { put(at, 0.36, 0); wood(at, note('G4'), 0.15); wood(at, note('G5'), 0.12); gong(at, note('D5'), 0.07); } else { put(at, 0.2, pan); wood(at, note(RISING[i]), 0.12, pan); }
});
air(CUES.intoPhone - 0.2, CUES.intoPhone + 1, 0.16, 300, 1300);
const PITCH = { kwarto: 'E5', bodega: 'D5', tent: 'G5', send: 'A5', tab: 'G5', lend: 'D5', bar: 'E5', returned: 'G5' };
for (const { id, at } of Object.values(TAPS)) { tap(at); wood(at, note(PITCH[id]), 0.075, 0, 0.5); }
name(CUES.hop, 0.1);
air(13.5, 14.5, 0.18, 350, 1700);
// The turntable: a small tick for every twelfth of the turn.
const [from, to] = CUES.drag;
for (let i = 1; i < 12; i++) { const at = from + (to - from) * Math.acos(1 - 2 * i / 12) / Math.PI; wood(at, note(['G5', 'A5', 'B5', 'D6'][i % 4]), 0.026, -0.4 + 0.8 * i / 12, 0.5); }
air(from, to, 0.05, 500, 1100, [-0.4, 0.4]);
air(CUES.toLeo[0], CUES.toLeo[1] + 0.05, 0.18, 350, 1500, [-0.2, 0.4]); put(CUES.toLeo[1], 0.16, 0.3); wood(CUES.toLeo[1], note('E5'), 0.09, 0.3);
// The request flies over and becomes the "1".
air(CUES.dot[0], CUES.dot[1], 0.13, 600, 2400, [0.4, -0.2]);
gong(CUES.dot[1], note('A5'), 0.1, -0.1); gong(CUES.dot[1] + 0.125, note('D6'), 0.075, 0.1);
['A4', 'B4', 'D5', 'E5'].forEach((pitch, i) => wood(CUES.fill[0] + 0.02 + i * 0.12, note(pitch), 0.075, -0.3 + i * 0.2));
gong(CUES.lentToast, note('D5'), 0.08, -0.1); gong(CUES.lentToast + 0.125, note('G5'), 0.08, 0.1);
air(CUES.loose - 0.2, CUES.loose + 0.9, 0.13, 300, 1100);
CUES.days.forEach((at, i) => { put(at, 0.16, 0); wood(at, note(['D5', 'E5', 'G5'][i]), 0.13); wood(at, note(['D4', 'E4', 'G4'][i]), 0.1); });
['E5', 'G5', 'B5'].forEach((pitch, i) => wood(CUES.split[0] + 0.4 + i * 0.125, note(pitch), 0.075, -0.4 + i * 0.4));
gong(CUES.returnedToast, note('D5'), 0.09, -0.1); gong(CUES.returnedToast + 0.125, note('G5'), 0.09, 0.1);
air(CUES.home[0], CUES.home[1], 0.18, 1500, 400); put(CUES.home[1], 0.34, 0); wood(CUES.home[1], note('G4'), 0.15); name(CUES.home[1] + 0.25, 0.075);
air(CUES.fold[0], CUES.fold[1] + 0.05, 0.17, 1600, 320); put(CUES.fold[1], 0.34, 0);
name(CUES.name, 0.15);
for (const [i, pitch] of ['G4', 'B4', 'D5', 'A5'].entries()) keys(CUES.tagline + i * 0.03, note(pitch), 0.075, -0.2 + i * 0.13, 3);
gong(CUES.tagline + 1.25, note('D6'), 0.035, 0.2); gong(CUES.tagline + 1.5, note('G6'), 0.028, -0.2);

// ---- the room around it: eight combs and four all-passes a side ----
for (const side of [0, 1]) {
  const input = wet[side];
  const output = new Float32Array(N);
  for (const base of [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116]) {
    const line = new Float32Array(Math.round((base + side * 23) * RATE / 44100));
    let [at, low] = [0, 0];
    for (let i = 0; i < N; i++) { const out = line[at]; low = out * 0.62 + low * 0.38; line[at] = input[i] + low * 0.83; output[i] += out * 0.125; at = (at + 1) % line.length; }
  }
  for (const base of [225, 556, 441, 341]) {
    const line = new Float32Array(Math.round((base + side * 23) * RATE / 44100));
    let at = 0;
    for (let i = 0; i < N; i++) { const held = line[at]; const x = output[i]; output[i] = held - x; line[at] = x + held * 0.5; at = (at + 1) % line.length; }
  }
  for (let i = 0; i < N; i++) dry[side][i] += output[i] * 0.9;
}

// ---- master ----
// Nothing under 32 Hz, and a last second that goes all the way to silence.
for (const channel of dry) {
  let [x1, y1] = [0, 0];
  const r = Math.exp(-TAU * 32 / RATE);
  for (let i = 0; i < N; i++) { const x = channel[i]; y1 = x - x1 + r * y1; x1 = x; const left = (N - i) / RATE; channel[i] = y1 * (left < 1.4 ? Math.max(0, (left - 0.1) / 1.3) ** 2 : 1); }
}
/** Loudness as in ITU-R BS.1770: two filters, blocks of 0.4 s, quiet blocks left out. */
function loudness(channels) {
  const filters = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]];
  const power = channels.map((channel) => {
    let data = channel;
    for (const [b0, b1, b2, a1, a2] of filters) { const out = new Float64Array(N); let [x1, x2, y1, y2] = [0, 0, 0, 0]; for (let i = 0; i < N; i++) { const x = data[i]; const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y; } data = out; }
    const sums = new Float64Array(N + 1); for (let i = 0; i < N; i++) sums[i + 1] = sums[i] + data[i] ** 2; return sums;
  });
  const [size, step] = [0.4 * RATE, 0.1 * RATE];
  const blocks = []; for (let i = 0; i + size <= N; i += step) blocks.push(power.reduce((sum, sums) => sum + (sums[i + size] - sums[i]) / size, 0));
  const level = (list) => -0.691 + 10 * Math.log10(list.reduce((a, b) => a + b, 0) / list.length);
  const heard = blocks.filter((block) => level([block]) > -70); const gate = level(heard) - 10;
  return level(heard.filter((block) => level([block]) > gate));
}
/** Holds every peak under the ceiling, turning down 5 ms before it and back up slowly. */
function limit(channels, ceiling) {
  const ahead = Math.round(0.005 * RATE);
  const need = new Float32Array(N);
  const near = (channel, i, p) => { const [a, b, c, d] = [channel[i - 1] ?? 0, channel[i], channel[i + 1] ?? 0, channel[i + 2] ?? 0]; return Math.abs(b + 0.5 * p * (c - a + p * (2 * a - 5 * b + 4 * c - d + p * (3 * (b - c) + d - a)))); };
  for (let i = 0; i < N; i++) need[i] = Math.min(1, ceiling / Math.max(1e-9, ...channels.flatMap((channel) => [0, 0.25, 0.5, 0.75].map((p) => near(channel, i, p)))));
  const held = new Float32Array(N); let gain = 1;
  for (let i = N - 1; i >= 0; i--) { gain = Math.min(need[i], gain + 1 / ahead); held[i] = gain; }
  gain = 1; const back = 1 - Math.exp(-1 / (0.12 * RATE));
  let reduced = 0;
  for (let i = 0; i < N; i++) { gain = Math.min(held[i], gain + (1 - gain) * back); reduced = Math.min(reduced, 20 * Math.log10(gain)); for (const channel of channels) channel[i] *= gain; }
  return reduced;
}
const CEILING = 10 ** (-1.8 / 20);
let reduced = 0;
for (let pass = 0; pass < 4; pass++) { const gain = 10 ** ((-14 - loudness(dry)) / 20); for (const channel of dry) for (let i = 0; i < N; i++) channel[i] *= gain; reduced = Math.min(reduced, limit(dry, CEILING)); }

const wav = Buffer.alloc(44 + N * 4);
wav.write('RIFF', 0); wav.writeUInt32LE(36 + N * 4, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22); wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const side of [0, 1]) wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, dry[side][i])) * 32767), 44 + i * 4 + side * 2);
const out = join(dirname(fileURLToPath(import.meta.url)), '../.work/patago.wav');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, wav);
console.log(`${out}: ${SECONDS} s, ${loudness(dry).toFixed(1)} LUFS, limiter at most ${reduced.toFixed(1)} dB`);
