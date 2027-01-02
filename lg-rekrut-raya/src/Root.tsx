import React from "react";
import { AbsoluteFill, Composition, Img, staticFile, Still } from "remotion";
import { Recruitment, TOTAL } from "./Recruitment";
import { CtaLayer } from "./RecruitmentCTA";
import { Backdrop, Fat, FPS, K, Ketupat, Mid, Paper, Photo, SceneStart, useFonts } from "./ui";

const Layer: React.FC = () => <SceneStart.Provider value={TOTAL}><CtaLayer /></SceneStart.Provider>;

const Thumbnail: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Backdrop bg={K.red} ray="#f0213a" cy={900} news={0.3} />
      <Photo n="k_boat" trim={1} seed="t1" x={-30} y={800} w={600} h={430} rot={-6} lead={60} len={9} fy={0.45} />
      <Photo n="s_hello" trim={0.5} seed="t2" x={520} y={830} w={600} h={430} rot={6} lead={60} len={9} fy={0.5} />
      <Photo n="k_costume" trim={0.5} seed="t3" x={-30} y={1270} w={560} h={400} rot={5} lead={60} len={9} fy={0.55} z={1.25} />
      <Photo n="s_hands" trim={1.8} seed="t4" x={560} y={1290} w={560} h={400} rot={-5} lead={60} len={9} fy={0.5} />
      <Img src={staticFile("img/p6.png")} style={{ position: "absolute", width: 830, left: 120, top: 770, filter: "drop-shadow(0 20px 24px rgba(0,0,0,.6))" }} />
      <Mid y={170}><div style={{ rotate: "-3deg" }}><Fat size={138}>JOM JANA CARI</Fat><Fat size={244} color={K.yellow}>DUIT RAYA</Fat><Fat size={138}>BERSAMA KAMI!</Fat></div></Mid>
      <Ketupat x={30} y={1490} w={190} rot={-14} /><Ketupat x={870} y={1490} w={180} rot={14} />
      <div style={{ position: "absolute", left: 0, top: 1660, width: 1080, height: 300, background: K.ink, clipPath: "polygon(0 8%, 12% 2%, 30% 9%, 48% 3%, 66% 10%, 84% 2%, 100% 7%, 100% 100%, 0 100%)" }} />
      <Mid y={1600}><div style={{ rotate: "-2deg" }}><Paper seed="tr" bg={K.yellow} size={66} pad="8px 40px 16px">KAMI CARI TEAM BARU!</Paper></div><Img src={staticFile("img/logo.png")} style={{ width: 460, marginTop: 14 }} /></Mid>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Recruitment" component={Recruitment} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
    <Composition id="CtaLayer" component={Layer} width={1080} height={1920} fps={FPS} durationInFrames={8 * FPS} />
    <Composition id="Thumbnail" component={Thumbnail} width={1080} height={1920} fps={FPS} durationInFrames={60} />
  </>
);
