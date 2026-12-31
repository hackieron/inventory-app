/**
 * The Patago film. One world, one camera, no cuts: Mara's phone stands at 0 and Leo's beside it, measured in the phone's
 * own points, and everything in it is worked out from the time. STORYBOARD.md tells the story; scenes.ts has the times.
 */
import type { CSSProperties } from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CARD_SHIFT, Strip, StripToLoan } from './Strip';
import { arrive, between, camera, glide, linear, mix, mixRect, pressed, settle, type Move, type Rect, type View } from './motion';
import { C, FULL, Finger, Grow, Loose, PHONE, Phone, Pressed, Room, Shot, TENT_HOME, Tent, Toast, Words, mark } from './parts';
import { CUES, FPS, LANDINGS, SCENES, TAPS, type Tap } from './scenes';

const fonts = delayRender('Sora');
Promise.all([[600, '600SemiBold'], [700, '700Bold'], [800, '800ExtraBold']].map(async ([weight, name]) => {
  const face = new FontFace('Sora', `url(${staticFile(`fonts/Sora_${name}.ttf`)})`, { weight: String(weight) });
  document.fonts.add(await face.load());
})).then(() => continueRender(fonts));

/** Leo's phone, beside Mara's. */
const LEO = PHONE.width + 54;
const STAGE = mark('tent', 'object');
/** The tent on Leo's sheet: the square of the turntable picture that puts it over the one in the screen. */
const LEO_TENT: Rect = { x: 19.3, y: 413, width: 98.9, height: 98.9 };
/** The "1" on the tab bar. */
const BADGE = { x: 163.8, y: 776, r: 9.4 };
const SHEET_TOP = 337;
const asked = mark('borrow-asked', 'request');
const loan = mark('loan-mon', 'loan');

type Shape = { first: View; moves: Move[]; words: { left: number; width: number; top: number; bottom: number; size: number; align: 'left' | 'center' }; icon: { x: number; y: number; size: number }; name: { size: number; top: number }; tagline: { size: number; top: number }; finger: number };
const jump = (at: number, view: View): Move => ({ from: at - 0.001, to: at, view });

function shapes(wide: boolean): Shape {
  if (wide) {
    const at = (x: number, y: number, k: number, ax = 1362, ay = 540): View => ({ x, y, k, ax, ay });
    return {
      first: at(195, 318, 2.72),
      moves: [
        { from: 0, to: 4, view: at(195, 317, 2.8) },
        { from: 3.8, to: 5.2, view: at(195, 262, 2.02) },
        { from: 5.3, to: 6.7, view: at(180, 262, 2.6) },
        { from: 7.15, to: 8.4, view: at(214, 296, 2.6) },
        { from: 8.9, to: 10.3, view: at(182, 322, 2.6) },
        { from: 10.9, to: 12.4, view: at(178, 326, 2.68) },
        { from: 13.5, to: 14.7, view: at(195, 218, 2.32) },
        { from: 19.45, to: 20.7, view: at(417, 514, 1.46, 1262) },
        { from: 23.35, to: 24.6, view: at(195, 640, 2.3) },
        { from: 25.6, to: 26.8, view: at(195, 268, 2.45) },
        { from: 29.6, to: 31, view: at(195, 205, 2.6) },
        { from: 31.2, to: 32.5, view: at(195, 171.5, 3.02) },
        jump(37.02, at(195, 171.5 + CARD_SHIFT, 3.02)),
        { from: 37.6, to: 39, view: at(195, 652, 2.3) },
        { from: 40.55, to: 41.7, view: at(195, 212, 2.32) },
        { from: 43.4, to: 44.7, view: at(180, 322, 2.6) },
      ],
      words: { left: 112, width: 680, top: 0, bottom: 1080, size: 94, align: 'left' },
      icon: { x: 960, y: 330, size: 270 },
      name: { size: 176, top: 505 },
      tagline: { size: 56, top: 745 },
      finger: 62,
    };
  }
  const at = (x: number, y: number, k: number, ax = 540, ay = 1050): View => ({ x, y, k, ax, ay });
  return {
    first: at(195, 318, 2.6, 540, 1010),
    moves: [
      { from: 0, to: 4, view: at(195, 317, 2.72, 540, 1010) },
      { from: 3.8, to: 5.2, view: at(195, 204, 2.16) },
      { from: 5.3, to: 6.7, view: at(205, 236, 2.95, 540, 1000) },
      { from: 7.15, to: 8.4, view: at(258, 296, 3.1, 540, 1000) },
      { from: 8.9, to: 10.3, view: at(150, 344, 3.1, 540, 1000) },
      { from: 10.9, to: 12.4, view: at(134, 326, 3.3, 540, 1000) },
      { from: 13.5, to: 14.7, view: at(195, 183, 2.42) },
      { from: 19.45, to: 20.7, view: at(LEO + 195, 610, 2.36) },
      { from: 22.6, to: 23.9, view: at(195, 640, 2.36) },
      { from: 25.6, to: 26.8, view: at(195, 192, 2.32) },
      { from: 29.6, to: 31, view: at(195, 160, 2.5, 540, 1000) },
      { from: 31.2, to: 32.5, view: at(195, 171.5, 2.86, 540, 980) },
      jump(37.02, at(195, 171.5 + CARD_SHIFT, 2.86, 540, 980)),
      { from: 37.6, to: 39, view: at(195, 640, 2.36) },
      { from: 40.55, to: 41.7, view: at(195, 183, 2.42) },
      { from: 43.4, to: 44.7, view: at(150, 326, 3.0, 540, 1000) },
    ],
    words: { left: 40, width: 1000, top: 250, bottom: 500, size: 92, align: 'center' },
    icon: { x: 540, y: 720, size: 330 },
    name: { size: 210, top: 930 },
    tagline: { size: 72, top: 1225 },
    finger: 80,
  };
}

