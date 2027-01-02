import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { At, Backdrop, BIG, Cash, DOTS, Fat, FPS, HAND, Impact, K, Mid, Paper, Photo, Pop, Slam, torn, TXT, wordOf } from "./ui";
import { PresenterCutout } from "./PresenterCutout";

/** Paper step that grows out of the sheet with the amount on top. */
const Step: React.FC<{ x: number; h: number; w?: number; bg: string; color?: string; label: string; size: number }> = ({ x, h, w = 300, bg, color = "#fff", label, size }) => {
  const f = useCurrentFrame(), s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 170, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", left: x, top: 1360 - h * s, width: w, height: h + 60, filter: "drop-shadow(0 12px 14px rgba(0,0,0,.5))" }}>
      <div style={{ position: "absolute", inset: 0, background: K.fibre, clipPath: torn(label + "o", 12) }} />
      <div style={{ position: "absolute", inset: 12, ...DOTS, backgroundColor: bg, clipPath: torn(label + "i", 9), color, fontFamily: BIG, fontSize: size, lineHeight: 1.2, textAlign: "center", paddingTop: 8 }}>{label}</div>
    </div>
  );
};

export const IncomeAnimation: React.FC = () => {
  const w = wordOf("income"), end = 7.9, k = (r: number) => w("income", r), us = k(1.2), r3 = k(4.4), r5 = k(5.12), r10 = k(5.6), be = k(7.0);
  return (
    <AbsoluteFill><Impact at={r10} power={1.4}>
      <Backdrop bg="#2a2024" ray="#4a343b" cy={700} news={0.5} />
      <At at={0} to={us}><Mid y={170}><Slam rot={-4}><Fat size={190} color={K.yellow}>BAYANGKAN!</Fat></Slam></Mid></At>
      <At at={0} to={us}><Photo n="k_boat" trim={2} seed="i0" x={60} y={470} w={960} h={560} rot={-2} enter="up" len={1} fy={0.42} /></At>
      <At at={us} to={r3}>
        <Mid y={130}><Pop rot={-2}><Paper seed="u1" bg={K.red} color="#fff" size={96} pad="8px 46px 18px">USAHA ANDA</Paper></Pop></Mid>
        <Photo n="s_cherry" rate={0.5} seed="i1" x={40} y={350} w={1000} h={580} rot={1.5} enter="right" len={2.6} fy={0.6} />
      </At>
      <At at={k(2.213)} to={r3}><div style={{ position: "absolute", left: 40, top: 975 }}><Slam rot={-3}><Fat size={104} color={K.yellow}>PELUANG<br />JANA INCOME</Fat></Slam></div></At>
      <At at={r3} to={end}>
        <Mid y={116}><Pop rot={-1.5}><Paper seed="pp" bg={K.yellow} size={86} pad="6px 40px 14px">POTENSI PENDAPATAN</Paper></Pop></Mid>
      </At>
      <At at={r3} to={end}><Step x={40} h={300} w={270} bg={K.green} label="RM3K" size={88} /></At>
      <At at={r5} to={end}><Step x={285} h={450} w={285} bg={K.blue} label="RM5K" size={96} /></At>
      <At at={r10} to={end}><Step x={545} h={640} w={330} bg={K.red} color={K.yellow} label="RM10K" size={104} /><Cash cx={600} cy={760} n={44} /></At>
      <At at={r3} to={r5}><Mid y={300}><Slam rot={-4}><Fat size={300}>RM3K</Fat></Slam></Mid></At>
      <At at={r5} to={r10}><Mid y={300}><Slam rot={3}><Fat size={300}>RM5K</Fat></Slam></Mid></At>
      <At at={r10} to={end}><Mid y={285}><Slam rot={-2}><Fat size={114} color={K.yellow}>RM3,000 – RM10,000*</Fat></Slam></Mid></At>
      <At at={be} to={end}><Mid y={462}><Pop rot={-1}><Paper seed="usaha" bg="#fff" size={46} font={HAND} pad="12px 30px 18px">Jadikan usaha anda peluang<br />untuk menjana pendapatan</Paper></Pop></Mid></At>
      <PresenterCutout pose={5} at={0} to={us} x={600} w={390} from="right" />
      <PresenterCutout pose={6} at={us} to={r3} x={620} w={420} from="right" />
      <PresenterCutout pose={6} at={r3} to={r10} x={570} w={480} from="right" />
      <PresenterCutout pose={5} at={r10} to={end} x={770} w={290} from="right" />
      {/* stays up from the first amount to the end of the scene */}
      <At at={us} to={end}><div style={{ position: "absolute", left: 40, top: 1242, width: 1000, background: "rgba(255,255,255,.96)", color: K.ink, fontFamily: TXT, fontWeight: 800, fontSize: 25, lineHeight: 1.3, textAlign: "center", padding: "8px 20px 10px", boxSizing: "border-box" }}>*Pendapatan bergantung kepada prestasi jualan, komisen, kelayakan dan terma yang ditetapkan. Bukan pendapatan tetap.</div></At>
    </Impact></AbsoluteFill>
  );
};
