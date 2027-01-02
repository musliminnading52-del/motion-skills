// LG Side by Side 635L (GC-J257SQNW): 40 s 9:16 ad. HOOK / PROBLEM / SOLUTION / CTA over the user's own footage.
// Pure function of time. The footage is a pre-cut 30 fps JPG sequence (assets/base, built by
// docs/edl.sh); window.seek is wrapped so the frames a seek needs are decoded before it paints.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, shake, mix } = M;

const C = { ink: '#0E0E10', paper: '#FFFFFF', accent: '#A50034', dim: 'rgba(255,255,255,0.72)' };
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                    // seconds -> beats (120 bpm grid)
const D = 4.9;                                // intro length: every main-timeline time below starts after it
const S = FORMAT.safe;                        // 72..1008 x 250..1490

// ------------------------------------------------------------------ footage frames
const FPS_SRC = 30, NFR = 1200;
const FR = new Map();
const fidx = (t) => clamp(Math.floor(t * FPS_SRC), 0, NFR - 1);
const load = (i, tries = 4) => {
  if (FR.has(i)) return FR.get(i).p;
  const im = new Image();
  im.src = `assets/base/f_${String(i + 1).padStart(4, '0')}.jpg`;
  const rec = { im, ok: false };
  rec.p = im.decode().then(() => createImageBitmap(im)).then((bm) => { rec.im = bm; rec.ok = true; }).catch(() => {
    FR.delete(i);
    if (tries > 0) return new Promise((r) => setTimeout(r, 50)).then(() => load(i, tries - 1));
    console.error(`frame ${i} failed to load`);
  });
  FR.set(i, rec);
  return rec.p;
};
async function ensure(t) {
  await Promise.all([load(fidx(t)), load(fidx(t + 1 / 60))]);
}
function evict(t) {
  const a = fidx(t), b = fidx(t + 1 / 60);
  for (const [k, r] of FR) if (k < a - 4 || k > b + 30) { if (r.ok && r.im.close) r.im.close(); FR.delete(k); }
}
let rawSeek = null, seekQueue = Promise.resolve();
Object.defineProperty(window, 'seek', {
  configurable: true,
  set(fn) { rawSeek = fn; },
  // Seeks are queued: the harness's own first seek can overlap the renderer's, and one seek's
  // eviction must never free frames another is about to draw.
  get() { return rawSeek && ((t) => (seekQueue = seekQueue.then(async () => { await ensure(t + 0.5 / 60); rawSeek(t); evict(t + 0.5 / 60); }))); },
});
const frameAt = (t) => { const r = FR.get(fidx(t)); if (r && r.ok) return r.im; const q = FR.get(fidx(t) - 1); return q && q.ok ? q.im : null; };

// ------------------------------------------------------------------ edit (seconds on the main timeline; intro is -D..0)
// [start, end, push-in from, to, focal x, focal y, look]
const CUTS = [
  [-D, 0.0, 1.15, 1.02, 0.5, 0.45, 'hook'],     // J4 LG logo (intro)
  [0.0, 3.5, 1.04, 1.14, 0.5, 0.50, 'hook'],     // J6 both sides open
  [3.5, 7.6, 1.02, 1.12, 0.5, 0.45, 'problem'],  // J3 closed doors, grey
  [7.6, 11.3, 1.12, 1.02, 0.5, 0.45, 'sol'],     // J3 door opens
  [11.3, 14.8, 1.02, 1.10, 0.5, 0.50, 'sol'],    // J7 interior
  [14.8, 20.4, 1.04, 1.14, 0.5, 0.45, 'sol'],    // J1 water dispenser
  [20.4, 24.4, 1.02, 1.10, 0.5, 0.45, 'sol'],    // J2 Smart Inverter badge
  [24.4, 30.0, 1.02, 1.12, 0.5, 0.45, 'price'],  // J8 door bins
  [30.0, 35.1, 1.15, 1.25, 0.5, 0.50, 'cta'],    // J9 blurred under the end card
];

