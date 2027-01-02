import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import TL from "./timeline.json";
import { Arrow, At, Backdrop, Fat, HOLD, Impact, K, Ketupat, Mid, Paper, Photo, Pin, Pop, Slam, useFonts, Wa, wordOf } from "./ui";
import { Line } from "./KineticCaption";
import { PresenterCutout } from "./PresenterCutout";

// ---------- 9. CALL TO ACTION ----------
export const RecruitmentCTA: React.FC = () => {
  const w = wordOf("ajak"), end = 6.3, k = (r: number) => w("cta", r), tu = k(1.827), wa = k(2.95), wk = k(4.5), lg = k(5.6);
  return (
    <AbsoluteFill><Impact at={tu}><Impact at={k(6.48)} power={0.7}>
      <Backdrop bg={K.yellow} ray="#ffe07a" cy={700} />
      <At at={0} to={tu + HOLD}><Photo n="k_museum" rate={0.5} seed="a1" x={40} y={470} w={1000} h={560} rot={-1.5} enter="left" len={1.6} fy={0.62} z={1.15} /></At>
      <At at={0} to={tu}>
        <Mid y={120}><Pop rot={-2}><Fat size={110} color={K.red} rim="#fff">ANDA BERSEDIA UNTUK</Fat></Pop><Pop delay={3} rot={-1}><Fat size={122}>MULAKAN LANGKAH?</Fat></Pop></Mid>
      </At>
      <At at={tu} to={end}><Mid y={116}><Slam rot={-2}><Fat size={138} color={K.red} rim="#fff">TUNGGU APA LAGI?</Fat></Slam></Mid></At>
      <At at={tu} to={end}>
        <Photo n="k_boat" trim={1} seed="a2" x={30} y={310} w={1020} h={520} rot={1} enter="down" len={4.7} fy={0.4} z={1.02} z2={1.2} tag="Jumpa anda next trip!" />
      </At>
      <PresenterCutout pose={4} at={0} to={tu} x={540} w={480} from="right" />
      <PresenterCutout pose={6} at={tu} to={wa} x={560} w={480} from="right" /><PresenterCutout pose={6} at={wa} to={end} x={655} w={400} lead={9} />
      <At at={tu} to={wa}><Ketupat x={80} y={930} w={240} rot={-10} /><Arrow x={300} y={900} w={220} rot={-20} color={K.red} /></At>
      <At at={wa} to={end}><Wa x={34} y={872} w={150} rot={-8} /><div style={{ position: "absolute", left: 176, top: 868 }}><Pop rot={-2}><Paper seed="wa" bg={K.green} color="#fff" size={70} pad="6px 26px 14px">WHATSAPP KAMI<br /><span style={{ color: K.yellow }}>SEKARANG!</span></Paper></Pop></div></At>
      <At at={wk} to={end}><Pin x={34} y={1120} w={130} /><div style={{ position: "absolute", left: 150, top: 1092 }}><Pop rot={1}><Paper seed="wk" bg="#fff" size={44} pad="6px 26px 12px">ATAU WALK IN TERUS KE<div style={{ fontSize: 66, color: K.red, lineHeight: 1.12 }}>LG SUBSCRIBE<br />KIPMALL BANGI</div></Paper></Pop></div></At>
      <At at={lg} to={end}><div style={{ position: "absolute", left: 700, top: 740 }}><Pop rot={3}><Img src={staticFile("img/logo.png")} style={{ width: 340, display: "block", filter: "drop-shadow(0 8px 10px rgba(0,0,0,.45))" }} /></Pop></div></At>
    </Impact></Impact></AbsoluteFill>
  );
};

/** Transparent 8 s layer that scripts/finish.sh lays over the LG Subscribe CTA clip: presenter, main title (it is the caption of the last voice line) and recruitment wording. */
export const CtaLayer: React.FC = () => {
  useFonts();
  const sec = (r: number) => 0.15 + r / TL.tempo, L = TL.takes.jana as [string, number][][], two = sec(L[2][0][1]), map = 5.2;
  // two caption lines on one torn sheet; it also covers the clip's own "Sewa kat sini.", which is for customers
  const title = (a: number, size: [number, number], t0: number) => (
    <div style={{ position: "absolute", left: 40, top: 1215, width: 1000, display: "flex", justifyContent: "center" }}><Pop rot={a ? 1 : -1.5}><Paper seed={`t${a}`} bg={K.red} pad="14px 34px 20px">
      <Line words={L[a]} sec={sec} t0={t0} size={size[0]} /><Line words={L[a + 1]} sec={sec} t0={t0} size={size[1]} />
    </Paper></Pop></div>
  );
  return (
    <AbsoluteFill>
      <PresenterCutout pose={6} at={0} to={map} x={-10} w={480} y={1300} from="left" />
      <At at={0} to={two}>{title(0, [56, 84], 0)}</At>
      <At at={two} to={map}>{title(2, [62, 74], two)}</At>
      <At at={5.6} to={8}><Mid y={200}><Pop rot={-1.5}><Paper seed="t3" bg={K.red} color="#fff" size={92} pad="10px 40px 20px">JOM JANA CARI<br /><span style={{ color: K.yellow, fontSize: 124, lineHeight: 1.1 }}>DUIT RAYA</span><br />BERSAMA KAMI!</Paper></Pop></Mid></At>
      <PresenterCutout pose={4} at={map} to={8} x={285} w={510} y={1965} />
    </AbsoluteFill>
  );
};
