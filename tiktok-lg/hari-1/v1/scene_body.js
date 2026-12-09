
// ============================================================ V1: kenapa peti ais ada "knock knock"? (low-poly PS1, 9:16)
const SPEC = __SPEC__;
const RW = 360, RH = 640;
const rootEl = document.getElementById('root');
const DUR = Number(rootEl.dataset.duration);
let seed = 2026;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const pop = (t, t0, d = 0.35) => t < t0 ? 0 : backOut(clamp((t - t0) / d, 0, 1));
const pulse = (t, t0, d = 0.16) => { const x = (t - t0) / d; return x < 0 || x > 1 ? 0 : Math.sin(x * Math.PI); };
const frac = (x) => x - Math.floor(x);

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
const scene = new THREE.Scene();
const FOG = 0x10162b;
scene.background = new THREE.Color(FOG);
scene.fog = new THREE.Fog(FOG, 5, 15);
const camera = new THREE.PerspectiveCamera(52, RW / RH, 0.05, 60);

// ------------------------------------------------------------ textures
const T = {};
T.floor = tex(32, 32, (g) => {
  for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) noise(g, tx * 8, ty * 8, 8, 8, (tx + ty) & 1 ? 0x3d4866 : 0x353f5c, .05);
  for (let i = 0; i < 32; i++) { px(g, i, 0, col(0x232a40)); px(g, 0, i, col(0x232a40)); px(g, i, 8, col(0x232a40)); px(g, 8, i, col(0x232a40)); px(g, i, 16, col(0x232a40)); px(g, 16, i, col(0x232a40)); px(g, i, 24, col(0x232a40)); px(g, 24, i, col(0x232a40)); }
});
T.wall = tex(32, 32, (g) => {
  noise(g, 0, 0, 32, 20, 0x56668c, .035);
  noise(g, 0, 20, 32, 12, 0x7589b0, .03);
  for (let i = 0; i < 32; i++) { px(g, i, 20, col(0x2b3552)); px(g, i, 26, col(0x5d6f98)); }
  for (let y = 21; y < 32; y++) for (const x of [0, 8, 16, 24]) px(g, x, y, col(0x5d6f98));
});
T.steel = tex(32, 32, (g) => {
  noise(g, 0, 0, 32, 32, 0xaeb8c4, .03);
  for (let x = 0; x < 32; x++) { const k = .94 + rnd() * .1; for (let y = 0; y < 32; y++) if (rnd() < .5) px(g, x, y, col(0xaeb8c4, k)); }
  for (let i = 0; i < 32; i++) { px(g, 0, i, col(0x7d8795)); px(g, 31, i, col(0x7d8795)); }
});
T.steelSide = tex(16, 16, (g) => noise(g, 0, 0, 16, 16, 0x8d97a4, .04));
T.glass = tex(16, 16, (g) => {
  noise(g, 0, 0, 16, 16, 0x182236, .05);
  for (let i = 0; i < 16; i++) { px(g, (i + 3) % 16, i, col(0x2e3d5a)); px(g, (i + 4) % 16, i, col(0x2e3d5a)); }
  px(g, 3, 1, col(0x60789e), 2, 1); px(g, 10, 8, col(0x4b6082), 3, 1);
});
T.inner = tex(16, 16, (g) => noise(g, 0, 0, 16, 16, 0xe8f1f8, .02));
T.fur = tex(16, 16, (g) => {
  noise(g, 0, 0, 16, 16, 0xee9442, .05);
  for (let x = 1; x < 16; x += 4) px(g, x, 0, col(0xb85f1c), 2, 16);
  for (let k = 0; k < 10; k++) px(g, rnd() * 16 | 0, rnd() * 15 | 0, col(0xf6b66b), 1, 2);
});
T.cake = tex(16, 16, (g) => { noise(g, 0, 0, 16, 16, 0xf3a0b8, .04); for (let k = 0; k < 16; k++) px(g, rnd() * 16 | 0, rnd() * 16 | 0, col(0xffffff)); });
T.clock = tex(16, 16, (g) => {
  noise(g, 0, 0, 16, 16, 0xf2ece0, .02);
  for (let i = 0; i < 16; i++) { px(g, i, 0, col(0x222222)); px(g, i, 15, col(0x222222)); px(g, 0, i, col(0x222222)); px(g, 15, i, col(0x222222)); }
  for (const [x, y] of [[7, 2], [7, 13], [2, 7], [13, 7]]) px(g, x, y, col(0x222222), 2, 2);
});
T.lg = tex(32, 12, (g) => { noise(g, 0, 0, 32, 12, 0x2a2f3a, .02); bitText(g, 'LG', 6, 2, 1.6 | 0 || 1, col(0xffffff)); });
const label = (ch) => tex(32, 32, (g) => {
  noise(g, 0, 0, 32, 32, 0x1b1f33, .02);
  for (let i = 0; i < 32; i++) { px(g, i, 0, col(0xfff21a), 1, 2); px(g, i, 30, col(0xfff21a), 1, 2); px(g, 0, i, col(0xfff21a), 2, 1); px(g, 30, i, col(0xfff21a), 2, 1); }
  bitText(g, ch, 6, 2, 4, col(0xfff21a));
});
T.labelA = label('A'); T.labelB = label('B');

