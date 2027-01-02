// LG PuriCare Objet water purifier (WD518AN): 40 s 9:16 ad. HOOK / PROBLEM / SOLUTION / CTA over the user's own footage.
// Pure function of time. The footage is a pre-cut 30 fps JPG sequence (assets/base, built by
// docs/edl.sh); window.seek is wrapped so the frames a seek needs are decoded before it paints.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, shake, mix } = M;

const C = { ink: '#0E0E10', paper: '#FFFFFF', accent: '#A50034', dim: 'rgba(255,255,255,0.72)' };
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                    // seconds -> beats (120 bpm grid)
const D = 0;                                  // no intro (kept so footage() maps the same way)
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

// ------------------------------------------------------------------ edit (seconds on the timeline)
// [start, end, push-in from, to, focal x, focal y, look]
const CUTS = [
  [0.0, 3.6, 1.04, 1.14, 0.5, 0.50, 'hook'],     // P8 water outlet close-up
  [3.6, 11.5, 1.02, 1.14, 0.5, 0.45, 'problem'], // P1 purifiers on the stand, grey
  [11.5, 14.0, 1.14, 1.02, 0.5, 0.45, 'sol'],    // P6 dark blue Objet unit
  [14.0, 17.9, 1.02, 1.10, 0.5, 0.45, 'sol'],    // P9 white unit
  [17.9, 20.6, 1.04, 1.12, 0.5, 0.50, 'sol'],    // P8 outlet (UVnano)
  [20.6, 22.7, 1.02, 1.10, 0.5, 0.45, 'sol'],    // P4 control panel
  [22.7, 26.2, 1.04, 1.12, 0.5, 0.50, 'sol'],    // P3 hand dispensing
  [26.2, 31.7, 1.02, 1.12, 0.5, 0.45, 'price'],  // P1 colours
  [31.7, 40.0, 1.15, 1.25, 0.5, 0.50, 'cta'],    // P2 blurred under the end card
];

// Every accent (film times = VO words + 0.5 s)
const HITS = [
  [B(0.0), 'open', 'impact'],
  [B(0.64), 'air', 'pop', { pitch: 'A5' }],
  [B(1.78), 'selamat', 'pop', { pitch: 'D6' }],
  [B(3.6), 'into problem', 'sub', { len: 0.8 }],
  [B(4.18), 'x1', 'click'],
  [B(6.42), 'x2', 'click'],
  [B(8.26), 'x3', 'thud'],
  [B(10.3), 'riser', 'riser', { len: 1.2 }],
  [B(11.5), 'solution', 'impact'],
  [B(13.38), 'objet', 'thud', { pitch: 70 }],
  [B(14.0), 'cut filter', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(14.1), 'card filter', 'pop', { pitch: 'C6' }],
  [B(17.9), 'cut uv', 'whoosh', { len: 0.3 }],
  [B(18.02), 'card uv', 'pop', { pitch: 'D6' }],
  [B(19.82), '99.99', 'bell', { pitch: 'A5' }],
  [B(20.6), 'cut pipe', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(20.7), 'card pipe', 'pop', { pitch: 'E6' }],
  [B(22.7), 'cut dispense', 'whoosh', { len: 0.3 }],
  [B(22.78), 'card ml', 'pop', { pitch: 'G6' }],
  [B(26.2), 'price cut', 'impact'],
  [B(28.1), 'RM50', 'coins'],
  [B(30.22), '9 bulan', 'bell', { pitch: 'A5' }],
  [B(31.7), 'cta', 'impact'],
  [B(33.02), '019', 'type', { len: 0.25 }],
  [B(33.3), '899', 'type', { len: 0.2 }],
  [B(33.54), '7187', 'type', { len: 0.5 }],
  [B(36.5), 'cta bell', 'bell', { pitch: 'D6' }],
];

