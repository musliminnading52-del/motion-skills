import React, { createContext, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/permanent-marker/400.css";
import TL from "./timeline.json";

export const FPS = TL.fps;
export const F = (s: number) => Math.round(s * FPS);
export const K = { red: "#d4001a", deep: "#a50034", yellow: "#ffc928", ink: "#141014", white: "#fff", cream: "#fff3dc", green: "#128c4b", blue: "#1c7fc4", fibre: "#fffaf0" };
export const BIG = "Anton, sans-serif", TXT = "Montserrat, sans-serif", HAND = "'Permanent Marker', cursive";
/** Seconds an outgoing photo stays under the incoming one, so a cut never shows an empty screen. */
export const HOLD = 0.3;
export const SHEET = 1340; // the caption sheet starts here: nothing important goes below it
/** Holds the render until the fonts are in. */
export const useFonts = () => { useState(() => { const h = delayRender("fonts"); Promise.all(["400 40px Anton", "900 40px Montserrat", "800 40px Montserrat", "400 40px 'Permanent Marker'"].map((f) => document.fonts.load(f))).then(() => continueRender(h)); }); };

export const ip = (f: number, a: [number, number], b: [number, number]) => interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
/** Scene second of a raw second in a voice take. */
export const wordOf = (id: string) => {
  const vo = Object.fromEntries(TL.scenes.find((s) => s.id === id)!.vo as [string, number][]);
  return (take: string, raw: number) => vo[take] + raw / TL.tempo;
};
export const SceneStart = createContext(0);
/** Children show from `at` to `to` (scene seconds); their useCurrentFrame() starts at 0. */
export const At: React.FC<{ at: number; to: number; children: React.ReactNode }> = ({ at, to, children }) => <Sequence from={F(at)} durationInFrames={Math.max(1, F(to) - F(at))}>{children}</Sequence>;

/** Stop-motion jitter: a new small offset every 5 frames. */
export const boil = (f: number, seed: string, amp = 1) => {
  const k = Math.floor(f / 5);
  return { dx: (random(seed + "x" + k) - 0.5) * 5 * amp, dy: (random(seed + "y" + k) - 0.5) * 5 * amp, r: (random(seed + "r" + k) - 0.5) * 1.4 * amp };
};
/** Jagged torn outline, `amp` pixels deep. */
export const torn = (seed: string, amp: number, n = 20) => {
  const p: string[] = [], j = (q: string) => (random(seed + q) * amp).toFixed(1);
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${j("t" + i)}px`);
  for (let i = 1; i <= n; i++) p.push(`calc(100% - ${j("r" + i)}px) ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n) * 100}% calc(100% - ${j("b" + i)}px)`);
  for (let i = n - 1; i >= 1; i--) p.push(`${j("l" + i)}px ${(i / n) * 100}%`);
  return `polygon(${p.join(",")})`;
};
const SHADOW = "drop-shadow(0 16px 18px rgba(20,5,0,.5))";
export const DOTS: React.CSSProperties = { backgroundImage: "radial-gradient(rgba(0,0,0,.15) 22%, transparent 24%)", backgroundSize: "26px 26px" };

/** Newsprint collage on coloured paper, sun rays, halftone and real fibre. */
export const Backdrop: React.FC<{ bg: string; ray: string; cy?: number; news?: number }> = ({ bg, ray, cy = 700, news = 0.2 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 1500, top: cy - 1500, width: 3000, height: 3000, rotate: `${Math.floor(f / 3) * 0.7}deg`, background: `repeating-conic-gradient(${ray} 0deg 9deg, transparent 9deg 18deg)`, maskImage: "radial-gradient(circle, #000 20%, transparent 62%)" }} />
      <AbsoluteFill style={{ opacity: news, mixBlendMode: "multiply", scale: String(1.05 + f * 0.0004) }}><Img src={staticFile("img/news.png")} style={{ width: 1080, height: 1920 }} /></AbsoluteFill>
      <AbsoluteFill style={DOTS} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("img/paper.png")})`, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