const onWorld = (tap: Tap) => {
  const rect = mark(tap.shot, tap.mark);
  // The tent is tapped on its cloth, where the capture tapped it.
  const y = tap.mark === 'thing-tent' ? rect.y + rect.height * 0.7365 - 20 : rect.y + rect.height / 2;
  return { x: rect.x + rect.width / 2 + (tap.phone === 'leo' ? LEO : 0), y };
};

/** A thing falls the last bit of the way, lands on its beat and gives a little. */
const landing = (t: number) => (kind: string) => {
  const at = LANDINGS.find(([name]) => name === kind)![1];
  if (t < at - 0.22) return null;
  const fall = linear(t, at - 0.22, at);
  const high = kind === 'tent' ? 74 : 46;
  return { y: -high * (1 - fall * fall), opacity: linear(t, at - 0.22, at - 0.1), squash: t < at ? 0 : 0.13 * Math.exp(-(t - at) * 11) * Math.cos((t - at) * 21) };
};

const hop = (t: number) => {
  const p = linear(t, CUES.hop, CUES.hop + 0.36);
  const again = linear(t, CUES.hop + 0.36, CUES.hop + 0.58);
  return 15 * 4 * p * (1 - p) + 4 * 4 * again * (1 - again);
};

/** The labels come once the room is in the phone. */
const labelsIn = (t: number) => settle(t, 4.45, 14, 160);

const LIST: Rect = { x: 0, y: 467.5, width: 390, height: 289.5 };
const TABS: Rect = { x: 0, y: 757, width: 390, height: 87 };
const HEAD: Rect = { x: 0, y: 0, width: 390, height: 165 };

