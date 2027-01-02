// LG WashTower WT2520NHEGR: a box at the real proportions, skinned with LG's own photos (refs/, not committed).
// Nothing on the product is redrawn: front, doors, panel, sides and drums are all crops of those photos.
import * as THREE from 'three';

export const W = 0.70, H = 1.89, D = 0.71;
// pixel rectangles inside each 2010x1334 LG photo: [x, y, width, height]
const FRONT = [783, 55, 447, 1216];          // closed front, cabinet only (no feet)
const OPEN = [783, 55, 447, 1216];           // same cabinet in the open-door photo
const SIDE = [908, 56, 417, 1207];           // right side panel
const PANEL = [425, 569, 1160, 169];         // lit control panel strip (panel-on photo)
const DOORS = { washer: { cy: 874 }, dryer: { cy: 260 } };
const DOOR_CX = 223.5, DOOR_R = 196;         // in front-crop pixels
const M = W / FRONT[2];                      // metres per front pixel

const load = (name) => new Promise((ok, no) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => no(new Error(`missing ../refs/${name}.jpg (run refs/fetch.sh)`));
  im.src = `../refs/${name}.jpg`;
});

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const crop = (im, [x, y, w, h]) => canvasTex(w, h, g => g.drawImage(im, x, y, w, h, 0, 0, w, h));
const basic = (map, extra) => new THREE.MeshBasicMaterial({ map, ...extra });

let TEX;
export async function loadProduct() {
  const [front, open, side, panel] = await Promise.all(
    ['nhegr-01-front-lightoff', 'nhegr-03-frontopen', 'nhegr-08-side', 'nhegr-11-panelon'].map(load));
  // drum opening: right half of the open-door photo, mirrored over the half the open door hides
  const drum = (cy) => canvasTex(DOOR_R * 2, DOOR_R * 2, g => {
    const half = () => g.drawImage(open, OPEN[0] + DOOR_CX, OPEN[1] + cy - DOOR_R, DOOR_R, DOOR_R * 2, DOOR_R, 0, DOOR_R, DOOR_R * 2);
    half();
    g.save(); g.translate(DOOR_R * 2, 0); g.scale(-1, 1); half(); g.restore();
  });
  const doorFace = (cy) => canvasTex(DOOR_R * 2, DOOR_R * 2, g =>
    g.drawImage(front, FRONT[0] + DOOR_CX - DOOR_R, FRONT[1] + cy - DOOR_R, DOOR_R * 2, DOOR_R * 2, 0, 0, DOOR_R * 2, DOOR_R * 2));
  TEX = {
    front: crop(front, FRONT), side: crop(side, SIDE), panel: crop(panel, PANEL),
    drum: { washer: drum(DOORS.washer.cy), dryer: drum(DOORS.dryer.cy) },
    door: { washer: doorFace(DOORS.washer.cy), dryer: doorFace(DOORS.dryer.cy) },
  };
}

const yOf = (cy) => H - cy * M;              // front pixel row -> metres above floor
export const doorY = (k) => yOf(DOORS[k].cy);
export const PANEL_Y = yOf((569 - 569) + 528 + 34);

// origin: floor, centre of the front face; +z faces the viewer
export function makeWashTower() {
  const g = new THREE.Group();
  const dark = new THREE.MeshBasicMaterial({ color: 0x0b0b0c });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W - 0.002, H - 0.002, D), dark);
  body.position.set(0, H / 2, -D / 2 - 0.001); body.castShadow = true; g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), basic(TEX.front));
  face.position.y = H / 2; g.add(face);
  for (const s of [1, -1]) {
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(D, H), basic(TEX.side));
    sm.rotation.y = s * Math.PI / 2; sm.position.set(s * W / 2, H / 2, -D / 2);
    if (s < 0) sm.scale.x = -1, sm.material.side = THREE.DoubleSide;
    g.add(sm);
  }
  for (const x of [-0.29, 0.29]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.02, 20), dark);
    foot.position.set(x, -0.008, -0.05); g.add(foot);
  }
  const r = DOOR_R * M, doors = {};
  const rim = new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.25, metalness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x9aa6ad, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  for (const k of ['washer', 'dryer']) {
    const cy = doorY(k);
    const drum = new THREE.Mesh(new THREE.CircleGeometry(r - 0.001, 96), basic(TEX.drum[k]));
    drum.position.set(0, cy, 0.002); drum.visible = false; g.add(drum);
    const hinge = new THREE.Group(); hinge.position.set(-r, cy, 0.004); g.add(hinge);
    const door = new THREE.Group(); door.position.x = r; hinge.add(door);
    const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.001, 0.045, 96, 1, true), rim);
    side.rotation.x = Math.PI / 2; side.position.z = 0.022; side.castShadow = true; door.add(side);
    const front = new THREE.Mesh(new THREE.CircleGeometry(r, 96), basic(TEX.door[k]));
    front.position.z = 0.045; door.add(front);
    // inside of the door: black frame and clear bowl, seen only when open
    const inner = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, 96), new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.4, side: THREE.BackSide }));
    door.add(inner);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.73, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass);
    bowl.rotation.x = -Math.PI / 2; bowl.scale.y = 0.45; door.add(bowl);
    doors[k] = { hinge, drum };
  }
  // lit panel, faded in over the photo's own panel strip (same crop region, same proportions)
  const ph = PANEL[3] * (W / PANEL[2]);
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.995, ph), basic(TEX.panel, { transparent: true, opacity: 0, depthWrite: false }));
  lit.position.set(0, PANEL_Y, 0.001); g.add(lit);
  // light sweep for the reveal
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: -1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float k; varying vec2 vUv; void main(){ float d=(vUv.x*0.6+vUv.y*0.4)-k; gl_FragColor=vec4(vec3(1.0),0.16*exp(-d*d*90.0)); }',
  }));
  sweep.position.set(0, H / 2, 0.0512); g.add(sweep);

  return {
    group: g,
    // open: 0 shut .. 1 wide open
    set(k, open) {
      doors[k].hinge.rotation.y = -1.95 * open;
      doors[k].drum.visible = open > 0.001;
    },
    panel(on) { lit.material.opacity = on; },
    sweep(k) { sweep.material.uniforms.k.value = k; },
  };
}
