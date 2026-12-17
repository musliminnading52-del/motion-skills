import React from "react";
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { DUR, FONT, FPS, H, W, at, back, eo, f, ip } from "./lib";

// Style: dark cool grade, glowing electric-blue keywords with small white italic lead-ins, thin neon HUD boxes
// with numbered nodes, "No. n" badges and a node network for the products. Every cue hangs off a spoken phrase.
const BLUE = "#3b74ff";
const GLOW = "0 0 10px rgba(70,130,255,0.95), 0 0 28px rgba(40,95,255,0.8), 0 0 60px rgba(30,70,255,0.55)";
const LINE = "rgba(110,160,255,0.95)";
const BOXGLOW = "0 0 12px rgba(60,120,255,0.9), inset 0 0 12px rgba(60,120,255,0.35)";

const K = {
  cash: at("Kalau beli cash"), c1: at("duit besar"), c2: at("satu hingga dua"), c3: at("Lepas tu"),
  sub: at("Kalau ambil LG"), s1: at("tak ada bayaran"), s2: at("Bayar bulanan je"), s3: at("Waranti lima"), s4: at("Servis penyelenggaraan"),
  own: at("Bila habis kontrak"),
  prod: at("Ada untuk"),
  items: ["peti sejuk", "mesin basuh", "aircond", "penapis air", "penapis udara", "TV"].map((p) => at(p)),
  verdict: at("Jadi mana"),
  cta: at("Datang LG"), follow: at("Follow"), share: at("share"), like: at("like"),
};
const END = DUR;
const useT = () => useCurrentFrame() / FPS;

/* ---------- kinetic type: small italic lead + big glowing keyword ---------- */
type Beat = { t: number; lead?: string; key: string; sub?: string };
const BEATS: Beat[] = [
  { t: at("Nak beli"), lead: "nak beli barang LG", key: "cash?" },
  { t: at("ke ansuran"), lead: "atau", key: "ansuran?" },
  { t: at("Ramai tersalah"), lead: "ramai yang", key: "tersalah", sub: "pilih" },
  { t: at("Jom saya"), lead: "jom saya terangkan", key: "bezanya" },
  { t: K.own, lead: "bila habis kontrak", key: "barang tu" },
  { t: at("jadi milik"), lead: "jadi", key: "milik awak" },
  { t: at("Tak payah"), lead: "tak payah bayar", key: "bulanan", sub: "lagi" },
  { t: K.verdict, lead: "jadi mana", key: "paling best?" },
  { t: at("Kalau nak simpan"), lead: "nak simpan duit tunai", key: "tak pening", sub: "pasal servis" },
  { t: at("LG Subscribe memang"), lead: "LG Subscribe memang", key: "berbaloi" },
];
// a beat runs until the next beat or the next HUD scene, whichever comes first
const STOPS = [K.cash, K.sub, K.prod, K.cta, END].concat(BEATS.map((b) => b.t)).sort((a, b) => a - b);
const stopAfter = (t: number) => STOPS.find((s) => s > t + 0.01) ?? END;

