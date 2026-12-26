import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import T from './timeline.json';
import WORDS from './words.json';

const FPS = T.fps;
const RED = '#E4002B';
const LGRED = '#A50034';
const GOLD = '#FFD25A';
const f = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Safe area for TikTok/Reels UI: top 150, bottom 370, left 60, right 140.
const SAFE = {top: 150, bottom: 370, left: 60, right: 140};

const Fonts = () => (
  <style>{`
    @font-face{font-family:Display;src:url(${staticFile('fonts/display.otf')})}
    @font-face{font-family:UI;src:url(${staticFile('fonts/ui.otf')})}
  `}</style>
);

/* ---------- motion helpers (absolute seconds) ---------- */
const useT = () => useCurrentFrame() / FPS;
const pop = (t: number, at: number) => spring({frame: f(t - at), fps: FPS, config: {damping: 13, stiffness: 160, mass: 0.7}});
const fadeOut = (t: number, end: number, d = 0.25) => interpolate(t, [end - d, end], [1, 0], clamp);
const live = (t: number, a: number, b: number) => t >= a && t < b;

/* ---------- footage ---------- */
const Shot: React.FC<{c: string; a: number; b: number; s: number; r: number; m: string; i: number}> = ({c, a, b, s, r, m, i}) => {
  const fr = useCurrentFrame(); // local to Sequence
  const dur = f(b - a);
  const p = fr / dur;
  const kb = m === 'push' ? interpolate(p, [0, 1], [1.04, 1.16]) : interpolate(p, [0, 1], [1.16, 1.04]);
  // speed-ramp whip in: fast blur + offset that settles within 7 frames
  const w = interpolate(fr, [0, 7], [1, 0], {...clamp, easing: ease});
  const dir = i % 2 ? 1 : -1;
  const parallaxX = interpolate(p, [0, 1], [-6, 6]) * dir;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo
        src={staticFile(`clips/${c}.mp4`)}
        startFrom={f(s)}
        playbackRate={r}
        muted
        style={{
          width: '100%', height: '100%', objectFit: 'cover',
          transform: `translate(${parallaxX}px, 0px) scale(${kb + 0.04 * w})`,
          filter: `blur(${8 * w + dimAt(a + fr / FPS) * 10}px) contrast(1.14) saturate(1.12) brightness(0.96)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- atmosphere ---------- */
const dimAt = (t: number) => T.dim.reduce((v, [a, b, d]) => Math.max(v, interpolate(t, [a, a + 0.4, b - 0.3, b], [0, d, d, 0], clamp)), 0);
const Grade: React.FC = () => {
  const t = useT();
  const dim = dimAt(t);
  return (
    <>
      {/* black & red grade: crushed edges + red cast in the shadows */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 65% at 50% 45%, transparent 40%, rgba(0,0,0,.85) 100%)`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(60,0,10,.45) 0%, transparent 28%, transparent 62%, rgba(40,0,8,.75) 100%)`, mixBlendMode: 'multiply'}} />
      {/* no backdrop-filter: it corrupts Chromium frame capture; the blur lives on the video (Shot) */}
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
    </>
  );
};

const Particles: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(38).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const sp = 18 + random(`s${i}`) * 40;
        const y = 1920 - ((random(`y${i}`) * 1920 + t * sp) % 2000);
        const sz = 2 + random(`z${i}`) * 5;
        const tw = 0.25 + 0.5 * Math.abs(Math.sin(t * (1 + random(`t${i}`) * 2) + i));
        return <div key={i} style={{position: 'absolute', left: x + Math.sin(t + i) * 12, top: y, width: sz, height: sz, borderRadius: 99, background: i % 4 ? '#fff' : RED, opacity: tw * 0.55, filter: 'blur(1px)', boxShadow: `0 0 ${sz * 3}px ${i % 4 ? '#fff' : RED}`}} />;
      })}
    </AbsoluteFill>
  );
};

// light streak + flash on every cut
const CutFX: React.FC = () => {
  const t = useT();
  return (
    <>
      {T.shots.slice(1).map(([, a], i) => {
        const at = a as number;
        const k = interpolate(t, [at - 0.12, at + 0.35], [0, 1], clamp);
        if (k <= 0 || k >= 1) return null;
        const flash = interpolate(t, [at - 0.02, at + 0.03, at + 0.18], [0, 0.55, 0], clamp);
        return (
          <AbsoluteFill key={i} style={{pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: interpolate(k, [0, 1], [-900, 1400]), top: -400, width: 260, height: 2800, transform: 'rotate(22deg)', background: `linear-gradient(90deg, transparent, rgba(255,255,255,.65), ${RED}88, transparent)`, filter: 'blur(14px)', mixBlendMode: 'screen'}} />
            <AbsoluteFill style={{background: i % 3 === 0 ? RED : '#fff', opacity: flash * 0.6, mixBlendMode: 'screen'}} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ---------- typography ---------- */
const H: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 110, color = '#fff', style}) => (
  <div style={{fontFamily: 'Display', fontSize: size, lineHeight: 0.95, color, textTransform: 'uppercase', letterSpacing: 1, textShadow: '0 6px 0 rgba(0,0,0,.55), 0 0 40px rgba(0,0,0,.6)', ...style}}>{children}</div>
);

// staggered word-by-word kinetic headline
const Kinetic: React.FC<{text: string; at: number; end: number; size?: number; hi?: string[]; top: number; stagger?: number}> = ({text, at, end, size = 120, hi = [], top, stagger = 0.08}) => {
  const t = useT();
  if (!live(t, at - 0.1, end)) return null;
  const o = fadeOut(t, end);
  return (
    <div style={{position: 'absolute', top, left: SAFE.left, right: SAFE.right, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', opacity: o}}>
      {text.split(' ').map((w, i) => {
        const p = pop(t, at + i * stagger);
        const isHi = hi.includes(w);
        return (
          <H key={i} size={size} color={isHi ? GOLD : '#fff'} style={{transform: `translateY(${(1 - p) * 120}px) scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * (i % 2 ? 6 : -6)}deg)`, opacity: Math.min(1, p * 1.5), filter: `blur(${(1 - Math.min(1, p)) * 10}px)`}}>
            {isHi ? <span style={{background: RED, padding: '0 14px', boxShadow: `0 0 40px ${RED}`}}>{w}</span> : w}
          </H>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{at: number; end: number; top: number; children: React.ReactNode; bg?: string}> = ({at, end, top, children, bg = RED}) => {
  const t = useT();
  if (!live(t, at, end)) return null;
  const p = pop(t, at);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fadeOut(t, end)}}>
      <div style={{fontFamily: 'UI', fontWeight: 800, fontSize: 40, letterSpacing: 6, color: '#fff', background: bg, padding: '14px 34px', borderRadius: 999, transform: `scale(${p}) `, boxShadow: `0 10px 40px ${bg}88`, textTransform: 'uppercase'}}>{children}</div>
    </div>
  );
};

const Counter: React.FC<{at: number; dur: number; to: number}> = ({at, dur, to}) => {
  const t = useT();
  return <>{Math.round(interpolate(t, [at, at + dur], [0, to], {...clamp, easing: Easing.out(Easing.cubic)}))}</>;
};

// UI-style feature card with index, icon and progress bar
const Feature: React.FC<{at: number; end: number; n: string; icon: string; title: string; sub: string; top: number}> = ({at, end, n, icon, title, sub, top}) => {
  const t = useT();
  if (!live(t, at, end)) return null;
  const p = pop(t, at);
  const bar = interpolate(t, [at + 0.2, at + 0.9], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', top, left: SAFE.left + 10, right: SAFE.right - 40, opacity: fadeOut(t, end), transform: `translateX(${(1 - p) * -700}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 28, background: 'rgba(12,12,14,.86)', border: '2px solid rgba(255,255,255,.14)', borderLeft: `10px solid ${RED}`, borderRadius: 28, padding: '30px 34px', boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>
        <div style={{fontSize: 84, width: 120, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24, background: `linear-gradient(135deg, ${RED}, ${LGRED})`, boxShadow: `0 0 40px ${RED}99`}}>{icon}</div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: 'UI', fontWeight: 700, fontSize: 30, letterSpacing: 6, color: GOLD}}>CIRI {n}</div>
          <H size={70} style={{textShadow: 'none', marginTop: 6}}>{title}</H>
          <div style={{fontFamily: 'UI', fontSize: 34, color: '#ddd', marginTop: 8}}>{sub}</div>
          <div style={{height: 6, background: 'rgba(255,255,255,.15)', borderRadius: 6, marginTop: 18}}>
            <div style={{height: 6, width: `${bar * 100}%`, background: RED, borderRadius: 6, boxShadow: `0 0 18px ${RED}`}} />
          </div>
        </div>
      </div>
    </div>
  );
};

