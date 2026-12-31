/**
 * Stand-in for the film: every scene of the storyboard at its own time, with the real screens, the words and a ring
 * where the tap lands. It has no camera, no phone body and no motion; task 3 replaces it with the film.
 */
import { AbsoluteFill, Img, Series, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import data from './shots.json';
import { SCENES, frames, type Scene } from './scenes';

const LIME = '#C6FF00';
const fonts = delayRender('Sora');
Promise.all([[600, '600SemiBold'], [700, '700Bold'], [800, '800ExtraBold']].map(async ([weight, name]) => {
  const face = new FontFace('Sora', `url(${staticFile(`fonts/Sora_${name}.ttf`)})`, { weight: String(weight) });
  document.fonts.add(await face.load());
})).then(() => continueRender(fonts));

type Box = { x: number; y: number; width: number; height: number };
const shots = data.shots as unknown as Record<string, { file: string; marks: Record<string, Box> }>;
const pieces = data.pieces as Record<string, { files: { dark: string } }>;

const Phone = ({ shot, height, tap }: { shot: string; height: number; tap?: string }) => {
  const k = height / data.phone.height;
  const box = tap ? shots[shot].marks[tap] : undefined;
  return (
    <div style={{ position: 'relative', height, width: data.phone.width * k, borderRadius: 46 * k, overflow: 'hidden', outline: '2px solid #3C3C3C' }}>
      <Img src={staticFile(shots[shot].file)} style={{ width: '100%', height: '100%' }} />
      {box && <div style={{ position: 'absolute', left: (box.x + box.width / 2 - 24) * k, top: (box.y + box.height / 2 - 24) * k, width: 48 * k, height: 48 * k, borderRadius: '50%', border: `${3 * k}px solid #fff`, background: 'rgba(255,255,255,0.35)', boxSizing: 'border-box' }} />}
    </div>
  );
};

const One = ({ scene }: { scene: Scene }) => {
  const { width, height } = useVideoConfig();
  const now = useCurrentFrame();
  const wide = width > height;
  const step = [...scene.steps].reverse().find(({ at }) => now >= frames(at));
  const tapping = step?.tap && Math.abs(now - frames(step.tap.at)) < 8 ? step.tap.mark : undefined;
  const words = <div style={{ color: '#F5F5F5', fontFamily: 'Sora', fontWeight: 700, fontSize: wide ? 68 : 76, lineHeight: 1.22, letterSpacing: '-0.02em', textAlign: wide ? 'left' : 'center', maxWidth: wide ? 700 : 940, textWrap: 'balance' }}>{scene.words}</div>;
  if (!step) {
    return (
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        <Img src={staticFile('icon.webp')} style={{ width: 200, borderRadius: 46 }} />
        <div style={{ color: LIME, fontFamily: 'Sora', fontWeight: 800, fontSize: 150, lineHeight: 1, letterSpacing: '-0.04em' }}>Patago</div>
        <div style={{ textAlign: 'center' }}>{words}</div>
      </AbsoluteFill>
    );
  }
  const tall = wide ? 960 : 1480;
  return (
    <AbsoluteFill style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: wide ? 110 : 64 }}>
      {words}
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        {step.piece && <Img src={staticFile(pieces[step.piece].files.dark)} style={{ width: wide ? 900 : 1000 }} />}
        {step.shot && <Phone shot={step.shot} height={tall} tap={tapping} />}
        {wide && step.beside && <Phone shot={step.beside} height={tall * 0.8} />}
      </div>
    </AbsoluteFill>
  );
};

export const Placeholder = () => (
  <AbsoluteFill style={{ background: '#121212' }}>
    <Series>
      {SCENES.map((scene) => <Series.Sequence key={scene.id} durationInFrames={frames(scene.seconds)}><One scene={scene} /></Series.Sequence>)}
    </Series>
  </AbsoluteFill>
);
