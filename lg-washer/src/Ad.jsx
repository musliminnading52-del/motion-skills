// LG Washer Dryer 15/8kg (F2515RNEG): 49 s TikTok ad. Footage = user's clips in public/, audio = public/mix.wav
// (VO Shazrina + synth music + SFX, built in ../sound). Times are film seconds.
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useState } from 'react';
import WORDS from './words.json';

export const FPS = 30, DUR = 49;
const RED = '#A50034', INK = '#0E0E10', YEL = '#FFD400';
const D = 'Display', U = 'UI';

// fonts must be loaded before any frame is captured
const fontsReady = (() => {
  if (typeof document === 'undefined') return null;
  const h = delayRender('fonts');
  Promise.all([new FontFace(D, `url(${staticFile('display.otf')})`, { weight: '900' }), new FontFace(U, `url(${staticFile('ui.otf')})`, { weight: '700' })]
    .map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
  return true;
})();

// [start, end, clip, clip start, playbackRate, zoom from, zoom to, blur]
const SHOTS = [
  [0, 4.3, 'front', 0, 1, 1.0, 1.15],
  [4.3, 8.1, 'full', 0, 1, 1.15, 1.0],
  [8.1, 10.5, 'top', 0.5, 1, 1.05, 1.15],
  [10.5, 15.3, 'dial', 4, 1, 1.1, 1.2],
  [15.3, 19.5, 'drum', 0, 1.2, 1.0, 1.15],
  [19.5, 22.7, 'dial', 29.3, 1, 1.15, 1.05],
  [22.7, 26.6, 'dial', 33.6, 1, 1.05, 1.15],
  [26.6, 30.5, 'disp', 0, 1.3, 1.0, 1.1],
  [30.5, 33.1, 'dial', 0, 1, 1.2, 1.05],
  [33.1, 36.5, 'motor', 0, 1.4, 1.1, 1.2],
  [36.5, 39.8, 'label', 0, 1.4, 1.05, 1.15],
  [39.8, 44.1, 'full', 1.3, 1, 1.0, 1.1],
  [44.1, 49, 'front', 0, 0.9, 1.15, 1.25, true],
];

const useT = () => useCurrentFrame() / FPS;
const pop = (t, t0, cfg = { damping: 11, stiffness: 180 }) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: cfg }));
const out = (t, t1) => interpolate(t, [t1, t1 + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

function Shot({ s }) {
  const [a, b, clip, from, rate, z0, z1, blur] = s;
  const t = useT() + a;
  const z = interpolate(t, [a, b], [z0, z1]) * (1 + 0.08 * (1 - pop(t, a, { damping: 20, stiffness: 160 })));
  const f = blur ? 'blur(16px) brightness(0.45)' : 'contrast(1.08) saturate(1.15)';
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
      <OffthreadVideo muted src={staticFile(`${clip}.mp4`)} startFrom={Math.round(from * FPS)} playbackRate={rate}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: f }} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 55%, rgba(0,0,0,.75))' }} />
    </AbsoluteFill>
  );
}

// big stroked headline, pops in at t0 and drops out at t1
function Big({ children, t0, t1, top, size = 150, color = '#fff', bg, rot = 0 }) {
  const t = useT(), k = pop(t, t0), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top, transform: `translateY(${(1 - k) * 80 + o * 120}px) scale(${0.6 + 0.4 * k}) rotate(${rot}deg)`, opacity: Math.min(1, k * 2) * (1 - o), transformOrigin: 'left center' }}>
      <span style={{ fontFamily: D, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, letterSpacing: -size * 0.03, WebkitTextStroke: bg ? 0 : `${size * 0.05}px rgba(0,0,0,.5)`, paintOrder: 'stroke fill', background: bg, padding: bg ? '6px 24px' : 0, borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
    </div>
  );
}

// feature card: tag + title + line, swings up from below
function Card({ tag, title, line, t0, t1, top = 1060 }) {
  const t = useT(), k = pop(t, t0, { damping: 13, stiffness: 200 }), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top, transform: `translateY(${(1 - k) * 260 + o * 300}px) rotate(${(1 - k) * 4}deg)`, opacity: (1 - o) * Math.min(1, k * 1.5), background: '#fff', borderRadius: 34, padding: '34px 44px 38px 60px', boxShadow: '0 20px 50px rgba(0,0,0,.35)', borderLeft: `20px solid ${RED}` }}>
      <div style={{ fontFamily: U, fontWeight: 700, fontSize: 34, color: RED, letterSpacing: 4 }}>{tag}</div>
      <div style={{ fontFamily: D, fontWeight: 900, fontSize: 76, color: INK, letterSpacing: -2, lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontFamily: U, fontWeight: 700, fontSize: 42, color: '#55565B', marginTop: 6 }}>{line}</div>
    </div>
  );
}

