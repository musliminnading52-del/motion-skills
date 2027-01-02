// The edit: captions, on-screen type and the 3D shots. Every update() depends only on t.
import * as THREE from 'three';
import { kf, range, smooth, easeOut, easeInOut, lerp, ikArm, shake } from './anim.js';
import { makePerson, SIT } from './people.js';
import * as S from './sets.js';
import { makeWashTower, doorY, PANEL_Y } from './product.js';

export const DURATION = 60;

// voiceover start times; keep in step with build.sh
export const VO_AT = [0.6, 8.8, 18.2, 26.0, 39.6, 51.0];
// [line, from, to, text]: times are seconds inside that voice line (ElevenLabs word timings)
export const CAPTIONS = [
  [0, 0, .9, 'Setiap minggu'], [0, .9, 2.35, 'kena angkut baju,'], [0, 2.35, 3.55, 'pergi dobi,'], [0, 3.55, 4.1, 'lepas tu'], [0, 4.1, 5.6, 'kena tunggu lagi?'],
  [1, 0, .86, 'Belum kira masa'], [1, .86, 1.9, 'perjalanan,'], [1, 1.9, 2.65, 'kos dobi'], [1, 2.65, 4.3, 'dan masa menunggu.'],
  [2, 0, .75, 'Sekarang,'], [2, .75, 1.85, 'bawa pengalaman dobi'], [2, 1.85, 2.65, 'ke rumah.'], [2, 2.65, 4.9, 'Ini LG WashTower.'],
  [3, 0, 1, 'Basuh sampai'], [3, 1, 2.55, '25 kilo.'], [3, 2.55, 3.45, 'Kering sampai'], [3, 3.45, 4.85, '20 kilo.'], [3, 4.85, 6.8, 'Dua dalam satu menara,'], [3, 6.8, 8.6, 'panel kawalan di tengah.'],
  [4, 0, 1, 'Tak perlu lagi'], [4, 1, 2.15, 'beratur di dobi.'], [4, 2.15, 3.1, 'Masa yang ada'], [4, 3.1, 4.15, 'boleh diluangkan'], [4, 4.15, 5.6, 'bersama keluarga.'],
].map(([l, a, b, text]) => [VO_AT[l] + a, VO_AT[l] + b, text]);

// [from, to, id of the overlay element in index.html]
export const OVERLAYS = [
  [0, 5.5, 'hook'],
  [13.8, 16.0, 'c1'], [14.45, 16.0, 'c2'], [15.1, 16.0, 'c3'],
  [22.2, 25.6, 'name'], [26.0, 28.6, 'wash'], [28.75, 30.9, 'dry'], [31.2, 35.0, 'tower'],
  [50.0, 54.6, 'hero'], [54.6, 61, 'end'],
];
export const flash = (t) => kf(t, [[17.3, 0], [17.95, 1], [18.1, 1], [18.9, 0]]);

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const camera = (fov = 34) => new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.02, 60);
function aim(c, pos, look, t = 0, drift = 0) {
  const s = shake(t, drift);
  c.position.set(pos[0] + s[0], pos[1] + s[1], pos[2]);
  c.lookAt(...look);
}
// move the picture up (+) or down (-) by px without tilting, to leave room for type
const shiftUp = (c, px) => c.setViewOffset(1080, 1920, 0, px, 1080, 1920);

const MUM = { shirt: 0x2f7f7a, pants: 0x34384a, tudung: 0xb5563f, skin: 0xc98b62 };
const DAD = { shirt: 0x34507d, pants: 0x4a4540, skin: 0xbd7f55 };
const KID = { shirt: 0xf2b134, pants: 0x3d6ea8, skin: 0xce9168, scale: 0.64 };
const REST = { lSh: [0, 0, .14], rSh: [0, 0, -.14] };
const SLUMP = { ...REST, spine: [.12, 0, 0], neck: [.18, 0, 0] };

function person(scene, look, pos, rotY = 0, pose = REST) {
  const p = makePerson(look);
  p.root.position.set(...pos); p.root.rotation.y = rotY; p.setPose(pose);
  scene.add(p.root);
  return p;
}
// hand to a world point; elbows bend outwards and back
function reach(p, side, target, elbow) {
  const s = side === 'l' ? 1 : -1;
  p.root.updateMatrixWorld(true);
  const q = p.root.getWorldQuaternion(new THREE.Quaternion());
  const pole = elbow ?? p.j[side + 'Sh'].getWorldPosition(new THREE.Vector3()).add(V(s * .5, -.2, -.45).applyQuaternion(q));
  ikArm(p, side, target, pole, V(0, 0, 1).applyQuaternion(q));
}
// two baskets hanging from the hands of a walking or standing person
function carry(p, group) {
  const baskets = [1, -1].map((s, i) => { const b = S.basket(i ? 0xd9736a : 0x3d7fb5, i * 3); b.scale.setScalar(.8); group.add(b); return b; });
  return () => {
    baskets.forEach((b, i) => {
      const s = i ? -1 : 1;
      const at = p.root.localToWorld(V(s * .47, .5, .04));
      b.position.copy(at);
      reach(p, s > 0 ? 'l' : 'r', p.root.localToWorld(V(s * .31, .76, .04)));
    });
  };
}

