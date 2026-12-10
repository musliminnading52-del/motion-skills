// LG 580L Black Glass (GXJB18HBGVR, Fit & Max): 53 s TikTok ad. Footage = user's 12 clips in public/r1..r12.mp4,
// audio = public/mix.wav (VO Shazrina unstretched +0.3 s, synth music, SFX; built in ../sound). Times are film seconds.
// Product claims are only what the footage shows (Fit & Max, 4mm side clearance, Zero Clearance, 4-door black glass).
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame } from 'remotion';
import { useState } from 'react';
import WORDS from './words.json';
import { tm, it } from './timemap.js';

export const FPS = 30, DUR = 55;
const RED = '#C8102E', INK = '#07070A', YEL = '#FFD400';
const D = 'Display', U = 'UI';

const fontsReady = (() => {
  if (typeof document === 'undefined') return null;
  const h = delayRender('fonts');
  Promise.all([new FontFace(D, `url(${staticFile('display.otf')})`, { weight: '900' }), new FontFace(U, `url(${staticFile('ui.otf')})`, { weight: '700' })]
    .map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
  return true;
})();

// [start, end, clip, clip start, playbackRate, zoom from, zoom to, look]  look: 'dim' (price) | 'blur' (CTA)
const SHOTS = [
  [0, 2.0, 'r6', 0, 1, 1.35, 1.05],          // closed black glass: fast zoom-out reveal
  [2.0, 4.2, 'r1', 1.0, 1, 1.05, 1.15],      // Fit & Max stand
  [4.2, 7.9, 'r10', 3.5, 1, 1.15, 1.02],     // all doors open, camera settles
  [7.9, 11.0, 'r9', 0, 1, 1.02, 1.12],       // 4 doors open
  [11.0, 14.2, 'r11', 0, 1, 1.12, 1.0],
  [14.2, 17.9, 'r1', 0, 1.4, 1.0, 1.12],     // Fit & Max sign
  [17.9, 19.7, 'r3', 0, 1, 1.1, 1.25],       // 4mm side clearance sign
  [19.7, 23.9, 'r4', 0, 0.82, 1.05, 1.15],   // Zero Clearance poster
  [23.9, 25.5, 'r5', 2, 1, 1.1, 1.0],        // lower doors open
  [25.5, 29.5, 'r12', 0, 1, 1.0, 1.1],       // drawers, fruit and veg
  [29.5, 35.4, 'r8', 0, 0.55, 1.05, 1.2, 'dim'],
  [35.4, 38.8, 'r2', 0, 1.1, 1.0, 1.1],
  [38.8, 42.2, 'r5', 0, 1.75, 1.1, 1.0],
  [42.2, 53, 'r11', 0, 0.42, 1.15, 1.3, 'blur'],
];

// visuals are timed on the old VO timeline; it() maps the playing (Aisyah VO) time back onto it
const useT = () => it(useCurrentFrame() / FPS);
const useRawT = () => useCurrentFrame() / FPS;
const pop = (t, t0, cfg = { damping: 11, stiffness: 180 }) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: cfg }));
const out = (t, t1) => interpolate(t, [t1, t1 + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function Shot({ s }) {
  const [a, b, clip, from, rate, z0, z1, look] = s;
  const t = useRawT() + a; // local Sequence time
  // speed-ramp feel: fast push for the first 0.35 s, then the slow drift
  const ramp = 1 - Math.pow(1 - clamp01((t - a) / 0.35), 3);
  const z = interpolate(t, [a, b], [z0, z1]) * (1 + 0.1 * (1 - ramp));
  const f = look === 'blur' ? 'blur(18px) brightness(0.4) saturate(0.7)' : look === 'dim' ? 'brightness(0.5) contrast(1.15) saturate(0.9)' : 'contrast(1.12) saturate(1.1) brightness(0.95)';
  const flash = 1 - clamp01((t - a) / 0.18);
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
      <OffthreadVideo muted src={staticFile(`${clip}.mp4`)} startFrom={Math.round(from * FPS)} playbackRate={rate}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: f }} />
      {/* black-and-red grade: crushed edges, a red cast at the bottom */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.65) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(0,0,0,.6), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(80,0,10,.55) 85%, rgba(0,0,0,.8))' }} />
      {a > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: flash * 0.55 }} />}
    </AbsoluteFill>
  );
}

