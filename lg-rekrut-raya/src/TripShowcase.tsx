import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from "remotion";
import { Arrow, At, Backdrop, BIG, Bubble, Cash, Fat, FPS, HOLD, Impact, K, Mid, Paper, Photo, Plane, Pop, Slam, wordOf } from "./ui";
import { PresenterCutout } from "./PresenterCutout";
import { USPCard } from "./USPCard";

/** Top band: which trip this is. */
const Header: React.FC<{ top: string; main: string; bg: string; no: string }> = ({ top, main, bg, no }) => {
  const f = useCurrentFrame(), s = spring({ frame: f - 2, fps: FPS, config: { damping: 14, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: 40, top: 120, display: "flex", alignItems: "center", gap: 0, translate: `0 ${(1 - s) * -380}px`, rotate: "-1.5deg" }}>
      <div style={{ width: 150, height: 150, borderRadius: "50%", background: K.yellow, border: "10px solid #fff", color: K.red, fontFamily: BIG, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", boxShadow: "0 10px 14px rgba(0,0,0,.4)", zIndex: 2, rotate: "-8deg" }}>{no}</div>
      <div style={{ marginLeft: -44 }}><Paper seed={main} bg={bg} color="#fff" size={106} pad="8px 44px 16px 66px"><div style={{ fontSize: 46, textAlign: "left", color: K.yellow, lineHeight: 1.15 }}>{top}</div><div style={{ lineHeight: 1.05, fontSize: main.length > 15 ? 92 : 106 }}>{main}</div></Paper></div>
    </div>
  );
};

// ---------- 3. THE OPPORTUNITY ----------
export const Opportunity: React.FC = () => {
  const w = wordOf("peluang"), end = 6.15, lg = w("jom", 1.52), q = w("best", 0), bis = w("best", 1.36), tr = w("best", 3.04), all = w("best", 3.72);
  return (
    <AbsoluteFill><Impact at={lg} power={0.8}><Impact at={all}>
      <Backdrop bg={K.yellow} ray="#ffe07a" cy={720} />
      <At at={0} to={q}>
        <Mid y={120}><Pop rot={-2}><Fat size={132} color={K.red} rim="#fff">INI MASA UNTUK</Fat></Pop><div style={{ height: 0 }} /><Pop delay={4} rot={-1}><Fat size={190}>ANDA!</Fat></Pop></Mid>
        <Photo n="s_nami" trim={0.75} seed="o1" x={20} y={500} w={620} h={440} rot={-4} enter="left" len={2.4} fy={0.5} />
      </At>
      <PresenterCutout pose={5} at={0} to={q} x={575} w={440} from="right" />
      <At at={w("jom", 0.64)} to={q}><USPCard seed="cari" x={50} y={960} bg={K.red} color="#fff" size={70} rot={-4}>KAMI CARI<br /><span style={{ color: K.yellow }}>TEAM BARU!</span></USPCard></At>
      <At at={lg} to={q}><div style={{ position: "absolute", left: 50, top: 1195 }}><Slam rot={-1}><Img src={staticFile("img/logo.png")} style={{ width: 540, display: "block", filter: "drop-shadow(0 12px 14px rgba(0,0,0,.45))" }} /></Slam></div></At>

      <At at={q} to={tr + HOLD}><Photo n="s_ajak" seed="o2" x={40} y={330} w={1000} h={600} rot={-1.5} enter="down" len={2.3} fx={0.48} fy={0.4} z={1.3} z2={1.5} tag="Muslimin kat Seoul, Korea" /></At>
      <PresenterCutout pose={4} at={q} to={bis} x={610} w={410} from="right" />
      <PresenterCutout pose={6} at={bis} to={tr} x={590} w={430} from="right" />
      <At at={w("best", 0.64)} to={tr}><Bubble seed="b" x={60} y={130} size={92} tail="right">Yang paling best?</Bubble></At>
      <At at={bis} to={tr}><USPCard seed="bsb" x={50} y={1010} bg={K.ink} color="#fff" size={86} rot={-4}>BUKAN SEKADAR<br /><span style={{ color: K.yellow }}>BISNES</span></USPCard></At>

      <At at={tr} to={end}>
        <Photo n="s_hands" seed="g1" x={20} y={440} w={560} h={380} rot={-4} enter="left" len={2} fy={0.55} />
        <At at={0.15} to={9}><Photo n="k_costume" seed="g2" x={510} y={470} w={560} h={380} rot={4} enter="right" len={2} fy={0.58} z={1.3} /></At>
        <At at={0.3} to={9}><Photo n="k_airport" seed="g3" x={10} y={830} w={560} h={380} rot={3} enter="left" len={2} fy={0.55} /></At>
        <At at={0.45} to={9}><Photo n="s_cherry" seed="g4" x={520} y={860} w={560} h={380} rot={-3} enter="right" len={2} fy={0.62} /></At>
      </At>
      <PresenterCutout pose={5} at={tr} to={end} x={370} w={345} />
      <At at={tr} to={end}><Mid y={120}><Pop rot={-2}><Fat size={130} color={K.red} rim="#fff">KITA TRAVEL</Fat></Pop></Mid></At>
      <At at={all} to={end}><Mid y={255}><Slam rot={-2}><Fat size={168}>SAMA-SAMA!</Fat></Slam></Mid><Cash cx={540} cy={700} notes={false} /></At>
    </Impact></Impact></AbsoluteFill>
  );
};

// ---------- 4. SEOUL ----------
export const Korea: React.FC = () => {
  const w = wordOf("korea"), end = 5.95, se = w("korea", 1.6), bo = w("korea", 3.04), ha = w("korea", 4.64), ma = w("korea", 5.6);
  return (
    <AbsoluteFill><Impact at={se} power={0.8}>
      <Backdrop bg="#8fd0f2" ray="#c4e8fa" cy={760} />
      <At at={0} to={se + HOLD}><Photo n="s_hello" seed="k1" x={30} y={385} w={1020} h={620} rot={-1.5} enter="down" len={1.4} fy={0.52} z={1.02} /></At>
      <At at={se} to={bo + HOLD}>
        <Photo n="s_hands" trim={0.6} seed="k2" x={30} y={385} w={1020} h={620} rot={1.5} enter="right" len={1.3} fy={0.5} z={1.05} z2={1.25} />
        <At at={0.55} to={9}><Photo n="s_rail" trim={0.35} rate={0.8} seed="k3" x={40} y={930} w={540} h={370} rot={-4} enter="left" len={0.8} /></At>
      </At>
      <At at={bo} to={ha + HOLD}>
        <Photo n="s_boatself" seed="k4" x={30} y={385} w={1020} h={620} rot={-1.5} enter="left" len={1.4} fx={0.45} fy={0.45} z={1.12} />
        <At at={0.5} to={9}><Photo n="s_zip" seed="k5" x={40} y={940} w={540} h={370} rot={4} enter="up" len={1} fx={0.45} z={1.15} /></At>
      </At>
      <At at={ha} to={ma + HOLD}>
        <Photo n="s_couple" seed="k6" x={30} y={385} w={1020} h={620} rot={1.5} enter="right" len={0.9} fy={0.38} fx={0.45} z={1.35} />
      </At>
      <At at={ma} to={end}>
        <Photo n="s_food" rate={0.55} seed="k7" x={30} y={385} w={1020} h={620} rot={-1.5} enter="up" len={1.4} fx={0.55} fy={0.55} z={1.1} />
        <At at={0.4} to={9}><Photo n="s_food2" rate={0.8} seed="k8" x={40} y={930} w={540} h={370} rot={4} enter="left" len={1} fy={0.55} /></At>
      </At>
      <PresenterCutout pose={6} at={0} to={se} x={500} w={500} from="right" />
      <PresenterCutout pose={5} at={se} to={bo} x={630} w={345} from="right" />
      <PresenterCutout pose={6} at={bo} to={ha} x={540} w={460} from="right" />
      <PresenterCutout pose={4} at={ha} to={ma} x={580} w={420} from="right" />
      <PresenterCutout pose={6} at={ma} to={end} x={540} w={460} from="right" />
      <At at={0.35} to={se}><USPCard seed="d1" x={70} y={1050} bg={K.white} size={76} rot={-4}>21–26 APRIL<br /><span style={{ color: K.red }}>2025</span></USPCard></At>
      <At at={w("korea", 3.68)} to={ha}><USPCard seed="d2" x={60} y={830} bg={K.red} color="#fff" size={80} rot={-5}>NAIK BOT!</USPCard></At>
      <At at={w("korea", 4.96)} to={ma}><USPCard seed="d3" x={50} y={1040} bg={K.yellow} size={100} rot={-5}>PAKAI<br />HANBOK!</USPCard><Arrow x={330} y={890} w={170} rot={-70} color={K.red} /></At>
      <At at={w("korea", 6.0)} to={end}><USPCard seed="d4" x={60} y={830} bg={K.red} color="#fff" size={80} rot={-5}>MAKAN SEDAP!</USPCard></At>
      <Header no="1.0" top="PIONEER WORLD TOUR" main="SEOUL, KOREA" bg={K.blue} />
    </Impact></AbsoluteFill>
  );
};

// ---------- 5. KUNMING ----------
export const China: React.FC = () => {
  const w = wordOf("china"), end = 3.9, ku = w("china", 2.0);
  return (
    <AbsoluteFill><Impact at={ku}>
      <Backdrop bg="#ff6b4a" ray="#ff8d6e" cy={760} />
      <At at={0} to={ku + HOLD}><Photo n="k_airport" seed="c1" x={30} y={385} w={1020} h={620} rot={1.5} enter="left" len={1.7} fy={0.55} z={1.05} z2={1.2} /></At>
      <At at={w("china", 0.9)} to={ku + 0.1}><Plane y={940} len={0.95} /></At>
      <At at={ku} to={2.9 + HOLD}><Photo n="k_costume" seed="c2" x={30} y={385} w={1020} h={620} rot={-1.5} enter="right" len={1.3} fy={0.55} z={1.15} z2={1.35} /></At>
      <At at={2.55} to={end}><Photo n="k_makan" seed="c3" x={40} y={935} w={540} h={370} rot={-4} enter="left" len={1.4} fy={0.5} /></At>
      <At at={2.9} to={end}><Photo n="k_boat" trim={0.5} seed="c4" x={30} y={385} w={1020} h={620} rot={1.5} enter="down" len={1.1} fy={0.42} z={1.05} z2={1.22} /></At>
      <At at={3.1} to={end}><Photo n="k_makan" trim={0.6} seed="c3" x={40} y={935} w={540} h={370} rot={-4} enter="left" lead={30} len={1} fy={0.5} /></At>
      <PresenterCutout pose={4} at={0} to={ku} x={560} w={440} from="right" />
      <PresenterCutout pose={6} at={ku} to={end} x={540} w={470} from="right" />
      <At at={0.35} to={ku}><USPCard seed="e1" x={70} y={1060} bg={K.white} size={76} rot={-4}>1–6 MEI<br /><span style={{ color: K.red }}>2026</span></USPCard></At>
      <Header no="2.0" top="PIONEER WORLD TOUR" main="KUNMING, CHINA" bg={K.red} />
    </Impact></AbsoluteFill>
  );
};

// ---------- 6. BACK HOME ----------
export const Family: React.FC = () => {
  const w = wordOf("keluarga"), end = 7.0, k = (r: number) => w("keluarga", r), ca = k(1.92), bb = k(3.52), fu = k(4.4), ba = k(5.12), me = k(6.5), fam = k(7.12);
  return (
    <AbsoluteFill><Impact at={fam}>
      <Backdrop bg="#7fd18f" ray="#aee6b6" cy={760} />
      <At at={0} to={ca + HOLD}><Photo n="j_gala" seed="f1" x={30} y={385} w={1020} h={620} rot={-1.5} enter="down" rate={0.7} len={1.6} fy={0.55} z={1.12} z2={1.25} tag="Annual Awards Gala 2024" /></At>
      <At at={ca} to={bb + HOLD}>
        <Photo n="c_group" trim={0.27} rate={0.5} seed="f2" x={30} y={385} w={1020} h={620} rot={1.5} enter="right" len={1.3} fy={0.42} z={1.14} />
        <At at={0.5} to={9}><Photo n="c_tea" seed="f3" x={40} y={935} w={540} h={370} rot={-4} enter="left" len={0.9} fy={0.5} fx={0.45} z={1.3} /></At>
      </At>
      <At at={bb} to={fu + HOLD}><Photo n="c_bbq" seed="f4" x={30} y={385} w={1020} h={620} rot={-1.5} enter="left" rate={0.85} len={0.7} fx={0.4} fy={0.5} z={1.3} /></At>
      <At at={fu} to={ba + HOLD}><Photo n="j_futsal" seed="f5" x={30} y={385} w={1020} h={620} rot={1.5} enter="right" len={0.6} fx={0.5} fy={0.5} z={1.25} /></At>
      <At at={ba} to={me + HOLD}><Photo n="j_badminton" seed="f6" x={30} y={385} w={1020} h={620} rot={-1.5} enter="left" len={1.1} fx={0.5} fy={0.5} z={1.25} /></At>
      <At at={me} to={end}><Photo n="j_family" trim={2.3} seed="f7" x={10} y={400} w={1060} h={560} rot={-1} enter="up" len={1.7} fx={0.5} fy={0.46} z={1.16} z2={1.22} /></At>
      <PresenterCutout pose={6} at={0} to={ca} x={500} w={500} from="right" />
      <PresenterCutout pose={5} at={ca} to={bb} x={630} w={345} from="right" />
      <PresenterCutout pose={6} at={bb} to={fu} x={540} w={460} from="right" />
      <PresenterCutout pose={4} at={fu} to={ba} x={570} w={430} from="right" />
      <PresenterCutout pose={6} at={ba} to={me} x={540} w={460} from="right" />
      <PresenterCutout pose={4} at={me} to={end} x={620} w={370} from="right" />
      <At at={k(1.0)} to={ca}><USPCard seed="m1" x={60} y={1060} bg={K.yellow} size={112} rot={-5}>MERIAH!</USPCard></At>
      <At at={k(3.6)} to={fu}><USPCard seed="m2" x={60} y={1050} bg={K.red} color="#fff" size={150} rot={-5}>BBQ!</USPCard></At>
      <At at={k(4.48)} to={ba}><USPCard seed="m3" x={60} y={1050} bg={K.yellow} size={130} rot={4}>FUTSAL!</USPCard></At>
      <At at={k(5.2)} to={me}><USPCard seed="m4" x={50} y={1060} bg={K.white} color={K.red} size={110} rot={-4}>BADMINTON!</USPCard></At>
      <At at={fam} to={end}><div style={{ position: "absolute", left: 40, top: 1010 }}><Slam rot={-4}><Fat size={122} color={K.yellow}>SATU<br />KELUARGA!</Fat></Slam></div><Cash cx={400} cy={900} notes={false} /></At>
      <At at={0} to={ca}><Header no="MY" top="KAT MALAYSIA PUN" main="MERIAH!" bg={K.green} /></At>
      <At at={ca} to={bb}><Header no="MY" top="PERFECT 10 GATHERING" main="CAMERON HIGHLANDS" bg={K.green} /></At>
      <At at={bb} to={fu}><Header no="MY" top="PERFECT 10 GATHERING" main="BBQ MALAM" bg={K.green} /></At>
      <At at={fu} to={me}><Header no="MY" top="PIONEER" main="SPORTS CLUB" bg={K.green} /></At>
      <At at={me} to={end}><Header no="7" top="TAHUN BERSAMA" main="PIONEER GROUP" bg={K.ink} /></At>
    </Impact></AbsoluteFill>
  );
};

// ---------- 7. WHY IT IS EASY TO START ----------
const Tick: React.FC<{ y: number; at: number; children: React.ReactNode }> = ({ y, at, children }) => <At at={at} to={99}><TickIn y={y}>{children}</TickIn></At>;
const TickIn: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => {
  const f = useCurrentFrame(), s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.6 } }), d = Math.min(1, Math.max(0, (f - 3) / 7));
  return (
    <div style={{ position: "absolute", left: 90, top: y, display: "flex", alignItems: "center", gap: 26, translate: `${(1 - s) * -700}px 0` }}>
      <svg viewBox="0 0 100 100" width={96} style={{ overflow: "visible" }}><rect x={6} y={6} width={88} height={88} rx={16} fill={K.green} stroke="#fff" strokeWidth={6} /><path d="M24 52 L44 72 L84 20" fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} /></svg>
      <div style={{ fontFamily: BIG, fontSize: 75, lineHeight: 1.1, color: K.ink, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};
export const WhyEasy: React.FC = () => {
  const w = wordOf("senang"), end = 6.15, k = (r: number) => w("senang", r), red = { color: K.red };
  return (
    <AbsoluteFill><Impact at={k(0.8)} power={0.5}>
      <Backdrop bg={K.red} ray="#f0213a" cy={760} news={0.3} />
      {/* ruled notebook sheet */}
      <div style={{ position: "absolute", left: 40, top: 330, width: 900, height: 610, rotate: "-1.2deg", filter: "drop-shadow(0 18px 20px rgba(0,0,0,.45))" }}><div style={{ width: 900, height: 610, background: "repeating-linear-gradient(#fffdf5 0 62px, #b9d3e8 62px 65px)", clipPath: "polygon(0 1%, 20% 0, 50% 1%, 80% 0, 100% 1%, 99.4% 40%, 100% 99%, 70% 100%, 40% 98.8%, 15% 100%, 0 99%)", borderLeft: `8px solid ${K.red}` }} /></div>
      <At at={0} to={end}><Mid y={120}><Pop rot={-2} delay={-3}><Fat size={150}>NAK MULA PUN</Fat></Pop></Mid></At>
      <At at={k(0.8)} to={end}><div style={{ position: "absolute", left: 590, top: 245 }}><Slam rot={-5}><Paper seed="sng" bg={K.yellow} size={104} pad="4px 36px 14px">SENANG!</Paper></Slam></div></At>
      <Tick y={415} at={k(1.68)}>TAK PERLU <span style={red}>SIMPAN STOK</span></Tick>
      <Tick y={550} at={k(3.013)}>TAK PAYAH <span style={red}>BUKA KEDAI</span></Tick>
      <Tick y={685} at={k(4.36)}><span style={red}>PART TIME</span> PUN BOLEH</Tick>
      <Tick y={820} at={k(5.84)}>ADA <span style={red}>SUPPORT TEAM</span></Tick>
      <At at={k(0.3)} to={k(3.013)}><Photo n="k_selfie" trim={0.5} rate={0.35} seed="w1" x={40} y={960} w={500} h={350} rot={-4} enter="left" len={2.2} fx={0.5} fy={0.5} z={1.05} tag="Team kami" /></At>
      <At at={k(3.013)} to={end}><Photo n="s_boat" rate={0.4} seed="w2" x={40} y={960} w={500} h={350} rot={3} enter="left" len={3.6} fx={0.55} fy={0.5} z={1.05} tag="Team kami" /></At>
      <PresenterCutout pose={6} at={0} to={k(3.013)} x={590} w={410} from="right" />
      <PresenterCutout pose={5} at={k(3.013)} to={k(4.9)} x={690} w={275} from="right" />
      <PresenterCutout pose={4} at={k(4.9)} to={end} x={630} w={350} from="right" />
    </Impact></AbsoluteFill>
  );
};
