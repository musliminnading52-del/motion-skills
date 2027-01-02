import React, { useContext } from "react";
import { Img, spring, staticFile, useCurrentFrame } from "remotion";
import talk from "./talk.json";
import { At, boil, F, FPS, SceneStart, SHEET } from "./ui";

export type Pose = 4 | 5 | 6; // 4 hands together, 5 arms crossed, 6 open hand towards the left of the screen. Photo 3 is not used: the hair is cut off in it.
const RATIO = { 4: 1056 / 753, 5: 1059 / 588, 6: 1032 / 853 };
type Props = { pose: Pose; x: number; w: number; at: number; to: number; from?: "left" | "right" | "up"; rot?: number; y?: number; lead?: number };
/** The presenter as a paper puppet: pops in, sways, and bobs with the real loudness of the voice. The photo itself is never changed. */
export const PresenterCutout: React.FC<Props> = (p) => <At at={p.at} to={p.to}><Puppet {...p} /></At>;
const Puppet: React.FC<Props> = ({ pose, x, w, at, from = "up", rot = 0, y = SHEET + 60, lead = 3 }) => {
  const f = useCurrentFrame(), v = (talk as number[])[useContext(SceneStart) + F(at) + f] ?? 0;
  const s = spring({ frame: f + lead, fps: FPS, config: { damping: 11, stiffness: 140, mass: 0.7 } });
  const dx = from === "left" ? -140 : from === "right" ? 140 : 0, b = boil(f, "host" + pose, 0.8);
  return <Img src={staticFile(`img/p${pose}.png`)} style={{ position: "absolute", width: w, left: x, top: y - w * RATIO[pose], transformOrigin: "50% 100%",
    translate: `${(1 - s) * dx + b.dx + Math.sin(f / 16) * 7}px ${(1 - s) * (dx ? 90 : 140) - v * 16}px`,
    rotate: `${rot + (1 - s) * (dx > 0 ? 12 : -12) + Math.sin(f / 11) * 1.3 + b.r * 0.5}deg`, scale: String(1 + v * 0.025),
    filter: "drop-shadow(0 18px 20px rgba(0,0,0,.5))" }} />;
};