// diagonal light streak sweeping across the frame
function Streak({ t0, dur = 0.7 }) {
  const t = useT(), p = (t - t0) / dur;
  if (p < 0 || p > 1) return null;
  const x = interpolate(p, [0, 1], [-900, 1500]);
  return <div style={{ position: 'absolute', top: -400, left: x, width: 260, height: 2800, transform: 'rotate(20deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,240,230,.55), rgba(255,255,255,0))', mixBlendMode: 'screen' }} />;
}

// slow drifting dust motes for atmosphere
function Particles() {
  const t = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 26 }, (_, i) => {
        const x = random(`x${i}`) * 1080, sp = 20 + random(`s${i}`) * 40, r = 2 + random(`r${i}`) * 4;
        const y = (1920 + 60 - ((random(`y${i}`) * 1980 + t * sp) % 1980));
        const a = 0.25 + 0.35 * Math.sin(t * 1.5 + i);
        return <div key={i} style={{ position: 'absolute', left: x + Math.sin(t * 0.7 + i) * 20, top: y, width: r, height: r, borderRadius: r, background: i % 3 ? '#fff' : '#ff4d5e', opacity: a, boxShadow: `0 0 ${r * 3}px ${i % 3 ? '#fff' : '#ff4d5e'}` }} />;
      })}
    </AbsoluteFill>
  );
}

function Big({ children, t0, t1, top, size = 150, color = '#fff', bg, rot = 0, glow }) {
  const t = useT(), k = pop(t, t0), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top, transform: `translateY(${(1 - k) * 80 + o * 120}px) scale(${0.6 + 0.4 * k}) rotate(${rot}deg)`, opacity: Math.min(1, k * 2) * (1 - o), transformOrigin: 'left center' }}>
      <span style={{ fontFamily: D, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, letterSpacing: -size * 0.03, WebkitTextStroke: bg ? 0 : `${size * 0.05}px rgba(0,0,0,.55)`, paintOrder: 'stroke fill', textShadow: glow ? `0 0 ${size * 0.25}px ${glow}` : 'none', background: bg, padding: bg ? '6px 24px' : 0, borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
    </div>
  );
}

// UI-style spec callout: glass panel with a red index tab
function Spec({ tag, title, line, t0, t1, top = 1040 }) {
  const t = useT(), k = pop(t, t0, { damping: 13, stiffness: 200 }), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  const bar = clamp01((t - t0 - 0.15) / 0.4);
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top, transform: `translateY(${(1 - k) * 260 + o * 300}px)`, opacity: (1 - o) * Math.min(1, k * 1.5), background: 'rgba(12,12,16,.78)', backdropFilter: 'blur(10px)', border: '2px solid rgba(255,255,255,.18)', borderRadius: 34, padding: '30px 44px 36px', boxShadow: `0 0 40px rgba(200,16,46,.35)` }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', fontFamily: U, fontWeight: 700, fontSize: 32, letterSpacing: 4, padding: '6px 18px', borderRadius: 12 }}>{tag}</div>
      <div style={{ fontFamily: D, fontWeight: 900, fontSize: 78, color: '#fff', letterSpacing: -2, lineHeight: 1.1, marginTop: 14 }}>{title}</div>
      <div style={{ height: 6, width: `${bar * 100}%`, background: `linear-gradient(90deg, ${RED}, #ff5a6e)`, borderRadius: 3, margin: '10px 0 14px' }} />
      <div style={{ fontFamily: U, fontWeight: 700, fontSize: 42, color: 'rgba(255,255,255,.85)' }}>{line}</div>
    </div>
  );
}

