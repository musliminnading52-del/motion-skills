// Drama Sayur (#dramabuah trend): 34 s 9:16 ad for LG Side by Side 664L.
// 0-15.6 s: drawn vegetables cry in an old fridge. 15.6 s on: the user's 664L footage, veg revived.
// Pure function of time. Footage = assets/base (film time 15.6-34, built by docs/edl.sh).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, cover, rrect, shake, mix, hash01 } = M;

const C = { ink: '#0E0E10', paper: '#FFFFFF', accent: '#A50034' };
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                    // seconds -> beats (120 bpm grid)
const S = M.FORMAT.safe;
const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

// Film times (VO word times + 0.3 s offset of audio/vo.wav)
const T = {
  tomato: [5.65, 7.42], carrot: [7.9, 10.54], sawi: [11.26, 13.37],
  tiba: 14.13, reveal: 15.6, linear: 20.18, inverter: 23.02, save: 25.32, rm: 26.54, bulan: 28.78, cta: 30.2, end: 34,
};

// ------------------------------------------------------------------ footage frames (from T.reveal)
const FPS_SRC = 30, NFR = 553;
const FR = new Map();
const fidx = (t) => clamp(Math.floor((t - T.reveal) * FPS_SRC), 0, NFR - 1);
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
async function ensure(t) { if (t >= T.reveal - 0.1) await Promise.all([load(fidx(t)), load(fidx(t + 1 / 60))]); }
function evict(t) {
  const a = fidx(t), b = fidx(t + 1 / 60);
  for (const [k, r] of FR) if (k < a - 4 || k > b + 30) { if (r.ok && r.im.close) r.im.close(); FR.delete(k); }
}
let rawSeek = null, seekQueue = Promise.resolve();
Object.defineProperty(window, 'seek', {
  configurable: true,
  set(fn) { rawSeek = fn; },
  // Seeks are queued so one seek's eviction never frees frames another is about to draw.
  get() { return rawSeek && ((t) => (seekQueue = seekQueue.then(async () => { await ensure(t + 0.5 / 60); rawSeek(t); evict(t + 0.5 / 60); }))); },
});
const frameAt = (t) => { const r = FR.get(fidx(t)); if (r && r.ok) return r.im; const q = FR.get(fidx(t) - 1); return q && q.ok ? q.im : null; };

// [start, end, zoom from, to, look]
const CUTS = [
  [15.6, 19.4, 1.15, 1.04, 'sol'], [19.4, 22.4, 1.04, 1.14, 'sol'], [22.4, 24.5, 1.06, 1.16, 'sol'],
  [24.5, 30.2, 1.02, 1.12, 'sol'], [30.2, 34, 1.15, 1.25, 'cta'],
];

const HITS = [
  [B(0.2), 'open', 'sub', { len: 1.2 }],
  [B(2.0), 'drip', 'pop', { pitch: 'C7' }],
  [B(T.tomato[0]), 'tomato', 'pop', { pitch: 'E5' }],
  [B(T.carrot[0]), 'carrot', 'pop', { pitch: 'C5' }],
  [B(9.1), 'drip', 'pop', { pitch: 'C7' }],
  [B(T.sawi[0]), 'sawi', 'pop', { pitch: 'A4' }],
  [B(T.tiba), 'creak', 'riser', { len: 1.5 }],
  [B(T.reveal), 'reveal', 'impact'],
  [B(T.reveal + 0.3), 'sparkle', 'bell', { pitch: 'A5' }],
  [B(19.4), 'cut shelves', 'whoosh', { len: 0.3, from: 2400, to: 700 }],
  [B(T.linear), 'card1', 'pop', { pitch: 'C6' }],
  [B(22.4), 'cut label', 'whoosh', { len: 0.3 }],
  [B(T.inverter), 'card2', 'pop', { pitch: 'D6' }],
  [B(T.save), 'save', 'impact'],
  [B(T.rm), 'rm', 'coins'],
  [B(T.bulan), 'bulan', 'bell', { pitch: 'A5' }],
  [B(T.cta), 'cta', 'impact'],
  [B(T.cta + 0.8), '019', 'type', { len: 0.6 }],
  [B(T.cta + 1.4), '899', 'type', { len: 0.6 }],
  [B(T.cta + 2.0), '7187', 'type', { len: 0.8 }],
  [B(33.2), 'bell', 'bell', { pitch: 'D6' }],
];

