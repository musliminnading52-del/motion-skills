import React from "react";
import { Img, random, spring, staticFile, useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { At, DOTS, F, FPS, K, SHEET, TXT, wordOf } from "./ui";

type Words = [string, number][];
/** Word-by-word caption, timed from the ElevenLabs take. "*" marks a key word.
 *  `t0`: scene second at which this component was mounted; the first word, unless the line is already up before it is spoken. */
export const Line: React.FC<{ words: Words; sec: (raw: number) => number; size?: number; t0?: number }> = ({ words, sec, size, t0 = sec(words[0][1]) }) => {
  const f = useCurrentFrame(), chars = words.reduce((a, [w]) => a + w.replace("*", "").length + 1, 0);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", columnGap: "0.46em", fontFamily: TXT, fontWeight: 900, fontSize: size ?? Math.min(86, 1230 / chars), lineHeight: 1.2, whiteSpace: "nowrap" }}>
      {words.map(([w, r], i) => {
        const g = f - F(sec(r) - t0), key = w.startsWith("*"), s = spring({ frame: g, fps: FPS, config: { damping: 9, stiffness: 240, mass: 0.5 } }), now = g >= 0 && f < F(sec(words[i + 1]?.[1] ?? 99) - t0);
        return <span key={i} style={{ display: "inline-block", color: key ? K.yellow : "#fff", opacity: g < 0 ? 0.25 : 1, scale: String(g < 0 ? 0.92 : 0.8 + 0.2 * s + (now ? 0.06 : 0)), translate: `0 ${g < 0 ? 0 : (1 - s) * 22}px`, WebkitTextStroke: `14px ${K.ink}`, paintOrder: "stroke fill" }}>{w.replace("*", "")}</span>;
      })}
    </div>
  );
};

/** Torn red sheet that carries the captions: they never cover the presenter's face or the footage, and stay above TikTok's own text. */
export const KineticCaption: React.FC<{ id: string; note?: string }> = ({ id, note }) => {
  const s = TL.scenes.find((x) => x.id === id)!, at = wordOf(id), takes = TL.takes as unknown as Record<string, Words[]>, ends = TL.ends as Record<string, number>;
  const edge = (k: string, y: number) => `polygon(${Array.from({ length: 31 }, (_, i) => `${(i / 30) * 100}% ${y + random(k + i) * 24}px`).join(",")}, 100% 100%, 0 100%)`;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: SHEET - 30, width: 1080, height: 760, filter: "drop-shadow(0 -10px 14px rgba(0,0,0,.45))" }}>
        <div style={{ position: "absolute", inset: 0, background: K.fibre, clipPath: edge("fo", 0) }} />
        <div style={{ position: "absolute", inset: 0, ...DOTS, backgroundColor: K.red, clipPath: edge("fi", 20) }} />
        <div style={{ position: "absolute", top: 202, width: 1080, textAlign: "center", fontFamily: TXT, fontWeight: 800, color: "#fff", fontSize: 25, lineHeight: 1.35, whiteSpace: "pre-line" }}>{note}</div>
        {/* behind TikTok's and Reels' own text: decoration only */}
        <Img src={staticFile("img/logo-white.png")} style={{ position: "absolute", top: 350, left: 400, width: 280 }} />
      </div>
      {(s.vo as [string, number][]).flatMap(([take], k, all) => takes[take].map((l, i) => (
        <At key={take + i} at={at(take, l[0][1])} to={i + 1 < takes[take].length ? at(take, takes[take][i + 1][0][1]) : Math.min(all[k + 1]?.[1] ?? s.dur, at(take, ends[take]) + 0.35)}>
          <div style={{ position: "absolute", top: SHEET + 20, left: 40, width: 1000, height: 136, display: "flex", alignItems: "center", justifyContent: "center" }}><Line words={l} sec={(r) => at(take, r)} /></div>
        </At>
      )))}
    </>
  );
};
