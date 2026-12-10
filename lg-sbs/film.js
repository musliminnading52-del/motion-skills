// LG Side by Side 664L (GC-B257KLJR): 40 s 9:16 ad. HOOK / PROBLEM / SOLUTION / CTA over the user's own footage.
// Pure function of time. The footage is a pre-cut 30 fps JPG sequence (assets/base, built by
// docs/edl.sh); window.seek is wrapped so the frames a seek needs are decoded before it paints.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, shake, mix } = M;

const C = { ink: '#0E0E10', paper: '#FFFFFF', accent: '#A50034', dim: 'rgba(255,255,255,0.72)' };
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                    // seconds -> beats (120 bpm grid)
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
  [0.0, 3.4, 1.04, 1.12, 0.5, 0.45, 'hook'],      // C4 front: intro, Nurul Jannah
  [3.4, 6.8, 1.12, 1.02, 0.5, 0.45, 'hook'],      // C8 both doors open wide (664L)
  [6.8, 9.0, 1.04, 1.12, 0.5, 0.50, 'hook'],      // C4 interior (RM53)
  [9.0, 17.2, 1.02, 1.16, 0.5, 0.45, 'problem'],  // C4 front, slowed + grey
  [17.2, 19.0, 1.16, 1.05, 0.5, 0.45, 'sol'],     // C6 side-by-side interior
  [19.0, 20.2, 1.04, 1.10, 0.5, 0.50, 'sol'],     // C4 fridge interior
  [20.2, 21.7, 1.10, 1.02, 0.5, 0.50, 'sol'],     // C7 tall door open
  [21.7, 24.55, 1.04, 1.14, 0.5, 0.45, 'sol'],    // C3 shelves
  [24.55, 27.25, 1.06, 1.16, 0.4, 0.40, 'sol'],   // C1 Efficient Energy Saving label
  [27.25, 28.85, 1.10, 1.02, 0.5, 0.40, 'sol'],   // C2 10-year badge
  [28.85, 33.6, 1.02, 1.12, 0.5, 0.50, 'price'],  // C4 both doors open
  [33.6, 40.0, 1.15, 1.25, 0.5, 0.50, 'cta'],     // C8, blurred under the end card
];

// Every accent: [beat, label, sfx, opts]
const HITS = [
  [B(0.0), 'open', 'impact'],
  [B(0.33), 'hai', 'pop', { pitch: 'A5' }],
  [B(1.2), 'name', 'pop', { pitch: 'D6' }],
  [B(2.38), 'title card', 'tick'],
  [B(3.4), 'cut doors', 'whoosh', { len: 0.35 }],
  [B(4.9), '664L', 'thud', { pitch: 70 }],
  [B(6.8), 'cut interior', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(7.11), 'RM53', 'coins'],
  [B(9.0), 'into problem', 'sub', { len: 0.8 }],
  [B(10.08), 'x1', 'click'],
  [B(11.22), 'x2', 'click'],
  [B(12.75), 'x3', 'click'],
  [B(15.49), 'x4', 'thud'],
  [B(15.8), 'riser', 'riser', { len: 1.4 }],
  [B(17.2), 'solution', 'impact'],
  [B(17.85), 'title', 'whoosh', { len: 0.4, from: 600, to: 2400 }],
  [B(19.0), 'cut interior', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(20.2), 'cut door', 'whoosh', { len: 0.3 }],
  [B(20.21), 'card space', 'pop', { pitch: 'C6' }],
  [B(21.7), 'cut shelves', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(21.74), 'card linear', 'pop', { pitch: 'D6' }],
  [B(24.55), 'cut label', 'whoosh', { len: 0.3 }],
  [B(24.59), 'card inverter', 'pop', { pitch: 'E6' }],
  [B(27.25), 'cut badge', 'click'],
  [B(27.3), '10 tahun', 'bell', { pitch: 'G5' }],
  [B(28.85), 'price cut', 'impact'],
  [B(30.8), 'RM53 lands', 'coins'],
  [B(32.14), '12 bulan', 'bell', { pitch: 'A5' }],
  [B(33.6), 'cta', 'impact'],
  [B(34.8), '019', 'type', { len: 0.6 }],
  [B(35.91), '899', 'type', { len: 0.6 }],
  [B(37.2), '7187', 'type', { len: 0.8 }],
  [B(38.6), 'cta bell', 'bell', { pitch: 'D6' }],
];

