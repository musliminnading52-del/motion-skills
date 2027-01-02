import { Composition } from 'remotion';
import { Ad, FPS, DUR } from './Ad';
export const Root = () => <Composition id="Ad" component={Ad} durationInFrames={DUR * FPS} fps={FPS} width={1080} height={1920} />;
