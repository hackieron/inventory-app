/** The pieces the film is made of: the phone, the real screens and their parts, the room, the tent, the finger, the words. */
import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import data from './shots.json';
import { arrive, linear, mix, pressed, settle, type Rect } from './motion';

/** The app's own dark colours (frontend/src/constants/theme.ts). */
export const C = { bg: '#121212', surface: '#1E1E1E', tile: '#2E2E2E', text: '#F5F5F5', muted: '#A8A8A8', lime: '#C6FF00', onLime: '#121212' };
export const PHONE = data.phone;
export const FULL: Rect = { x: 0, y: 0, width: PHONE.width, height: PHONE.height };
const BEZEL = 10;
const CORNER = 48;

type Piece = { width: number; height: number; box: Rect; on: Rect; files: { dark: string } };
export const shots = data.shots as unknown as Record<string, { file: string; marks: Record<string, Rect> }>;
export const pieces = data.pieces as unknown as Record<string, Piece>;
export const mark = (shot: string, name: string): Rect => {
  const found = shots[shot]?.marks[name];
  if (!found) throw new Error(`No ${name} in ${shot}`);
  return found;
};
const box = (rect: Rect): CSSProperties => ({ position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height });

/** One screen, or only the part of it inside `clip`, at its own place. */
export const Shot = ({ name, clip, round = 0, style }: { name: string; clip?: Rect; round?: number; style?: CSSProperties }) => (
  <Img
    src={staticFile(shots[name].file)}
    style={{
      ...box(FULL),
      clipPath: clip && `inset(${clip.y}px ${FULL.width - clip.x - clip.width}px ${FULL.height - clip.y - clip.height}px ${clip.x}px round ${round}px)`,
      transformOrigin: clip ? `${clip.x + clip.width / 2}px ${clip.y + clip.height / 2}px` : undefined,
      ...style,
    }}
  />
);

/** A loose piece where it was on its screen. */
export const Loose = ({ name, style }: { name: string; style?: CSSProperties }) => {
  const piece = pieces[name];
  return (
    <Img
      src={staticFile(piece.files.dark)}
      style={{ ...box({ x: piece.on.x - piece.box.x, y: piece.on.y - piece.box.y, width: piece.width, height: piece.height }), transformOrigin: `${piece.box.x + piece.box.width / 2}px ${piece.box.y + piece.box.height / 2}px`, ...style }}
    />
  );
};

/** A button of a screen going in under the finger: its own picture, a little smaller, on the colour behind it. */
export const Pressed = ({ shot, name, t, at, behind, round = 14 }: { shot: string; name: string; t: number; at: number; behind: string; round?: number }) => {
  const down = pressed(t, at);
  const rect = mark(shot, name);
  if (down <= 0) return null;
  return (
    <>
      <div style={{ ...box({ x: rect.x - 1, y: rect.y - 1, width: rect.width + 2, height: rect.height + 2 }), background: behind }} />
      <Shot name={shot} clip={rect} round={round} style={{ transform: `scale(${1 - 0.05 * down})`, filter: `brightness(${1 - 0.1 * down})` }} />
    </>
  );
};

/** A screen that opens out of a part of the one before: a window that grows from `from` to the whole phone. */
export const Grow = ({ from, p, children }: { from: Rect; p: number; children: ReactNode }) => {
  if (p <= 0) return null;
  if (p >= 1) return <>{children}</>;
  const at = (a: number, b: number) => mix(a, b, p);
  return (
    <div style={{ ...box(FULL), opacity: linear(p, 0, 0.28), clipPath: `inset(${at(from.y, 0)}px ${at(FULL.width - from.x - from.width, 0)}px ${at(FULL.height - from.y - from.height, 0)}px ${at(from.x, 0)}px round ${at(14, CORNER - BEZEL)}px)` }}>
      {children}
    </div>
  );
};

