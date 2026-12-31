/** The storyboard as data: STORYBOARD.md says the same in words. Times are in seconds. */
export const FPS = 30;

type Step = {
  /** Seconds after the scene starts. */
  at: number;
  /** A screen from shots.json, or a loose piece. */
  shot?: string;
  piece?: string;
  /** The mark in that screen that is tapped, and when, in seconds after the scene starts. */
  tap?: { mark: string; at: number };
  /** A second phone, wide film only. */
  beside?: string;
};
export type Scene = { id: string; seconds: number; words: string; steps: Step[] };

export const SCENES: Scene[] = [
  { id: 'tago', seconds: 4.5, words: 'Tinago mo para ’di mawala.', steps: [{ at: 0, piece: 'room-empty' }, { at: 1.2, piece: 'room-full' }] },
  { id: 'hanap', seconds: 5, words: 'Wala sa aparador. Wala rin sa kwarto.', steps: [{ at: 0, shot: 'home-aparador', tap: { mark: 'label-kwarto', at: 2.4 } }, { at: 2.6, shot: 'home-kwarto' }] },
  { id: 'ayun', seconds: 4, words: 'Ayun, nasa bodega lang pala!', steps: [{ at: 0, shot: 'home-kwarto', tap: { mark: 'label-bodega', at: 0.6 } }, { at: 0.8, shot: 'home-bodega', tap: { mark: 'thing-tent', at: 3.6 } }] },
  { id: 'ikot', seconds: 5.5, words: 'Buo pa naman.', steps: [{ at: 0, shot: 'tent' }, { at: 3.2, shot: 'tent-turned' }] },
  { id: 'hiram', seconds: 5.5, words: 'Hihiramin daw ni Leo.', steps: [{ at: 0, shot: 'leo-ask', beside: 'home-bodega', tap: { mark: 'send', at: 2.4 } }, { at: 2.8, shot: 'home-asked', beside: 'leo-asked', tap: { mark: 'tab-borrowing', at: 5.1 } }] },
  { id: 'sige', seconds: 5, words: 'Sige, basta ibalik mo, ha?', steps: [{ at: 0, shot: 'borrow-asked', tap: { mark: 'lend', at: 2.6 } }, { at: 2.8, shot: 'borrow-lent-toast' }] },
  { id: 'araw', seconds: 6, words: 'Sa Lunes pa ang balik.', steps: [{ at: 0, shot: 'borrow-fri' }, { at: 1.5, shot: 'borrow-sat' }, { at: 2.7, shot: 'borrow-sun' }, { at: 3.9, shot: 'borrow-mon', tap: { mark: 'bar', at: 5.6 } }] },
  { id: 'balik', seconds: 5.5, words: 'Uy, binalik nga!', steps: [{ at: 0, shot: 'loan-mon', tap: { mark: 'returned', at: 2.2 } }, { at: 2.4, shot: 'tent-returned-toast' }] },
  { id: 'taguan', seconds: 4.5, words: 'Balik sa taguan.', steps: [{ at: 0, shot: 'home-away' }, { at: 1.4, shot: 'home-back' }] },
  { id: 'patago', seconds: 4.5, words: 'Itago mo lang. Mahahanap mo agad.', steps: [] },
];

export const frames = (seconds: number) => Math.round(seconds * FPS);
export const TOTAL = SCENES.reduce((sum, scene) => sum + frames(scene.seconds), 0);
if (TOTAL > 60 * FPS) throw new Error('The film is longer than 60 seconds');