function lights(scene, env, { sky = 0xffffff, ground = 0x9a8874, hemi = 1.5, sun = 1.7, sunColor = 0xfff0dc, dir = [-2.5, 4.5, 3.5], bg }) {
  scene.background = new THREE.Color(bg);
  scene.environment = env; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight(sky, ground, hemi));
  const key = new THREE.DirectionalLight(sunColor, sun);
  key.position.set(...dir); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 20 });
  scene.add(key);
  return scene;
}
const dobiScene = (env) => {
  const scene = lights(new THREE.Scene(), env, { sky: 0xe2fff2, ground: 0x66757a, hemi: 1.55, sun: 1.0, sunColor: 0xeafff6, bg: 0x8fa3a0 });
  return { scene, spin: S.dobi(scene) };
};
const homeScene = (env, room = S.laundryRoom) => {
  const scene = lights(new THREE.Scene(), env, { bg: 0xe9e2d6 });
  room(scene);
  return scene;
};

// ---------- shots ----------
const queueAt = (scene) => [
  person(scene, { shirt: 0x8a5fa8, pants: 0x2e2e36, style: 'bob', skin: 0xd39a70 }, [-.62, 0, -.45], .6, SLUMP),
  person(scene, { shirt: 0x5c8f5a, pants: 0x3a4152, skin: 0xa9714c }, [.02, 0, -.55], .35, SLUMP),
  person(scene, { shirt: 0xc4633f, pants: 0x33333d, tudung: 0x41566e }, [.66, 0, -.5], -.3, SLUMP),
];
function queueBaskets(scene) {
  [[-.3, -.15], [.36, -.25], [.98, -.15]].forEach(([x, z], i) => { const b = S.basket([0x6aa84f, 0x8e7cc3, 0xe69138][i], i * 2, 6); b.position.set(x, 0, z); b.scale.setScalar(.85); scene.add(b); });
}

function sWide({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(40);
  const q = queueAt(scene); queueBaskets(scene);
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T);
      q.forEach((p, i) => { p.face('tired', T + i); p.j.head.rotation.y = Math.sin(T * 1.3 + i * 2) * .25; });
      const k = smooth(t / 3);
      aim(cam, [lerp(-.25, .05, k), 1.55, lerp(5.1, 4.2, k)], [0, 1.2, -.6], T, 1);
    },
  };
}

function sArrive({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(36);
  const mum = person(scene, MUM, [0, 0, 0]);
  const hold = carry(mum, scene);
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T);
      const step = t * 5.2, s = Math.sin(step);
      mum.root.position.set(0, 0, lerp(-.3, .55, t / 2.5));
      mum.setPose({
        spine: [.16, 0, s * .03], neck: [.1, 0, 0], drop: -Math.abs(Math.cos(step)) * .03,
        lHip: [-s * .42, 0, 0], rHip: [s * .42, 0, 0], lKn: [Math.max(0, -Math.cos(step)) * .7, 0, 0], rKn: [Math.max(0, Math.cos(step)) * .7, 0, 0],
      });
      hold();
      mum.face('tired', T);
      aim(cam, [lerp(.35, .1, t / 2.5), 1.15, mum.root.position.z + 4.2], [0, .92, mum.root.position.z], T, 2);
    },
  };
}

function sFace({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(26);
  queueAt(scene).forEach(p => { p.root.position.z -= .35; p.face('tired'); });
  const mum = person(scene, MUM, [0, 0, .7], 0, SLUMP);
  const drop = S.mesh(new THREE.SphereGeometry(.016, 16, 12), new THREE.MeshStandardMaterial({ color: 0x8fd4ff, roughness: .05, metalness: .3 }), [0, 0, 0], scene);
  drop.scale.y = 1.6;
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T);
      const sigh = Math.sin(range(t, .5, 2) * Math.PI);
      mum.setPose({ ...SLUMP, chest: [sigh * .08, 0, 0], head: [sigh * .12, 0, .05] });
      mum.face(t > .25 ? 'tired' : 'happy', T);
      drop.position.set(.125, 1.66 - easeOut(range(t, .3, 2.4)) * .09, .81);
      aim(cam, [0, 1.56, lerp(3.5, 3.1, smooth(t / 2.5))], [0, 1.4, .7], T, .6);
    },
  };
}

