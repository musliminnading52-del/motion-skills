import React from "react";
import { K, Paper, Pop } from "./ui";

/** Torn-paper sticker with one point on it: pops, then sits still so it can be read. */
export const USPCard: React.FC<{ x: number; y: number; seed: string; bg?: string; color?: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, seed, bg = K.white, color = K.ink, size = 60, rot = -3, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop rot={rot}><Paper seed={seed} bg={bg} color={color} size={size} pad="12px 30px 18px">{children}</Paper></Pop></div>
);
