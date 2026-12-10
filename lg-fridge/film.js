// LG Subscribe Fridge: 40 s 9:16 ad. HOOK / PROBLEM / SOLUTION / CTA over the user's own footage.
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
  [0.0, 3.2, 1.05, 1.16, 0.5, 0.45, 'hook'],     // H full fridge + LG logo
  [3.2, 6.4, 1.12, 1.02, 0.5, 0.35, 'hook'],     // E price tag
  [6.4, 15.0, 1.02, 1.18, 0.5, 0.40, 'problem'], // A spec label, slowed + grey
  [15.0, 17.0, 1.18, 1.06, 0.5, 0.40, 'sol'],    // C reveal
  [17.0, 20.0, 1.10, 1.02, 0.5, 0.50, 'sol'],    // F four doors open
  [20.0, 23.0, 1.04, 1.12, 0.5, 0.55, 'sol'],    // B interior
  [23.0, 26.2, 1.06, 1.18, 0.5, 0.40, 'sol'],    // D inverter badge
  [26.2, 29.3, 1.04, 1.14, 0.5, 0.40, 'sol'],    // G control panel / Wi-Fi
  [29.3, 33.9, 1.02, 1.12, 0.5, 0.45, 'price'],  // C hero
  [33.9, 40.0, 1.15, 1.25, 0.5, 0.50, 'cta'],    // B tail, blurred under the end card
];

// Every accent: [beat, label, sfx, opts]
const HITS = [
  [B(0.0), 'open', 'impact'],
  [B(1.42), '580L', 'thud', { pitch: 70 }],
  [B(3.2), 'cut tag', 'whoosh', { len: 0.35 }],
  [B(3.5), 'RM60', 'coins'],
  [B(5.26), 'betul ke', 'boing', { pitch: 'A4', to: 'E5' }],
  [B(6.4), 'into problem', 'sub', { len: 0.8 }],
  [B(6.7), 'x1', 'click'],
  [B(8.86), 'x2', 'click'],
  [B(10.38), 'x3', 'click'],
  [B(12.3), 'x4', 'thud'],
  [B(13.6), 'riser', 'riser', { len: 1.4 }],
  [B(15.0), 'solution', 'impact'],
  [B(15.8), 'title', 'whoosh', { len: 0.4, from: 600, to: 2400 }],
  [B(17.0), 'cut doors', 'whoosh', { len: 0.35, from: 2400, to: 700 }],
  [B(20.0), 'cut interior', 'whoosh', { len: 0.3 }],
  [B(19.9), 'card space', 'pop', { pitch: 'C6' }],
  [B(23.0), 'cut inverter', 'whoosh', { len: 0.35 }],
  [B(23.1), 'card inverter', 'pop', { pitch: 'D6' }],
  [B(26.2), 'cut thinq', 'whoosh', { len: 0.35, from: 2400, to: 700 }],
  [B(26.3), 'card thinq', 'pop', { pitch: 'E6' }],
  [B(29.3), 'price cut', 'impact'],
  [B(30.86), 'RM60 lands', 'coins'],
  [B(32.3), '12 bulan', 'bell', { pitch: 'A5' }],
  [B(33.9), 'cta', 'impact'],
  [B(35.14), '019', 'type', { len: 0.6 }],
  [B(36.2), '899', 'type', { len: 0.6 }],
  [B(37.4), '7187', 'type', { len: 0.8 }],
  [B(38.6), 'cta bell', 'bell', { pitch: 'D6' }],
];

