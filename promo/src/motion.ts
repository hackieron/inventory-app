import { Easing, spring } from 'remotion';
import { FPS } from './scenes';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Slow to start, long and soft to stop: every camera move and everything that travels. */
const GLIDE = Easing.bezier(0.55, 0, 0.12, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const mix = (from: number, to: number, p: number) => from + (to - from) * p;
/** 0 to 1 between two times. */
export const linear = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
export const glide = (t: number, from: number, to: number) => GLIDE(linear(t, from, to));
export const arrive = (t: number, from: number, to: number) => OUT(linear(t, from, to));
/** In and out again: 1 between the two middle times. */
export const between = (t: number, a: number, b: number, c: number, d: number) => Math.min(linear(t, a, b), 1 - linear(t, c, d));
/** A soft spring that starts at `at`, with a little life when `damping` is low. */
export const settle = (t: number, at: number, damping = 15, stiffness = 150) =>
  t <= at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.8 } });
/** How far something is pressed in, around a tap: quick down, soft up. */
export const pressed = (t: number, at: number) => Math.min(linear(t, at - 0.1, at), 1 - arrive(t, at + 0.06, at + 0.4));

export type Rect = { x: number; y: number; width: number; height: number };
export const mixRect = (a: Rect, b: Rect, p: number): Rect => ({
  x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), width: mix(a.width, b.width, p), height: mix(a.height, b.height, p),
});

/** Where the camera looks: the point (x, y) of the world stands at (ax, ay) on the picture, `k` times its size. */
export type View = { x: number; y: number; k: number; ax: number; ay: number };
export type Move = { from: number; to: number; view: View };
export function camera(t: number, first: View, moves: Move[]): View {
  let view = first;
  for (const move of moves) {
    if (t <= move.from) break;
    const p = glide(t, move.from, move.to);
    // The size changes by equal steps to the eye, so it is mixed as a power.
    const k = view.k * (move.view.k / view.k) ** p;
    // Straight on the picture, whatever the size does.
    const q = Math.abs(move.view.k - view.k) < 1e-6 ? p : (1 / view.k - 1 / k) / (1 / view.k - 1 / move.view.k);
    view = { x: mix(view.x, move.view.x, q), y: mix(view.y, move.view.y, q), k, ax: mix(view.ax, move.view.ax, p), ay: mix(view.ay, move.view.ay, p) };
  }
  return view;
}
