import { Composition } from 'remotion';
import { Film } from './Film';
import { FPS, TOTAL } from './scenes';

export const Root = () => (
  <>
    <Composition id="Landscape" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
    <Composition id="Portrait" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
  </>
);
