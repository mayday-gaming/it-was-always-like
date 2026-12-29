/* Scatta fotografie di scene montate apposta e le restituisce come canvas. */

import { caso, limita } from '../nucleo/matematica.js';
import { renderer } from './renderer.js';
import { THREE } from './three.js';

/* dorsi: titoli dorati in un'unica texture */
/* scatta una foto di una scena montata apposta e la restituisce come canvas */
export function scatta(w, h, fov, pos, mira, monta, fondo, luce = 1.15) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(fondo);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x54483a, 0.5));
  const k = new THREE.DirectionalLight(0xffffff, luce);
  k.position.set(-1.3, 1.9, 2);
  sc.add(k);
  const c = new THREE.PerspectiveCamera(fov, w / h, 0.05, 20);
  c.position.set(...pos);
  c.lookAt(...mira);
  c.updateMatrixWorld();
  monta(sc, c);
  sc.updateMatrixWorld(true);
  const t = new THREE.WebGLRenderTarget(w, h);
  t.texture.encoding = THREE.sRGBEncoding;
  const a = renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate = false;
  renderer.setRenderTarget(t);
  renderer.render(sc, c);
  const d = new Uint8Array(w * h * 4);
  try {
    renderer.readRenderTargetPixels(t, 0, 0, w, h, d);
  } catch {
    /* senza lettura dei pixel la foto resta nera */
  }
  renderer.setRenderTarget(null);
  renderer.shadowMap.needsUpdate = a;
  t.dispose();
  sc.traverse((o) => o.geometry && !o.geometry.userData.fisso && o.geometry.dispose());
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true }),
    I = g.createImageData(w, h);
  for (let y = 0; y < h; y++) I.data.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  for (let i = 3; i < I.data.length; i += 4) I.data[i] = 255;
  g.putImageData(I, 0, 0);
  return cv;
}

/* viraggio seppia, con grana e alte luci bruciate */
export function seppia(cv, ch = 1.12) {
  const g = cv.getContext('2d', { willReadFrequently: true }),
    I = g.getImageData(0, 0, cv.width, cv.height),
    d = I.data;
  for (let i = 0; i < d.length; i += 4) {
    let l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    l = limita((l - 0.42) * ch + 0.46 + (caso() - 0.5) * 0.07, 0, 1);
    d[i] = 34 + l * 198;
    d[i + 1] = 23 + l * 186;
    d[i + 2] = 13 + l * 146;
  }
  g.putImageData(I, 0, 0);
  return cv;
}
