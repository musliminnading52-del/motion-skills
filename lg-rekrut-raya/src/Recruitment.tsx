import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { F, K, SceneStart, useFonts } from "./ui";
import { PaperWipes } from "./PaperCutTransition";
import { KineticCaption } from "./KineticCaption";
import { Problem, RecruitmentHook } from "./RecruitmentHook";
import { China, Family, Korea, Opportunity, WhyEasy } from "./TripShowcase";
import { IncomeAnimation } from "./IncomeAnimation";
import { RecruitmentCTA } from "./RecruitmentCTA";

const INCOME = "*Potensi pendapatan, bukan jaminan. Bergantung kepada\nprestasi jualan, komisen, kelayakan dan terma.";
const TRIP = "*Trip untuk ahli yang layak, tertakluk syarat Pioneer Group.";
const SCENES: Record<string, { C: React.FC; note?: string }> = {
  hook: { C: RecruitmentHook, note: INCOME }, masalah: { C: Problem }, peluang: { C: Opportunity, note: TRIP }, korea: { C: Korea, note: TRIP }, china: { C: China, note: TRIP }, keluarga: { C: Family, note: TRIP }, senang: { C: WhyEasy }, income: { C: IncomeAnimation }, ajak: { C: RecruitmentCTA },
};
const starts = TL.scenes.map((_, i) => TL.scenes.slice(0, i).reduce((a, s) => a + F(s.dur), 0));
export const TOTAL = TL.scenes.reduce((a, s) => a + F(s.dur), 0);
const cuts = starts.slice(1).map((at, i) => ({ at, color: TL.scenes[i + 1].paper }));

export const Recruitment: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: K.red, overflow: "hidden" }}>
      {TL.scenes.map((s, i) => {
        const { C, note } = SCENES[s.id];
        return <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={F(s.dur)}><SceneStart.Provider value={starts[i]}><C /></SceneStart.Provider><KineticCaption id={s.id} note={note} /></Sequence>;
      })}
      <PaperWipes cuts={cuts} />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