function sWait({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(34);
  const b = S.bench(); b.position.set(0, 0, -.1); scene.add(b);
  const mum = person(scene, MUM, [-.12, 0, -.06], 0, { ...SIT, spine: [.3, 0, 0], neck: [.05, 0, .12] });
  const bk = S.basket(0x3d7fb5, 0); bk.position.set(.52, 0, .28); scene.add(bk);
  const bk2 = S.basket(0xd9736a, 3); bk2.position.set(-.66, 0, .34); bk2.scale.setScalar(.85); scene.add(bk2);
  const phone = S.box(.075, .14, .012, S.std(0x15161a, { roughness: .2 }), [0, 0, 0], scene);
  const passer = person(scene, { shirt: 0x777f8c, pants: 0x2c2f38, skin: 0xa9714c }, [-2, 0, -.7], Math.PI / 2);
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T);
      mum.setPose({ ...SIT, spine: [.28, 0, 0], neck: [.02 + Math.sin(t * 2) * .05, -.1, .14] });
      reach(mum, 'r', V(-.17, 1.05, .27), V(-.45, .5, .35)); // chin on hand
      reach(mum, 'l', V(.04, .76, .36));
      phone.position.set(.04, .8, .4); phone.rotation.x = -.7;
      mum.face('tired', T);
      passer.root.position.x = -1.5 + t * 1.0;
      aim(cam, [lerp(.85, .25, smooth(t / 3)), 1.25, 3.55], [-.02, .78, 0], T, .8);
    },
  };
}

function sClock({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(34);
  const clock = S.wallClock(); clock.group.position.set(0, 1.72, -.55); scene.add(clock.group);
  const walkers = [0, 1, 2].map(i => person(scene, { shirt: [0x8a5fa8, 0x5c8f5a, 0xc4633f][i], tudung: i === 2 ? 0x41566e : null }, [0, 0, -.3 + i * .25], 0));
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T * 3);
      clock.set(8 + 190 * easeInOut(t / 2.5), T);
      walkers.forEach((p, i) => {
        const dir = i % 2 ? -1 : 1, x = ((t * (2.4 + i * .7) + i * 1.3) % 4) - 2;
        const s = Math.sin(t * 14 + i);
        p.root.position.x = x * dir; p.root.rotation.y = dir * Math.PI / 2;
        p.setPose({ ...REST, lHip: [-s * .5, 0, 0], rHip: [s * .5, 0, 0] }); p.face('tired', T);
      });
      aim(cam, [0, 1.5, lerp(3.4, 2.9, smooth(t / 2.5))], [0, 1.45, -.5], T, .6);
    },
  };
}

function sBaskets({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(36);
  const b = S.bench(); b.position.set(0, 0, .1); b.scale.x = 2; scene.add(b);
  [0x3d7fb5, 0xd9736a, 0x6aa84f, 0x8e7cc3, 0xe69138].forEach((c, i) => {
    const k = S.basket(c, i * 2, 9); k.position.set((i - 2) * .56, .48, .1); scene.add(k);
    const floor = S.basket(c === 0x3d7fb5 ? 0xe69138 : 0x3d7fb5, i, 6); floor.position.set((i - 2) * .56 + .28, 0, .55); floor.scale.setScalar(.8); scene.add(floor);
  });
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T);
      const x = lerp(-.75, .75, smooth(t / 2.5));
      aim(cam, [x, 1.3, 2.9], [x * .8, .68, 0], T, .6);
    },
  };
}

function sDive({ env }) {
  const { scene, spin } = dobiScene(env), cam = camera(34);
  return {
    scene, camera: cam,
    update(t, T) {
      spin(T * (1 + t * t));
      const k = easeInOut(range(t, 0, 1.9));
      cam.position.set(0, lerp(1.0, .38, k), lerp(2.6, -.62, k));
      cam.up.set(Math.sin(k * 1.6), Math.cos(k * 1.6), 0);
      cam.lookAt(0, lerp(.8, .38, k), -.9);
    },
  };
}

function tower(scene, x = 0, z = 0) {
  const w = makeWashTower();
  w.group.position.set(x, 0, z); scene.add(w.group);
  return w;
}

