import React, { useLayoutEffect, useRef } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { DOTS, ip, K } from "./ui";

/** Torn sheet that sweeps up across each scene boundary; the cut is hidden at the middle frame.
 *  Drawn on a canvas: as HTML or SVG, Chromium at random left stale raster tiles of it on screen after the wipe. */
export const PaperWipes: React.FC<{ cuts: { at: number; color: string }[] }> = ({ cuts }) => {
  const frame = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.clearRect(0, 0, 1080, 1920);
    const cut = cuts.find((c) => Math.abs(frame - c.at) <= 7);
    if (!cut) return;
    const top = interpolate(frame - cut.at, [-7, -1, 1, 7], [2050, -130, -130, -2300], { easing: Easing.inOut(Easing.quad) });
    const sheet = (dy: number, k: string, fill: string) => {
      const x = (i: number) => -20 + (i / 24) * 1120, j = (i: number, side: string) => random(`${cut.at}${k}${side}${i}`) * 60, p = new Path2D();
      for (let i = 0; i <= 24; i++) p.lineTo(x(i), top + dy + j(i, "t"));
      for (let i = 24; i >= 0; i--) p.lineTo(x(i), top + 2180 - dy - j(i, "b"));
      g.fillStyle = fill; g.fill(p); return p;
    };
    sheet(-18, "e", "rgba(0,0,0,.25)"); sheet(0, "e", "#fbf7ef");
    g.save(); g.clip(sheet(24, "p", cut.color)); g.fillStyle = "rgba(0,0,0,.16)"; g.beginPath();
    for (let y = 13; y < 1920; y += 26) for (let x = 13; x < 1080; x += 26) { g.moveTo(x + 4, y); g.arc(x, y, 4, 0, Math.PI * 2); }
    g.fill(); g.restore();
  }, [frame, cuts]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />;
};

/** A sheet already ripped down the middle that flies apart. */
export const RipOpen: React.FC<{ color?: string }> = ({ color = K.red }) => {
  const f = useCurrentFrame(), p = ip(f, [2, 20], [0, 1]);
  const zig = Array.from({ length: 30 }, (_, i) => [540 + (random(`z${i}`) - 0.5) * 120, (i / 29) * 1400] as const);
  return <>{([-1, 1] as const).map((side) => {
    const pts = (o: number) => `polygon(${[...zig.map(([x, y]) => `${x + side * o}px ${y}px`), side < 0 ? "-100px 1400px, -100px 0px" : "1180px 1400px, 1180px 0px"].join(",")})`;
    return <div key={side} style={{ position: "absolute", inset: 0, translate: `${side * (400 + p * 560)}px ${p * 60}px`, rotate: `${side * (3 + p * 16)}deg`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,.6))" }}>
      <div style={{ position: "absolute", inset: 0, background: K.fibre, clipPath: pts(0) }} /><div style={{ position: "absolute", inset: 0, ...DOTS, backgroundColor: color, clipPath: pts(26) }} /></div>;
  })}</>;
};