// Main-timeline accents (VO words + 0.3 s); shifted by D into HITS below
const MAIN_HITS = [
  [B(0.0), 'open', 'impact'],
  [B(0.36), 'keluarga', 'pop', { pitch: 'A5' }],
  [B(2.54), 'tak muat', 'pop', { pitch: 'D6' }],
  [B(3.5), 'into problem', 'sub', { len: 0.8 }],
  [B(4.06), 'x1', 'click'],
  [B(5.74), 'x2', 'thud'],
  [B(6.6), 'riser', 'riser', { len: 1.0 }],
  [B(7.6), 'solution', 'impact'],
  [B(9.74), '635L', 'thud', { pitch: 70 }],
  [B(11.3), 'cut interior', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(11.66), 'card linear', 'pop', { pitch: 'C6' }],
  [B(14.14), '7 hari', 'bell', { pitch: 'A5' }],
  [B(14.8), 'cut dispenser', 'whoosh', { len: 0.3 }],
  [B(14.94), 'card uv', 'pop', { pitch: 'D6' }],
  [B(17.1), '99.99', 'bell', { pitch: 'G5' }],
  [B(20.4), 'cut badge', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(21.34), 'card inverter', 'pop', { pitch: 'E6' }],
  [B(23.34), '10 tahun', 'bell', { pitch: 'A5' }],
  [B(24.4), 'price cut', 'impact'],
  [B(26.22), 'RM65', 'coins'],
  [B(28.42), '9 bulan', 'bell', { pitch: 'A5' }],
  [B(30.0), 'cta', 'impact'],
  [B(31.3), '019', 'type', { len: 0.25 }],
  [B(31.58), '899', 'type', { len: 0.2 }],
  [B(31.82), '7187', 'type', { len: 0.5 }],
  [B(33.8), 'cta bell', 'bell', { pitch: 'D6' }],
];
const HITS = [
  [0, 'intro', 'impact'],
  [B(0.28), 'hai', 'pop', { pitch: 'A5' }],
  [B(1.68), 'name', 'pop', { pitch: 'D6' }],
  [B(3.16), 'lg subscribe', 'tick'],
  [B(4.4), 'riser', 'riser', { len: 0.5 }],
  ...MAIN_HITS.map(([b, ...r]) => [b + B(D), ...r]),
];

// Subtitles, main timeline
const SUBS = [
  [0.36, 'Keluarga besar,'], [1.38, 'peti ais selalu tak muat?'],
  [4.06, 'Sayur cepat layu,'], [5.74, 'air sejuk pun kena tunggu.'],
  [7.78, 'Kenalkan LG Side by Side 635L!'], [11.66, 'LinearCooling,'], [12.6, 'sayur kekal segar sampai 7 hari.'],
  [14.94, 'Dispenser air dengan UV,'], [16.78, 'buang 99.99% bakteria muncung.'],
  [21.34, 'Smart Inverter Compressor,'], [22.86, 'waranti 10 tahun.'],
  [24.58, 'Langgan dengan LG Subscribe,'], [26.22, 'RM65 sebulan je,'], [28.0, 'untuk 9 bulan pertama!'],
  [30.0, null],
];

// ------------------------------------------------------------------ helpers
const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