/** The Items screen, with its room built from parts. */
const Home = ({ t }: { t: number }) => {
  const [aparador, kwarto] = [1 - linear(t, 7, 7.16), Math.min(linear(t, 7, 7.16), 1 - linear(t, 10.5, 10.66))];
  const bodega = linear(t, 10.5, 10.66);
  const [head, list, tabs, labels] = [arrive(t, 4, 5), arrive(t, 4.2, 5.2), arrive(t, 4.1, 5), labelsIn(t)];
  const away = t > 30;
  const tent = away ? (t >= CUES.home[1] ? 1 : 0.32) : t < TAPS.tent.at ? 1 : linear(t, CUES.toLeo[0] + 0.35, CUES.toLeo[0] + 0.7);
  const show = (name: string, opacity: number) => opacity > 0 && (
    <Shot key={name} name={name} clip={LIST} style={{ opacity: opacity * list, transform: `translateY(${(1 - list) * 90}px)` }} />
  );
  return (
    <>
      <Shot name="home-aparador" clip={HEAD} style={{ opacity: head, transform: `translateY(${(1 - head) * -60}px)` }} />
      {show('home-aparador', aparador > 0 || t < 7.2 ? 1 : 0)}
      {show('home-kwarto', t < 10.7 ? 1 - aparador : 0)}
      {show('home-bodega', bodega)}
      <Shot name="home-aparador" clip={TABS} style={{ opacity: tabs, transform: `translateY(${(1 - tabs) * 60}px)` }} />
      <Room
        tent={tent}
        landed={t < 4 ? landing(t) : away ? (kind) => ({ y: 0, opacity: 1, squash: kind === 'tent' && t >= CUES.home[1] ? 0.13 * Math.exp(-(t - CUES.home[1]) * 9) * Math.cos((t - CUES.home[1]) * 19) : 0 }) : undefined}
        hop={hop(t)}
        bare={t >= CUES.fold[0]}
        chosen={{ aparador, kwarto, bodega }}
        labels={labels}
        press={{ kwarto: pressed(t, TAPS.kwarto.at), bodega: pressed(t, TAPS.bodega.at) }}
      />
    </>
  );
};

/** The top of the tent's page without the tent, which is drawn above everything because it leaves the phone. */
const STAGE_TOP: Rect = { x: 0, y: 0, width: 390, height: 372 };

/** Borrowing, from the request to the loan. */
const Borrowing = ({ t }: { t: number }) => {
  const [from, to] = CUES.fill;
  const bar = mark('borrow-fri', 'bar');
  const fill = glide(t, from, to);
  const up = glide(t, from + 0.1, from + 0.85);
  const swapped = linear(t, from + 0.8, from + 1.05);
  const gone = linear(t, from, from + 0.3);
  if (swapped >= 1) return <Shot name="borrow-fri" />;
  return (
    <>
      <Shot name="borrow-fri" />
      <div style={{ position: 'absolute', left: 0, top: 232, width: 390, height: 525, background: C.bg, opacity: 1 - swapped }} />
      <div style={{ opacity: 1 - swapped }}>
        <Shot name="borrow-asked" clip={{ x: 0, y: 422, width: 390, height: 335 }} style={{ transform: `translateY(${-186 * up}px)`, clipPath: `inset(422px 0 87px 0)` }} />
      </div>
      <Shot name="borrow-asked" clip={{ x: 0, y: 0, width: 390, height: 232 }} />
      {gone < 1 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone, transform: `scale(${1 - 0.05 * gone})`, transformOrigin: '195px 329px' }}>
          <Shot name="borrow-asked" clip={mark('borrow-asked', 'request')} round={18} />
          <Pressed shot="borrow-asked" name="lend" t={t} at={TAPS.lend.at} behind={C.surface} />
        </div>
      )}
      <Shot name="borrow-asked" clip={TABS} style={{ opacity: 1 - gone }} />
      {fill > 0 && <Shot name="borrow-fri" clip={{ ...bar, width: bar.width * fill }} round={9} />}
    </>
  );
};