// ------------------------------------------------------------ helpers
const box = (parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
};
const plane = (parent, w, h, mat, x, y, z, rx = 0, ry = 0, sx = 1, sy = 1) => {
  const m = new THREE.Mesh(uvs(new THREE.PlaneGeometry(w, h), sx, sy), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); parent.add(m); return m;
};

// ------------------------------------------------------------ lights
scene.add(new THREE.HemisphereLight(0x8aa0e0, 0x2a2f50, 1.15));
const moon = new THREE.DirectionalLight(0x9fb4ff, 0.8); moon.position.set(-4, 6, 5); scene.add(moon);

// ------------------------------------------------------------ the room
const roomFloor = plane(scene, 9, 9, lam({ map: T.floor }), 0, 0, -0.2, -Math.PI / 2, 0, 9, 9);
plane(scene, 9, 4.6, lam({ map: T.wall }), 0, 2.3, -2.42, 0, 0, 5, 2.6);
plane(scene, 9, 4.6, lam({ map: T.wall }), -3.4, 2.3, 0, 0, Math.PI / 2, 5, 2.6);
plane(scene, 9, 4.6, lam({ map: T.wall }), 3.4, 2.3, 0, 0, -Math.PI / 2, 5, 2.6);
// wall clock (hands spin while the cat stands there)
const clock = new THREE.Group(); clock.position.set(0.98, 2.2, -2.38); scene.add(clock);
plane(clock, 0.46, 0.46, basic({ map: T.clock }), 0, 0, 0);
const handM = new THREE.Group(); clock.add(handM); box(handM, 0.025, 0.17, 0.01, basic({ color: 0x111111 }), 0, 0.085, 0.01);
const handH = new THREE.Group(); clock.add(handH); box(handH, 0.03, 0.11, 0.01, basic({ color: 0x111111 }), 0, 0.055, 0.012);