function sReveal({ env }) {
  const scene = homeScene(env), cam = camera(34), wt = tower(scene);
  return {
    scene, camera: cam,
    update(t, T) {
      const k = easeInOut(range(t, .1, 3.2)), out = easeInOut(range(t, 2.1, 4));
      const y = lerp(.3, 1.5, k);
      wt.sweep(lerp(-.4, 1.4, range(t, 1.2, 3.6)));
      aim(cam, [0, lerp(y, 1.15, out), lerp(2.5, 6.0, out)], [0, lerp(y, 1.0, out), 0]);
    },
  };
}

function sName({ env }) {
  const scene = homeScene(env), cam = camera(34), wt = tower(scene);
  return {
    scene, camera: cam,
    update(t) {
      const a = lerp(.3, -.16, smooth(t / 3.6)), d = lerp(5.8, 5.4, smooth(t / 3.6));
      wt.sweep(lerp(-.4, 1.4, range(t, .8, 3)));
      shiftUp(cam, -90);
      aim(cam, [Math.sin(a) * d, 1.2, Math.cos(a) * d], [0, .98, -.2]);
    },
  };
}

function sDrum(k) {
  return ({ env }) => {
    const scene = homeScene(env), cam = camera(34), wt = tower(scene);
    const y = doorY(k);
    return {
      scene, camera: cam,
      update(t) {
        wt.set(k, easeInOut(range(t, .15, 1.05)) * (1 - easeInOut(range(t, 2.55, 3.0)) * (k === 'washer' ? 1 : 0)));
        const p = smooth(t / 2.6);
        aim(cam, [lerp(.55, .15, p), y + lerp(.3, .08, p), lerp(3.3, 2.85, p)], [-.18, y, 0]);
      },
    };
  };
}

function sTower({ env }) {
  const scene = homeScene(env), cam = camera(34), wt = tower(scene);
  return {
    scene, camera: cam,
    update(t) {
      const k = easeInOut(range(t, .7, 2.3));
      wt.panel(range(t, 1.9, 2.3));
      const slide = lerp(-.14, .16, smooth(range(t, 2.1, 4.1)));
      aim(cam, [lerp(.6, slide * k, k), lerp(1.2, PANEL_Y + .02, k), lerp(5.6, 1.3, k)], [slide * k, lerp(.95, PANEL_Y, k), 0]);
    },
  };
}

function sLoad({ env }) {
  const scene = homeScene(env), cam = camera(36), wt = tower(scene);
  const mum = person(scene, MUM, [.52, 0, .42], -1.75);
  const bk = S.basket(0x3d7fb5, 0, 5); bk.position.set(.34, 0, .82); scene.add(bk);
  const items = [0, 1, 2].map(i => { const c = S.cloth(i + 1, .1); scene.add(c); return c; });
  const mouth = V(.02, doorY('washer'), .04), pick = V(.33, .42, .8);
  return {
    scene, camera: cam,
    update(t, T) {
      const stand = easeInOut(range(t, 2.55, 3.1));
      const squat = { ...REST, drop: -.34, spine: [.42, 0, 0], neck: [-.1, 0, 0], lHip: [-1.15, 0, 0], rHip: [-.5, 0, 0], lKn: [1.4, 0, 0], rKn: [1.5, 0, 0] };
      const up = { ...REST, spine: [.14, 0, 0] };
      const pose = {};
      for (const n of new Set([...Object.keys(squat), ...Object.keys(up)])) {
        const a = squat[n] ?? (n === 'drop' ? 0 : [0, 0, 0]), b = up[n] ?? (n === 'drop' ? 0 : [0, 0, 0]);
        pose[n] = n === 'drop' ? lerp(a, b, stand) : a.map((v, i) => lerp(v, b[i], stand));
      }
      mum.setPose(pose);
      // three trips from basket to drum, 0.8 s each
      const i = Math.min(2, Math.floor(t / .8)), u = range(t - i * .8, .05, .75);
      const hand = pick.clone().lerp(mouth, smooth(u)).add(V(0, Math.sin(u * Math.PI) * .22, 0));
      items.forEach((c, n) => {
        c.visible = n >= i && t < 2.5;
        if (n === i) { c.position.copy(hand); c.scale.setScalar(1 - range(u, .8, 1) * .7); }
        else c.position.set(.34 + n * .04, .3 + n * .03, .82);
      });
      if (t < 2.5) { reach(mum, 'l', hand.clone().add(V(.02, 0, .06))); reach(mum, 'r', hand.clone().add(V(.09, -.02, 0))); }
      wt.set('washer', 1 - easeInOut(range(t, 2.55, 3.2)));
      // press start on the centre panel
      const press = easeInOut(range(t, 3.15, 3.6));
      if (press > 0) reach(mum, 'r', V(.3, .8, .4).lerp(V(.09, PANEL_Y - .01, .05), press));
      wt.panel(range(t, 3.55, 3.7));
      mum.face('happy', T);
      const k = smooth(t / 4.5);
      aim(cam, [lerp(-.55, -.25, k), lerp(1.35, 1.55, k), lerp(3.4, 3.3, k)], [.12, lerp(.78, 1.05, stand), .15], T, .5);
    },
  };
}