function Pill({ children, t0, t1, top = 250 }) {
  const t = useT(), k = pop(t, t0, { damping: 30, stiffness: 380 }), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  return <div style={{ position: 'absolute', left: 72, top, transform: `translateX(${(k - 1) * 600 - o * 900}px)`, background: RED, color: '#fff', fontFamily: U, fontWeight: 700, fontSize: 38, letterSpacing: 5, padding: '16px 30px', borderRadius: 40, boxShadow: '0 0 30px rgba(200,16,46,.6)' }}>{children}</div>;
}

function Captions() {
  const t = useRawT();
  if (t >= tm(42.2)) return null;
  let i = -1;
  WORDS.forEach(([, s], j) => { if (t >= s) i = j; });
  if (i < 0) return null;
  const c0 = i - (i % 3), chunk = WORDS.slice(c0, c0 + 3);
  if (t > WORDS[Math.min(c0 + 2, WORDS.length - 1)][1] + 1.2) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1400, textAlign: 'center' }}>
      {chunk.map(([w, s], j) => {
        const on = c0 + j === i, k = pop(t, s, { damping: 10, stiffness: 300 });
        return <span key={j} style={{ display: 'inline-block', margin: '0 22px', fontFamily: D, fontWeight: 900, fontSize: 70, color: on ? YEL : '#fff', opacity: t >= s ? 1 : 0.35, transform: `scale(${on ? 1.05 + 0.15 * (1 - Math.abs(1 - k)) : 1})`, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textTransform: 'uppercase' }}>{w}</span>;
      })}
    </div>
  );
}

function Price() {
  const t = useT();
  if (t < 29.5 || t > 35.7) return null;
  const k = pop(t, 30.83, { damping: 9, stiffness: 160 }), n = Math.round(63 * interpolate(t, [30.4, 30.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const b = pop(t, 33.5, { damping: 8, stiffness: 180 }), o = out(t, 35.2), sh = t > 30.83 && t < 31.1 ? Math.sin(t * 90) * 10 : 0;
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: 520, opacity: 1 - o, transform: `translateX(${sh}px)` }}>
      <div style={{ fontFamily: U, fontWeight: 700, fontSize: 64, color: '#fff', opacity: clamp01((t - 29.6) / 0.3) }}>Dan harganya...</div>
      <div style={{ display: 'flex', alignItems: 'flex-start', transform: `scale(${0.4 + 0.6 * k})`, transformOrigin: 'left center' }}>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 120, color: '#fff', marginTop: 60 }}>RM</span>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 400, lineHeight: 1, color: YEL, letterSpacing: -14, WebkitTextStroke: '16px rgba(0,0,0,.45)', paintOrder: 'stroke fill', textShadow: '0 0 60px rgba(255,212,0,.55)' }}>{n}</span>
      </div>
      <div style={{ fontFamily: D, fontWeight: 900, fontSize: 110, color: '#fff', marginTop: -30 }}>/ BULAN</div>
      <div style={{ display: 'inline-block', marginTop: 28, background: RED, color: '#fff', fontFamily: D, fontWeight: 900, fontSize: 58, padding: '16px 30px', borderRadius: 24, transform: `scale(${b}) rotate(${-3 * (1 - b)}deg)`, boxShadow: '0 0 40px rgba(200,16,46,.7)' }}>UNTUK 12 BULAN PERTAMA SAHAJA!</div>
    </div>
  );
}

