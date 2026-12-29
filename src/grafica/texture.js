/* Texture dipinte su canvas e memoria condivisa di ciò che costa creare. */

import { caso } from '../nucleo/matematica.js';
import { THREE } from './three.js';

export function dipingi(w, h, f, rep) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  f(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.g = g;
  return t;
}

export const grana = (g, w, h, n, a) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${caso() < 0.5 ? '0,0,0' : '255,240,200'},${caso() * a})`;
    g.fillRect(caso() * w, caso() * h, 1 + caso() * 2, 1 + caso() * 2);
  }
};

const memoria = new Map();
/** Crea una risorsa una volta sola e poi la riusa (texture, materiali, geometrie). */
export function condiviso(chiave, crea) {
  if (!memoria.has(chiave)) memoria.set(chiave, crea());
  return memoria.get(chiave);
}