// "4mm" measurement bracket that draws itself (tracked roughly to the gap in clip C)
const Bracket: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT();
  if (!live(t, at, end)) return null;
  const k = interpolate(t, [at, at + 0.6], [0, 1], {...clamp, easing: ease});
  const drift = interpolate(t, [at, end], [0, -40]);
  return (
    <div style={{position: 'absolute', left: 300 + drift, top: 560, width: 260, height: 760, opacity: fadeOut(t, end)}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: GOLD, transform: `scaleY(${k})`, boxShadow: `0 0 20px ${GOLD}`}} />
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 6, background: GOLD, transform: `scaleY(${k})`, boxShadow: `0 0 20px ${GOLD}`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, height: 6, background: GOLD, transform: `scaleX(${k})`}} />
      <H size={96} color={GOLD} style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', opacity: k}}>4MM</H>
    </div>
  );
};

/* ---------- scene overlays ---------- */
const Hook = () => (
  <>
    <Kinetic text="NAK PETI SEJUK PREMIUM?" at={0.1} end={1.9} size={150} hi={['PREMIUM?']} top={520} stagger={0.1} />
    <Kinetic text="TAK PERLU BAYAR BESAR SEKALI GUS!" at={1.95} end={4.55} size={124} hi={['SEKALI', 'GUS!']} top={420} stagger={0.12} />
  </>
);