const SUBS = [
  [0.3, 'Ini kisah sedih...'], [2.3, 'sayur dalam peti ais lama.'], [4.6, null],
  [T.tiba, 'Tapi tiba-tiba...'], [15.9, 'Datang LG Side by Side 664L!'],
  [T.linear - 0.3, 'LinearCooling, sayur segar lebih lama.'], [T.inverter, 'Smart Inverter, jimat elektrik!'],
  [T.save, 'Selamatkan sayur awak,'], [T.rm, 'RM53 sebulan je,'], [28.4, 'untuk 12 bulan pertama!'], [T.cta, null],
];

// ------------------------------------------------------------------ type helpers (as lg-sbs)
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

function card(ctx, title, line, y, t0, t1, t, n = '') {
  const k = sp(t, t0, SPRING.bouncy), out = E.inBack(prog(t, t1, t1 + 0.35), 1.4);
  if (k <= 0 || out >= 1) return;
  const x = S.x, w = S.w, h = 230;
  const yy = y + (1 - k) * 260 + out * 320;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.4) * (1 - out);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  rrect(ctx, x, yy, w, h, 34); ctx.fillStyle = C.paper; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, yy, 18, h, 9); ctx.fillStyle = C.accent; ctx.fill();
  if (n) text(ctx, n, x + w - 40, yy + 84, font(54, 900, DISPLAY), C.accent, 'right');
  text(ctx, title, x + 60, yy + 100, font(68, 900, DISPLAY), C.ink, 'left', -2);
  text(ctx, line, x + 60, yy + 170, font(40, 700, UI), '#55565B');
  ctx.restore();
}

function subtitle(ctx, t) {
  let cur = null, t0 = 0;
  for (const [s, str] of SUBS) if (t >= s) { cur = str; t0 = s; }
  if (!cur) return;
  const size = 50, f = font(size, 700, UI);
  ctx.font = f;
  const w = ctx.measureText(cur).width, k = sp(t, t0 - 0.04), y = 1440 + (1 - k) * 24;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, W / 2 - w / 2 - 26, y - size - 6, w + 52, size + 36, 18); ctx.fillStyle = 'rgba(10,10,12,0.72)'; ctx.fill();
  text(ctx, cur, W / 2, y, f, C.paper, 'center');
  ctx.restore();
}

// ------------------------------------------------------------------ characters
// mood 0 = wilted/crying, 1 = fresh/happy. talk 0..1 opens the mouth. look: pupil x shift.
function face(ctx, r, mood, talk, look, tear, t) {
  const ex = r * 0.34, ey = -r * 0.08, er = r * 0.17;
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * ex, ey, er, er * lerp(0.8, 1.15, mood), 0, 0, M.TAU); ctx.fill();
    ctx.fillStyle = '#1b1b1f'; ctx.beginPath(); ctx.arc(s * ex + look * er * 0.45, ey + lerp(er * 0.35, 0, mood), er * 0.55, 0, M.TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * ex + look * er * 0.45 + er * 0.2, ey - er * 0.15, er * 0.18, 0, M.TAU); ctx.fill();
    // brows: sad = inner ends raised
    ctx.strokeStyle = '#1b1b1f'; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    const tilt = lerp(0.45, -0.15, mood);
    ctx.save(); ctx.translate(s * ex, ey - er * 1.5); ctx.rotate(s * tilt);
    ctx.beginPath(); ctx.moveTo(-er * 0.8, 0); ctx.lineTo(er * 0.8, 0); ctx.stroke(); ctx.restore();
    // blush
    if (mood > 0.3) { ctx.fillStyle = `rgba(255,120,140,${0.45 * mood})`; ctx.beginPath(); ctx.ellipse(s * ex * 1.45, ey + er * 1.3, er * 0.6, er * 0.35, 0, 0, M.TAU); ctx.fill(); }
    // tears: falling drops from each eye
    if (tear > 0) for (let i = 0; i < 3; i++) {
      const ph = (t * 1.3 + i / 3 + (s > 0 ? 0.5 : 0)) % 1;
      ctx.fillStyle = `rgba(120,200,255,${tear * (1 - ph)})`;
      const tx = s * (ex + er * 0.6), ty = ey + er + ph * r * 1.1;
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.06, 0, M.TAU); ctx.moveTo(tx - r * 0.06, ty); ctx.lineTo(tx, ty - r * 0.14); ctx.lineTo(tx + r * 0.06, ty); ctx.fill();
    }
  }
  // mouth: frown <-> smile, opened by talk
  const my = r * 0.38, mw = r * 0.3, curve = lerp(-0.6, 1, mood) * r * 0.18, open = talk * r * 0.22;
  ctx.fillStyle = '#5a1a22'; ctx.strokeStyle = '#1b1b1f'; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.moveTo(-mw, my); ctx.quadraticCurveTo(0, my + curve * 2 + open, mw, my);
  ctx.quadraticCurveTo(0, my + curve * 2 - open * 0.3 - (open > 1 ? 0 : 0), -mw, my); ctx.closePath(); ctx.fill(); ctx.stroke();
}