// ------------------------------------------------------------ the fridge (door hinged on its left edge)
const FW = 1.1, FH = 2.1, FD = 0.85;
function makeFridge() {
  const g = new THREE.Group();
  const mIn = lam({ map: T.inner, emissive: 0xbfd8ea, emissiveIntensity: 0 });
  const mShelf = lam({ color: 0xa9c9e4, emissive: 0x6f94b4, emissiveIntensity: 0 });
  const mSide = lam({ map: T.steelSide }), mSteel = lam({ map: T.steel });
  const mGlass = basic({ map: T.glass, transparent: true, opacity: 0.92, depthWrite: false });
  box(g, 0.04, FH, FD, mSide, -FW / 2 + 0.02, FH / 2, 0); box(g, 0.04, FH, FD, mSide, FW / 2 - 0.02, FH / 2, 0);
  box(g, FW, 0.04, FD, mSide, 0, FH - 0.02, 0); box(g, FW, 0.05, FD, mSide, 0, 0.025, 0);
  box(g, FW - 0.08, FH - 0.08, 0.03, mIn, 0, FH / 2, -FD / 2 + 0.04);
  box(g, 0.02, FH - 0.08, FD - 0.06, mIn, -FW / 2 + 0.05, FH / 2, 0); box(g, 0.02, FH - 0.08, FD - 0.06, mIn, FW / 2 - 0.05, FH / 2, 0);
  for (const y of [0.52, 0.98, 1.44]) box(g, FW - 0.1, 0.03, FD - 0.1, mShelf, 0, y, 0);
  const item = (w, h, d, c, x, y, z) => box(g, w, h, d, lam({ color: c, emissive: c, emissiveIntensity: 0.12 }), x, y, z);
  item(0.12, 0.26, 0.1, 0xf3f5fa, -0.3, 1.14, 0); item(0.12, 0.08, 0.1, 0x3b7cd8, -0.3, 1.06, 0.001);   // milk
  item(0.3, 0.07, 0.2, 0xf6e2b0, 0.05, 1.025, 0.02);                                                       // egg tray
  item(0.09, 0.28, 0.09, 0xf08a1c, 0.34, 1.13, 0.0);                                                       // juice
  item(0.26, 0.2, 0.26, 0xf3a0b8, -0.22, 1.6, 0.0); item(0.26, 0.04, 0.26, 0xfff1f5, -0.22, 1.71, 0.0);   // cake box
  item(0.18, 0.14, 0.1, 0xe03a3a, 0.2, 1.53, 0.0); item(0.18, 0.04, 0.1, 0x3bb046, 0.2, 1.62, 0.0);        // watermelon wedge
  item(0.3, 0.12, 0.26, 0xf2d24a, 0.3, 0.6, 0.0); item(0.22, 0.2, 0.22, 0x6cc3f2, -0.25, 0.65, 0.0);       // cheese, container
  item(0.1, 0.3, 0.1, 0x6cc3f2, 0.0, 0.69, 0.0);
  const hinge = new THREE.Group(); hinge.position.set(-FW / 2, 0, FD / 2); g.add(hinge);
  const dt = 0.07;
  box(hinge, FW, 0.7, dt, mSteel, FW / 2, 0.35, dt / 2); box(hinge, FW, 0.4, dt, mSteel, FW / 2, 1.9, dt / 2);
  box(hinge, 0.22, 1.0, dt, mSteel, 0.11, 1.2, dt / 2); box(hinge, 0.22, 1.0, dt, mSteel, FW - 0.11, 1.2, dt / 2);
  plane(hinge, FW - 0.44, 1.0, mGlass, FW / 2, 1.2, dt + 0.004);
  box(hinge, 0.035, 0.8, 0.045, lam({ color: 0x59616c }), FW - 0.07, 1.2, dt + 0.03);
  plane(hinge, 0.3, 0.11, basic({ map: T.lg }), FW / 2, 1.9, dt + 0.004);
  const light = new THREE.PointLight(0xe3f3ff, 0, 7, 1.6); light.position.set(0, 1.25, 0.15); g.add(light);
  return { g, hinge, mGlass, mIn, mShelf, light };
}
const F1 = makeFridge(); scene.add(F1.g);
const F2 = makeFridge(); scene.add(F2.g); F2.g.visible = false;
const setFridge = (F, x, open, glassOp, glow, scale = 1) => {
  F.g.position.set(x, 0, -1.95); F.g.scale.setScalar(scale);
  F.hinge.rotation.y = -open; F.mGlass.opacity = glassOp;
  F.mIn.emissiveIntensity = 0.5 * glow; F.mShelf.emissiveIntensity = 0.45 * glow; F.light.intensity = 14 * glow;
};