/** A plain modern phone, drawn around its screen. The clock and the home line are what the captures leave room for. */
export const Phone = ({ x, clock, opacity = 1, children }: { x: number; clock: string; opacity?: number; children: ReactNode }) => (
  <div style={{ position: 'absolute', left: x, top: 0, width: FULL.width, height: FULL.height, opacity }}>
    {[168, 226].map((y) => <div key={y} style={{ position: 'absolute', left: -BEZEL - 3, top: y, width: 4, height: 44, borderRadius: 2, background: '#4A4A4A' }} />)}
    <div style={{ position: 'absolute', left: FULL.width + BEZEL - 1, top: 196, width: 4, height: 70, borderRadius: 2, background: '#4A4A4A' }} />
    <div style={{ position: 'absolute', inset: -BEZEL, borderRadius: CORNER + BEZEL - 6, background: '#050505', boxShadow: 'inset 0 0 0 1.6px #6A6A6A, inset 0 0 0 3.2px #262626' }} />
    <div style={{ ...box(FULL), borderRadius: CORNER - 6, overflow: 'hidden', background: C.bg }}>{children}</div>
    <Bars clock={clock} />
  </div>
);

const Bars = ({ clock }: { clock: string }) => (
  <>
    <div style={{ position: 'absolute', left: 34, top: 15, fontFamily: 'Sora', fontWeight: 600, fontSize: 15, lineHeight: '20px', letterSpacing: '-0.01em', color: C.text }}>{clock}</div>
    <div style={{ position: 'absolute', left: FULL.width / 2 - 6, top: 18, width: 12, height: 12, borderRadius: 6, background: '#000', boxShadow: '0 0 0 1px #242424' }} />
    <svg width={52} height={14} viewBox="0 0 52 14" style={{ position: 'absolute', left: 306, top: 18 }}>
      {[4, 6.5, 9, 11.5].map((height, i) => <rect key={height} x={i * 4.6} y={12.5 - height} width={3} height={height} rx={1} fill={C.text} />)}
      <rect x={25.6} y={1.6} width={21} height={10.4} rx={3.2} fill="none" stroke={C.text} strokeOpacity={0.5} strokeWidth={1.1} />
      <rect x={27.4} y={3.4} width={14} height={6.8} rx={1.7} fill={C.text} />
      <rect x={47.8} y={4.9} width={1.6} height={3.8} rx={0.8} fill={C.text} fillOpacity={0.5} />
    </svg>
    <div style={{ position: 'absolute', left: FULL.width / 2 - 67, top: FULL.height - 13, width: 134, height: 5, borderRadius: 3, background: C.text }} />
  </>
);

const ROOM = pieces['room-empty'].on;
/** From the back of the room to the front, so what stands in front is drawn last. */
const THINGS = Object.entries(shots['home-aparador'].marks).filter(([name]) => name.startsWith('thing-')).map(([name, rect]) => ({ kind: name.slice(6), rect }));
export const TENT_HOME = mark('home-bodega', 'thing-tent');
export type Place = 'aparador' | 'kwarto' | 'bodega';

/** The room of the Items screen, built from its own parts so that things can drop, hop and leave. */
export const Room = ({ landed, tent, hop = 0, chosen, labels = 1, press, bare }: {
  /** When each thing lands; left out when all are there. */
  landed?: (kind: string) => { y: number; opacity: number; squash: number } | null;
  /** How solid the tent is. The app shows a thing that is away at 0.32. */
  tent: number;
  hop?: number;
  /** How much each label is the chosen one, 0 to 1. */
  chosen?: Record<Place, number>;
  labels?: number;
  press?: Partial<Record<Place, number>>;
  /** Only the labels, when the room itself has left the phone. */
  bare?: boolean;
}) => (
  <>
    {!bare && <>
    <Img src={staticFile(pieces['room-empty'].files.dark)} style={box({ ...ROOM, width: pieces['room-empty'].width, height: pieces['room-empty'].height })} />
    {THINGS.map(({ kind, rect }) => {
      const state = landed ? landed(kind) : { y: 0, opacity: 1, squash: 0 };
      if (!state) return null;
      const isTent = kind === 'tent';
      const opacity = state.opacity * (isTent ? tent : 1);
      if (opacity <= 0) return null;
      return (
        <Img
          key={kind}
          src={staticFile(`objects/room/${kind}.webp`)}
          style={{ ...box(rect), opacity, transformOrigin: '50% 74%', transform: `translateY(${state.y - (isTent ? hop : 0)}px) scale(${1 + state.squash * 0.5}, ${1 - state.squash})` }}
        />
      );
    })}
    </>}
    {chosen && labels > 0 && (['aparador', 'kwarto', 'bodega'] as const).map((place) => {
      const style: CSSProperties = { opacity: Math.min(1, labels * 1.6), transform: `scale(${mix(0.7, 1, labels) * (1 - 0.07 * (press?.[place] ?? 0))})` };
      return (
        <div key={place}>
          {chosen[place] < 1 && <Loose name={`label-${place}`} style={style} />}
          {chosen[place] > 0 && <Loose name={`label-${place}-on`} style={{ ...style, opacity: Number(style.opacity) * chosen[place] }} />}
        </div>
      );
    })}
  </>
);