// Subtitles, in the VO's own timing (+0.3 s offset of audio/vo.wav)
const SUBS = [
  [0.43, 'Peti sejuk LG'], [1.42, '580 liter...'], [3.18, 'cuma RM60 sebulan?'], [5.26, 'Betul ke ni?'],
  [6.7, 'Peti sejuk lama asyik penuh,'], [8.86, 'sayur cepat layu,'], [10.38, 'bil elektrik pula makin naik.'],
  [12.3, 'Nak tukar baru,'], [13.42, 'harga beribu-ribu.'],
  [15.02, 'Kenalkan LG French Door'], [16.86, '580 liter,'], [18.54, 'Essence Matte Black.'],
  [19.9, 'Ruang dalam luas,'], [21.02, 'muat semua barang dapur.'],
  [22.86, 'Smart Inverter Compressor,'], [24.22, 'jimat elektrik dan tahan lama.'],
  [26.26, 'Boleh kawal terus dari telefon'], [27.85, 'dengan LG ThinQ.'],
  [29.34, 'Dengan LG Subscribe,'], [30.5, 'cuma RM60 sebulan'], [31.98, 'untuk 12 bulan pertama!'],
  [33.94, null],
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
  if (look === 'sol' && t < 15.6) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - prog(t, 15.0, 15.6))})`; ctx.fillRect(0, 0, W, H); }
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
  if (!cur || t >= 33.9) return;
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
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 0.15, 6.2, t);
  // 580L slams in
  const sz = 330;
  const q = 0.05 * wobble(B(t - 1.42), 2.6, 5);
  ctx.save(); ctx.translate(S.x, 700); ctx.scale(1 + q, 1 - q); ctx.translate(-S.x, -700);
  kinetic(ctx, '580L', S.x - 8, 700, sz, C.paper, 1.32, 3.05, t, { stagger: 0.05 });
  ctx.restore();
  kinetic(ctx, 'Peti sejuk LG', S.x, 800, 64, C.paper, 0.5, 3.05, t, { fam: UI, weight: 700, track: 0 });
  // RM60 /bulan?
  if (t > 3.3) {
    const w = kinetic(ctx, 'RM60', S.x - 6, 660, 300, C.paper, 3.45, 6.25, t, { stagger: 0.05 });
    kinetic(ctx, '/bulan?', S.x + 4, 780, 96, C.paper, 3.9, 6.25, t, { stagger: 0.03 });
    // accent underline sweeps
    const u = E.outQuint(prog(t, 3.75, 4.2)), out = prog(t, 6.2, 6.4);
    if (u > 0 && out < 1) { ctx.fillStyle = C.accent; ctx.fillRect(S.x + w * out, 690, (w + 20) * u * (1 - out), 22); }
  }
  // Betul ke ni?
  if (t > 5.1) {
    const k = sp(t, 5.26, SPRING.wobbly);
    ctx.save(); ctx.translate(W - S.x - 170, 1080); ctx.rotate(-0.12 + 0.25 * wobble(B(t - 5.26), 2, 4)); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, M.TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'Betul', 0, -12, font(66, 900, DISPLAY), C.paper, 'center');
    text(ctx, 'ke ni?', 0, 60, font(66, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function problemScene(ctx, t) {
  if (t < 15.2) {
    ctx.save();
    if (t > 12.3 && t < 13.0) shake(ctx, B(t), B(12.3), 14);
    pill(ctx, 'MASALAH', S.x, 270, 6.45, 14.75, t, { bg: C.paper, fg: C.accent });
    problem(ctx, 'Asyik penuh', 520, 6.7, 14.75, t);
    problem(ctx, 'Sayur cepat layu', 680, 8.86, 14.75, t);
    problem(ctx, 'Bil elektrik naik', 840, 10.38, 14.75, t);
    problem(ctx, 'Harga beribu-ribu', 1000, 12.3, 14.75, t);
    ctx.restore();
  }
}

function solution(ctx, t) {
  pill(ctx, 'PENYELESAIAN', S.x, 270, 15.05, 19.6, t);
  kinetic(ctx, 'LG French', S.x, 520, 150, C.paper, 15.8, 19.6, t, { stroke: true });
  kinetic(ctx, 'Door', S.x, 670, 150, C.paper, 16.1, 19.6, t, { stroke: true });
  // 580L chip + finish
  if (t > 16.8 && t < 20.1) {
    const k = sp(t, 16.86, SPRING.bouncy), out = E.inBack(prog(t, 19.6, 19.95));
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(S.x, 730 + out * 200); ctx.scale(k, k);
    rrect(ctx, 0, 0, 230, 104, 20); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '580L', 115, 76, font(70, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
  kinetic(ctx, 'Essence Matte Black', S.x + 254, 805, 50, C.paper, 18.54, 19.6, t, { fam: UI, weight: 700, track: 0, stroke: true });

  card(ctx, 'Ruang luas', 'Muat semua barang dapur', 1080, 19.9, 22.85, t, '01');
  card(ctx, 'Smart Inverter', 'Jimat elektrik & tahan lama', 1080, 23.1, 26.1, t, '02');
  card(ctx, 'LG ThinQ', 'Kawal terus dari telefon', 1080, 26.3, 29.15, t, '03');
}

function price(ctx, t) {
  pill(ctx, 'LG SUBSCRIBE', S.x, 270, 29.4, 33.75, t);
  kinetic(ctx, 'cuma', S.x, 460, 80, C.paper, 30.4, 33.75, t, { fam: UI, weight: 700, track: 0, stroke: true });
  // RM + number counting to 60
  const k = sp(t, 30.86, SPRING.bouncy), out = E.inBack(prog(t, 33.75, 34.05));
  if (k > 0 && out < 1) {
    const n = Math.round(60 * E.outExpo(prog(t, 30.56, 31.0)));
    const f = font(380, 900, DISPLAY);
    ctx.save(); ctx.translate(S.x, 900 + out * 700); const q = 0.05 * wobble(B(t - 30.86), 2.4, 5); ctx.scale(1 + q, 1 - q);
    ctx.font = f; ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineJoin = 'round';
    ctx.globalAlpha = clamp(k * 2);
    text(ctx, 'RM', 4, -296, font(110, 900, DISPLAY), C.paper);
    ctx.strokeText(String(n), 0, 0); text(ctx, String(n), 0, 0, f, C.paper);
    ctx.restore();
  }
  kinetic(ctx, 'sebulan', S.x, 1030, 110, C.paper, 31.2, 33.75, t, { stroke: true });
  // 12 bulan pertama badge
  if (t > 32.2 && t < 34.1) {
    const kk = sp(t, 32.3, SPRING.wobbly), o2 = E.inCubic(prog(t, 33.75, 34.05));
    ctx.save(); ctx.globalAlpha = 1 - o2; ctx.translate(S.x, 1090); ctx.rotate(-0.04 * (1 - kk)); ctx.scale(kk, kk);
    rrect(ctx, 0, 0, 610, 120, 24); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '12 bulan pertama', 305, 82, font(64, 900, DISPLAY), C.paper, 'center');
    ctx.restore();
  }
}

function cta(ctx, t) {
  // red panel wipes up from the bottom, the footage stays alive behind it
  const k = sp(t, 33.9, SPRING.snappy);
  const top = lerp(H, 0, k);
  ctx.fillStyle = 'rgba(14,14,16,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, top);
  kinetic(ctx, 'WHATSAPP', S.x, 640, 150, C.paper, 34.0, 99, t, { stroke: true });
  kinetic(ctx, 'NOW!', S.x, 830, 170, C.paper, 34.25, 99, t, { stroke: true });
  ctx.restore();
  // number block types on with the spoken groups
  const bk = sp(t, 34.7, SPRING.bouncy);
  if (bk > 0) {
    const y = 920, h = 200;
    ctx.save(); ctx.translate(S.x, y + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, h, 34); ctx.fillStyle = C.accent; ctx.fill();
    const groups = [['019', 35.14], [' 899', 36.2], [' 7187', 37.4]];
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
  const nk = sp(t, 35.6, SPRING.snappy);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    rrect(ctx, S.x, 1180, S.w, 230, 34); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, 'JANNAH LG', S.x + 50, 1280, font(84, 900, DISPLAY), C.ink, 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 52, 1358, font(46, 700, UI), C.accent);
    ctx.restore();
  }
  // offer reminder line
  const ok = sp(t, 36.6, SPRING.snappy);
  if (ok > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ok);
    text(ctx, 'RM60 sebulan  /  12 bulan pertama', W / 2, 1500 + (1 - ok) * 30, font(46, 700, UI), C.paper, 'center');
    ctx.restore();
  }
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 8,
  draw(ctx, u, t) {
    const look = footage(ctx, t);
    if (t < 6.4) hook(ctx, t);
    else if (t < 15.0) problemScene(ctx, t);
    else if (t < 29.3) solution(ctx, t);
    else if (t < 33.9) price(ctx, t);
    if (t >= 33.9) cta(ctx, t);
    subtitle(ctx, t);
  },
});