const Kinetic: React.FC = () => {
  const t = useT();
  const b = [...BEATS].reverse().find((x) => t >= x.t - 0.05);
  if (!b) return null;
  const end = stopAfter(b.t);
  if (t > end) return null;
  const out = ip(t, [end - 0.12, end], [1, 0]);
  const kIn = ip(t, [b.t + 0.05, b.t + 0.32], [0, 1], eo);
  const lead = ip(t, [b.t - 0.05, b.t + 0.2], [0, 1], eo);
  const sub = ip(t, [b.t + 0.35, b.t + 0.6], [0, 1], eo);
  const flick = t - b.t < 0.4 ? 0.75 + 0.25 * Math.abs(Math.sin((t - b.t) * 60)) : 1; // neon switch-on flicker
  const size = b.key.length > 9 ? 124 : 150;
  return (
    <div style={{ position: "absolute", top: 930, width: "100%", textAlign: "center", fontFamily: FONT, opacity: out }}>
      {b.lead && <div style={{ fontSize: 46, fontStyle: "italic", fontWeight: 500, color: "#fff", opacity: lead, transform: `translateX(${(1 - lead) * -40}px)`,
        textShadow: "0 2px 12px rgba(0,0,0,0.8)", marginBottom: -6 }}>{b.lead}</div>}
      <div style={{ fontSize: size, fontWeight: 900, letterSpacing: -4, lineHeight: 1, color: "#6f9dff",
        WebkitTextStroke: "2px rgba(190,215,255,0.9)", textShadow: GLOW, opacity: kIn * flick,
        transform: `translateY(${(1 - kIn) * 50}px) scale(${0.9 + 0.1 * kIn})`, filter: `blur(${(1 - kIn) * 10}px)` }}>{b.key}</div>
      {b.sub && <div style={{ fontSize: 46, fontStyle: "italic", fontWeight: 500, color: "#fff", opacity: sub, marginTop: 4, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{b.sub}</div>}
    </div>
  );
};

/* ---------- HUD pieces ---------- */
const Badge: React.FC<{ n: number; t0: number; t1: number; label: string }> = ({ n, t0, t1, label }) => {
  const t = useT();
  if (t < t0 - 0.05 || t > t1) return null;
  const k = ip(t, [t0, t0 + 0.35], [0, 1], back) * ip(t, [t1 - 0.15, t1], [1, 0]);
  const spark = ip(t, [t0 + 0.2, t0 + 0.6], [0, 1], eo);
  return (
    <div style={{ position: "absolute", top: 960, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 22, fontFamily: FONT, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ position: "relative", width: 130, height: 130, borderRadius: 65, border: `3px solid ${LINE}`, boxShadow: BOXGLOW, background: "rgba(10,20,60,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, color: "#fff", fontWeight: 900, fontSize: 40, textShadow: GLOW }}>
        No.{n}
        <div style={{ position: "absolute", right: -6, top: 6, fontSize: 34, color: "#fff", opacity: spark, transform: `rotate(${spark * 90}deg) scale(${0.5 + spark * 0.5})`, textShadow: GLOW }}>✦</div>
      </div>
      <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: -2, color: "#6f9dff", WebkitTextStroke: "1.5px rgba(190,215,255,0.9)", textShadow: GLOW, transform: `translateX(${(1 - k) * 40}px)` }}>{label}</div>
    </div>
  );
};

const Row: React.FC<{ i: number; t0: number; good: boolean; text: string }> = ({ i, t0, good, text }) => {
  const t = useT();
  const k = ip(t, [t0, t0 + 0.3], [0, 1], eo);
  return (
    <div style={{ position: "relative", border: `2px solid ${LINE}`, boxShadow: BOXGLOW, borderRadius: 6, padding: "16px 22px", margin: "0 0 26px", background: "rgba(8,14,40,0.45)",
      opacity: k, transform: `translateY(${(1 - k) * 24}px)`, clipPath: `inset(-30px ${(1 - k) * 100}% -30px -30px)` }}>
      <span style={{ fontSize: 40, fontStyle: "italic", fontWeight: 600, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        <span style={{ color: good ? "#6ff3c8" : "#ff6b7d", fontStyle: "normal", fontWeight: 900, marginRight: 14 }}>{good ? "✓" : "✕"}</span>{text}
      </span>
      <div style={{ position: "absolute", right: -18, top: -18, width: 36, height: 36, borderRadius: 18, background: BLUE, color: "#fff", fontWeight: 900, fontSize: 22,
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: BOXGLOW }}>{i}</div>
      <div style={{ position: "absolute", left: -5, top: -5, width: 9, height: 9, background: "#cfe0ff", boxShadow: BOXGLOW }} />
      <div style={{ position: "absolute", left: -5, bottom: -5, width: 9, height: 9, background: "#cfe0ff", boxShadow: BOXGLOW }} />
    </div>
  );
};

const Cursor: React.FC<{ path: [number, number, number][] }> = ({ path }) => {
  const t = useT();
  if (t < path[0][0] || t > path[path.length - 1][0]) return null;
  const seg = Math.max(0, path.findIndex((p, i) => i === path.length - 1 || t < path[i + 1][0]));
  const [t0, x0, y0] = path[seg]; const [t1, x1, y1] = path[Math.min(seg + 1, path.length - 1)];
  const u = t1 > t0 ? ip(t, [t0, Math.min(t1, t0 + 0.5)], [0, 1]) : 1;
  return (
    <svg style={{ position: "absolute", left: x0 + (x1 - x0) * u, top: y0 + (y1 - y0) * u, filter: "drop-shadow(0 0 8px rgba(60,200,255,0.9))" }} width="70" height="70" viewBox="0 0 24 24">
      <path d="M3 2 L21 11 L13 13 L10 21 Z" fill="#35d4ff" stroke="#e8fbff" strokeWidth="1" />
    </svg>
  );
};

const HudList: React.FC<{ t0: number; t1: number; rows: [number, string][]; good: boolean; fine?: boolean }> = ({ t0, t1, rows, good, fine }) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const o = ip(t, [t1 - 0.15, t1], [1, 0]);
  return (
    <div style={{ position: "absolute", left: 130, right: 130, top: 900, fontFamily: FONT, opacity: o }}>
      {rows.map(([rt, txt], i) => <Row key={i} i={i + 1} t0={rt} good={good} text={txt} />)}
      {fine && <div style={{ fontSize: 22, color: "rgba(255,255,255,0.75)", fontStyle: "italic", textAlign: "center" }}>*Tertakluk terma &amp; syarat LG · lg.com/my/lg-subscribe</div>}
    </div>
  );
};

/* ---------- product network around the head ---------- */
const PRODUCTS: [string, string, number, number][] = [
  ["fridge", "Peti sejuk", 40, 250], ["washer", "Mesin basuh", 30, 520], ["ac", "Aircond", 60, 790],
  ["water", "Penapis air", 820, 250], ["air", "Penapis udara", 830, 520], ["tv", "TV", 800, 790],
];
const HUB = { x: 540, y: 1180 };
const Network: React.FC = () => {
  const t = useT();
  const t1 = K.verdict;
  if (t < K.prod - 0.05 || t > t1) return null;
  const o = ip(t, [t1 - 0.2, t1], [1, 0]);
  const hub = ip(t, [K.prod, K.prod + 0.35], [0, 1], back);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: o }}>
      <svg width={W} height={H} style={{ position: "absolute", filter: "drop-shadow(0 0 6px rgba(70,130,255,0.9))" }}>
        {PRODUCTS.map(([img, , x, y], i) => {
          const k = ip(t, [K.items[i], K.items[i] + 0.35], [0, 1], eo);
          const cx = x + 110, cy = y + 100;
          return <line key={img} x1={HUB.x} y1={HUB.y} x2={HUB.x + (cx - HUB.x) * k} y2={HUB.y + (cy - HUB.y) * k} stroke={LINE} strokeWidth={3} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: HUB.x - 200, top: HUB.y - 55, width: 400, height: 110, borderRadius: 55, border: `3px solid ${LINE}`, boxShadow: BOXGLOW,
        background: "rgba(10,20,60,0.7)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${hub})`,
        fontSize: 46, fontWeight: 900, color: "#fff", textShadow: GLOW }}>LG Subscribe</div>
      <div style={{ position: "absolute", top: HUB.y + 75, width: "100%", textAlign: "center", fontSize: 42, fontStyle: "italic", color: "#fff", opacity: hub, textShadow: "0 2px 10px #000" }}>ada untuk</div>
      {PRODUCTS.map(([img, name, x, y], i) => {
        const k = ip(t, [K.items[i] + 0.1, K.items[i] + 0.4], [0, 1], back);
        return (
          <div key={img} style={{ position: "absolute", left: x, top: y, width: 220, opacity: Math.min(1, k * 2), transform: `scale(${k})`, textAlign: "center" }}>
            <div style={{ height: 190, borderRadius: 18, background: "#fff", border: `3px solid ${LINE}`, boxShadow: BOXGLOW, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              <Img src={staticFile(`img/${img}.jpg`)} style={{ maxWidth: "90%", maxHeight: "90%", objectFit: "contain" }} />
            </div>
            <div style={{ display: "inline-block", marginTop: 8, background: BLUE, color: "#fff", fontSize: 28, fontWeight: 800, padding: "4px 14px", borderRadius: 8, boxShadow: BOXGLOW }}>{name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- verdict arc + CTA ---------- */
const Arc: React.FC = () => {
  const t = useT();
  const t0 = at("berbaloi");
  if (t < t0 || t > K.cta) return null;
  const k = ip(t, [t0, t0 + 0.5], [0, 1], eo);
  return (
    <svg width={W} height={H} style={{ position: "absolute", filter: "drop-shadow(0 0 8px rgba(70,130,255,0.95))", opacity: ip(t, [K.cta - 0.15, K.cta], [1, 0]) }}>
      <path d="M 210 1190 Q 540 1310 870 1190" stroke={LINE} strokeWidth={5} fill="none" strokeDasharray="800" strokeDashoffset={800 * (1 - k)} strokeLinecap="round" />
      <text x={862} y={1205} fontSize={52} fill="#fff" opacity={k}>✦</text>
    </svg>
  );
};

const Cta: React.FC = () => {
  const t = useT();
  if (t < K.cta - 0.05) return null;
  const k = ip(t, [K.cta, K.cta + 0.4], [0, 1], eo);
  const chip = (txt: string, t0: number, n: number) => {
    const c = ip(t, [t0, t0 + 0.25], [0, 1], back);
    return (
      <div key={txt} style={{ position: "relative", border: `2px solid ${LINE}`, boxShadow: BOXGLOW, borderRadius: 6, padding: "10px 26px", background: "rgba(8,14,40,0.55)",
        fontSize: 38, fontWeight: 800, fontStyle: "italic", color: "#fff", transform: `scale(${c})`, opacity: Math.min(1, c * 2) }}>
        {txt}
        <div style={{ position: "absolute", right: -14, top: -14, width: 28, height: 28, borderRadius: 14, background: BLUE, fontSize: 17, fontStyle: "normal", display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 860, fontFamily: FONT, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ textAlign: "center", fontSize: 44, fontStyle: "italic", color: "#fff", textShadow: "0 2px 10px #000" }}>datang tengok sendiri di</div>
      <div style={{ textAlign: "center", fontSize: 112, fontWeight: 900, letterSpacing: -3, color: "#6f9dff", WebkitTextStroke: "2px rgba(190,215,255,0.9)", textShadow: GLOW, lineHeight: 1.05 }}>Kipmall Bangi</div>
      <div style={{ display: "flex", gap: 20, alignItems: "center", justifyContent: "center", marginTop: 18 }}>
        <Img src={staticFile("img/kedai.jpg")} style={{ width: 300, height: 190, objectFit: "cover", borderRadius: 10, border: `3px solid ${LINE}`, boxShadow: BOXGLOW }} />
        <Img src={staticFile("img/logo.jpg")} style={{ width: 300, borderRadius: 10, border: `3px solid ${LINE}`, boxShadow: BOXGLOW }} />
      </div>
      <div style={{ display: "flex", gap: 30, justifyContent: "center", marginTop: 30 }}>
        {chip("Follow", K.follow, 1)}{chip("Share", K.share, 2)}{chip("Like", K.like, 3)}
      </div>
    </div>
  );
};

/* ---------- sound ---------- */
const SFX: [number, string, number][] = [
  ...BEATS.map((b): [number, string, number] => [b.t, "whoosh", 0.28]),
  [K.cash, "shimmer", 0.45], [K.c1 + 0.05, "tick", 0.5], [K.c2, "tick", 0.5], [K.c3, "tick", 0.5],
  [K.sub, "shimmer", 0.45], [K.s1, "tick", 0.5], [K.s2, "tick", 0.5], [K.s3, "tick", 0.5], [K.s4, "tick", 0.5],
  [at("jadi milik"), "thump", 0.6], [K.prod, "whoosh", 0.45], ...K.items.map((x): [number, string, number] => [x + 0.1, "pop", 0.4]),
  [at("berbaloi"), "ding", 0.5], [K.cta, "shimmer", 0.45], [K.follow, "pop", 0.45], [K.share, "pop", 0.45], [K.like, "ding", 0.4],
];

const AROLL = "video/aroll.mp4";
const hasAroll = () => getStaticFiles().some((s) => s.name === AROLL);

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {hasAroll()
      ? <OffthreadVideo src={staticFile(AROLL)} style={{ width: W, height: H, objectFit: "cover", filter: "brightness(0.78) contrast(1.12) saturate(0.78) hue-rotate(-6deg)" }} />
      : <AbsoluteFill style={{ background: "linear-gradient(#3a3f4b,#15171c)" }} />}
    {/* cool tint + vignette: the moody look the user asked to copy */}
    <AbsoluteFill style={{ background: "linear-gradient(rgba(60,90,200,0.22), rgba(20,30,80,0.3))", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
    <Kinetic />
    <Badge n={1} t0={K.cash} t1={K.c1} label="beli cash" />
    <HudList t0={K.c1 - 0.05} t1={K.sub} good={false} rows={[[K.c1, "Bayar penuh sekali gus"], [K.c2, "Waranti 1–2 tahun je"], [K.c3, "Servis & rosak: tanggung sendiri"]]} />
    <Cursor path={[[K.c1, 960, 860], [K.c2, 900, 1000], [K.c3, 920, 1150], [K.sub - 0.1, 940, 1300]]} />
    <Badge n={2} t0={K.sub} t1={K.s1} label="LG Subscribe" />
    <HudList t0={K.s1 - 0.05} t1={K.own} good fine rows={[[K.s1, "Tiada bayaran pendahuluan"], [K.s2, "Bayar bulanan je"], [K.s3, "Waranti 5 atau 7 tahun*"], [K.s4, "Servis + barang guna habis termasuk"]]} />
    <Network />
    <Arc />
    <Cta />
    <Audio src={staticFile("audio/music.wav")} volume={0.28} />
    {SFX.map(([t, n, v], i) => (
      <Sequence key={i} from={Math.max(0, f(t))} name={`sfx-${n}`}><Audio src={staticFile(`audio/${n}.wav`)} volume={v} /></Sequence>
    ))}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="CashVsAnsuran" component={Film} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(END * FPS)} />
);