function footage(ctx, tr) {
  const t = tr - D; // cuts are on the main timeline, frames on the real one
  const cut = CUTS.find((c) => t >= c[0] && t < c[1]) || CUTS[CUTS.length - 1];
  const [a, b, z0, z1, fx, fy, look] = cut;
  const p = prog(t, a, b);
  let z = z0 * (z1 / z0) ** E.inOutSine(p);          // log-space push
  z *= 1 + 0.06 * (1 - sp(t, a, SPRING.gentle));      // land on the cut with a small settle
  const im = frameAt(tr);
  fill(ctx, C.ink);
  if (!im) return look;
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  if (look === 'problem') ctx.filter = 'grayscale(1) contrast(1.15) brightness(0.62)';
  else if (look === 'cta') ctx.filter = 'blur(14px) brightness(0.45) saturate(0.6)';
  else ctx.filter = 'contrast(1.06) saturate(1.12)';
  cover(ctx, im, -20, -20, W + 40, H + 40, { fx, fy, zoom: z });
  ctx.restore();
  // colour comes back across the solution cut
  if (look === 'sol' && t < 8.2) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - prog(t, 7.6, 8.2))})`; ctx.fillRect(0, 0, W, H); }
  // legibility: top + bottom shade
  let g = ctx.createLinearGradient(0, 0, 0, H * 0.45);
  g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.45);
  g = ctx.createLinearGradient(0, H * 0.55, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45);
  return look;
}

// Per-glyph rise from a mask line; exits by dropping away. align: 'left' | 'center'
function kinetic(ctx, str, x, base, size, color, t0, t1, t, { align = 'left', weight = 900, fam = DISPLAY, track = -0.035, stagger = 0.022, stroke = false } = {}) {
  if (t < t0 - 0.05 || t > t1 + 0.5) return 0;
  const f = font(size, weight, fam), L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  const out = E.inBack(prog(t, t1, t1 + 0.35), 1.3);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, base - L.asc - size * 0.35, W, L.asc + size * 0.35 + L.desc + size * 0.12); ctx.clip();
  L.glyphs.forEach((gl, j) => {
    const k = sp(t, t0 + j * stagger, SPRING.bouncy);
    if (k <= 0) return;
    const y = base + (1 - k) * size * 1.1 + out * size * 1.3;
    if (stroke) {
      ctx.save(); ctx.translate(x0 + gl.cx, y); ctx.font = f; ctx.textAlign = 'center';
      ctx.lineWidth = size * 0.09; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineJoin = 'round'; ctx.strokeText(gl.ch, 0, 0); ctx.restore();
    }
    glyph(ctx, gl.ch, x0 + gl.cx, y, f, color);
  });
  ctx.restore();
  return L.width;
}

// Label pill sliding in from the left edge.
function pill(ctx, str, x, y, t0, t1, t, { bg = C.accent, fg = C.paper, size = 38 } = {}) {
  const k = sp(t, t0), out = E.inCubic(prog(t, t1, t1 + 0.3));
  if (k <= 0 || out >= 1) return;
  const f = font(size, 700, UI);
  ctx.font = f; ctx.letterSpacing = `${size * 0.12}px`;
  const w = ctx.measureText(str).width + size * 1.1, h = size * 1.75;
  const px = lerp(-w - 40, x, k) - out * (x + w + 60);
  rrect(ctx, px, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, px + size * 0.55, y + h / 2 + 2);
  ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = '0px';
}

// A white card that swings up from below: title + line. Returns nothing.
function card(ctx, title, line, y, t0, t1, t, n = '') {
  const k = sp(t, t0, SPRING.bouncy), out = E.inBack(prog(t, t1, t1 + 0.35), 1.4);
  if (k <= 0 || out >= 1) return;
  const x = S.x, w = S.w, h = 230;
  const yy = y + (1 - k) * 260 + out * 320;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.4) * (1 - out);
  ctx.translate(x + w / 2, yy + h); ctx.rotate((1 - k) * 0.06); ctx.translate(-(x + w / 2), -(yy + h));
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  rrect(ctx, x, yy, w, h, 34); ctx.fillStyle = C.paper; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, yy, 18, h, 9); ctx.fillStyle = C.accent; ctx.fill();
  if (n) text(ctx, n, x + w - 40, yy + 84, font(54, 900, DISPLAY), C.accent, 'right');
  text(ctx, title, x + 60, yy + 100, font(68, 900, DISPLAY), C.ink, 'left', -2);
  text(ctx, line, x + 60, yy + 170, font(40, 700, UI), '#55565B');
  ctx.restore();
}

// Problem row: a red disc with a drawn X, then the line.
function problem(ctx, str, y, t0, t1, t) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t1, t1 + 0.3));
  if (k <= 0 || out >= 1) return;
  const x = S.x + (1 - k) * -120 - out * 400;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  const r = 48, cx = x + r, cy = y - 26;
  ctx.beginPath(); ctx.arc(cx, cy, r * clamp(k, 0, 1.2), 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
  const d = 16 * clamp(sp(t, t0 + 0.1));
  ctx.strokeStyle = C.paper; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke();
  ctx.restore();
  kinetic(ctx, str, x + 2 * r + 30, y, 78, C.paper, t0 + 0.05, t1, t, { fam: DISPLAY, stagger: 0.012, stroke: true });
}

function subtitle(ctx, t) {
  let cur = null, t0 = 0;
  for (let i = 0; i < SUBS.length; i++) if (t >= SUBS[i][0]) { cur = SUBS[i][1]; t0 = SUBS[i][0]; }
  if (!cur || t >= 30.0) return;
  const size = 54, f = font(size, 700, UI);
  ctx.font = f;
  const w = ctx.measureText(cur).width;
  const k = sp(t, t0 - 0.04, SPRING.snappy);
  const y = 1420 + (1 - k) * 24;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, W / 2 - w / 2 - 26, y - size - 6, w + 52, size + 36, 18); ctx.fillStyle = 'rgba(10,10,12,0.72)'; ctx.fill();
  text(ctx, cur, W / 2, y, f, C.paper, 'center');
  ctx.restore();
}

// ------------------------------------------------------------------ scenes
// intro: Nurul Jannah introduces herself (real timeline, 0..D)
function streak(ctx, t, t0, dur = 0.6) {
  const p = (t - t0) / dur;
  if (p < 0 || p > 1) return;
  const x = lerp(-500, W + 500, E.inOutSine(p));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, H / 2); ctx.rotate(0.35);
  const g = ctx.createLinearGradient(-140, 0, 140, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,235,225,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-140, -H, 280, 2 * H); ctx.restore();
}

function intro(ctx, t) {
  const outT = D - 0.35, up = E.inBack(prog(t, outT, D), 1.2) * 900;  // everything lifts off together
  if (t < 0.25) { ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - t / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  // red glow from below
  const gl = ctx.createRadialGradient(W / 2, H, 50, W / 2, H, H * 0.8);
  gl.addColorStop(0, `rgba(165,0,52,${0.55 * clamp(sp(t, 0.1, SPRING.gentle))})`); gl.addColorStop(1, 'rgba(165,0,52,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  streak(ctx, t, 0.15); streak(ctx, t, 3.1, 0.55);
  ctx.save(); ctx.translate(0, -up);
  // "Hai!" punches in with a jelly bounce
  const hk = sp(t, 0.28, SPRING.wobbly);
  if (hk > 0) {
    ctx.save(); ctx.translate(S.x, 600); const q = 0.08 * wobble(B(t - 0.28), 2.4, 4); ctx.scale(hk * (1 + q), hk * (1 - q));
    ctx.font = font(260, 900, DISPLAY); ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineJoin = 'round';
    ctx.strokeText('Hai!', 0, 0); text(ctx, 'Hai!', 0, 0, font(260, 900, DISPLAY), C.paper);
    ctx.restore();
  }
  kinetic(ctx, 'semua', S.x + 540, 600, 84, C.paper, 0.64, 99, t, { fam: UI, weight: 700, track: 0, stroke: true });
  // lower-third name card slides in from the left, red bar grows first
  const bar = clamp(sp(t, 1.5, SPRING.snappy)), ck = sp(t, 1.62, SPRING.snappy);
  if (bar > 0) {
    const y = 700, h = 250, w = S.w;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rrect(ctx, S.x, y, 24, h * bar, 12); ctx.fillStyle = C.accent; ctx.fill();
    if (ck > 0) {
      ctx.beginPath(); ctx.rect(S.x + 24, y - 20, w, h + 40); ctx.clip();
      rrect(ctx, S.x + 24 - (1 - ck) * w, y, w - 24, h, 30); ctx.fillStyle = C.paper; ctx.fill();
      ctx.shadowColor = 'transparent';
      const tx = S.x + 70 - (1 - ck) * w;
      text(ctx, 'Nurul Jannah', tx, y + 130, font(112, 900, DISPLAY), C.ink, 'left', -3);
      const ul = clamp((t - 2.0) / 0.4);
      ctx.fillStyle = C.accent; ctx.fillRect(tx, y + 158, 520 * E.outCubic(ul), 10);
      text(ctx, 'LG Subscribe Manager', tx, y + 215, font(44, 700, UI), '#55565B');
    }
    ctx.restore();
  }
  pill(ctx, 'LG SUBSCRIBE MALAYSIA', S.x, 990, 3.16, 99, t, { size: 44 });
  ctx.restore();
}

function hook(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 0.1, 3.3, t);
  kinetic(ctx, 'Keluarga', S.x, 560, 150, C.paper, 0.36, 3.3, t, { stroke: true });
  kinetic(ctx, 'besar?', S.x, 710, 150, C.paper, 0.6, 3.3, t, { stroke: true });
  if (t > 2.4 && t < 3.6) {
    const k = sp(t, 2.54, SPRING.bouncy), out = E.inBack(prog(t, 3.3, 3.55));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(S.x, 770 + out * 200); ctx.rotate(-0.03); ctx.scale(k, k);
    rrect(ctx, 0, 0, 640, 140, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'Peti tak muat!', 320, 100, font(90, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function problemScene(ctx, t) {
  if (t < 7.8) {
    ctx.save();
    if (t > 5.74 && t < 6.4) shake(ctx, B(t), B(5.74), 14);
    pill(ctx, 'MASALAH', S.x, 270, 3.55, 7.35, t, { bg: C.paper, fg: C.accent });
    problem(ctx, 'Sayur cepat layu', 620, 4.06, 7.35, t);
    problem(ctx, 'Air sejuk kena tunggu', 780, 5.74, 7.35, t);
    ctx.restore();
  }
}

function solution(ctx, t) {
  pill(ctx, 'PENYELESAIAN', S.x, 270, 7.65, 11.15, t);
  kinetic(ctx, 'LG Side by Side', S.x, 500, 112, C.paper, 8.54, 11.15, t, { stroke: true });
  const q = 0.05 * wobble(B(t - 9.74), 2.6, 5);
  ctx.save(); ctx.translate(S.x, 860); ctx.scale(1 + q, 1 - q); ctx.translate(-S.x, -860);
  kinetic(ctx, '635L', S.x - 8, 860, 300, C.paper, 9.74, 11.15, t, { stroke: true, stagger: 0.05 });
  ctx.restore();
  kinetic(ctx, 'Matte Black', S.x, 960, 56, C.paper, 10.2, 11.15, t, { fam: UI, weight: 700, track: 0, stroke: true });

  card(ctx, 'LinearCooling', 'Sayur segar sampai 7 hari', 1080, 11.66, 14.65, t, '01');
  kinetic(ctx, '7 hari', S.x, 680, 220, C.paper, 14.14, 14.65, t, { stroke: true, stagger: 0.04 });
  card(ctx, 'Dispenser UV', 'Buang 99.99% bakteria muncung', 1080, 14.94, 20.25, t, '02');
  if (t > 17.0 && t < 20.4) {
    const k = sp(t, 17.1, SPRING.wobbly), out = E.inCubic(prog(t, 20.0, 20.3));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W - S.x - 150, 820); ctx.rotate(-0.1 + 0.2 * wobble(B(t - 17.1), 2, 4)); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '99.99%', 0, 20, font(76, 900, DISPLAY), C.paper, 'center');
    text(ctx, 'bakteria', 0, 78, font(40, 700, UI), C.paper, 'center');
    ctx.restore();
  }
  card(ctx, 'Smart Inverter', 'Compressor: waranti 10 tahun', 1080, 21.34, 24.25, t, '03');
  if (t > 23.2 && t < 24.5) {
    const k = sp(t, 23.34, SPRING.wobbly), out = E.inCubic(prog(t, 24.1, 24.4));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W - S.x - 150, 820); ctx.rotate(-0.1 + 0.2 * wobble(B(t - 23.34), 2, 4)); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'Waranti', 0, -50, font(46, 700, UI), C.paper, 'center');
    text(ctx, '10 tahun', 0, 30, font(78, 900, DISPLAY), C.paper, 'center');
    text(ctx, 'kompresor', 0, 90, font(40, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

function price(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 24.45, 29.85, t);
  kinetic(ctx, 'cuma', S.x, 460, 80, C.paper, 25.0, 29.85, t, { fam: UI, weight: 700, track: 0, stroke: true });
  const k = sp(t, 26.22, SPRING.bouncy), out = E.inBack(prog(t, 29.85, 30.15));
  if (k > 0 && out < 1) {
    const n = Math.round(65 * E.outExpo(prog(t, 25.75, 26.25)));
    const f = font(380, 900, DISPLAY);
    ctx.save(); ctx.translate(S.x, 900 + out * 700); const q = 0.05 * wobble(B(t - 26.22), 2.4, 5); ctx.scale(1 + q, 1 - q);
    ctx.font = f; ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineJoin = 'round';
    ctx.globalAlpha = clamp(k * 2);
    text(ctx, 'RM', 4, -322, font(100, 900, DISPLAY), C.paper);
    ctx.strokeText(String(n), 0, 0); text(ctx, String(n), 0, 0, f, C.paper);
    ctx.restore();
  }
  kinetic(ctx, 'sebulan', S.x, 1030, 110, C.paper, 26.4, 29.85, t, { stroke: true });
  if (t > 28.3 && t < 30.2) {
    const kk = sp(t, 28.42, SPRING.wobbly), o2 = E.inCubic(prog(t, 29.85, 30.15));
    ctx.save(); ctx.globalAlpha = 1 - o2; ctx.translate(S.x, 1090); ctx.rotate(-0.04 * (1 - kk)); ctx.scale(kk, kk);
    rrect(ctx, 0, 0, 590, 120, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '9 bulan pertama', 295, 82, font(64, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function cta(ctx, t) {
  const k = sp(t, 30.0, SPRING.snappy);
  const top = lerp(H, 0, k);
  ctx.fillStyle = 'rgba(14,14,16,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, top);
  kinetic(ctx, 'WHATSAPP', S.x, 640, 150, C.paper, 30.1, 99, t, { stroke: true });
  kinetic(ctx, 'NOW!', S.x, 830, 170, C.paper, 30.3, 99, t, { stroke: true });
  ctx.restore();
  const bk = sp(t, 30.8, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 920 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 200, 34); ctx.fillStyle = C.accent; ctx.fill();
    let str = '';
    for (const [g, g0] of [['019', 31.3], [' 899', 31.58], [' 7187', 31.82]]) {
      const n = Math.floor(clamp((t - g0) / 0.05, 0, g.length) + (t >= g0 ? 1 : 0));
      str += g.slice(0, Math.min(n, g.length));
    }
    const f = font(128, 900, DISPLAY), full = layout(ctx, '019 899 7187', f, -2);
    text(ctx, str, (S.w - full.width) / 2, 145, f, C.paper, 'left', -2);
    ctx.restore();
  }
  const nk = sp(t, 32.3, SPRING.snappy);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    rrect(ctx, S.x, 1180, S.w, 230, 34); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, 'JANNAH LG', S.x + 50, 1280, font(84, 900, DISPLAY), C.ink, 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 52, 1358, font(46, 700, UI), C.accent);
    ctx.restore();
  }
  const ok = sp(t, 33.0, SPRING.snappy);
  if (ok > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ok);
    text(ctx, 'RM65 sebulan  /  9 bulan pertama', W / 2, 1500 + (1 - ok) * 30, font(46, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 8,
  draw(ctx, u, tr) {
    footage(ctx, tr);
    if (tr < D) { intro(ctx, tr); return; }
    const t = tr - D;
    if (t < 3.5) hook(ctx, t);
    else if (t < 7.6) problemScene(ctx, t);
    else if (t < 24.4) solution(ctx, t);
    else if (t < 30.0) price(ctx, t);
    if (t >= 30.0) cta(ctx, t);
    subtitle(ctx, t);
  },
});