const VEG = {
  tomato(ctx, r, mood) {
    ctx.fillStyle = mix('#7d5552', '#E53935', mood);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * lerp(0.86, 0.95, mood), 0, 0, M.TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, M.TAU); ctx.fill();
    ctx.fillStyle = mix('#6b7a4a', '#2E9E3E', mood);
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(0, -r * 0.82); ctx.rotate(i / 5 * M.TAU); ctx.beginPath(); ctx.ellipse(0, -r * 0.16, r * 0.09, r * 0.22, 0, 0, M.TAU); ctx.fill(); ctx.restore(); }
    return r;
  },
  carrot(ctx, r, mood) {
    ctx.fillStyle = mix('#6b7a4a', '#3BAF4A', mood);
    for (const a of [-0.4, 0, 0.4]) { ctx.save(); ctx.translate(0, -r * 1.15); ctx.rotate(a * lerp(1.8, 1, mood)); ctx.beginPath(); ctx.ellipse(0, -r * 0.35, r * 0.13, r * 0.42, 0, 0, M.TAU); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = mix('#8a6a52', '#FB8C00', mood);
    ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 1.1); ctx.quadraticCurveTo(0, -r * 1.35, r * 0.75, -r * 1.1);
    ctx.quadraticCurveTo(r * 0.6, r * 0.4, 0, r * 1.15); ctx.quadraticCurveTo(-r * 0.6, r * 0.4, -r * 0.75, -r * 1.1); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = r * 0.04;
    for (const y of [0.5, 0.8]) { ctx.beginPath(); ctx.moveTo(-r * 0.35, r * y - r * 0.4); ctx.lineTo(-r * 0.1, r * y - r * 0.4); ctx.stroke(); }
    return r;
  },
  sawi(ctx, r, mood) {
    ctx.fillStyle = mix('#9a9a88', '#F1F8E9', mood);
    rrect(ctx, -r * 0.5, -r * 0.2, r, r * 1.2, r * 0.35); ctx.fill();
    ctx.fillStyle = mix('#5d6b48', '#43A047', mood);
    for (const [x, y, a] of [[-0.55, -0.75, -0.35], [0.55, -0.75, 0.35], [0, -1.0, 0]]) {
      ctx.save(); ctx.translate(x * r, y * r); ctx.rotate(a * lerp(2.2, 1, mood)); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.8, 0, 0, M.TAU); ctx.fill(); ctx.restore();
    }
    return r;
  },
};

// Draws one vegetable standing on y. Face sits on the body centre.
function veg(ctx, kind, x, y, r, t, { mood = 0, talk = 0, look = 0, tear = 0, hop = 0, rot = 0 } = {}) {
  const wilt = 1 - mood;
  ctx.save();
  ctx.translate(x, y - r - hop);
  ctx.rotate(rot + wilt * 0.08 * Math.sin(t * 0.8 + x));
  ctx.scale(1 + wilt * 0.04, 1 - wilt * 0.06);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  VEG[kind](ctx, r, mood);
  ctx.shadowColor = 'transparent';
  face(ctx, kind === 'sawi' ? r * 0.85 : r, mood, talk, look, tear, t);
  ctx.restore();
}

// mouth flap while a line is spoken
const talkAt = (t, [a, b]) => (t >= a && t < b ? 0.5 + 0.5 * Math.abs(Math.sin(t * 17)) : 0);

