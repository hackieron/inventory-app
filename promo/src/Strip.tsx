/** The strip of days, loose from its phone. The dates slide under a "today" that stays where it is. */
import type { ReactNode } from 'react';
import { mark, C, FULL, Loose, pieces } from './parts';
import { arrive, glide, linear, mix, type Rect } from './motion';
import { CUES } from './scenes';

const DAYS = ['fri', 'sat', 'sun', 'mon'];
const COLUMN = 40.75;
const FIRST = 32;
const LAST = FIRST + COLUMN * 8;
const TODAY = FIRST + COLUMN * 4;
const CARD = pieces['strip-fri'].on;

const Slice = ({ from, to, children }: { from: number; to: number; children: ReactNode }) =>
  to <= from ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: FULL.width, height: FULL.height, clipPath: `inset(${CARD.y + 4}px ${FULL.width - to}px ${FULL.height - CARD.y - CARD.height + 4}px ${from}px)` }}>{children}</div>;

export const Strip = ({ t }: { t: number }) => {
  const step = CUES.days.reduce((sum, at) => sum + glide(t, at - 0.35, at + 0.45), 0);
  const day = Math.min(DAYS.length - 2, Math.floor(step));
  const p = step - day;
  const before = <Loose name={`strip-${DAYS[day]}`} style={{ transform: `translateX(${-COLUMN * p}px)` }} />;
  const after = <Loose name={`strip-${DAYS[day + 1]}`} style={{ transform: `translateX(${COLUMN * (1 - p)}px)` }} />;
  // Both pictures show the same dates at the same place while they slide; they only differ in which one is lime.
  // Each is shown where it is right, so the lime stays in today's column and the dates pass through it.
  const edge = TODAY + COLUMN * (1 - p);
  // Dates come and go at the card's edges softly, not cut through.
  const thin = `linear-gradient(to right, transparent ${FIRST - 6}px, #000 ${FIRST + 6}px, #000 ${LAST}px, transparent ${LAST + 9}px)`;
  return (
    <>
      <Loose name="strip-fri" />
      <div style={{ position: 'absolute', left: CARD.x + 3, top: CARD.y + 6, width: CARD.width - 6, height: CARD.height - 12, borderRadius: 14, background: C.surface }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: FULL.width, height: FULL.height, maskImage: step > 0 ? thin : undefined }}>
      {/* a little past the last column, so the bar underneath does not show at its edge */}
      <Slice from={FIRST} to={LAST + 9}>{after}</Slice>
      <Slice from={FIRST} to={FIRST + COLUMN * (1 - p) + 0.4}>{before}</Slice>
      <Slice from={TODAY} to={edge}>{before}</Slice>
      <Slice from={TODAY + COLUMN} to={edge + COLUMN}>{before}</Slice>
      </div>
    </>
  );
};

const LOAN = pieces['loan-mon'].on;
const BAR = mark('borrow-mon', 'bar');
/** The three blocks inside the loan card of loan-mon. */
const BLOCKS: Rect[] = [36, 143.75, 250.75].map((x, i) => ({ x, y: 507.9, width: [102.9, 102.4, 103.4][i], height: 10 }));

/**
 * The same card, from the strip (at its place in borrow-mon) to the loan (at its place in loan-mon). It is drawn around
 * the loan's middle; the film moves the camera by the same distance at the moment the strip is swapped for this.
 */
export const StripToLoan = ({ t }: { t: number }) => {
  const [from, to] = CUES.split;
  const p = glide(t, from, to);
  const height = mix(CARD.height, LOAN.height, p);
  const middle = LOAN.y + LOAN.height / 2;
  const shift = middle - (CARD.y + CARD.height / 2);
  const out = linear(t, from, from + 0.22);
  const into = arrive(t, from + 0.35, to + 0.1);
  return (
    <>
      <div style={{ position: 'absolute', left: CARD.x, top: middle - height / 2, width: CARD.width, height, borderRadius: 18, background: C.surface }} />
      {/* the dates leave */}
      <div style={{ position: 'absolute', left: 0, top: shift, width: FULL.width, height: FULL.height, opacity: 1 - out, transform: `translateY(${-14 * out}px)`, clipPath: `inset(${CARD.y + 4}px 20px ${FULL.height - BAR.y + 1}px 20px)` }}>
        <Loose name="strip-mon" />
      </div>
      {/* the words of the loan come */}
      {into > 0 && [[LOAN.y + 4, 503], [522, LOAN.y + LOAN.height - 4]].map(([top, bottom]) => (
        <div key={top} style={{ position: 'absolute', left: 0, top: 0, width: FULL.width, height: FULL.height, opacity: into, transform: `translateY(${12 * (1 - into)}px)`, clipPath: `inset(${top}px 20px ${FULL.height - bottom}px 20px)` }}>
          <Loose name="loan-mon" />
        </div>
      ))}
      {/* the bar becomes the blocks */}
      {BLOCKS.map((block, i) => {
        const third = BAR.width / 3;
        const left = mix(BAR.x + third * i, block.x, p);
        const width = mix(third + (i < 2 ? 0.3 : 0), block.width, p);
        const top = mix(BAR.y + shift, block.y, p);
        const tall = mix(BAR.height, block.height, p);
        const outer = mix(9, 3, p);
        const inner = mix(0, 3, linear(p, 0.02, 0.2));
        const [a, b] = [i === 0 ? outer : inner, i === 2 ? outer : inner];
        return <div key={block.x} style={{ position: 'absolute', left, top, width, height: tall, borderRadius: `${a}px ${b}px ${b}px ${a}px`, background: C.lime }} />;
      })}
      <div style={{ position: 'absolute', left: 0, top: shift, width: FULL.width, height: FULL.height, opacity: 1 - linear(t, from, from + 0.13), transform: `translateY(${mix(0, BLOCKS[0].y - BAR.y - shift - 13, p)}px)`, clipPath: `inset(${BAR.y}px ${FULL.width - BAR.x - BAR.width}px ${FULL.height - BAR.y - BAR.height}px ${BAR.x}px round 9px)` }}>
        <Loose name="strip-mon" />
      </div>
    </>
  );
};
/** How far apart the two cards' middles are on their screens. */
export const CARD_SHIFT = LOAN.y + LOAN.height / 2 - (CARD.y + CARD.height / 2);