// ------------------------------------------------------------ the cat (faces -z; pivots at the hind paws)
function makeCat() {
  const root = new THREE.Group();
  const orange = lam({ map: T.fur }), white = lam({ color: 0xf6ead6, emissive: 0x2a2620 }), dark = lam({ color: 0x18110e });
  const pink = lam({ color: 0xe58c9b }), eye = basic({ color: 0x9cff7a });
  for (const s of [-1, 1]) { box(root, 0.09, 0.3, 0.12, orange, s * 0.09, 0.15, 0); box(root, 0.1, 0.05, 0.14, white, s * 0.09, 0.025, -0.02); }
  const body = new THREE.Group(); body.position.set(0, 0.32, 0); root.add(body);
  box(body, 0.26, 0.24, 0.56, orange, 0, 0, -0.2);
  const fl = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(s * 0.085, -0.02, -0.42); body.add(f);
    box(f, 0.08, 0.3, 0.09, orange, 0, -0.15, 0); box(f, 0.09, 0.05, 0.12, white, 0, -0.3, -0.01); fl.push(f);
  }
  const head = new THREE.Group(); head.position.set(0, 0.14, -0.5); body.add(head);
  box(head, 0.28, 0.25, 0.25, orange, 0, 0.04, -0.06); box(head, 0.15, 0.09, 0.06, white, 0, -0.03, -0.19);
  box(head, 0.045, 0.03, 0.02, pink, 0, 0.0, -0.225);
  for (const s of [-1, 1]) {
    box(head, 0.05, 0.055, 0.02, eye, s * 0.075, 0.075, -0.19); box(head, 0.02, 0.05, 0.022, dark, s * 0.075, 0.075, -0.192);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 4), orange); ear.position.set(s * 0.1, 0.22, -0.05); ear.rotation.y = Math.PI / 4; head.add(ear);
  }
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 5), lam({ color: 0xff4fa3, emissive: 0x5a1038 }));
  hat.position.set(0, 0.34, -0.05); hat.visible = false; head.add(hat);
  const bob = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), basic({ color: 0xfff21a })); bob.position.set(0, 0.47, -0.05); bob.visible = false; head.add(bob);
  const tail = new THREE.Group(); tail.position.set(0, 0.05, 0.08); body.add(tail);
  box(tail, 0.06, 0.06, 0.22, orange, 0, 0, 0.11);
  const tail2 = new THREE.Group(); tail2.position.set(0, 0, 0.22); tail.add(tail2); box(tail2, 0.055, 0.055, 0.22, orange, 0, 0, 0.11);
  const tail3 = new THREE.Group(); tail3.position.set(0, 0, 0.22); tail2.add(tail3); box(tail3, 0.05, 0.05, 0.18, dark, 0, 0, 0.09);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 8), basic({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, 0.008, -0.15); root.add(shadow);
  scene.add(root);
  return { root, body, head, fl, tail, tail2, tail3, hat, bob, shadow };
}
const cat = makeCat();

