// Stylised 3D people (zach-d-films look): joints named like the engine's, so ikArm works on them.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const mesh = (geo, mat, pos = [0, 0, 0], scl = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.scale.set(...scl); m.castShadow = m.receiveShadow = true;
  return m;
};
const ball = (r, mat, pos, scl, seg = 32) => mesh(new THREE.SphereGeometry(r, seg, seg * 0.75), mat, pos, scl);
const limb = (r, len, mat) => mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat, [0, -len / 2, 0]);
const arc = (r, tube, a, mat, pos) => mesh(new THREE.TorusGeometry(r, tube, 8, 24, a), mat, pos);

export const BENCH_DROP = -0.42;
export const SIT = { drop: BENCH_DROP, lHip: [-1.5, 0.08, 0], rHip: [-1.5, -0.08, 0], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0] };

export function makePerson({ shirt = 0x2f6f8f, pants = 0x33384a, skin = 0xc98b62, hair = 0x1c1412, tudung = null, style = 'short', scale = 1 } = {}) {
  const M = {
    skin: std(skin, { roughness: 0.55 }), shirt: std(shirt), pants: std(pants), hair: std(tudung ?? hair),
    white: std(0xf6f3ee, { roughness: 0.2 }), dark: std(0x1a100c, { roughness: 0.3 }), lip: std(0x8a3f38, { roughness: 0.5 }),
    shoe: std(0x2b2b30),
  };
  const root = new THREE.Group(); root.scale.setScalar(scale);
  const j = { root };
  const node = (name, parent, pos) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return j[name] = g; };
  const pelvis = node('pelvis', root, [0, 0.95, 0]);
  const spine = node('spine', pelvis, [0, 0, 0]);
  const chest = node('chest', spine, [0, 0.2, 0]);
  const torso = [[0.001, -0.14], [0.15, -0.1], [0.145, 0.05], [0.16, 0.2], [0.185, 0.34], [0.17, 0.45], [0.09, 0.52], [0.001, 0.54]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  spine.add(mesh(new THREE.LatheGeometry(torso, 40), M.shirt, [0, 0, 0], [1.1, 1, 0.68]));
  pelvis.add(ball(0.15, M.pants, [0, -0.06, 0], [1.05, 0.75, 0.75]));

  const neck = node('neck', chest, [0, 0.33, 0]);
  neck.add(mesh(new THREE.CylinderGeometry(0.047, 0.052, 0.1, 20), M.skin, [0, 0.02, 0]));
  const head = node('head', neck, [0, 0.07, 0]);
  head.scale.setScalar(1.22); // cartoon proportions
  head.add(ball(0.11, M.skin, [0, 0.09, 0], [0.95, 1.08, 1], 48));
  head.add(ball(0.019, M.skin, [0, 0.072, 0.11], [1, 1.2, 1]));
  const eyes = [], lids = [], brows = [];
  for (const s of [-1, 1]) {
    head.add(ball(0.024, M.white, [s * 0.04, 0.11, 0.088], [1, 1.15, 0.75]));
    const iris = ball(0.012, M.dark, [s * 0.04, 0.108, 0.106], [1, 1, 0.55]);
    iris.add(ball(0.0035, M.white, [0.004, 0.005, 0.01])); head.add(iris); eyes.push(iris);
    const lid = mesh(new THREE.SphereGeometry(0.0255, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.skin, [s * 0.04, 0.11, 0.088], [1, 1.15, 0.8]);
    head.add(lid); lids.push(lid);
    const brow = mesh(new THREE.CapsuleGeometry(0.0055, 0.036, 4, 8), std(hair), [s * 0.042, 0.148, 0.1], [1, 1, 0.6]);
    head.add(brow); brows.push(brow);
    if (tudung == null) head.add(ball(0.024, M.skin, [s * 0.103, 0.09, 0], [0.4, 1, 0.7]));
  }
  const smile = arc(0.022, 0.0042, Math.PI, M.lip, [0, 0.042, 0.105]);
  const openMouth = ball(0.028, M.dark, [0, 0.033, 0.097], [1.2, 0.8, 0.5]);
  openMouth.add(ball(0.02, M.white, [0, 0.012, 0.012], [1, 0.35, 0.6]));
  head.add(smile, openMouth);

  if (tudung != null) {
    const front = 1.02; // half-angle of the face opening
    head.add(mesh(new THREE.SphereGeometry(0.132, 48, 32, Math.PI / 2 + front, Math.PI * 2 - front * 2), std(tudung, { side: THREE.DoubleSide }), [0, 0.093, -0.004], [1, 1.1, 1.02]));
    const cap = mesh(new THREE.SphereGeometry(0.133, 48, 16, 0, Math.PI * 2, 0, 0.82), M.hair, [0, 0.094, -0.004], [1, 1.1, 1.02]);
    cap.rotation.x = 0.12; head.add(cap);
    head.add(ball(0.075, M.hair, [0, -0.04, 0.015], [1.25, 0.7, 0.95]));
    const drape = [[0.17, -0.2], [0.13, -0.08], [0.085, 0.0], [0.07, 0.04]].map(([r, y]) => new THREE.Vector2(r, y));
    neck.add(mesh(new THREE.LatheGeometry(drape, 40), std(tudung, { side: THREE.DoubleSide }), [0, 0.04, 0], [1.2, 1, 0.9]));
  } else {
    const cap = mesh(new THREE.SphereGeometry(0.117, 48, 24, 0, Math.PI * 2, 0, style === 'bob' ? 1.9 : 1.35), M.hair, [0, 0.1, -0.008], [0.98, 1.1, 1.04]);
    cap.rotation.x = -0.42; head.add(cap);
    head.add(ball(0.07, M.hair, [0.012, 0.19, 0.035], [1.1, 0.5, 0.9]));
  }

  for (const s of [1, -1]) {
    const k = s > 0 ? 'l' : 'r';
    const sh = node(k + 'Sh', chest, [s * 0.2, 0.22, 0]);
    sh.add(ball(0.055, M.shirt), limb(0.053, 0.27, M.shirt));
    const el = node(k + 'El', sh, [0, -0.3, 0]);
    el.add(ball(0.043, M.skin), limb(0.037, 0.24, M.skin));
    const wr = node(k + 'Wr', el, [0, -0.27, 0]);
    wr.add(ball(0.048, M.skin, [0, -0.055, 0], [0.85, 1.1, 0.65]), ball(0.018, M.skin, [-s * 0.035, -0.045, 0.02]));
    const hip = node(k + 'Hip', pelvis, [s * 0.085, -0.08, 0]);
    hip.add(limb(0.074, 0.38, M.pants));
    const kn = node(k + 'Kn', hip, [0, -0.41, 0]);
    kn.add(ball(0.063, M.pants), limb(0.058, 0.4, M.pants));
    const an = node(k + 'An', kn, [0, -0.43, 0]);
    an.add(ball(0.058, M.shoe, [0, -0.01, 0.045], [1, 0.7, 1.9]));
  }

  const names = ['pelvis', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn'];
  return {
    root, j,
    setPose(p = {}) {
      for (const k of names) j[k].rotation.set(...(p[k] || [0, 0, 0]), 'YXZ');
      pelvis.position.y = 0.95 + (p.drop || 0);
    },
    // mood: 'happy' | 'tired' | 'laugh'
    face(mood, t = 0) {
      const blink = (t + root.id % 7 * 0.37) % 3 < 0.12, tired = mood === 'tired';
      smile.visible = mood !== 'laugh'; openMouth.visible = mood === 'laugh';
      smile.rotation.z = tired ? 0 : Math.PI; smile.position.y = tired ? 0.014 : 0.046;
      lids.forEach(l => { l.rotation.x = blink ? Math.PI / 2 : tired ? 0.75 : mood === 'laugh' ? 0.6 : -0.2; });
      brows.forEach((b, i) => {
        const s = i ? 1 : -1;
        b.rotation.z = Math.PI / 2 + s * (tired ? -0.28 : 0.1);
        b.position.y = tired ? 0.146 : 0.152;
      });
      eyes.forEach(e => { e.position.y = tired ? 0.103 : 0.108; });
    },
  };
}
