import { Composition } from 'remotion';
import { Placeholder } from './Placeholder';
import { FPS, TOTAL } from './scenes';

export const Root = () => (
  <>
    <Composition id="Landscape" component={Placeholder} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
    <Composition id="Portrait" component={Placeholder} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
  </>
);
