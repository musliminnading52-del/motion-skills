import {Composition} from 'remotion';
import {Ad} from './Ad';
import T from './timeline.json';

export const Root = () => (
  <Composition id="Ad" component={Ad} durationInFrames={Math.round(T.duration * T.fps)} fps={T.fps} width={1080} height={1920} />
);
