import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { At, Backdrop, Cash, F, Fat, HAND, Impact, K, Ketupat, Mid, Paper, Photo, Pop, Slam, wordOf } from "./ui";
import { RipOpen } from "./PaperCutTransition";
import { PresenterCutout } from "./PresenterCutout";

/** RM range that rolls up to its final numbers. */
const Roll: React.FC = () => {
  const f = useCurrentFrame(), n = (to: number) => Math.round(interpolate(f, [0, 11], [1, to], { extrapolateRight: "clamp" }));
  return <>RM{n(3)}K – RM{n(10)}K<span style={{ fontSize: "60%" }}>*</span></>;
};

// ---------- 1. HOOK ----------
export const RecruitmentHook: React.FC = () => {
  const w = wordOf("hook"), end = 3.3, rm = w("hook", 1.44);
  return (
    <AbsoluteFill><Impact at={rm}>
      <Backdrop bg={K.red} ray="#f0213a" cy={760} news={0.3} />
      <At at={0} to={rm}>
        <Photo n="k_boat" seed="h1" x={-40} y={560} w={560} h={400} rot={-7} enter="left" lead={12} len={1.3} fy={0.5} />
        <Photo n="s_hello" seed="h2" x={580} y={590} w={560} h={400} rot={6} enter="right" lead={12} len={1.3} fy={0.5} />
      </At>
      <At at={rm} to={end}>
        <Photo n="k_airport" seed="h3" x={-60} y={800} w={560} h={400} rot={-5} enter="left" len={2} fy={0.55} />
        <Photo n="s_hands" seed="h4" x={590} y={800} w={560} h={400} rot={5} enter="right" len={2} fy={0.5} />
      </At>
      <At at={rm} to={end}><Cash cx={540} cy={900} /></At>
      <PresenterCutout pose={6} at={0} to={rm} x={215} w={650} lead={12} />
      <PresenterCutout pose={4} at={rm} to={end} x={325} w={430} />
      <At at={0} to={0.6}><RipOpen /></At>
      {/* negative delays: the hook is readable on frame 1, which is also the cover */}
      <At at={0} to={end}><Mid y={112}><Pop rot={-3} delay={-14}><Fat size={150}>JOM CARI</Fat></Pop></Mid></At>
      <At at={0} to={end}><Mid y={262}><Pop rot={-2} delay={-14}><Fat size={216} color={K.yellow}>DUIT RAYA!</Fat></Pop></Mid></At>
      <At at={rm} to={end}><Mid y={525}><Slam rot={-2}><Paper seed="rm" bg={K.ink} color="#fff" size={54} pad="10px 40px 20px">NAK JANA INCOME<div style={{ fontSize: 124, color: K.yellow, lineHeight: 1.1 }}><Roll /></div></Paper></Slam></Mid></At>
      <At at={w("hook", 2.48)} to={end}><Ketupat x={60} y={1120} w={190} rot={-12} /><Ketupat x={830} y={1130} w={170} rot={14} /></At>
    </Impact></AbsoluteFill>
  );
};

// ---------- 2. THE VIEWER'S PROBLEM ----------
const Note: React.FC<{ y: number; x: number; rot: number; out: number; children: React.ReactNode; bg: string }> = ({ x, y, rot, out, bg, children }) => {
  const f = useCurrentFrame() - out, g = Math.max(0, f);
  return <div style={{ position: "absolute", left: x, top: y, translate: `${-g * g * 2.4}px ${g * 10}px`, rotate: `${-g * 3}deg` }}><Pop rot={rot}><Paper seed={"n" + y} bg={bg} size={66} font={HAND} pad="20px 34px 26px">{children}</Paper></Pop></div>;
};
export const Problem: React.FC = () => {
  const w = wordOf("masalah"), end = 4.75, go = w("baru", 2.6), baru = w("baru", 3.44), out = (at: number) => F(go) - F(at);
  return (
    <AbsoluteFill><Impact at={baru}>
      <Backdrop bg="#3a2a2e" ray="#54393f" cy={820} news={0.5} />
      <PresenterCutout pose={4} at={0} to={go} x={585} w={440} from="right" />
      <PresenterCutout pose={6} at={go} to={end} x={450} w={530} from="right" />
      <At at={0} to={go}><Mid y={130}><Pop rot={-2} delay={-3}><Paper seed="dkt" bg={K.yellow} size={104} pad="8px 46px 18px">RAYA DAH NAK DEKAT!</Paper></Pop></Mid></At>
      <At at={0.12} to={go + 0.5}><Note x={40} y={320} rot={-4} out={out(0.12)} bg="#fff">Nak duit lebih?</Note></At>
      <At at={0.45} to={go + 0.5}><Note x={64} y={480} rot={3} out={out(0.45) + 2} bg="#ffe98a">Bantu keluarga?</Note></At>
      <At at={0.78} to={go + 0.5}><Note x={36} y={640} rot={-3} out={out(0.78) + 4} bg="#fff">Tambah simpanan?</Note></At>
      <At at={w("baru", 0.3)} to={go}><div style={{ position: "absolute", left: 170, top: 850 }}><Slam rot={-10}><Fat size={360} color={K.red} rim="#fff">?</Fat></Slam></div></At>
      <At at={go} to={end}><div style={{ position: "absolute", left: 60, top: 130 }}><Slam rot={-4}><Fat size={270} color={K.yellow}>2027</Fat></Slam></div></At>
      <At at={baru} to={end}><div style={{ position: "absolute", left: 50, top: 440 }}><Slam rot={-3}><Paper seed="brb" bg={K.red} color="#fff" size={84} pad="10px 34px 20px">MASA UNTUK<div style={{ fontSize: 128, color: K.yellow, lineHeight: 1.05 }}>MULA BARU!</div></Paper></Slam></div></At>
      <At at={w("baru", 4.12)} to={end}><Ketupat x={110} y={900} w={280} rot={-10} /></At>
    </Impact></AbsoluteFill>
  );
};