// Subtitles, in the VO's own timing (+0.3 s offset of audio/vo.wav)
const SUBS = [
  [0.33, 'Hai, saya Nurul Jannah'], [2.38, 'dari LG Subscribe!'],
  [3.65, 'Peti sejuk Side by Side'], [4.9, '664 liter,'], [6.8, 'cuma RM53 sebulan?'],
  [9.01, 'Peti sejuk lama asyik tak muat,'], [11.22, 'makanan cepat rosak,'], [12.75, 'bil elektrik pula mencanak.'],
  [14.5, 'Nak beli baru,'], [15.49, 'harga beribu-ribu.'],
  [17.2, 'Kenalkan LG Side by Side,'], [19.07, 'Prime Silver.'],
  [20.21, 'Ruang super luas!'], [21.74, 'LinearCooling jaga makanan'], [23.11, 'segar lebih lama.'],
  [24.59, 'Smart Inverter Compressor,'], [25.96, 'jimat elektrik,'], [26.89, 'dengan jaminan 10 tahun.'],
  [28.86, 'Dengan LG Subscribe,'], [30.08, 'cuma RM53 sebulan'], [31.83, 'untuk 12 bulan pertama!'],
  [33.6, null],
];

// ------------------------------------------------------------------ helpers
const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

function footage(ctx, t) {
  const cut = CUTS.find((c) => t >= c[0] && t < c[1]) || CUTS[CUTS.length - 1];
  const [a, b, z0, z1, fx, fy, look] = cut;
  const p = prog(t, a, b);
  let z = z0 * (z1 / z0) ** E.inOutSine(p);          // log-space push
  z *= 1 + 0.06 * (1 - sp(t, a, SPRING.gentle));      // land on the cut with a small settle
  const im = frameAt(t);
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
  if (look === 'sol' && t < 17.8) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - prog(t, 17.2, 17.8))})`; ctx.fillRect(0, 0, W, H); }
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
  if (!cur || t >= 33.6) return;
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
  // intro: Nurul Jannah introduces herself
  if (t < 3.6) {
    kinetic(ctx, 'Hai!', S.x - 6, 560, 230, C.paper, 0.25, 3.2, t, { stagger: 0.05, stroke: true });
    kinetic(ctx, 'Saya', S.x, 680, 80, C.paper, 0.85, 3.2, t, { fam: UI, weight: 700, track: 0, stroke: true });
    kinetic(ctx, 'Nurul Jannah', S.x, 810, 120, C.paper, 1.15, 3.2, t, { stagger: 0.025, stroke: true });
    pill(ctx, 'LG SUBSCRIBE MANAGER', S.x, 860, 2.3, 3.2, t, { size: 40 });
  }
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 3.45, 8.85, t);
  // 664L slams in
  const sz = 330;
  const q = 0.05 * wobble(B(t - 4.9), 2.6, 5);
  ctx.save(); ctx.translate(S.x, 700); ctx.scale(1 + q, 1 - q); ctx.translate(-S.x, -700);
  kinetic(ctx, '664L', S.x - 8, 700, sz, C.paper, 4.8, 6.6, t, { stagger: 0.05 });
  ctx.restore();
  kinetic(ctx, 'Side by Side', S.x, 800, 64, C.paper, 3.75, 6.6, t, { fam: UI, weight: 700, track: 0 });
  // RM53 /bulan?
  if (t > 6.85) {
    const w = kinetic(ctx, 'RM53', S.x - 6, 660, 300, C.paper, 7.0, 8.85, t, { stagger: 0.05 });
    kinetic(ctx, '/bulan?', S.x + 4, 780, 96, C.paper, 7.6, 8.85, t, { stagger: 0.03 });
    const u = E.outQuint(prog(t, 7.4, 7.85)), out = prog(t, 8.8, 9.0);
    if (u > 0 && out < 1) { ctx.fillStyle = C.accent; ctx.fillRect(S.x + w * out, 690, (w + 20) * u * (1 - out), 22); }
  }
}

function problemScene(ctx, t) {
  if (t < 17.4) {
    ctx.save();
    if (t > 15.49 && t < 16.2) shake(ctx, B(t), B(15.49), 14);
    pill(ctx, 'MASALAH', S.x, 270, 9.05, 16.95, t, { bg: C.paper, fg: C.accent });
    problem(ctx, 'Asyik tak muat', 520, 10.08, 16.95, t);
    problem(ctx, 'Makanan cepat rosak', 680, 11.22, 16.95, t);
    problem(ctx, 'Bil elektrik mencanak', 840, 12.75, 16.95, t);
    problem(ctx, 'Harga beribu-ribu', 1000, 15.49, 16.95, t);
    ctx.restore();
  }
}

function solution(ctx, t) {
  pill(ctx, 'PENYELESAIAN', S.x, 270, 17.25, 20.0, t);
  kinetic(ctx, 'LG Side', S.x, 520, 150, C.paper, 17.85, 20.0, t, { stroke: true });
  kinetic(ctx, 'by Side', S.x, 670, 150, C.paper, 18.2, 20.0, t, { stroke: true });
  if (t > 18.4 && t < 20.5) {
    const k = sp(t, 18.5, SPRING.bouncy), out = E.inBack(prog(t, 20.0, 20.35));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(S.x, 730 + out * 200); ctx.scale(k, k);
    rrect(ctx, 0, 0, 230, 104, 20); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '664L', 115, 76, font(70, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
  kinetic(ctx, 'Prime Silver', S.x + 254, 805, 50, C.paper, 19.07, 20.0, t, { fam: UI, weight: 700, track: 0, stroke: true });

  card(ctx, 'Ruang super luas', 'Muat semua barang dapur', 1080, 20.21, 21.6, t, '01');
  card(ctx, 'LinearCooling', 'Makanan segar lebih lama', 1080, 21.74, 24.2, t, '02');
  card(ctx, 'Smart Inverter', 'Jimat elektrik', 1080, 24.59, 27.15, t, '03');
  // 10-year warranty stamp over the badge shot
  if (t > 27.2 && t < 29.0) {
    const k = sp(t, 27.3, SPRING.wobbly), out = E.inCubic(prog(t, 28.6, 28.85));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W - S.x - 150, 1250); ctx.rotate(-0.1 + 0.2 * wobble(B(t - 27.3), 2, 4)); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'Jaminan', 0, -50, font(48, 700, UI), C.paper, 'center');
    text(ctx, '10 tahun', 0, 30, font(78, 900, DISPLAY), C.paper, 'center');
    text(ctx, 'kompresor', 0, 92, font(40, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

function price(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 28.9, 33.45, t);
  kinetic(ctx, 'cuma', S.x, 460, 80, C.paper, 30.0, 33.45, t, { fam: UI, weight: 700, track: 0, stroke: true });
  // RM + number counting to 60
  const k = sp(t, 30.8, SPRING.bouncy), out = E.inBack(prog(t, 33.45, 33.75));
  if (k > 0 && out < 1) {
    const n = Math.round(53 * E.outExpo(prog(t, 30.35, 30.85)));
    const f = font(380, 900, DISPLAY);
    ctx.save(); ctx.translate(S.x, 900 + out * 700); const q = 0.05 * wobble(B(t - 30.8), 2.4, 5); ctx.scale(1 + q, 1 - q);
    ctx.font = f; ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineJoin = 'round';
    ctx.globalAlpha = clamp(k * 2);
    text(ctx, 'RM', 4, -322, font(100, 900, DISPLAY), C.paper);
    ctx.strokeText(String(n), 0, 0); text(ctx, String(n), 0, 0, f, C.paper);
    ctx.restore();
  }
  kinetic(ctx, 'sebulan', S.x, 1030, 110, C.paper, 31.26, 33.45, t, { stroke: true });
  // 12 bulan pertama badge
  if (t > 32.0 && t < 33.8) {
    const kk = sp(t, 32.14, SPRING.wobbly), o2 = E.inCubic(prog(t, 33.45, 33.75));
    ctx.save(); ctx.globalAlpha = 1 - o2; ctx.translate(S.x, 1090); ctx.rotate(-0.04 * (1 - kk)); ctx.scale(kk, kk);
    rrect(ctx, 0, 0, 610, 120, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '12 bulan pertama', 305, 82, font(64, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function cta(ctx, t) {
  // red panel wipes up from the bottom, the footage stays alive behind it
  const k = sp(t, 33.6, SPRING.snappy);
  const top = lerp(H, 0, k);
  ctx.fillStyle = 'rgba(14,14,16,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, top);
  kinetic(ctx, 'WHATSAPP', S.x, 640, 150, C.paper, 33.7, 99, t, { stroke: true });
  kinetic(ctx, 'NOW!', S.x, 830, 170, C.paper, 33.95, 99, t, { stroke: true });
  ctx.restore();
  // number block types on with the spoken groups
  const bk = sp(t, 34.4, SPRING.bouncy);
  if (bk > 0) {
    const y = 920, h = 200;
    ctx.save(); ctx.translate(S.x, y + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, h, 34); ctx.fillStyle = C.accent; ctx.fill();
    const groups = [['019', 34.8], [' 899', 35.91], [' 7187', 37.2]];
    let str = '';
    for (const [g, g0] of groups) {
      const n = Math.floor(clamp((t - g0) / 0.18, 0, g.length) + (t >= g0 ? 1 : 0));
      str += g.slice(0, Math.min(n, g.length));
    }
    const f = font(128, 900, DISPLAY);
    const full = layout(ctx, '019 899 7187', f, -2);
    const x0 = (S.w - full.width) / 2;
    text(ctx, str, x0, 145, f, C.paper, 'left', -2);
    // caret
    if (str.length < 12 && Math.floor(t * 3) % 2 === 0) { ctx.font = f; ctx.letterSpacing = '-2px'; const cw = ctx.measureText(str).width; ctx.letterSpacing = '0px'; ctx.fillStyle = C.paper; ctx.fillRect(x0 + cw + 8, 40, 10, 120); }
    ctx.restore();
  }
  // name card
  const nk = sp(t, 35.4, SPRING.snappy);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    rrect(ctx, S.x, 1180, S.w, 230, 34); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, 'JANNAH LG', S.x + 50, 1280, font(84, 900, DISPLAY), C.ink, 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 52, 1358, font(46, 700, UI), C.accent);
    ctx.restore();
  }
  // offer reminder line
  const ok = sp(t, 36.4, SPRING.snappy);
  if (ok > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ok);
    text(ctx, 'RM53 sebulan  /  12 bulan pertama', W / 2, 1500 + (1 - ok) * 30, font(46, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 8,
  draw(ctx, u, t) {
    const look = footage(ctx, t);
    if (t < 9.0) hook(ctx, t);
    else if (t < 17.2) problemScene(ctx, t);
    else if (t < 28.85) solution(ctx, t);
    else if (t < 33.6) price(ctx, t);
    if (t >= 33.6) cta(ctx, t);
    subtitle(ctx, t);
  },
});