function Value() {
  const t = useT(), items = [['Bayar bulanan, bukan sekali gus', 36.86], ['Peti sejuk premium LG', 39.26], ['Terus ke rumah anda', 40.94]];
  if (t < 35.4 || t > 42.4) return null;
  const o = out(t, 42.0);
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: 600, opacity: 1 - o }}>
      {items.map(([s, t0], j) => {
        const k = pop(t, t0, { damping: 12, stiffness: 220 });
        return (
          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 26, marginBottom: 26, background: 'rgba(255,255,255,.96)', borderRadius: 28, padding: '22px 30px', transform: `translateX(${(1 - k) * -900}px)`, opacity: t >= t0 ? 1 : 0 }}>
            <div style={{ flex: 'none', width: 76, height: 76, borderRadius: 38, background: RED, color: '#fff', fontSize: 50, fontFamily: D, fontWeight: 900, display: 'grid', placeItems: 'center', transform: `scale(${k})` }}>✓</div>
            <div style={{ fontFamily: D, fontWeight: 900, fontSize: 52, color: INK, letterSpacing: -1 }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
}

function Social() {
  const t = useT(), items = [['❤', 'LIKE', 43.5], ['+', 'FOLLOW', 44.18], ['↗', 'SHARE', 44.7]];
  if (t < 43.3) return null;
  const o = out(t, 46.2);
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: 820, display: 'flex', justifyContent: 'space-between', opacity: 1 - o }}>
      {items.map(([ic, lb, t0], j) => {
        const k = pop(t, t0, { damping: 8, stiffness: 220 });
        return (
          <div key={j} style={{ width: 280, textAlign: 'center', transform: `scale(${k}) translateY(${(1 - k) * 60}px)` }}>
            <div style={{ width: 170, height: 170, margin: '0 auto', borderRadius: 85, background: j === 0 ? RED : '#fff', color: j === 0 ? '#fff' : INK, display: 'grid', placeItems: 'center', fontSize: 96, fontFamily: D, fontWeight: 900, boxShadow: `0 0 40px ${j === 0 ? 'rgba(200,16,46,.8)' : 'rgba(255,255,255,.5)'}` }}>{ic}</div>
            <div style={{ marginTop: 18, fontFamily: D, fontWeight: 900, fontSize: 54, color: '#fff', WebkitTextStroke: '6px rgba(0,0,0,.5)', paintOrder: 'stroke fill' }}>{lb}</div>
          </div>
        );
      })}
    </div>
  );
}

function CTA() {
  const t = useT();
  if (t < 42.2) return null;
  let num = '';
  for (const [g, g0] of [['019', 47.98], [' 899', 48.3], [' 7187', 48.54]]) num += g.slice(0, Math.max(0, Math.min(g.length, Math.floor((t - g0) / 0.06) + 1)));
  const bk = pop(t, 46.46, { damping: 13, stiffness: 200 }), nk = pop(t, 48.9, { damping: 30, stiffness: 380 }), ok = pop(t, 49.6, { damping: 30, stiffness: 380 });
  // notification banner drops in with the WhatsApp line
  const nb = pop(t, 46.46, { damping: 16, stiffness: 260 });
  return (
    <>
      <Big t0={42.25} t1={46.2} top={300} size={130} glow="rgba(200,16,46,.9)">JANGAN</Big>
      <Big t0={42.4} t1={46.2} top={435} size={130} glow="rgba(200,16,46,.9)">TUNGGU</Big>
      <Big t0={42.55} t1={46.2} top={570} size={160} color={YEL}>LAMA!</Big>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 250 - (1 - nb) * 220, opacity: t >= 46.46 ? 1 : 0, background: 'rgba(255,255,255,.97)', borderRadius: 30, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 40px rgba(0,0,0,.4)' }}>
        <div style={{ width: 80, height: 80, borderRadius: 20, background: '#25D366', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: D, fontWeight: 900, fontSize: 46 }}>W</div>
        <div><div style={{ fontFamily: U, fontWeight: 700, fontSize: 34, color: '#55565B' }}>WhatsApp · sekarang</div><div style={{ fontFamily: D, fontWeight: 900, fontSize: 44, color: INK }}>Jannah LG: Nak tahu lebih lanjut?</div></div>
      </div>
      <Big t0={46.5} t1={99} top={470} size={130}>WHATSAPP</Big>
      <Big t0={46.7} t1={99} top={610} size={150} color={YEL}>SEKARANG!</Big>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 830, height: 200, background: RED, borderRadius: 34, display: 'grid', placeItems: 'center', transform: `translateY(${(1 - bk) * 120}px)`, opacity: t >= 47.4 ? Math.min(1, bk * 1.5) : 0, boxShadow: '0 0 50px rgba(200,16,46,.7)' }}>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 128, color: '#fff', letterSpacing: -2 }}>{num || ' '}</span>
      </div>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 1090, background: '#fff', borderRadius: 34, padding: '40px 50px', opacity: Math.min(1, nk * 1.4), transform: `translateX(${(1 - nk) * -80}px)` }}>
        <div style={{ fontFamily: D, fontWeight: 900, fontSize: 84, color: INK, letterSpacing: -2 }}>JANNAH LG</div>
        <div style={{ fontFamily: U, fontWeight: 700, fontSize: 46, color: RED }}>LG Subscribe Manager</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1410, textAlign: 'center', fontFamily: U, fontWeight: 700, fontSize: 46, color: '#fff', opacity: ok }}>RM63/bulan · 12 bulan pertama sahaja</div>
      <Social />
    </>
  );
}