// TikTok-style captions: 3-word chunks, the spoken word turns yellow and bumps
function Captions() {
  const t = useT();
  if (t >= 44.1) return null;
  let i = -1;
  WORDS.forEach(([, s], j) => { if (t >= s) i = j; });
  if (i < 0) return null;
  const c0 = i - (i % 3), chunk = WORDS.slice(c0, c0 + 3);
  if (t > WORDS[Math.min(c0 + 2, WORDS.length - 1)][1] + 1.2) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1390, textAlign: 'center' }}>
      {chunk.map(([w, s], j) => {
        const on = c0 + j === i, k = pop(t, s, { damping: 10, stiffness: 300 });
        return <span key={j} style={{ display: 'inline-block', margin: '0 22px', fontFamily: D, fontWeight: 900, fontSize: 74, color: on ? YEL : '#fff', opacity: t >= s ? 1 : 0.35, transform: `scale(${on ? 1 + 0.15 * (1 - Math.abs(1 - k)) + 0.05 : 1})`, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textTransform: 'uppercase' }}>{w}</span>;
      })}
    </div>
  );
}

function Pill({ children, t0, t1, top = 250 }) {
  const t = useT(), k = pop(t, t0, { damping: 30, stiffness: 380 }), o = out(t, t1);
  if (t < t0 || t > t1 + 0.3) return null;
  return <div style={{ position: 'absolute', left: 72, top, transform: `translateX(${(k - 1) * 600 - o * 900}px)`, background: RED, color: '#fff', fontFamily: U, fontWeight: 700, fontSize: 38, letterSpacing: 5, padding: '16px 30px', borderRadius: 40 }}>{children}</div>;
}

function Checklist() {
  const t = useT(), items = [['Percuma Pasang', 34.75], ['Percuma Penghantaran', 35.74], ['Percuma Servis', 36.96], ['Waranti 5 Tahun General', 37.99]];
  if (t < 33.1 || t > 40.1) return null;
  const o = out(t, 39.6);
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: 620, opacity: 1 - o }}>
      {items.map(([s, t0], j) => {
        const k = pop(t, t0, { damping: 12, stiffness: 220 });
        return (
          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 26, background: 'rgba(255,255,255,.96)', borderRadius: 28, padding: '22px 30px', transform: `translateX(${(1 - k) * -900}px)`, opacity: t >= t0 ? 1 : 0 }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: RED, color: '#fff', fontSize: 50, fontFamily: D, fontWeight: 900, display: 'grid', placeItems: 'center', transform: `scale(${k})` }}>✓</div>
            <div style={{ fontFamily: D, fontWeight: 900, fontSize: 58, color: INK, letterSpacing: -1 }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
}

function Price() {
  const t = useT();
  if (t < 39.8 || t > 44.4) return null;
  const k = pop(t, 40.66, { damping: 9, stiffness: 160 }), n = Math.round(53 * interpolate(t, [40.3, 40.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const b = pop(t, 42.75, { damping: 8, stiffness: 180 }), o = out(t, 44.0);
  return (
    <div style={{ position: 'absolute', left: 72, top: 560, opacity: 1 - o }}>
      <div style={{ fontFamily: U, fontWeight: 700, fontSize: 60, color: '#fff' }}>Semua ni, cuma</div>
      <div style={{ display: 'flex', alignItems: 'flex-start', transform: `scale(${0.5 + 0.5 * k})`, transformOrigin: 'left center' }}>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 110, color: '#fff', marginTop: 50 }}>RM</span>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 380, lineHeight: 1, color: YEL, letterSpacing: -14, WebkitTextStroke: '16px rgba(0,0,0,.4)', paintOrder: 'stroke fill' }}>{n}</span>
      </div>
      <div style={{ fontFamily: D, fontWeight: 900, fontSize: 96, color: '#fff', marginTop: -30 }}>sebulan</div>
      <div style={{ display: 'inline-block', marginTop: 24, background: RED, color: '#fff', fontFamily: D, fontWeight: 900, fontSize: 64, padding: '14px 32px', borderRadius: 24, transform: `scale(${b}) rotate(${-3 * (1 - b)}deg)` }}>12 bulan pertama</div>
    </div>
  );
}

