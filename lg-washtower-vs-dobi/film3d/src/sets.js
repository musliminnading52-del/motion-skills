// Sets and props: a generic (unbranded) dobi, the home laundry room, the living room.
import * as THREE from 'three';

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
export function mesh(geo, mat, pos = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export const box = (w, h, d, mat, pos, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat, pos, parent);
const cyl = (r, h, mat, pos, parent, r2 = r) => mesh(new THREE.CylinderGeometry(r, r2, h, 40), mat, pos, parent);

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export const sign = (text, w, h, bg, fg, size) => new THREE.MeshBasicMaterial({
  map: canvasTex(w * 500, h * 500, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w * 500, h * 500);
    g.fillStyle = fg; g.font = `bold ${size}px Cap, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w * 250, h * 250);
  }),
});

const tiles = (a, b, rep) => std(0xffffff, {
  map: canvasTex(128, 128, g => { g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillStyle = a; g.fillRect(2, 2, 124, 124); }, rep),
});
const planks = () => std(0xffffff, {
  map: canvasTex(256, 256, g => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(30, 42%, ${58 + (i * 37 % 9)}%)`; g.fillRect(i * 32, 0, 32, 256);
      g.fillStyle = 'rgba(70,40,20,.35)'; g.fillRect(i * 32, 0, 1.5, 256); g.fillRect(i * 32, (i * 97) % 256, 32, 1.5);
    }
  }, [7, 7]),
});

export function room(scene, { floor, wall, wallZ = -0.9, width = 12 }) {
  const f = mesh(new THREE.PlaneGeometry(width, 12), floor, [0, -0.02, 2], scene); f.rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(width, 5), wall, [0, 2.48, wallZ], scene);
  box(width, 0.1, 0.03, std(0xd8d2c8), [0, 0.03, wallZ + 0.015], scene);
}

// ---------- clothes ----------
const COLORS = [0xe8574a, 0xf2b134, 0x4b8fd0, 0x66b37a, 0xf4f1ea, 0xc77dbb];
export function cloth(i, r = 0.11) {
  const g = new THREE.SphereGeometry(r, 24, 16);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let n = 0; n < p.count; n++) {
    v.fromBufferAttribute(p, n);
    const k = 1 + 0.22 * Math.sin(v.x * 55 + i) * Math.sin(v.y * 47 + i * 2) + 0.12 * Math.sin(v.z * 71 - i);
    p.setXYZ(n, v.x * k, v.y * k * 0.65, v.z * k);
  }
  g.computeVertexNormals();
  return mesh(g, std(COLORS[i % COLORS.length], { roughness: 0.95 }));
}
export function basket(color = 0x3d7fb5, seed = 0, fill = 7) {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.55, side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.28, 32, 1, true), m, [0, 0.14, 0], g);
  cyl(0.18, 0.02, m, [0, 0.01, 0], g);
  for (const y of [0.09, 0.19, 0.28]) {
    const t = mesh(new THREE.TorusGeometry(0.18 + y * 0.22, y === 0.28 ? 0.018 : 0.008, 8, 40), m, [0, y, 0], g);
    t.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < fill; i++) {
    const c = cloth(seed + i, 0.105);
    const a = i * 2.4;
    c.position.set(Math.cos(a) * 0.1 * (i ? 1 : 0), 0.24 + (i % 3) * 0.035, Math.sin(a) * 0.09 * (i ? 1 : 0));
    c.rotation.set(i, a, i * 0.7); g.add(c);
  }
  return g;
}

// ---------- dobi ----------
function dobiMachine() {
  const g = new THREE.Group();
  box(0.72, 0.86, 0.6, std(0xc9d0d4, { metalness: 0.55, roughness: 0.35 }), [0, 0.43, 0], g);
  box(0.66, 0.13, 0.02, std(0x2d3a44), [0, 0.76, 0.305], g);
  for (const x of [-0.22, -0.14]) cyl(0.022, 0.02, std(0x3fd07a, { emissive: 0x1a8a4a }), [x, 0.76, 0.32], g).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.23, 0.035, 12, 48), std(0x8d979e, { metalness: 0.8, roughness: 0.25 }), [0, 0.38, 0.31], g);
  mesh(new THREE.CircleGeometry(0.22, 48), std(0x1d2b36, { roughness: 0.15, metalness: 0.3 }), [0, 0.38, 0.302], g);
  const spin = new THREE.Group(); spin.position.set(0, 0.38, 0.312); g.add(spin);
  for (let i = 0; i < 6; i++) {
    const c = cloth(i, 0.055);
    c.position.set(Math.cos(i * 1.05) * 0.12, Math.sin(i * 1.05) * 0.12, 0); c.scale.z = 0.2; spin.add(c);
  }
  g.userData.spin = spin;
  return g;
}

export function dobi(scene) {
  room(scene, { floor: tiles('#b9bfc1', '#8f979a', [20, 20]), wall: std(0xbfd0cc), wallZ: -1.55 });
  const spins = [];
  for (let row = 0; row < 2; row++) for (let c = -4; c <= 4; c++) {
    const m = dobiMachine(); m.position.set(c * 0.76, row * 0.88, -1.2); scene.add(m);
    spins.push(m.userData.spin);
  }
  mesh(new THREE.PlaneGeometry(2.2, 0.36), sign('DOBI LAYAN DIRI', 2.2, 0.36, '#1d5f8a', '#ffffff', 110), [0, 2.15, -1.5], scene);
  for (const x of [-1.6, 0, 1.6]) box(1.1, 0.05, 0.16, new THREE.MeshBasicMaterial({ color: 0xf2fff8 }), [x, 2.62, -0.7], scene);
  return (t) => spins.forEach((s, i) => { s.rotation.z = t * (i % 2 ? 5 : -4) + i; });
}