const Reveal = () => {
  const t = useT();
  const p = pop(t, 5.0);
  return (
    <>
      {live(t, 4.9, 13.7) && (
        <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', opacity: fadeOut(t, 13.7)}}>
          <div style={{fontFamily: 'UI', fontWeight: 700, fontSize: 40, letterSpacing: 14, color: '#fff', opacity: p}}>LG REFRIGERATOR</div>
          <H size={150} style={{transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>FIT <span style={{color: RED}}>&</span> MAX</H>
        </div>
      )}
      <Chip at={7.8} end={13.7} top={500}>MULTI-DOOR</Chip>
      {live(t, 8.6, 13.7) && (
        <div style={{position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', opacity: fadeOut(t, 13.7), transform: `scale(${0.6 + 0.4 * pop(t, 8.6)})`}}>
          <H size={300} style={{display: 'inline-block', background: `linear-gradient(180deg,#fff 30%, #bbb)`, WebkitBackgroundClip: 'text', color: 'transparent', textShadow: 'none', filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.7))'}}>
            <Counter at={8.6} dur={1.3} to={580} />L
          </H>
        </div>
      )}
      <Chip at={10.6} end={13.7} top={1370} bg="#111">BLACK GLASS</Chip>
    </>
  );
};

const Value = () => (
  <>
    <Feature at={14.0} end={16.05} n="01" icon="📦" title="RUANG BESAR 580L" sub="Muat untuk satu keluarga" top={1040} />
    <Feature at={16.3} end={18.75} n="02" icon="🧊" title="AUTO ICE MAKER" sub="Ais sentiasa siap" top={1040} />
    <Bracket at={20.4} end={22.25} />
    <Kinetic text="HANYA 4MM SETIAP SISI" at={20.6} end={22.25} size={100} hi={['4MM']} top={260} />
    <Kinetic text="PETI BESAR MUAT DAPUR BIASA" at={22.6} end={25.6} size={104} hi={['MUAT']} top={300} />
  </>
);

const Offer = () => {
  const t = useT();
  const pr = pop(t, 30.3);
  const glow = 0.6 + 0.4 * Math.sin(t * 6);
  return (
    <>
      <Kinetic text="YANG PALING BEST..." at={26.8} end={29.9} size={110} top={430} />
      {live(t, 27.6, 35.35) && (
        <div style={{position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fadeOut(t, 35.35)}}>
          <div style={{transform: `scale(${pop(t, 27.6)})`, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 20, padding: '16px 34px', boxShadow: `0 0 50px ${RED}66`}}>
            <div style={{width: 64, height: 64, borderRadius: 99, background: LGRED, color: '#fff', fontFamily: 'Display', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>LG</div>
            <div style={{fontFamily: 'UI', fontWeight: 800, fontSize: 48, letterSpacing: 4, color: '#111'}}>SUBSCRIBE</div>
          </div>
        </div>
      )}
      {live(t, 30.2, 35.35) && (
        <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', opacity: fadeOut(t, 35.35)}}>
          <div style={{display: 'inline-block', transform: `scale(${0.3 + 0.7 * pr}) rotate(${(1 - pr) * -8}deg)`}}>
            <H size={150} color={GOLD} style={{marginBottom: -30}}>HANYA</H>
            <div style={{fontFamily: 'Display', fontSize: 330, lineHeight: 1, color: '#fff', textShadow: `0 0 ${60 * glow}px ${RED}, 0 0 ${120 * glow}px ${RED}, 0 12px 0 ${LGRED}`}}>
              RM<Counter at={30.3} dur={0.55} to={63} />
            </div>
            <H size={120} style={{marginTop: -20}}>/ BULAN</H>
          </div>
        </div>
      )}
      {live(t, 32.1, 35.35) && (
        <div style={{position: 'absolute', top: 1240, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fadeOut(t, 35.35)}}>
          <div style={{background: RED, padding: '22px 40px', transform: `skewX(-8deg) scaleX(${pop(t, 32.1)})`, boxShadow: `0 0 60px ${RED}`}}>
            <H size={64} style={{transform: 'skewX(8deg)', textShadow: 'none'}}>UNTUK 12 BULAN PERTAMA SAHAJA!</H>
          </div>
        </div>
      )}
    </>
  );
};

const CHECKS: [number, string][] = [[35.7, 'RM0 DEPOSIT'], [36.8, 'PENGHANTARAN PERCUMA'], [38.1, 'WARANTI SEPANJANG PELAN'], [40.0, 'SERVIS JURUTEKNIK']];
const Subscribe = () => {
  const t = useT();
  return (
    <>
      {live(t, 35.6, 41.45) && (
        <div style={{position: 'absolute', top: 330, left: SAFE.left + 20, right: SAFE.right, opacity: fadeOut(t, 41.45)}}>
          <H size={80} color={GOLD} style={{marginBottom: 34}}>KENAPA LANGGAN?</H>
          {CHECKS.map(([at, txt]) => {
            if (t < at) return null;
            const p = pop(t, at);
            return (
              <div key={txt} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 26, transform: `translateX(${(1 - p) * 500}px)`, opacity: Math.min(1, p)}}>
                <div style={{width: 84, height: 84, borderRadius: 22, background: RED, color: '#fff', fontSize: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${RED}`}}>✓</div>
                <div style={{fontFamily: 'Display', fontSize: 64, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '10px 24px', borderRadius: 14}}>{txt}</div>
              </div>
            );
          })}
        </div>
      )}
      <Kinetic text="SENANG. JIMAT. PREMIUM." at={41.6} end={45.25} size={150} hi={['PREMIUM.']} top={480} stagger={0.6} />
    </>
  );
};

const Social: React.FC<{at: number; icon: string; label: string; x: number}> = ({at, icon, label, x}) => {
  const t = useT();
  if (t < at) return null;
  const p = pop(t, at);
  const pulse = 1 + 0.06 * Math.sin((t - at) * 8);
  return (
    <div style={{position: 'absolute', top: 1200, left: x, width: 250, textAlign: 'center', transform: `translateY(${(1 - p) * 200}px) scale(${p * pulse})`}}>
      <div style={{fontSize: 110, filter: `drop-shadow(0 0 24px ${RED})`}}>{icon}</div>
      <div style={{fontFamily: 'Display', fontSize: 58, color: '#fff', textShadow: '0 4px 0 #000'}}>{label}</div>
      {/* notification bubble */}
      <div style={{position: 'absolute', top: -10, right: 30, background: RED, color: '#fff', fontFamily: 'UI', fontWeight: 800, fontSize: 30, borderRadius: 99, padding: '4px 14px', transform: `scale(${pop(t, at + 0.25)})`}}>+1</div>
    </div>
  );
};

const CTA = () => {
  const t = useT();
  const wa = pop(t, 48.1);
  const breathe = 1 + 0.04 * Math.sin(t * 7);
  const endP = pop(t, 51.4);
  return (
    <>
      {t < 51.3 && <Kinetic text="JANGAN TUNGGU LAMA!" at={45.6} end={51.3} size={124} hi={['LAMA!']} top={230} stagger={0.1} />}
      {live(t, 46.9, 51.3) && (
        <div style={{position: 'absolute', top: 700, left: 0, right: 0, textAlign: 'center', opacity: fadeOut(t, 51.3) * Math.min(1, pop(t, 46.9))}}>
          <H size={84}>NAK TAHU LEBIH LANJUT?</H>
        </div>
      )}
      {live(t, 48.1, T.duration) && (
        <div style={{position: 'absolute', top: t < 51.3 ? 900 : 1010, left: 0, right: 0, display: 'flex', justifyContent: 'center', transition: 'none'}}>
          <div style={{transform: `scale(${wa * breathe})`, display: 'flex', alignItems: 'center', gap: 22, background: '#25D366', borderRadius: 999, padding: '28px 56px', boxShadow: '0 0 70px rgba(37,211,102,.7)'}}>
            <svg width="78" height="78" viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>
            <div style={{fontFamily: 'Display', fontSize: 72, color: '#fff'}}>WHATSAPP SEKARANG!</div>
          </div>
        </div>
      )}
      {t < 51.3 && (
        <AbsoluteFill style={{opacity: fadeOut(t, 51.3)}}>
          <Social at={49.1} icon="❤️" label="LIKE" x={90} />
          <Social at={49.5} icon="➕" label="FOLLOW" x={360} />
          <Social at={50.3} icon="↗️" label="SHARE" x={630} />
        </AbsoluteFill>
      )}
      {t >= 51.3 && (
        <div style={{position: 'absolute', top: 300, left: SAFE.left, right: SAFE.right - 80, textAlign: 'center', transform: `scale(${0.8 + 0.2 * endP})`, opacity: endP}}>
          <div style={{fontFamily: 'UI', fontWeight: 700, fontSize: 38, letterSpacing: 12, color: '#fff'}}>LG FIT & MAX · 580L</div>
          <H size={110} style={{marginTop: 10}}>BLACK GLASS</H>
          <div style={{fontFamily: 'Display', fontSize: 230, color: '#fff', lineHeight: 1, marginTop: 30, textShadow: `0 0 70px ${RED}, 0 10px 0 ${LGRED}`}}>RM63<span style={{fontSize: 90}}>/bln*</span></div>
          <div style={{display: 'inline-block', background: RED, marginTop: 20, padding: '12px 30px'}}><H size={54} style={{textShadow: 'none'}}>12 BULAN PERTAMA SAHAJA</H></div>
        </div>
      )}
      {t >= 52.9 && (
        <div style={{position: 'absolute', top: 1170, left: SAFE.left, right: SAFE.right - 80, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `translateY(${(1 - pop(t, 52.9)) * 160}px)`, opacity: Math.min(1, pop(t, 52.9)), display: 'flex', alignItems: 'center', gap: 20, background: '#fff', borderRadius: 26, padding: '18px 30px', borderLeft: `12px solid ${RED}`, boxShadow: '0 20px 50px rgba(0,0,0,.6)'}}>
            <div style={{fontSize: 70}}>📍</div>
            <div style={{textAlign: 'left'}}>
              <div style={{fontFamily: 'UI', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: RED}}>ATAU JOM WALK-IN</div>
              <div style={{fontFamily: 'Display', fontSize: 54, color: '#111', lineHeight: 1.05}}>LG SUBSCRIBE KIPMALL BANGI</div>
              <div style={{fontFamily: 'UI', fontWeight: 700, fontSize: 30, color: '#444'}}>Kami tunggu anda di sana!</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// legal line whenever the price is on screen
const Disclaimer = () => {
  const t = useT();
  const on = live(t, 30.3, 35.4) || t >= 51.3;
  if (!on) return null;
  return (
    <div style={{position: 'absolute', bottom: SAFE.bottom - 60, left: SAFE.left, right: SAFE.right, textAlign: 'center', fontFamily: 'UI', fontSize: 24, color: 'rgba(255,255,255,.8)', textShadow: '0 2px 4px #000'}}>
      *RM63/bulan untuk 12 bulan pertama sahaja melalui LG Subscribe. Tertakluk kepada terma &amp; syarat.
    </div>
  );
};

/* ---------- word-synced captions from the ElevenLabs timestamps ---------- */
const placed = (WORDS as [string, number, number][]).map(([w, a, b]) => {
  const seg = T.vo.find(([s, e]) => a >= s - 1e-6 && a < e)!;
  return {w, a: a + seg[2], b: b + seg[2]};
});
const chunks: {ws: typeof placed; a: number; b: number}[] = [];
for (const p of placed) {
  const last = chunks[chunks.length - 1];
  if (last && last.ws.length < 3 && p.a - last.b < 0.25 && !/[.!?,]$/.test(last.ws[last.ws.length - 1].w)) {
    last.ws.push(p); last.b = p.b;
  } else chunks.push({ws: [p], a: p.a, b: p.b});
}
const KEY = /KIPMALL|BANGI|WALK-IN|RM63|580|LG|PREMIUM|SUBSCRIBE|PERCUMA|DEPOSIT|WHATSAPP|4|MILIMETER|12|BLACK|GLASS|ICE/i;
const Captions = () => {
  const t = useT();
  const c = chunks.find((k, i) => t >= k.a - 0.05 && t < (chunks[i + 1]?.a ?? k.b + 0.4) && t < k.b + 0.5);
  if (!c) return null;
  const p = pop(t, c.a - 0.05);
  return (
    <div style={{position: 'absolute', bottom: SAFE.bottom + 20, left: SAFE.left, right: SAFE.right, textAlign: 'center', transform: `scale(${0.85 + 0.15 * p})`}}>
      {c.ws.map((w, i) => {
        const on = t >= w.a - 0.03;
        return (
          <span key={i} style={{fontFamily: 'Display', fontSize: 74, margin: '0 10px', textTransform: 'uppercase', color: KEY.test(w.w) ? GOLD : '#fff', opacity: on ? 1 : 0.45, WebkitTextStroke: '3px #000', paintOrder: 'stroke', textShadow: '0 6px 0 rgba(0,0,0,.6)'}}>{w.w}</span>
        );
      })}
    </div>
  );
};

const Progress = () => {
  const t = useT();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 8, width: `${(t / T.duration) * 100}%`, background: `linear-gradient(90deg, ${LGRED}, ${RED})`, boxShadow: `0 0 16px ${RED}`}} />;
};

export const Ad: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fonts />
      <AbsoluteFill>
        {T.shots.map(([c, a, b, s, r, m], i) => (
          <Sequence key={i} from={f(a as number)} durationInFrames={f(b as number) - f(a as number)}>
            <Shot c={c as string} a={a as number} b={b as number} s={s as number} r={r as number} m={m as string} i={i} />
          </Sequence>
        ))}
        <Grade />
        <Particles />
        <CutFX />
        <Hook />
        <Reveal />
        <Value />
        <Offer />
        <Subscribe />
        <CTA />
      </AbsoluteFill>
      <Captions />
      <Disclaimer />
      <Progress />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