/** The tent's page while it is lent, and what is left of it once it is back. */
const LoanPage = ({ t }: { t: number }) => {
  const at = TAPS.returned.at + 0.1;
  if (t < at) return <><Shot name="loan-mon" /><Pressed shot="loan-mon" name="returned" t={t} at={TAPS.returned.at} behind={C.bg} /></>;
  const [up, gone, history] = [glide(t, at + 0.05, at + 0.75), linear(t, at, at + 0.25), arrive(t, at + 0.45, at + 1.1)];
  const down = linear(t, at, at + 0.35) ** 2;
  if (history >= 1) return <Shot name="tent-returned" />;
  return (
    <>
      <Shot name="tent-returned" clip={{ x: 0, y: 0, width: 390, height: 456 }} />
      <Shot name="tent-returned" clip={{ x: 0, y: 600, width: 390, height: 244 }} style={{ opacity: history, transform: `translateY(${24 * (1 - history)}px)` }} />
      <Shot name="tent-returned" clip={{ x: 0, y: 456, width: 390, height: 144 }} style={{ opacity: linear(t, at + 0.7, at + 0.85) }} />
      <Shot name="loan-mon" clip={{ x: 0, y: 600, width: 390, height: 152 }} style={{ transform: `translateY(${-152 * up}px)`, opacity: 1 - linear(t, at + 0.75, at + 0.95) }} />
      {gone < 1 && <Shot name="loan-mon" clip={loan} round={18} style={{ opacity: 1 - gone, transform: `scale(${1 - 0.06 * gone})` }} />}
      {down < 1 && <Shot name="loan-mon" clip={mark('loan-mon', 'returned')} round={16} style={{ transform: `translateY(${100 * down}px) scale(${1 - 0.05 * pressed(t, TAPS.returned.at)})` }} />}
    </>
  );
};

/** While a page is small its words are left out, so none are seen cut. */
const Veil = ({ p }: { p: number }) => <div style={{ position: 'absolute', inset: 0, background: '#242424', opacity: 1 - linear(p, 0.4, 0.85) }} />;

const MaraScreen = ({ t }: { t: number }) => {
  const opening = glide(t, 13.52, 14.35);
  const closing = glide(t, CUES.toLeo[0], CUES.toLeo[0] + 0.8);
  const borrow = glide(t, 25.56, 26.3);
  const homeward = glide(t, CUES.home[0], CUES.home[1] - 0.1);
  if (t < 26.3) {
    const badge = settle(t, CUES.dot[1] - 0.03, 9, 210);
    return (
      <>
        {(opening < 1 || closing > 0) && <Home t={t} />}
        {opening > 0 && closing < 1 && (
          <Grow from={TENT_HOME} p={opening - closing}>
            <Shot name="tent-stage" />
            <Veil p={opening - closing} />
          </Grow>
        )}
        {badge > 0 && <Shot name="home-asked" clip={{ x: BADGE.x - BADGE.r, y: BADGE.y - BADGE.r, width: BADGE.r * 2, height: BADGE.r * 2 }} round={BADGE.r} style={{ transform: `scale(${mix(0.8, 1, badge)})` }} />}
        <Pressed shot="home-asked" name="tab-borrowing" t={t} at={TAPS.tab.at} behind="#171717" />
        {borrow > 0 && (
          <>
            <div style={{ position: 'absolute', inset: 0, opacity: linear(borrow, 0.02, 0.45) }}>
              <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
              <Shot name="borrow-asked" clip={{ x: 0, y: 0, width: 390, height: 236 }} />
              <Shot name="borrow-asked" clip={{ x: 0, y: 422, width: 390, height: 335 }} style={{ opacity: linear(borrow, 0.7, 1), transform: `translateY(${50 * (1 - borrow)}px)` }} />
              <Shot name="borrow-asked" clip={TABS} />
            </div>
            {/* the "1" opens into the request it stands for */}
            <div style={{ position: 'absolute', inset: 0, opacity: linear(borrow, 0, 0.12), transformOrigin: `${asked.x + asked.width / 2}px ${asked.y + asked.height / 2}px`, transform: `translate(${(1 - borrow) * (BADGE.x - asked.x - asked.width / 2)}px, ${(1 - borrow) * (BADGE.y - asked.y - asked.height / 2)}px) scale(${mix(0.09, 1, borrow)})` }}>
              <Shot name="borrow-asked" clip={asked} round={18} />
              <div style={{ position: 'absolute', left: asked.x, top: asked.y, width: asked.width, height: asked.height, borderRadius: 18, background: C.lime, opacity: 1 - linear(borrow, 0.08, 0.4) }} />
            </div>
          </>
        )}
      </>
    );
  }
  if (t < CUES.split[0]) return <><Borrowing t={t} /><Toast name="toast-lent" t={t} at={CUES.lentToast} until={31.1} /></>;
  if (homeward <= 0) return <><LoanPage t={t} /><Shot name="tent-stage" clip={STAGE_TOP} /></>;
  return (
    <>
      <Home t={t} />
      {homeward < 1 && <Grow from={TENT_HOME} p={1 - homeward}><LoanPage t={t} /><Shot name="tent-stage" clip={STAGE_TOP} /><Veil p={1 - homeward} /></Grow>}
    </>
  );
};