export function bench() {
  const g = new THREE.Group();
  box(1.5, 0.06, 0.38, std(0x9a6b42), [0, 0.45, 0], g);
  for (const x of [-0.65, 0.65]) box(0.06, 0.45, 0.34, std(0x3b4048), [x, 0.22, 0], g);
  return g;
}

export function wallClock() {
  const g = new THREE.Group();
  const face = canvasTex(512, 512, c => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#22262b';
    c.font = 'bold 46px Cap, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) c.fillText(i, 256 + Math.sin(i * Math.PI / 6) * 195, 256 - Math.cos(i * Math.PI / 6) * 195);
  });
  mesh(new THREE.CircleGeometry(0.42, 64), new THREE.MeshBasicMaterial({ map: face }), [0, 0, 0], g);
  mesh(new THREE.TorusGeometry(0.43, 0.035, 16, 80), std(0x23303a, { metalness: 0.6, roughness: 0.3 }), [0, 0, 0.01], g);
  const hand = (len, w, color, z) => {
    const h = new THREE.Group(); h.position.z = z; g.add(h);
    box(w, len, 0.012, std(color), [0, len / 2 - 0.03, 0], h);
    return h;
  };
  const hour = hand(0.22, 0.032, 0x22262b, 0.02), min = hand(0.34, 0.022, 0x22262b, 0.035), sec = hand(0.36, 0.007, 0xd0342c, 0.05);
  return { group: g, set(mins, t) { min.rotation.z = -mins / 60 * Math.PI * 2; hour.rotation.z = -(mins / 720) * Math.PI * 2 - 1.6; sec.rotation.z = -t * 6; } };
}

// ---------- home ----------
function plant(x, z, scene) {
  cyl(0.14, 0.3, std(0xd9cfc0), [x, 0.15, z], scene, 0.1);
  for (let i = 0; i < 16; i++) {
    const leaf = mesh(new THREE.SphereGeometry(0.11, 16, 12), std(i % 2 ? 0x4f8a52 : 0x6aa563), [0, 0, 0], scene);
    const a = i * 2.4, r = 0.05 + (i % 4) * 0.035;
    leaf.position.set(x + Math.cos(a) * r, 0.38 + i * 0.032, z + Math.sin(a) * r);
    leaf.scale.set(1, 0.22, 0.55); leaf.rotation.set(0.3, -a, 0.5);
  }
}
function windowFrame(x, y, z, scene) {
  box(0.62, 0.95, 0.04, std(0xffffff), [x, y, z], scene);
  mesh(new THREE.PlaneGeometry(0.54, 0.87), new THREE.MeshBasicMaterial({ color: 0xcfe8ff }), [x, y, z + 0.022], scene);
  box(0.03, 0.87, 0.02, std(0xffffff), [x, y, z + 0.03], scene);
  box(0.54, 0.03, 0.02, std(0xffffff), [x, y, z + 0.03], scene);
}

// WashTower stands at the origin, so the wall sits just behind its 0.71 m depth
export function laundryRoom(scene) {
  room(scene, { floor: planks(), wall: std(0xeee8de), wallZ: -0.8 });
  const wood = std(0xc49a6c);
  box(0.62, 0.9, 0.52, std(0xf4f1ea), [-0.82, 0.45, -0.52], scene);
  box(0.66, 0.04, 0.56, wood, [-0.82, 0.92, -0.52], scene);
  for (let i = 0; i < 3; i++) box(0.34, 0.07, 0.3, std([0xf7f5f0, 0x9fc3b0, 0xf7f5f0][i]), [-0.82, 0.975 + i * 0.072, -0.5], scene);
  for (const y of [1.55, 1.95]) box(0.66, 0.03, 0.24, wood, [-0.82, y, -0.66], scene);
  for (let i = 0; i < 3; i++) cyl(0.055, 0.2, std([0x8fb4c9, 0xf2e6c9, 0x9fc3b0][i]), [-1 + i * 0.17, 1.67, -0.66], scene);
  box(0.24, 0.16, 0.18, std(0xd8b98a), [-0.86, 2.05, -0.66], scene);
  windowFrame(1.0, 1.5, -0.78, scene);
  plant(0.78, -0.45, scene);
}

export function livingRoom(scene) {
  room(scene, { floor: planks(), wall: std(0xf0e6d6), wallZ: -2.6 });
  // laundry nook behind the family: the WashTower is placed at (0.55, 0, -1.85) by the shot
  box(0.06, 2.3, 0.8, std(0xe4dccd), [0.08, 1.15, -2.2], scene);
  box(0.06, 2.3, 0.8, std(0xe4dccd), [1.02, 1.15, -2.2], scene);
  const sofa = std(0x6f94a8, { roughness: 0.95 });
  box(1.5, 0.3, 0.6, sofa, [-0.75, 0.24, -1.5], scene);
  box(1.5, 0.55, 0.16, sofa, [-0.75, 0.62, -1.85], scene);
  for (const x of [-1.56, 0]) box(0.14, 0.5, 0.62, sofa, [x, 0.3, -1.5], scene);
  const rug = mesh(new THREE.CircleGeometry(1.25, 64), std(0xe7b98e), [0, -0.012, -0.2], scene); rug.rotation.x = -Math.PI / 2;
  windowFrame(-0.75, 1.75, -2.58, scene);
  plant(-1.5, -2.1, scene);
}

export function toyBlocks(scene, x, z) {
  [0xe8574a, 0xf2b134, 0x4b8fd0, 0x66b37a].forEach((c, i) =>
    box(0.11, 0.11, 0.11, std(c, { roughness: 0.4 }), [x + (i % 3) * 0.12 - 0.12, 0.05 + (i === 3 ? 0.11 : 0), z], scene).rotation.y = i * 0.4);
}