export const Pop: React.FC<{ children: React.ReactNode; rot?: number; delay?: number }> = ({ children, rot = 0, delay = 0 }) => {
  const f = useCurrentFrame() - delay, s = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  return <div style={{ scale: String(0.5 + 0.5 * s), opacity: ip(f, [0, 3], [0, 1]), rotate: `${rot + (1 - s) * 8}deg` }}>{children}</div>;
};
/** Falls from filling the screen to its place. */
export const Slam: React.FC<{ children: React.ReactNode; rot?: number; delay?: number }> = ({ children, rot = -3, delay = 0 }) => {
  const f = useCurrentFrame() - delay, s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 220, mass: 0.7 } });
  return <div style={{ scale: String(3 - 2 * s), rotate: `${rot + (1 - s) * -10}deg`, opacity: ip(f, [0, 2], [0, 1]), filter: s < 0.9 ? `blur(${(1 - s) * 10}px)` : undefined }}>{children}</div>;
};
/** Full-width centred row. */
export const Mid: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", top: y, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>;

/** Torn paper label: white fibre edge, coloured sheet, shadow. */
export const Paper: React.FC<{ children: React.ReactNode; bg?: string; color?: string; seed: string; pad?: string; size?: number; font?: string }> = ({ children, bg = K.white, color = K.ink, seed, pad = "20px 38px 24px", size = 64, font = BIG }) => (
  <div style={{ filter: SHADOW }}><div style={{ background: K.fibre, clipPath: torn(seed + "o", 11), padding: 11 }}>
    <div style={{ background: bg, ...DOTS, backgroundColor: bg, color, clipPath: torn(seed + "i", 9), padding: pad, textAlign: "center", fontFamily: font, fontSize: size, lineHeight: 1.16, whiteSpace: "nowrap" }}>{children}</div>
  </div></div>
);
/** Sticker lettering: fat fill, dark rim, hard drop. */
export const Fat: React.FC<{ size: number; color?: string; rim?: string; children: React.ReactNode }> = ({ size, color = K.white, rim = K.ink, children }) => (
  <div style={{ fontFamily: BIG, fontSize: size, lineHeight: 1.12, letterSpacing: size * 0.008, color, WebkitTextStroke: `${size * 0.15}px ${rim}`, paintOrder: "stroke fill", filter: `drop-shadow(0 ${size * 0.05}px 0 ${K.deep}) drop-shadow(0 ${size * 0.08}px ${size * 0.08}px rgba(20,5,0,.45))`, textAlign: "center", whiteSpace: "nowrap" }}>{children}</div>
);