// ------------------------------------------------------------ cold air (falls out of the open door and spreads on the floor)
const AIR = [];
{
  const am = basic({ color: 0xbfe8ff, transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 70; i++) {
    const s = 0.05 + rnd() * 0.05;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), am); m.visible = false; scene.add(m);
    AIR.push({ m, ox: rnd() - 0.5, oz: rnd(), sp: 0.28 + rnd() * 0.22, ph: rnd(), spin: rnd() * 6 });
  }
}
// ------------------------------------------------------------ cake with candles, "10" in blocks, confetti
const cake = new THREE.Group(); scene.add(cake);
{
  const m1 = lam({ map: T.cake, emissive: 0x401828 }), m2 = lam({ color: 0xfff1f5, emissive: 0x403038 });
  box(cake, 0.46, 0.14, 0.4, m1, 0, 0.07, 0); box(cake, 0.34, 0.12, 0.3, m2, 0, 0.2, 0);
  for (const x of [-0.1, 0, 0.1]) { box(cake, 0.025, 0.1, 0.025, lam({ color: 0x4fa3ff }), x, 0.31, 0); }
}
const flames = [];
for (const x of [-0.1, 0, 0.1]) { const f = box(cake, 0.035, 0.06, 0.035, basic({ color: 0xffd23a }), x, 0.4, 0); flames.push(f); }
const TEN = new THREE.Group(); scene.add(TEN);
const VOX = [];
{
  const vm = lam({ color: 0xfff21a, emissive: 0x7a6a00 });
  const rows = (ch) => GL[ch];
  let n = 0;
  [['1', 0], ['0', 6]].forEach(([ch, ox]) => rows(ch).forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '#') {
    const v = box(TEN, 0.065, 0.065, 0.065, vm, (ox + i - 5.5) * 0.068, (6 - j) * 0.068, 0); v.userData.d = n++ * 0.012; VOX.push(v); } }));
}
const CONF = [];
{
  const cols = [0xff4fa3, 0xfff21a, 0x4fd2ff, 0x7dff6a, 0xffffff, 0xff8a3a];
  for (let i = 0; i < 90; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.03), basic({ color: cols[i % cols.length], side: THREE.DoubleSide }));
    m.visible = false; scene.add(m);
    const a = rnd() * Math.PI * 2, sp = 0.8 + rnd() * 1.6;
    CONF.push({ m, vx: Math.cos(a) * sp * 0.7, vy: 1.1 + rnd() * 1.6, vz: Math.sin(a) * sp * 0.4, w: rnd() * 6 });
  }
}
// ------------------------------------------------------------ A / B labels for the quiz
const labA = plane(scene, 0.42, 0.42, basic({ map: T.labelA }), 0, 0, 0); labA.visible = false;
const labB = plane(scene, 0.42, 0.42, basic({ map: T.labelB }), 0, 0, 0); labB.visible = false;

// ------------------------------------------------------------ captions
const capEl = document.getElementById('cap');
const CAPS = SPEC.caps;

// ------------------------------------------------------------ timeline
const S = { s1: [0, 5.0], s2: [5.0, 15.4], s3: [15.4, 28.2], s4: [28.2, 34.2], s5: [34.2, 43.4], s6: [43.4, DUR] };
const KN = SPEC.knocks, T_CLEAR = SPEC.clearAt, T_CLEAR6 = SPEC.clearAt6;
const CAM = {
  s1: [[1.55, 0.92, 1.3], [1.15, 0.86, 0.85], [-0.15, 0.78, -1.5], [-0.1, 0.72, -1.5]],
  s2: [[0.7, 1.2, 2.5], [0.3, 1.18, 2.0], [0.28, 1.0, -1.8], [0.2, 1.0, -1.8]],
  s3: [[-0.75, 1.15, 0.45], [-0.5, 1.08, -0.1], [0.08, 1.12, -1.7], [0.06, 1.14, -1.7]],
  s4: [[0.15, 1.7, 1.7], [0.1, 1.85, 1.35], [0.0, 2.3, -2.0], [0.0, 2.42, -2.0]],
  s5: [[0.0, 1.15, 2.05], [0.0, 1.1, 1.75], [0.0, 0.95, -1.9], [0.0, 0.9, -1.9]],
  s6: [[-0.75, 1.15, 0.45], [-0.5, 1.08, -0.1], [0.08, 1.12, -1.7], [0.06, 1.14, -1.7]],
};
const sceneOf = (t) => t < S.s1[1] ? 's1' : t < S.s2[1] ? 's2' : t < S.s3[1] ? 's3' : t < S.s4[1] ? 's4' : t < S.s5[1] ? 's5' : 's6';
const cp = new THREE.Vector3(), ct = new THREE.Vector3();
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

