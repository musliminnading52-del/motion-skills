import { Composition } from "remotion";
import { DURATION, FPS, Vlog } from "./Vlog";

export const Root = () => (
  <>
    <Composition id="Vlog" component={Vlog} defaultProps={{ plain: false }} width={1080} height={1920} fps={FPS} durationInFrames={DURATION} />
    {/* the clip's own 848x464 shape, 2x: captions and clean-up only */}
    <Composition id="Asal" component={Vlog} defaultProps={{ plain: true }} width={1696} height={928} fps={FPS} durationInFrames={DURATION} />
  </>
);