export const Ad = () => {
  const [ready] = useState(fontsReady);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SHOTS.map((s, j) => <Sequence key={j} from={Math.round(tm(s[0]) * FPS)} durationInFrames={Math.round(tm(s[1]) * FPS) - Math.round(tm(s[0]) * FPS)}><Shot s={s} /></Sequence>)}
      <Particles />
      {[0.05, 4.2, 7.9, 14.2, 30.83, 42.2].map((s) => <Streak key={s} t0={s} />)}
      {ready && <>
        {/* 01 hook */}
        <Big t0={0.3} t1={1.95} top={330} size={140} glow="rgba(200,16,46,.9)">NAK PETI</Big>
        <Big t0={0.5} t1={1.95} top={475} size={140} glow="rgba(200,16,46,.9)">SEJUK</Big>
        <Big t0={0.8} t1={1.95} top={625} size={160} color={YEL}>PREMIUM?</Big>
        <Big t0={1.98} t1={4.0} top={360} size={120}>TAK PERLU BAYAR</Big>
        <Big t0={2.4} t1={4.0} top={510} size={96} bg={RED}>BESAR SEKALI GUS!</Big>
        {/* 02 reveal */}
        <Pill t0={4.25} t1={13.9}>LG REFRIGERATOR</Pill>
        <Big t0={6.22} t1={7.8} top={380} size={330} glow="rgba(255,255,255,.35)">580L</Big>
        <Big t0={7.98} t1={13.9} top={380} size={150}>BLACK</Big>
        <Big t0={8.15} t1={13.9} top={540} size={150} color={YEL}>GLASS</Big>
        <Big t0={9.1} t1={13.9} top={720} size={64} bg={RED}>4 pintu · kaca hitam mewah</Big>
        {/* 03 value */}
        <Spec tag="FIT & MAX" title="Muat rapat" line="Direka untuk ruang dapur anda" t0={14.62} t1={17.7} />
        <Big t0={18.06} t1={19.6} top={420} size={330} color={YEL} glow="rgba(255,212,0,.5)">4mm</Big>
        <Big t0={18.3} t1={19.6} top={780} size={70} bg={RED}>ruang tepi sahaja</Big>
        <Spec tag="ZERO CLEARANCE" title="Pintu buka luas" line="Walaupun rapat ke dinding" t0={19.82} t1={23.7} />
        <Spec tag="RUANG DALAM" title="Luas & fleksibel" line="Laci fleksibel, buah & sayur tersusun" t0={24.3} t1={29.3} />
        {/* 04 offer */}
        <Price />
        {/* 05 value proposition */}
        <Pill t0={35.58} t1={42.0}>LG SUBSCRIBE</Pill>
        <Value />
        {/* 06 CTA */}
        <CTA />
        <Captions />
      </>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