const pad = (value: number) => String(value).padStart(3, '0');
/** The tent on the turntable: `turn` in full turns, and `rise` from its look in the room (0) to its look on the page (1). */
export const Tent = ({ rect, turn = 0, rise = 1, style }: { rect: Rect; turn?: number; rise?: number; style?: CSSProperties }) => {
  const count = data.turns.count;
  const src = rise < 1 ? `${data.rise.folder}/${pad(Math.round(rise * data.rise.last))}.webp` : `${data.turns.folder}/${pad(((Math.round(turn * count) % count) + count) % count)}.webp`;
  return <Img src={staticFile(src)} style={{ ...box(rect), ...style }} />;
};

/** The fingertip, in pixels of the picture so it stays the same size however close the camera is. */
export const Finger = ({ x, y, size, down, opacity, ripple }: { x: number; y: number; size: number; down: number; opacity: number; ripple: number }) => (
  <>
    {ripple > 0 && ripple < 1 && (
      <div style={{ position: 'absolute', left: x - size * 1.3, top: y - size * 1.3, width: size * 2.6, height: size * 2.6, borderRadius: '50%', boxSizing: 'border-box', border: `${size * 0.06}px solid #fff`, boxShadow: '0 0 0 1.5px rgba(0,0,0,0.3)', transform: `scale(${mix(0.32, 1, arrive(ripple, 0, 1))})`, opacity: 1 - ripple }} />
    )}
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', border: `${size * 0.07}px solid #fff`, background: `rgba(${down > 0.5 ? '255,255,255,0.75' : '225,225,225,0.55'})`, boxShadow: '0 0 0 1.5px rgba(0,0,0,0.35), 0 4px 14px rgba(0,0,0,0.35)', transform: `scale(${1 - 0.22 * down})`, opacity }} />
  </>
);

/** One line of words: it rises into its own row, and rises out of it. */
export const Words = ({ t, lines, size, from, until, align, color = C.text, weight = 700 }: { t: number; lines: string[]; size: number; from: number; until: number; align: 'left' | 'center'; color?: string; weight?: number }) => (
  <>
    {lines.map((line, i) => {
      const enter = arrive(t, from + i * 0.09, from + i * 0.09 + 0.7);
      const leave = linear(t, until - 0.35 + i * 0.04, until - 0.05 + i * 0.04) ** 2;
      return (
        <div key={line} style={{ overflow: 'hidden', height: size * 1.24, marginTop: i ? -size * 0.1 : 0, textAlign: align }}>
          <div style={{ fontFamily: 'Sora', fontWeight: weight, fontSize: size, lineHeight: `${size * 1.24}px`, letterSpacing: '-0.035em', color, whiteSpace: 'nowrap', transform: `translateY(${(1 - enter) * 108 - leave * 108}%)` }}>{line}</div>
        </div>
      );
    })}
  </>
);

/** A note that drops in from the top of the screen, and goes back up. */
export const Toast = ({ name, t, at, until }: { name: string; t: number; at: number; until: number }) => {
  const p = settle(t, at - 0.12, 16, 170);
  const out = linear(t, until, until + 0.3) ** 2;
  if (p <= 0 || out >= 1) return null;
  return <Loose name={name} style={{ transform: `translateY(${(1 - p) * -130 - out * 130}px)` }} />;
};
