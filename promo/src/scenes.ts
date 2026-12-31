/**
 * The storyboard as data: STORYBOARD.md says the same in words. Every time is in seconds from the start of the film.
 * The music is 120 beats a minute, so a beat is 0.5 s and a bar 2 s; scenes start on a bar and taps land on a beat.
 * The film (src/) and the sound (sound/make.mjs) both read this file, so they cannot drift apart.
 */
export const FPS = 30;
export const SECONDS = 53;
export const TOTAL = SECONDS * FPS;
if (TOTAL > 60 * FPS) throw new Error('The film is longer than 60 seconds');

export type Line = { at: number; wide: string[]; tall: string[] };
export type Scene = { id: string; at: number; until: number; lines: Line[] };

/** `at` and `until` are the scene; each group of words has its own start and leaves with the scene. */
export const SCENES: Scene[] = [
  { id: 'tago', at: 0, until: 4, lines: [{ at: 0.25, wide: ['Tinago mo', 'para ’di', 'mawala.'], tall: ['Tinago mo', 'para ’di mawala.'] }] },
  { id: 'hanap', at: 4, until: 10, lines: [
    { at: 4.75, wide: ['Wala sa', 'aparador.'], tall: ['Wala sa aparador.'] },
    { at: 7.25, wide: ['Wala rin', 'sa kwarto.'], tall: ['Wala rin sa kwarto.'] },
  ] },
  { id: 'ayun', at: 10, until: 14, lines: [{ at: 11, wide: ['Ayun, nasa', 'bodega', 'lang pala!'], tall: ['Ayun, nasa bodega', 'lang pala!'] }] },
  { id: 'ikot', at: 14, until: 20, lines: [{ at: 14.75, wide: ['Buo', 'pa naman.'], tall: ['Buo pa naman.'] }] },
  { id: 'hiram', at: 20, until: 26, lines: [{ at: 20.5, wide: ['Hihiramin', 'daw', 'ni Leo.'], tall: ['Hihiramin', 'daw ni Leo.'] }] },
  { id: 'sige', at: 26, until: 32, lines: [{ at: 26.5, wide: ['Sige,', 'basta ibalik', 'mo, ha?'], tall: ['Sige, basta', 'ibalik mo, ha?'] }] },
  { id: 'araw', at: 32, until: 38, lines: [{ at: 32.25, wide: ['Sa Lunes pa', 'ang balik.'], tall: ['Sa Lunes pa', 'ang balik.'] }] },
  { id: 'balik', at: 38, until: 44, lines: [{ at: 38.75, wide: ['Uy,', 'binalik nga!'], tall: ['Uy, binalik nga!'] }] },
  { id: 'taguan', at: 44, until: 47, lines: [{ at: 44.25, wide: ['Balik sa', 'taguan.'], tall: ['Balik sa taguan.'] }] },
  { id: 'patago', at: 47, until: 53, lines: [] },
];

/** The fingertip: which part of which screen, and when it presses. `phone` is whose phone it is. */
export type Tap = { id: string; at: number; shot: string; mark: string; phone: 'mara' | 'leo' };
export const TAPS = {
  kwarto: { id: 'kwarto', at: 7, shot: 'home-aparador', mark: 'label-kwarto', phone: 'mara' },
  bodega: { id: 'bodega', at: 10.5, shot: 'home-kwarto', mark: 'label-bodega', phone: 'mara' },
  tent: { id: 'tent', at: 13.5, shot: 'home-bodega', mark: 'thing-tent', phone: 'mara' },
  send: { id: 'send', at: 22.5, shot: 'leo-ask', mark: 'send', phone: 'leo' },
  tab: { id: 'tab', at: 25.5, shot: 'home-asked', mark: 'tab-borrowing', phone: 'mara' },
  lend: { id: 'lend', at: 29, shot: 'borrow-asked', mark: 'lend', phone: 'mara' },
  bar: { id: 'bar', at: 37, shot: 'borrow-mon', mark: 'bar', phone: 'mara' },
  returned: { id: 'returned', at: 40.5, shot: 'loan-mon', mark: 'returned', phone: 'mara' },
} satisfies Record<string, Tap>;

/** The things of the room and when each lands. The tent is last. */
export const LANDINGS: [string, number][] = [
  ['camera', 0.5], ['laptop', 0.75], ['toolbox', 1], ['headphones', 1.25], ['guitar', 1.375], ['bottle', 1.5], ['drill', 1.75],
  ['books', 2], ['projector', 2.125], ['backpack', 2.25], ['controller', 2.5], ['box', 2.625], ['tent', 3],
];

/** Everything else that has a sound or that two parts of the film share. */
export const CUES = {
  /** The room goes into the phone. */
  intoPhone: 4,
  /** The tent hops when Bodega is chosen. */
  hop: 10.75,
  /** The finger turns the tent, down to up. */
  drag: [15.25, 18.25],
  /** The tent leaves for Leo's phone and arrives. */
  toLeo: [19.5, 20.5],
  /** The lime dot leaves the button, and lands as the "1". */
  dot: [22.65, 23.5],
  /** The dashed bar fills. */
  fill: [29.1, 29.6],
  lentToast: 29.5,
  /** The strip leaves the phone. */
  loose: 31.5,
  /** The day becomes Saturday, Sunday, Monday. */
  days: [33, 34, 35],
  /** The bar splits into the blocks. */
  split: [37.1, 37.9],
  returnedToast: 41,
  /** The tent leaves the page and lands in the room. */
  home: [43.5, 44.5],
  /** The room folds into the box. */
  fold: [46.25, 48],
  name: 48,
  tagline: 48.75,
} as const;