// Subtitles (VO + 0.5 s)
const SUBS = [
  [0.64, 'Air paip kat rumah,'], [1.78, 'betul ke selamat nak minum?'],
  [4.18, 'Beli air botol, mahal.'], [6.42, 'Masak air, lambat.'], [8.26, 'Penapis biasa pula,'], [9.7, 'susah nak jaga kebersihan.'],
  [11.74, 'Kenalkan LG PuriCare Objet!'], [14.1, 'Penapisan berbilang peringkat,'], [15.86, 'buang logam berat dan bakteria.'],
  [18.02, 'UVnano steril muncung setiap jam.'], [20.7, 'Paip dalaman keluli tahan karat.'],
  [22.78, 'Sukat air tepat, 120 hingga 1000 ml.'],
  [26.34, 'Langgan dengan LG Subscribe,'], [28.1, 'RM50 sebulan je,'], [29.8, 'untuk 9 bulan pertama!'],
  [31.7, null],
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
  if (look === 'sol' && t < 12.1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - prog(t, 11.5, 12.1))})`; ctx.fillRect(0, 0, W, H); }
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
  if (!cur || t >= 31.7) return;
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
function hook(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 0.1, 3.4, t);
  kinetic(ctx, 'Air paip', S.x, 560, 150, C.paper, 0.64, 3.4, t, { stroke: true });
  kinetic(ctx, 'kat rumah,', S.x, 710, 120, C.paper, 0.9, 3.4, t, { stroke: true });
  if (t > 1.7 && t < 3.7) {
    const k = sp(t, 1.78, SPRING.bouncy), out = E.inBack(prog(t, 3.4, 3.65));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(S.x, 770 + out * 200); ctx.rotate(-0.03); ctx.scale(k, k);
    rrect(ctx, 0, 0, 560, 140, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'selamat ke?', 280, 100, font(90, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function problemScene(ctx, t) {
  if (t < 11.7) {
    ctx.save();
    if (t > 8.26 && t < 8.9) shake(ctx, B(t), B(8.26), 14);
    pill(ctx, 'MASALAH', S.x, 270, 3.65, 11.25, t, { bg: C.paper, fg: C.accent });
    problem(ctx, 'Air botol mahal', 560, 4.18, 11.25, t);
    problem(ctx, 'Masak air lambat', 720, 6.42, 11.25, t);
    problem(ctx, 'Susah jaga kebersihan', 880, 8.26, 11.25, t);
    ctx.restore();
  }
}

function solution(ctx, t) {
  pill(ctx, 'PENYELESAIAN', S.x, 270, 11.55, 13.85, t);
  kinetic(ctx, 'LG PuriCare', S.x, 520, 130, C.paper, 12.5, 13.85, t, { stroke: true });
  const q = 0.05 * wobble(B(t - 13.38), 2.6, 5);
  ctx.save(); ctx.translate(S.x, 780); ctx.scale(1 + q, 1 - q); ctx.translate(-S.x, -780);
  kinetic(ctx, 'Objet', S.x - 6, 780, 230, C.paper, 13.38, 13.85, t, { stroke: true, stagger: 0.05 });
  ctx.restore();

  card(ctx, 'Penapisan', 'Buang logam berat & bakteria', 1080, 14.1, 17.75, t, '01');
  card(ctx, 'UVnano', 'Sterilkan muncung setiap jam', 1080, 18.02, 20.45, t, '02');
  if (t > 19.7 && t < 20.7) {
    const k = sp(t, 19.82, SPRING.wobbly), out = E.inCubic(prog(t, 20.3, 20.6));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W - S.x - 150, 820); ctx.rotate(-0.1 + 0.2 * wobble(B(t - 19.82), 2, 4)); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '99.99%', 0, 20, font(76, 900, DISPLAY), C.paper, 'center');
    text(ctx, 'steril', 0, 78, font(40, 700, UI), C.paper, 'center');
    ctx.restore();
  }
  card(ctx, 'Keluli Tahan Karat', 'Paip dalaman lebih bersih', 1080, 20.7, 22.55, t, '03');
  card(ctx, 'Sukat Tepat', '120 ml hingga 1000 ml', 1080, 22.78, 26.05, t, '04');
  kinetic(ctx, '120–1000ml', S.x, 640, 150, C.paper, 23.86, 26.05, t, { stroke: true, stagger: 0.03 });
}

function price(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 26.25, 31.55, t);
  kinetic(ctx, 'cuma', S.x, 460, 80, C.paper, 26.8, 31.55, t, { fam: UI, weight: 700, track: 0, stroke: true });
  const k = sp(t, 28.1, SPRING.bouncy), out = E.inBack(prog(t, 31.55, 31.85));
  if (k > 0 && out < 1) {
    const n = Math.round(50 * E.outExpo(prog(t, 27.6, 28.1)));
    const f = font(380, 900, DISPLAY);
    ctx.save(); ctx.translate(S.x, 900 + out * 700); const q = 0.05 * wobble(B(t - 28.1), 2.4, 5); ctx.scale(1 + q, 1 - q);
    ctx.font = f; ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineJoin = 'round';
    ctx.globalAlpha = clamp(k * 2);
    text(ctx, 'RM', 4, -322, font(100, 900, DISPLAY), C.paper);
    ctx.strokeText(String(n), 0, 0); text(ctx, String(n), 0, 0, f, C.paper);
    ctx.restore();
  }
  kinetic(ctx, 'sebulan', S.x, 1030, 110, C.paper, 28.3, 31.55, t, { stroke: true });
  if (t > 30.1 && t < 31.9) {
    const kk = sp(t, 30.22, SPRING.wobbly), o2 = E.inCubic(prog(t, 31.55, 31.85));
    ctx.save(); ctx.globalAlpha = 1 - o2; ctx.translate(S.x, 1090); ctx.rotate(-0.04 * (1 - kk)); ctx.scale(kk, kk);
    rrect(ctx, 0, 0, 590, 120, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '9 bulan pertama', 295, 82, font(64, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function cta(ctx, t) {
  const k = sp(t, 31.7, SPRING.snappy);
  const top = lerp(H, 0, k);
  ctx.fillStyle = 'rgba(14,14,16,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, top);
  kinetic(ctx, 'WHATSAPP', S.x, 640, 150, C.paper, 31.8, 99, t, { stroke: true });
  kinetic(ctx, 'NOW!', S.x, 830, 170, C.paper, 32.0, 99, t, { stroke: true });
  ctx.restore();
  const bk = sp(t, 32.5, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 920 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 200, 34); ctx.fillStyle = C.accent; ctx.fill();
    let str = '';
    for (const [g, g0] of [['019', 33.02], [' 899', 33.3], [' 7187', 33.54]]) {
      const n = Math.floor(clamp((t - g0) / 0.05, 0, g.length) + (t >= g0 ? 1 : 0));
      str += g.slice(0, Math.min(n, g.length));
    }
    const f = font(128, 900, DISPLAY), full = layout(ctx, '019 899 7187', f, -2);
    text(ctx, str, (S.w - full.width) / 2, 145, f, C.paper, 'left', -2);
    ctx.restore();
  }
  const nk = sp(t, 34.3, SPRING.snappy);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    rrect(ctx, S.x, 1180, S.w, 230, 34); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, 'JANNAH LG', S.x + 50, 1280, font(84, 900, DISPLAY), C.ink, 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 52, 1358, font(46, 700, UI), C.accent);
    ctx.restore();
  }
  const ok = sp(t, 35.0, SPRING.snappy);
  if (ok > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ok);
    text(ctx, 'RM50 sebulan  /  9 bulan pertama', W / 2, 1500 + (1 - ok) * 30, font(46, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 8,
  draw(ctx, u, t) {
    footage(ctx, t);
    if (t < 3.6) hook(ctx, t);
    else if (t < 11.5) problemScene(ctx, t);
    else if (t < 26.2) solution(ctx, t);
    else if (t < 31.7) price(ctx, t);
    if (t >= 31.7) cta(ctx, t);
    subtitle(ctx, t);
  },
});