type Dir = "left" | "right" | "up" | "down";
const FROM: Record<Dir, [number, number]> = { left: [-1150, 0], right: [1150, 0], up: [0, 1400], down: [0, -1400] };
/** Trip footage as a torn photo print. (fx, fy): the point of the frame kept in the middle; z: zoom. It swings in with 3D depth, then punches in slowly. */
export const Photo: React.FC<{ n: string; x: number; y: number; w: number; h: number; seed: string; len: number; fx?: number; fy?: number; z?: number; z2?: number; trim?: number; rate?: number; rot?: number; enter?: Dir; tag?: string; lead?: number }> = ({ n, x, y, w, h, seed, len, fx = 0.5, fy = 0.42, z = 1.1, z2 = z * 1.1, trim = 0, rate = 1, rot = 0, enter = "up", tag, lead = 0 }) => {
  const g = useCurrentFrame(), f = g + lead, s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 190, mass: 0.6 } });
  const [dx, dy] = FROM[enter], b = boil(f, seed, 0.6), pad = 16, W = w - 2 * pad, H = h - 2 * pad;
  const k = Math.max(W / 1920, H / 1080) * interpolate(g, [0, len * FPS], [z, z2]), vw = 1920 * k, vh = 1080 * k;
  const clamp = (v: number, lo: number) => Math.min(0, Math.max(lo, v));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1500 }}>
      <div style={{ width: w, height: h, transform: `translate(${(1 - s) * dx + b.dx}px, ${(1 - s) * dy + b.dy}px) rotateY(${(1 - s) * (dx ? -Math.sign(dx) * 55 : 0)}deg) rotateX(${(1 - s) * (dy ? 45 : 0)}deg) rotate(${rot + b.r * 0.4}deg)`, filter: `${s < 0.85 ? `blur(${(1 - s) * 9}px) ` : ""}${SHADOW}` }}>
        <div style={{ width: w, height: h, background: K.fibre, clipPath: torn(seed + "o", 12) }}>
          <div style={{ position: "absolute", inset: pad, overflow: "hidden", clipPath: torn(seed + "i", 8) }}>
            <Video src={staticFile(`video/${n}.mp4`)} trimBefore={F(trim)} playbackRate={rate} muted style={{ position: "absolute", width: vw, height: vh, left: clamp(W / 2 - fx * vw, W - vw), top: clamp(H / 2 - fy * vh, H - vh) }} />
          </div>
        </div>
        {tag ? <div style={{ position: "absolute", left: 26, bottom: -18, background: K.yellow, color: K.ink, fontFamily: HAND, fontSize: 40, padding: "2px 22px 4px", rotate: "-2deg", boxShadow: "0 6px 10px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{tag}</div> : null}
        <div style={{ position: "absolute", left: w / 2 - 80, top: -20, width: 160, height: 44, background: "rgba(255,233,150,.78)", rotate: "-3deg", boxShadow: "0 2px 5px rgba(0,0,0,.25)" }} />
      </div>
    </div>
  );
};

/** Impact: white flash and a short decaying shake around its children. */
export const Impact: React.FC<{ at: number; children: React.ReactNode; power?: number }> = ({ at, children, power = 1 }) => {
  const f = useCurrentFrame() - F(at), on = f >= 0 && f < 14, a = on ? (1 - f / 14) * 22 * power : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${Math.sin(f * 2.3) * a}px ${Math.cos(f * 2.9) * a}px`, scale: String(1 + (on ? (1 - f / 14) * 0.05 * power : 0)) }}>{children}</AbsoluteFill>
      {f >= 0 && f < 5 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.5 * (1 - f / 5) }} /> : null}
    </AbsoluteFill>
  );
};

const draw = (f: number, a: number, b: number) => ({ strokeDasharray: 1, strokeDashoffset: 1 - ip(f, [a, b], [0, 1]), pathLength: 1 });
/** Hand-drawn arrow that draws itself. */
export const Arrow: React.FC<{ x: number; y: number; w?: number; rot?: number; flip?: boolean; color?: string }> = ({ x, y, w = 200, rot = 0, flip, color = K.yellow }) => {
  const f = useCurrentFrame(), wob = Math.floor(f / 6) % 2 ? 2 : -2;
  const line = (stroke: string, sw: number) => <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d="M12 30 C60 -6 130 10 168 92" {...draw(f, 0, 9)} /><path d="M128 74 L172 98 L186 48" {...draw(f, 8, 13)} /></g>;
  return <svg viewBox="-10 -10 220 130" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", rotate: `${rot + wob}deg`, scale: flip ? "-1 1" : undefined, filter: "drop-shadow(0 5px 4px rgba(0,0,0,.35))" }}>{line(K.ink, 26)}{line(color, 14)}</svg>;
};
export const Bubble: React.FC<{ x: number; y: number; seed: string; size?: number; rot?: number; tail?: "left" | "right"; children: React.ReactNode }> = ({ x, y, size = 70, rot = -3, tail = "right", children }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop rot={rot}><div style={{ position: "relative", filter: SHADOW }}>
    <svg width={80} height={80} style={{ position: "absolute", bottom: -50, [tail]: 60, overflow: "visible", scale: tail === "left" ? "-1 1" : undefined }}><path d="M0 0 L60 0 L76 70 Z" fill="#fff" stroke={K.ink} strokeWidth={8} strokeLinejoin="round" /></svg>
    <div style={{ position: "relative", background: "#fff", border: `8px solid ${K.ink}`, borderRadius: 44, padding: "12px 38px 18px", fontFamily: HAND, fontSize: size, lineHeight: 1.1, color: K.ink, whiteSpace: "nowrap", textAlign: "center" }}>{children}</div>
  </div></Pop></div>
);

// ---- little paper icons ----
type P = { x: number; y: number; w: number; rot?: number };
const Icon: React.FC<P & { box?: string; children: React.ReactNode }> = ({ x, y, w, rot = 0, box = "0 0 100 100", children }) => {
  const f = useCurrentFrame(), b = boil(f, `${x}${y}`, 1.4), s = spring({ frame: f, fps: FPS, config: { damping: 10, stiffness: 180, mass: 0.5 } });
  return <svg viewBox={box} width={w} height={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", scale: String(s), rotate: `${rot + b.r * 3}deg`, filter: "drop-shadow(0 8px 7px rgba(0,0,0,.45))" }}><g stroke="#fff" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke">{children}</g></svg>;
};
/** Ketupat: woven palm-leaf diamond with tails. */
export const Ketupat: React.FC<P> = (p) => <Icon {...p}><path d="M50 78 C46 88 50 94 42 100 M54 78 C60 88 56 94 64 100" fill="none" stroke="#2f9e44" strokeWidth={6} /><path d="M50 4 L94 44 L50 84 L6 44Z" fill="#2b8a3e" /><g stroke="none">{Array.from({ length: 16 }, (_, i) => { const a = i % 4, b = Math.floor(i / 4), cx = 50 + (a - b) * 11, cy = 14 + (a + b) * 10; return (a + b) % 2 ? <path key={i} d={`M${cx} ${cy - 9} L${cx + 10} ${cy} L${cx} ${cy + 9} L${cx - 10} ${cy}Z`} fill="#8ce99a" /> : <path key={i} d={`M${cx} ${cy - 9} L${cx + 10} ${cy} L${cx} ${cy + 9} L${cx - 10} ${cy}Z`} fill="#40c057" />; })}</g><path d="M50 4 C40 -12 60 -12 50 4" fill="none" stroke="#2b8a3e" strokeWidth={5} /></Icon>;
export const Wa: React.FC<P> = (p) => <Icon {...p}><path d="M50 8 A42 42 0 1 1 29 86 L8 92 L14 71 A42 42 0 0 1 50 8Z" fill="#25d366" /><path d="M36 28 C30 30 28 38 32 47 C38 60 48 69 60 72 C68 74 74 68 73 62 L62 56 L56 62 C49 59 43 53 40 46 L45 40 L41 29Z" fill="#fff" stroke="none" /></Icon>;
export const Pin: React.FC<P> = (p) => <Icon {...p}><path d="M50 96 C30 66 16 52 16 36 A34 32 0 0 1 84 36 C84 52 70 66 50 96Z" fill={K.red} /><circle cx={50} cy={36} r={12} fill="#fff" stroke="none" /></Icon>;
/** Paper plane on a dashed path across the screen. */
export const Plane: React.FC<{ y: number; len?: number }> = ({ y, len = 1 }) => {
  const f = useCurrentFrame(), t = interpolate(f, [0, len * FPS], [0, 1], { extrapolateRight: "clamp" }), px = -160 + t * 1400, py = y - Math.sin(t * Math.PI) * 130;
  return <>
    <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: y - 260, overflow: "visible" }}><path d={Array.from({ length: 40 }, (_, i) => { const u = (i / 39) * t; return `${i ? "L" : "M"}${-160 + u * 1400} ${260 - Math.sin(u * Math.PI) * 130}`; }).join(" ")} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="26 22" strokeLinecap="round" /></svg>
    <svg viewBox="0 0 100 100" width={170} style={{ position: "absolute", left: px - 85, top: py - 85, overflow: "visible", rotate: `${-22 + t * 44}deg`, filter: SHADOW }}><path d="M4 46 L96 14 L62 88 L46 60Z" fill="#fff" stroke={K.ink} strokeWidth={4} strokeLinejoin="round" /><path d="M96 14 L46 60 L44 82 L56 68Z" fill="#dcdcdc" stroke={K.ink} strokeWidth={4} strokeLinejoin="round" /></svg>
  </>;
};
/** Paper notes ("RM", not real currency art) and confetti thrown from a point. */
export const Cash: React.FC<{ cx: number; cy: number; n?: number; notes?: boolean }> = ({ cx, cy, n = 34, notes = true }) => {
  const f = useCurrentFrame();
  return <>{Array.from({ length: n }, (_, i) => {
    const a = -Math.PI * (0.05 + 0.9 * random(`a${i}`)), v = 16 + random(`v${i}`) * 26, d = (1 - Math.pow(0.9, f)) * 9 * v, note = notes && i % 2 === 0;
    const st: React.CSSProperties = { position: "absolute", left: cx + Math.cos(a) * d, top: cy + Math.sin(a) * d + f * f * 0.55, rotate: `${random(`r${i}`) * 360 + f * (i % 3 ? 9 : -8)}deg`, opacity: ip(f, [34, 46], [1, 0]) };
    return note ? <div key={i} style={{ ...st, width: 120, height: 62, background: i % 4 ? "#2f9e44" : "#1c7fc4", border: "5px solid #fff", boxShadow: "0 6px 8px rgba(0,0,0,.35)", color: "#fff", fontFamily: BIG, fontSize: 36, lineHeight: "50px", textAlign: "center", boxSizing: "border-box" }}>RM</div>
      : <div key={i} style={{ ...st, width: 16 + random(`w${i}`) * 20, height: 12 + random(`h${i}`) * 14, background: [K.yellow, "#fff", K.red, K.green][i % 4] }} />;
  })}</>;
};