function CTA() {
  const t = useT();
  if (t < 44.1) return null;
  let num = '';
  for (const [g, g0] of [['019', 45.46], [' 899', 45.76], [' 7187', 45.99]]) num += g.slice(0, Math.max(0, Math.min(g.length, Math.floor((t - g0) / 0.06) + 1)));
  const bk = pop(t, 45.2, { damping: 13, stiffness: 200 }), nk = pop(t, 46.4, { damping: 30, stiffness: 380 }), ok = pop(t, 47.2, { damping: 30, stiffness: 380 });
  return (
    <>
      <Big t0={44.15} t1={99} top={430} size={150}>WHATSAPP</Big>
      <Big t0={44.35} t1={99} top={590} size={170} color={YEL}>SEKARANG!</Big>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 820, height: 200, background: RED, borderRadius: 34, display: 'grid', placeItems: 'center', transform: `translateY(${(1 - bk) * 120}px)`, opacity: Math.min(1, bk * 1.5) }}>
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 128, color: '#fff', letterSpacing: -2 }}>{num || ' '}</span>
      </div>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 1080, background: '#fff', borderRadius: 34, padding: '40px 50px', opacity: Math.min(1, nk * 1.4), transform: `translateX(${(1 - nk) * -80}px)` }}>
        <div style={{ fontFamily: D, fontWeight: 900, fontSize: 84, color: INK, letterSpacing: -2 }}>JANNAH LG</div>
        <div style={{ fontFamily: U, fontWeight: 700, fontSize: 46, color: RED }}>LG Subscribe Manager</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: U, fontWeight: 700, fontSize: 46, color: '#fff', opacity: ok }}>RM53 sebulan / 12 bulan pertama</div>
    </>
  );
}

export const Ad = () => {
  const [ready] = useState(fontsReady);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SHOTS.map((s, j) => <Sequence key={j} from={Math.round(s[0] * FPS)} durationInFrames={Math.round((s[1] - s[0]) * FPS)}><Shot s={s} /></Sequence>)}
      {ready && <>
        {/* hook */}
        <Big t0={0.2} t1={3.0} top={330} size={140}>BAJU</Big>
        <Big t0={0.4} t1={3.0} top={480} size={140}>BERTIMBUN?</Big>
        <Big t0={1.5} t1={3.0} top={660} size={90} bg={RED}>Hujan tak berhenti?</Big>
        <Big t0={3.17} t1={4.15} top={520} size={230} color={YEL} rot={-6}>STOP JEMUR!</Big>
        {/* product */}
        <Pill t0={4.35} t1={10.3}>LG WASHER DRYER</Pill>
        <Big t0={6.3} t1={8.0} top={420} size={300}>15/8kg</Big>
        <Big t0={6.6} t1={8.0} top={740} size={64} bg={RED}>Basuh 15kg · Kering 8kg</Big>
        <Big t0={8.12} t1={10.3} top={420} size={120}>BASUH +</Big>
        <Big t0={8.5} t1={10.3} top={560} size={120}>KERING</Big>
        <Big t0={9.42} t1={10.3} top={700} size={150} color={YEL}>1 MESIN!</Big>
        {/* USPs */}
        <Card tag="USP 01" title="AI DD™" line="Pilih cara basuh ikut jenis kain" t0={10.56} t1={15.1} />
        <Card tag="USP 02" title="TurboWash™ 360°" line="Bersih dalam 39 minit" t0={15.29} t1={19.3} />
        <Big t0={17.84} t1={19.3} top={430} size={260} color={YEL}>39 MINIT</Big>
        <Card tag="USP 03" title="Allergy Care" line="Stim buang hama & alergen" t0={19.55} t1={22.5} />
        <Card tag="USP 04" title="Pet Care" line="Hilangkan 99% bau haiwan" t0={22.68} t1={26.4} />
        <Big t0={23.82} t1={26.4} top={430} size={260} color={YEL}>99%</Big>
        <Card tag="USP 05" title="Dispenser Automatik" line="Isi sekali, mesin sukat sendiri" t0={26.64} t1={30.3} />
        <Card tag="USP 06" title="LG ThinQ™" line="Kawal dari telefon" t0={30.52} t1={32.9} />
        {/* value */}
        <Pill t0={33.15} t1={39.6} top={250}>LG SUBSCRIBE</Pill>
        <Big t0={33.3} t1={39.6} top={420} size={110}>Langgan & dapat:</Big>
        <Checklist />
        <Price />
        <CTA />
        <Captions />
      </>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