function bubble(ctx, str, tx, ty, t0, t1, t) {
  const k = sp(t, t0, SPRING.bouncy), out = prog(t, t1, t1 + 0.25);
  if (k <= 0 || out >= 1) return;
  const f = font(52, 900, DISPLAY);
  ctx.font = f;
  const w = Math.min(ctx.measureText(str).width + 70, S.w), h = 110;
  const bx = clamp(tx - w / 2, S.x, S.x + S.w - w), by = ty - h - 60;
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.translate(tx, ty); ctx.scale(k, k); ctx.translate(-tx, -ty);
  ctx.fillStyle = C.paper; rrect(ctx, bx, by, w, h, 40); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tx - 22, by + h - 2); ctx.lineTo(tx, ty - 20); ctx.lineTo(tx + 22, by + h - 2); ctx.fill();
  text(ctx, str, bx + w / 2, by + 74, f, C.ink, 'center', -1);
  ctx.restore();
}

// ------------------------------------------------------------------ scene 1: old fridge
function oldFridge(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a4450'); g.addColorStop(1, '#1a1f26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // flickering bulb
  const fl = 0.55 + 0.45 * (hash01(Math.floor(t * 9), 4) > 0.25 ? 1 : 0.2);
  const lg = ctx.createRadialGradient(W / 2, 160, 10, W / 2, 160, 900);
  lg.addColorStop(0, `rgba(255,236,190,${0.35 * fl})`); lg.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `rgba(255,240,200,${fl})`; ctx.beginPath(); ctx.ellipse(W / 2, 150, 60, 30, 0, 0, M.TAU); ctx.fill();
  // ice crust along the top
  ctx.fillStyle = 'rgba(220,235,245,0.55)';
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 70 + 50 * hash01(x, 7));
  ctx.lineTo(W, 0); ctx.fill();
  // water drips falling
  for (const [dx, d0] of [[260, 1.6], [760, 8.6], [520, 12.2]]) {
    const p = (t - d0) % 3.5;
    if (t > d0 && p < 1) { ctx.fillStyle = 'rgba(160,210,240,0.9)'; ctx.beginPath(); ctx.arc(dx, 110 + E.inQuad(p) * 1000, 9, 0, M.TAU); ctx.fill(); }
  }
  // wire shelf
  ctx.strokeStyle = '#8b939c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(40, 1250); ctx.lineTo(W - 40, 1250); ctx.stroke();
  ctx.lineWidth = 4; for (let x = 60; x < W - 40; x += 70) { ctx.beginPath(); ctx.moveTo(x, 1250); ctx.lineTo(x + 20, 1320); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 1255, W, H);
}

function sadScene(ctx, t) {
  oldFridge(ctx, t);
  // the light leak of the new fridge door after "tiba-tiba"
  const lk = prog(t, T.tiba + 0.4, T.reveal);
  const look = E.outCubic(prog(t, T.tiba + 0.2, T.tiba + 0.8));
  const shelf = 1250;
  veg(ctx, 'tomato', 230, shelf, 150, t, { talk: talkAt(t, T.tomato), tear: t > T.tomato[0] && t < T.tiba ? 1 : 0.4, look: -0.2 + look * 1.2, hop: 30 * clamp(sp(t, T.tomato[0], SPRING.wobbly)) * (t < T.tomato[1] ? 1 : 0) });
  veg(ctx, 'carrot', 540, shelf, 130, t, { talk: talkAt(t, T.carrot), tear: t > T.carrot[0] && t < T.tiba ? 0.8 : 0.3, look: look * 1.2 });
  veg(ctx, 'sawi', 850, shelf, 150, t, { talk: talkAt(t, T.sawi), tear: t > T.sawi[0] && t < T.tiba ? 1 : 0.4, look: 0.2 + look });
  bubble(ctx, 'Kenapa kita makin layu?', 230, 900, T.tomato[0], T.tomato[1] + 0.3, t);
  bubble(ctx, 'Peti ais ni dah tak sejuk...', 540, 860, T.carrot[0], T.carrot[1] + 0.2, t);
  bubble(ctx, 'Esok kita kena buang...', 850, 860, T.sawi[0], T.sawi[1] + 0.3, t);
  // title
  kinetic(ctx, 'Kisah Sedih', S.x, 470, 150, C.paper, 0.3, 4.6, t, { stroke: true });
  kinetic(ctx, 'Sayur dalam', S.x, 580, 74, '#cfd8e3', 2.3, 4.6, t, { fam: UI, weight: 700, track: 0, stroke: true });
  kinetic(ctx, 'peti ais lama', S.x, 670, 74, '#cfd8e3', 2.6, 4.6, t, { fam: UI, weight: 700, track: 0, stroke: true });
  kinetic(ctx, 'Tapi tiba-tiba...', S.x, 560, 110, C.paper, T.tiba, T.reveal - 0.3, t, { stroke: true });
  if (lk > 0) {
    const wx = W * (1 - 0.6 * E.inQuad(lk));
    const lgr = ctx.createLinearGradient(wx, 0, W, 0);
    lgr.addColorStop(0, 'rgba(255,255,255,0)'); lgr.addColorStop(0.3, `rgba(255,255,240,${0.85 * lk})`); lgr.addColorStop(1, `rgba(255,255,255,${lk})`);
    ctx.fillStyle = lgr; ctx.fillRect(wx, 0, W - wx, H);
  }
}

