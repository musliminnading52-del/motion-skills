import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SHOTS, CAPTIONS, OVERLAYS, DURATION, flash } from './shots.js';
import { loadProduct } from './product.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920);
renderer.toneMapping = THREE.NoToneMapping; // keeps the product photos at their true colours
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const built = new Map();
const $ = (id) => document.getElementById(id);

function renderAt(t) {
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end);
  if (i < 0) i = SHOTS.length - 1;
  if (!built.has(i)) built.set(i, SHOTS[i].build({ env }));
  const shot = built.get(i);
  shot.update(t - SHOTS[i].start, t);
  renderer.render(shot.scene, shot.camera);
  $('cap').textContent = CAPTIONS.find(([a, b]) => t >= a && t < b)?.[2] ?? '';
  for (const [a, b, id] of OVERLAYS) {
    const el = $(id), k = t >= a && t < b ? Math.min(1, (t - a) / 0.25 + (a === 0 ? 1 : 0)) : 0;
    el.style.opacity = k;
    el.style.transform = `translateY(${(1 - k) * 30}px)`;
  }
  $('flash').style.opacity = flash(t);
}

window.DURATION = DURATION;
window.ready = Promise.all([loadProduct(), document.fonts.load('80px Cap')]).then(() => { window.renderAt = renderAt; });
const at = new URLSearchParams(location.search).get('t');
if (at) window.ready.then(() => renderAt(Number(at)));