/** Leo's phone: he asks, and sees that he asked. */
const LeoScreen = ({ t }: { t: number }) => {
  const at = TAPS.send.at + 0.12;
  const down = linear(t, at + 0.1, at + 0.6) ** 2;
  const light = linear(t, at + 0.1, at + 0.6);
  return (
    <>
      <Shot name="leo-asked" />
      {light < 1 && <Shot name="leo-ask" clip={{ x: 0, y: 0, width: 390, height: SHEET_TOP + 20 }} style={{ opacity: 1 - light }} />}
      {down < 1 && (
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${520 * down}px)` }}>
          <Shot name="leo-ask" clip={{ x: 0, y: SHEET_TOP, width: 390, height: 844 - SHEET_TOP }} style={{ clipPath: `inset(${SHEET_TOP}px 0 0 0 round 24px 24px 0 0)` }} />
          {t < CUES.toLeo[1] && <div style={{ position: 'absolute', left: 24, top: 438, width: 86, height: 62, background: '#2F2F2F' }} />}
          <Pressed shot="leo-ask" name="send" t={t} at={TAPS.send.at} behind="#111111" />
          {/* the button is what flies away */}
          {t >= CUES.dot[0] - 0.05 && <div style={{ position: 'absolute', left: 18, top: 757, width: 354, height: 60, background: '#111111' }} />}
        </div>
      )}
    </>
  );
};

/** The tent whenever it is between two places, or turned by the finger. */
const Traveller = ({ t }: { t: number }) => {
  const [leave, land] = CUES.toLeo;
  const [out, home] = CUES.home;
  if (t >= 13.5 && t < land) {
    const p = glide(t, 13.5, 14.45);
    if (t < leave) {
      const turn = 0.5 - 0.5 * Math.cos(Math.PI * dragged(t));
      const small = mixRect(TENT_HOME, STAGE, p);
      return <Tent rect={{ ...small, y: small.y - 26 * Math.sin(Math.PI * p) }} rise={p} turn={turn} style={{ transform: `scale(${1 - 0.06 * pressed(t, 13.5)})` }} />;
    }
    const q = glide(t, leave, land);
    const rect = mixRect(STAGE, { ...LEO_TENT, x: LEO + LEO_TENT.x }, q);
    return <Tent rect={{ ...rect, y: rect.y - 70 * Math.sin(Math.PI * q) }} />;
  }
  if (t >= CUES.split[0] + 0.3 && t < home) {
    const q = glide(t, out, home);
    const rect = mixRect(STAGE, TENT_HOME, q);
    return <Tent rect={{ ...rect, y: rect.y - 34 * Math.sin(Math.PI * q) }} rise={1 - q} style={{ opacity: linear(t, 37.7, 38.4) }} />;
  }
  return null;
};
const dragged = (t: number) => linear(t, CUES.drag[0], CUES.drag[1]);

/** The front of the icon's box: what goes in passes behind it. Fractions of the icon. */
const FRONT = 'polygon(0% 42.4%, 21.8% 42.4%, 62.4% 52.9%, 80% 39.2%, 100% 39.2%, 100% 100%, 0% 100%)';
const OPENING = { x: 0.5, y: 0.44 };

export const Film = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const wide = width > height;
  const shape = shapes(wide);
  const view = camera(t, shape.first, shape.moves);
  const see = (x: number, y: number) => ({ x: view.ax + (x - view.x) * view.k, y: view.ay + (y - view.y) * view.k });
  const corner = see(0, 0);
  const world: CSSProperties = { position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: `translate(${corner.x}px, ${corner.y}px) scale(${view.k})` };

  // Mara's phone comes around the room, steps aside for the strip and the card, and leaves before the end.
  const body = t < 20 ? arrive(t, 4, 5) : t < 36 ? 1 - linear(t, CUES.loose - 0.2, CUES.loose + 0.35) : t < 42 ? linear(t, 37.75, 38.45) : 1 - linear(t, CUES.fold[0], CUES.fold[0] + 0.45);
  const leo = between(t, 19.4, 19.5, 24.8, 24.9);
  const leoIn = wide ? (1 - glide(t, 19.45, 20.6)) * 420 : 0;
  const clock = t < 19 ? '10:00' : t < 25.5 ? '10:02' : t < 36 ? '10:05' : '10:10';

  const [dotFrom, dotTo] = CUES.dot;
  const fly = glide(t, dotFrom, dotTo);
  const send = onWorld(TAPS.send);
  const sendRect = mark('leo-ask', 'send');
  const gather = arrive(t, dotFrom - 0.05, dotFrom + 0.35);
  const dot = { x: mix(send.x, BADGE.x, fly), y: mix(send.y, BADGE.y, fly) - 118 * Math.sin(Math.PI * fly) };

  const [foldFrom, foldTo] = CUES.fold;
  const { icon } = shape;
  const lift = glide(t, foldFrom, foldTo - 0.55);
  const drop = linear(t, foldTo - 0.42, foldTo - 0.04) ** 2;
  const roomFrom = see(195, 316);
  const roomK = mix(1, 0.62, drop) * view.k * ((icon.size * 0.78) / 390 / view.k) ** lift;
  const roomAt = { x: mix(roomFrom.x, icon.x + icon.size * (OPENING.x - 0.5), lift), y: mix(mix(roomFrom.y, icon.y - icon.size * 0.34, lift), icon.y + icon.size * (OPENING.y - 0.5 + 0.2), drop) };
  const tile = settle(t, foldFrom + 0.75, 15, 120);
  const bump = t < foldTo ? 0 : 0.05 * Math.exp(-(t - foldTo) * 8) * Math.cos((t - foldTo) * 20);
  const iconBox: CSSProperties = { position: 'absolute', left: icon.x - icon.size / 2, top: icon.y - icon.size / 2, width: icon.size, height: icon.size, transformOrigin: '50% 82%', transform: `scale(${tile * (1 + bump)}, ${tile * (1 - bump)})`, borderRadius: icon.size * 0.23, overflow: 'hidden' };

  const { words } = shape;
  const dragging = dragged(t);
  const dragX = mix(63, 327, 0.5 - 0.5 * Math.cos(Math.PI * dragging));

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {/* In the tall film the phone goes under the words, so it thins out before it reaches them. */}
      <AbsoluteFill style={wide || t < 4 ? undefined : { maskImage: 'linear-gradient(to bottom, transparent 505px, #000 580px)' }}>
        <div style={world}>
          {leo > 0 && t > 19.4 && (
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${leoIn}px)` }}><Phone x={LEO} clock="10:02"><LeoScreen t={t} /></Phone></div>
          )}
          {body > 0 && <Phone x={0} clock={clock} opacity={body}>{t >= 4 && <MaraScreen t={t} />}</Phone>}
          {t < 5 && <Room tent={1} landed={landing(t)} chosen={{ aparador: 1, kwarto: 0, bodega: 0 }} labels={labelsIn(t)} />}
          {t >= CUES.loose - 0.6 && t < CUES.split[0] - 0.08 && <Strip t={t} />}
          {t >= 37.02 && t < 38.5 && <StripToLoan t={t} />}
          <Traveller t={t} />
          {t > 40 && <Toast name="toast-returned" t={t} at={CUES.returnedToast} until={43.1} />}
          {t > dotFrom - 0.05 && t < dotTo && (
            <div style={{ position: 'absolute', left: dot.x - mix(sendRect.width, 19, gather) / 2, top: dot.y - mix(sendRect.height, 19, gather) / 2, width: mix(sendRect.width, 19, gather), height: mix(sendRect.height, 19, gather), borderRadius: mix(14, 9.5, gather), background: C.lime }} />
          )}
        </div>
      </AbsoluteFill>

      {t >= foldFrom && tile > 0 && <div style={iconBox}><Img src={staticFile('icon.webp')} style={{ width: '100%', height: '100%' }} /></div>}
      {t >= foldFrom && t < foldTo && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${roomAt.x - 195 * roomK}px, ${roomAt.y - 316 * roomK}px) scale(${roomK})`, transformOrigin: '0 0' }}><Room tent={1} /></div>
      )}
      {t >= foldTo - 0.5 && t < foldTo + 0.1 && <div style={iconBox}><Img src={staticFile('icon.webp')} style={{ width: '100%', height: '100%', clipPath: FRONT }} /></div>}

      <div style={{ position: 'absolute', left: words.left, top: words.top, width: words.width, height: words.bottom - words.top }}>
        {SCENES.map((scene) => t >= scene.at && t < scene.until + 0.2 && scene.lines.length > 0 && (
          <div key={scene.id} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {scene.lines.map((line, i) => <div key={line.at} style={{ marginTop: i ? words.size * (wide ? 0.22 : 0) : 0 }}><Words t={t} lines={wide ? line.wide : line.tall} size={words.size} from={line.at} until={scene.until} align={words.align} /></div>)}
          </div>
        ))}
      </div>

      {t >= CUES.name - 0.2 && (
        <>
          <div style={{ position: 'absolute', left: 0, width: '100%', top: shape.name.top }}><Words t={t} lines={['Patago']} size={shape.name.size} from={CUES.name - 0.05} until={99} align="center" color={C.lime} weight={800} /></div>
          <div style={{ position: 'absolute', left: 0, width: '100%', top: shape.tagline.top }}><Words t={t} lines={wide ? ['Itago mo lang. Mahahanap mo agad.'] : ['Itago mo lang.', 'Mahahanap mo agad.']} size={shape.tagline.size} from={CUES.tagline} until={99} align="center" /></div>
        </>
      )}

      {Object.values(TAPS).map((tap) => {
        if (t < tap.at - 0.7 || t > tap.at + 0.7) return null;
        const spot = onWorld(tap);
        const { x, y } = see(spot.x, spot.y + (tap.id === 'bar' && t >= 37.02 ? CARD_SHIFT : 0));
        const far = 1 - arrive(t, tap.at - 0.65, tap.at - 0.12);
        return <Finger key={tap.id} x={x + far * 90} y={y + far * 130} size={shape.finger} down={between(t, tap.at - 0.1, tap.at, tap.at + 0.08, tap.at + 0.3)} opacity={between(t, tap.at - 0.65, tap.at - 0.4, tap.at + 0.2, tap.at + 0.42)} ripple={linear(t, tap.at, tap.at + 0.6)} />;
      })}
      {t > CUES.drag[0] - 0.7 && t < CUES.drag[1] + 0.6 && (() => {
        const { x, y } = see(dragX, 236);
        const far = 1 - arrive(t, CUES.drag[0] - 0.65, CUES.drag[0] - 0.12);
        return <Finger x={x + far * 40} y={y + far * 130} size={shape.finger} down={between(t, CUES.drag[0] - 0.1, CUES.drag[0], CUES.drag[1], CUES.drag[1] + 0.2)} opacity={between(t, CUES.drag[0] - 0.65, CUES.drag[0] - 0.4, CUES.drag[1] + 0.1, CUES.drag[1] + 0.4)} ripple={linear(t, CUES.drag[0], CUES.drag[0] + 0.6)} />;
      })()}
    </AbsoluteFill>
  );
};