// ------------------------------------------------------------------ scene 2: 664L footage
function footage(ctx, t) {
  const cut = CUTS.find((c) => t >= c[0] && t < c[1]) || CUTS[CUTS.length - 1];
  const [a, b, z0, z1, look] = cut;
  const z = z0 * (z1 / z0) ** E.inOutSine(prog(t, a, b));
  const im = frameAt(t);
  fill(ctx, C.ink);
  if (im) {
    ctx.save();
    ctx.filter = look === 'cta' ? 'blur(14px) brightness(0.45) saturate(0.6)' : 'contrast(1.06) saturate(1.15)';
    cover(ctx, im, -20, -20, W + 40, H + 40, { fx: 0.5, fy: 0.45, zoom: z });
    ctx.restore();
  }
  let g = ctx.createLinearGradient(0, 0, 0, H * 0.45);
  g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.45);
  g = ctx.createLinearGradient(0, H * 0.5, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.5, W, H * 0.5);
  // white flash off the light leak
  if (t < T.reveal + 0.6) { ctx.fillStyle = `rgba(255,255,255,${1 - prog(t, T.reveal, T.reveal + 0.6)})`; ctx.fillRect(0, 0, W, H); }
}

function sparkles(ctx, t, cx, cy, spread, n = 14) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.9 + hash01(i, 11)) % 1, s = Math.sin(ph * Math.PI);
    const x = cx + (hash01(i, 3) - 0.5) * spread, y = cy - hash01(i, 5) * spread * 0.6 - ph * 80;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = `rgba(255,240,150,${s})`;
    const r = 14 * s;
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr); } ctx.fill();
    ctx.restore();
  }
}

// the revived trio, bouncing on the beat
function trio(ctx, t, cx, y, r, t0) {
  const k = clamp(sp(t, t0, SPRING.bouncy), 0, 1.3);
  if (k <= 0) return;
  const hop = (i) => Math.abs(Math.sin((B(t) + i * 0.33) * Math.PI)) * r * 0.35;
  ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.translate(-cx, -y);
  veg(ctx, 'tomato', cx - r * 2.4, y, r, t, { mood: 1, hop: hop(0), talk: 0.6 });
  veg(ctx, 'carrot', cx, y, r * 0.88, t, { mood: 1, hop: hop(1), talk: 0.6 });
  veg(ctx, 'sawi', cx + r * 2.4, y, r * 1.04, t, { mood: 1, hop: hop(2), talk: 0.6 });
  ctx.restore();
  sparkles(ctx, t, cx, y - r, r * 6);
}