function family({ env }, shot) {
  const scene = homeScene(env, S.livingRoom), cam = camera(36);
  const wt = tower(scene, .55, -1.85); wt.panel(1);
  const FLOOR = { drop: -.78, lHip: [-1.45, .65, 0], rHip: [-1.45, -.65, 0], lKn: [2.1, 0, 0], rKn: [2.1, 0, 0] };
  const mum = person(scene, MUM, [-.86, 0, -1.42], .4, SIT);
  const dad = person(scene, DAD, [-.38, 0, -.2], .55, FLOOR);
  const kid = person(scene, KID, [.3, 0, -.2], -.65, FLOOR);
  S.toyBlocks(scene, -.02, .12);
  return {
    scene, camera: cam,
    update(t, T) {
      const laugh = Math.sin(T * 2.2) > -.1;
      mum.setPose({ ...SIT, spine: [.12, 0, 0], head: [0, 0, Math.sin(T * 1.7) * .08], lSh: [-.35, 0, .2], rSh: [-.35, 0, -.2], lEl: [-.9, 0, 0], rEl: [-.9, 0, 0] });
      dad.setPose({ ...FLOOR, spine: [.14, 0, 0], head: [.08, 0, Math.sin(T * 2) * .07] });
      reach(dad, 'l', V(-.06 + Math.sin(T * 2.6) * .04, .26 + Math.max(0, Math.sin(T * 2.6)) * .14, .1));
      reach(dad, 'r', V(-.3, .2, .08));
      kid.setPose({ ...FLOOR, head: [-.1, 0, Math.sin(T * 3) * .12], lSh: [0, 0, 2.2 + Math.sin(T * 7) * .25], rSh: [0, 0, -2.2 - Math.sin(T * 7) * .25], lEl: [0, 0, .5], rEl: [0, 0, -.5] });
      mum.face(laugh ? 'laugh' : 'happy', T); dad.face(laugh ? 'happy' : 'laugh', T + 1); kid.face('laugh', T);
      shot(t, T, cam);
    },
  };
}
const sFamily = (a) => family(a, (t, T, cam) => {
  const k = smooth(t / 5);
  aim(cam, [lerp(-.35, .15, k), 1.3, lerp(4.5, 4.1, k)], [-.18, .72, -.8], T, .7);
});
const sFamilyWide = (a) => family(a, (t, T, cam) => {
  const k = easeInOut(t / 5.5);
  shiftUp(cam, -60);
  aim(cam, [lerp(.2, .1, k), lerp(1.25, 1.55, k), lerp(3.9, 5.7, k)], [lerp(.05, -.08, k), .82, -1], T, .5);
});

function sHero({ env }) {
  const scene = homeScene(env), cam = camera(34), wt = tower(scene);
  return {
    scene, camera: cam,
    update(t) {
      const k = easeOut(t / 4.6);
      wt.panel(1); wt.sweep(lerp(-.4, 1.4, range(t, 1, 3.4)));
      shiftUp(cam, -110);
      aim(cam, [lerp(-.5, 0, k), 1.25, lerp(8.4, 7.5, k)], [0, 1.0, 0]);
    },
  };
}

function sEnd({ env }) {
  const scene = homeScene(env), cam = camera(34), wt = tower(scene);
  return {
    scene, camera: cam,
    update() {
      wt.panel(1);
      shiftUp(cam, 420);
      aim(cam, [0, 1.0, 7.6], [0, 1.0, 0]);
    },
  };
}

export const SHOTS = [
  [0, 3.0, sWide], [3.0, 5.5, sArrive], [5.5, 8.0, sFace],
  [8.0, 11.0, sWait], [11.0, 13.5, sClock], [13.5, 16.0, sBaskets], [16.0, 18.0, sDive],
  [18.0, 22.0, sReveal], [22.0, 25.6, sName],
  [25.6, 28.6, sDrum('washer')], [28.6, 30.9, sDrum('dryer')], [30.9, 35.0, sTower], [35.0, 39.5, sLoad],
  [39.5, 44.5, sFamily], [44.5, 50.0, sFamilyWide],
  [50.0, 54.6, sHero], [54.6, 60.0, sEnd],
].map(([start, end, build]) => ({ start, end, build }));