function renderAt(t) {
  const sc = sceneOf(t), [s0, s1] = S[sc], k = smooth(0, 1, (t - s0) / (s1 - s0));
  const C = CAM[sc];
  cp.lerpVectors(tmpA.fromArray(C[0]), tmpB.fromArray(C[1]), k);
  ct.lerpVectors(tmpA.fromArray(C[2]), tmpB.fromArray(C[3]), k);
  cp.x += 0.012 * Math.sin(t * 1.3); cp.y += 0.01 * Math.sin(t * 1.9 + 1);
  camera.position.copy(cp); camera.lookAt(ct);

  // ---- fridge state
  let o1 = 0, g1 = 0.92, f1x = 0, f1s = 1, o2 = 0, g2 = 0.92;
  if (sc === 's1' || sc === 's2') { o1 = 1.65 * pop(t, 0, 0.001); }
  if (sc === 's3') g1 = 0.92 - 0.8 * smooth(T_CLEAR, T_CLEAR + 0.7, t);
  if (sc === 's4') g1 = 0.12;
  if (sc === 's5') {
    f1x = -0.52; f1s = 0.82; o1 = 1.5 * smooth(SPEC.aAt - 0.2, SPEC.aAt + 0.35, t);
    g2 = 0.92 - 0.8 * smooth(SPEC.bClear, SPEC.bClear + 0.6, t);
  }
  if (sc === 's6') g1 = 0.92 - 0.8 * smooth(T_CLEAR6, T_CLEAR6 + 0.5, t);
  const open1 = o1 / 1.65, clear1 = 1 - (g1 - 0.12) / 0.8;
  const glow1 = Math.max(open1, sc === 's5' ? 0 : clear1);
  setFridge(F1, f1x, o1, g1, glow1, f1s);
  F2.g.visible = sc === 's5';
  if (sc === 's5') setFridge(F2, 0.52, 0, g2, 1 - (g2 - 0.12) / 0.8, 0.82);

  // ---- cat
  let cx = 0.2, cz = -0.9, yaw = 0, rise = 0, kpulse = 0, hy = 0, hp = 0, hat = false;
  if (sc === 's1') {
    cx = 0.2; cz = -0.9; yaw = -0.5 * smooth(3.1, 3.6, t); hy = -1.5 * smooth(3.2, 3.8, t); hp = 0.05;
  } else if (sc === 's2') {
    cx = 0.15; cz = -0.85; yaw = -0.15 * smooth(11.0, 12.0, t); hy = -0.5 * smooth(5.3, 6.0, t) * (1 - smooth(8.0, 8.6, t)) + -1.2 * smooth(12.8, 13.4, t); hp = -0.12 * smooth(5.4, 6, t) + 0.2 * smooth(13.4, 14, t);
  } else if (sc === 's3' || sc === 's6') {
    cx = 0.5; cz = -0.95; yaw = 0.35;
    const a0 = sc === 's3' ? 17.7 : 43.3, a1 = sc === 's3' ? 24.4 : 45.9;
    rise = 0.95 * smooth(a0, a0 + 0.55, t) * (1 - smooth(a1, a1 + 0.7, t) * (sc === 's3' ? 0.9 : 0));
    hy = 0.2 * Math.sin(t * 0.8) - 0.35;
    for (const kt of KN) if (kt >= s0 && kt < s1) kpulse = Math.max(kpulse, pulse(t, kt - 0.06, 0.2));
  } else if (sc === 's4') {
    cx = -0.3; cz = -1.95; yaw = Math.PI - 0.15; hat = true; hy = -0.3 * smooth(29, 29.6, t) + 0.5 * smooth(31.9, 32.4, t);
  } else if (sc === 's5') {
    cx = 0.0; cz = -0.95; yaw = Math.PI;
    hy = 0.7 * smooth(SPEC.aAt - 0.3, SPEC.aAt + 0.2, t) * (1 - smooth(SPEC.bAt - 0.4, SPEC.bAt, t)) - 0.7 * smooth(SPEC.bAt - 0.2, SPEC.bAt + 0.3, t) * (1 - smooth(SPEC.komenAt - 0.3, SPEC.komenAt + 0.2, t));
    hat = false;
  }
  const standY = sc === 's4' ? 2.1 : 0;
  cat.root.position.set(cx, standY, cz); cat.root.rotation.y = yaw;
  cat.body.rotation.x = rise; cat.body.scale.y = 1 + 0.014 * Math.sin(t * 6.9);
  cat.head.rotation.set(hp - 0.25 * rise, hy, 0.03 * Math.sin(t * 2.1));
  const legB = (Math.PI / 2 - rise + 0.55) * (rise / 0.95);
  for (const f of cat.fl) f.rotation.x = legB - 0.55 * kpulse * (rise / 0.95);
  const wag = sc === 's2' && t > 12.5 ? 0.18 : 0.35;
  cat.tail.rotation.set(0.35 + 0.1 * Math.sin(t * 2.6), 0.5 * wag * Math.sin(t * 3.1), 0);
  cat.tail2.rotation.set(0.25, 0.7 * wag * Math.sin(t * 3.1 - 0.7), 0); cat.tail3.rotation.set(0.2, 0.8 * wag * Math.sin(t * 3.1 - 1.4), 0);
  cat.hat.visible = hat; cat.bob.visible = hat;
  cat.shadow.visible = sc !== 's4';

  // ---- cold air
  let em = 0, ex = 0, es = 1;
  if (sc === 's1') em = 0.5 * smooth(0.2, 1.2, t); else if (sc === 's2') em = 1.0;
  else if (sc === 's5') { em = 0.7 * smooth(SPEC.aAt, SPEC.aAt + 0.5, t); ex = -0.52; es = 0.82; }
  const nAir = Math.floor(AIR.length * em);
  AIR.forEach((p, i) => {
    const ph = frac(t * p.sp + p.ph), on = i < nAir;
    p.m.visible = on && ph < 0.97;
    if (!p.m.visible) return;
    const x = ex + (-0.05 + p.ox * 0.7) * es + 0.18 * ph * p.ox + 0.03 * Math.sin(t * 2 + p.spin);
    const y = Math.max(0.03, 0.95 * Math.pow(1 - ph, 1.6) + 0.03);
    const z = -1.38 + ph * 1.5 * (0.55 + p.oz * 0.7);
    p.m.position.set(x, y, z); p.m.rotation.set(t * 1.2 + p.spin, t * 0.9, 0);
  });

  // ---- clock
  handM.rotation.z = -(sc === 's2' ? (t - 5) * 3.2 : 0.4); handH.rotation.z = -(sc === 's2' ? (t - 5) * 0.27 : 1.1);

  // ---- cake + 10 + confetti
  const showCake = sc === 's4';
  cake.visible = showCake; TEN.visible = showCake;
  if (showCake) {
    const cp0 = pop(t, 28.6, 0.5);
    cake.position.set(0.22, 2.1 + (1 - cp0) * 1.2, -1.95); cake.scale.setScalar(Math.max(0.01, cp0));
    flames.forEach((f, i) => { f.scale.y = 0.8 + 0.5 * Math.abs(Math.sin(t * 9 + i * 2)); f.visible = cp0 > 0.9; });
    TEN.position.set(0.12, 2.48, -1.8); TEN.rotation.y = 0.0; TEN.scale.setScalar(1.15);
    VOX.forEach((v) => { const s = pop(t, SPEC.tenAt + v.userData.d, 0.3); v.scale.setScalar(Math.max(0.001, s)); });
  }
  CONF.forEach((c) => {
    const tau = t - SPEC.tenAt;
    c.m.visible = showCake && tau > 0 && tau < 3.0;
    if (!c.m.visible) return;
    c.m.position.set(0.12 + c.vx * tau, 2.6 + c.vy * tau - 1.3 * tau * tau, -1.8 + c.vz * tau);
    c.m.rotation.set(tau * 6 + c.w, tau * 4, c.w);
  });

  // ---- A / B labels
  const aS = pop(t, SPEC.aAt, 0.3), bS = pop(t, SPEC.bAt, 0.3);
  labA.visible = sc === 's5' && aS > 0; labB.visible = sc === 's5' && bS > 0;
  labA.position.set(-0.52, 1.95, -1.55); labB.position.set(0.52, 1.95, -1.55);
  labA.scale.setScalar(Math.max(0.01, aS)); labB.scale.setScalar(Math.max(0.01, bS));

  camera.updateMatrixWorld();
  renderer.render(scene, camera);

  let txt = '';
  for (const [a, b, s] of CAPS) if (t >= a && t < b) { txt = s; break; }
  capEl.textContent = txt; capEl.style.visibility = txt ? 'visible' : 'hidden';
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