function happyScene(ctx, t) {
  footage(ctx, t);
  if (t < T.save) {
    pill(ctx, 'SAYUR SELAMAT!', S.x, 270, T.reveal + 0.3, T.save - 0.2, t);
    kinetic(ctx, 'LG Side', S.x, 500, 140, C.paper, T.reveal + 0.2, T.linear - 0.1, t, { stroke: true });
    kinetic(ctx, 'by Side 664L', S.x, 640, 120, C.paper, 16.6, T.linear - 0.1, t, { stroke: true });
    trio(ctx, t, W / 2, 1060, 80, T.reveal + 0.15);
    card(ctx, 'LinearCooling', 'Sayur segar lebih lama', 1110, T.linear, T.inverter - 0.15, t, '01');
    card(ctx, 'Smart Inverter', 'Jimat elektrik', 1110, T.inverter, T.save - 0.2, t, '02');
  } else if (t < T.cta) {
    kinetic(ctx, 'Selamatkan', S.x, 380, 110, C.paper, T.save, T.cta - 0.2, t, { stroke: true });
    kinetic(ctx, 'sayur awak!', S.x, 490, 110, C.paper, T.save + 0.25, T.cta - 0.2, t, { stroke: true });
    const k = sp(t, T.rm, SPRING.bouncy), out = E.inBack(prog(t, T.cta - 0.2, T.cta + 0.1));
    if (k > 0 && out < 1) {
      const n = Math.round(53 * E.outExpo(prog(t, T.rm - 0.4, T.rm + 0.1))), f = font(330, 900, DISPLAY);
      ctx.save(); ctx.translate(S.x, 920 + out * 700); const q = 0.05 * wobble(B(t - T.rm), 2.4, 5); ctx.scale(1 + q, 1 - q);
      ctx.globalAlpha = clamp(k * 2); ctx.font = f; ctx.lineWidth = 28; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineJoin = 'round';
      text(ctx, 'RM', 4, -280, font(90, 900, DISPLAY), C.paper);
      ctx.strokeText(String(n), 0, 0); text(ctx, String(n), 0, 0, f, C.paper);
      text(ctx, '/bulan', 560, 0, font(80, 900, DISPLAY), C.paper);
      ctx.restore();
    }
    if (t > T.bulan - 0.1) {
      const kk = sp(t, T.bulan, SPRING.wobbly), o2 = E.inCubic(prog(t, T.cta - 0.2, T.cta + 0.1));
      ctx.save(); ctx.globalAlpha = 1 - o2; ctx.translate(S.x, 970); ctx.rotate(-0.04 * (1 - kk)); ctx.scale(kk, kk);
      rrect(ctx, 0, 0, 610, 116, 24); ctx.fillStyle = C.accent; ctx.fill();
      text(ctx, '12 bulan pertama', 305, 80, font(62, 900, DISPLAY), C.paper, 'center');
      ctx.restore();
    }
    trio(ctx, t, W / 2, 1370, 72, T.save + 0.1);
  } else cta(ctx, t);
}

function cta(ctx, t) {
  trio(ctx, t, W / 2, 470, 60, T.cta + 0.2);
  kinetic(ctx, 'WHATSAPP', S.x, 680, 150, C.paper, T.cta + 0.1, 99, t, { stroke: true });
  kinetic(ctx, 'NOW!', S.x, 850, 160, C.paper, T.cta + 0.3, 99, t, { stroke: true });
  const bk = sp(t, T.cta + 0.6, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 920 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 200, 34); ctx.fillStyle = C.accent; ctx.fill();
    let str = '';
    for (const [g, g0] of [['019', T.cta + 0.8], [' 899', T.cta + 1.4], [' 7187', T.cta + 2.0]]) {
      const n = Math.floor(clamp((t - g0) / 0.15, 0, g.length) + (t >= g0 ? 1 : 0));
      str += g.slice(0, Math.min(n, g.length));
    }
    const f = font(128, 900, DISPLAY), full = layout(ctx, '019 899 7187', f, -2);
    text(ctx, str, (S.w - full.width) / 2, 145, f, C.paper, 'left', -2);
    ctx.restore();
  }
  const nk = sp(t, T.cta + 1.2);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    rrect(ctx, S.x, 1180, S.w, 230, 34); ctx.fillStyle = C.paper; ctx.fill();
    text(ctx, 'JANNAH LG', S.x + 50, 1280, font(84, 900, DISPLAY), C.ink, 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 52, 1358, font(46, 700, UI), C.accent);
    ctx.restore();
  }
  const ok = sp(t, T.cta + 2);
  if (ok > 0) text(ctx, 'RM53 sebulan  /  12 bulan pertama', W / 2, 1500 + (1 - ok) * 30, font(46, 700, UI), C.paper, 'center');
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 8,
  draw(ctx, u, t) {
    if (t < T.reveal) sadScene(ctx, t); else happyScene(ctx, t);
        subtitle(ctx, t);
  },
});
