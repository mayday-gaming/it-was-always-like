/* Texture dipinte su canvas e memoria condivisa di ciò che costa creare. */

import { schermoTattile } from '../nucleo/dom.js';
import { caso } from '../nucleo/matematica.js';
import { THREE } from './three.js';

/* I telefoni hanno poca memoria per i canvas: quelli grandi si dipingono più piccoli, con lo stesso disegno. */
const GRANDE = 1e6;
const RIDUZIONE = 0.7;

/** Ogni texture dipinta, con quello che serve per rifarla se il telefono la svuota. */
const dipinti = new Set();

/** `f(g, w, h)` disegna sempre in coordinate piene, qualunque sia la misura vera del canvas. */
export function dipingi(w, h, f, rep) {
  const scala = schermoTattile && w * h >= GRANDE ? RIDUZIONE : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(w * scala);
  c.height = Math.round(h * scala);
  /* in memoria normale, non sulla scheda grafica: lì potrebbe sparire quando si cambia app */
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scala = scala;
  const disegna = () => {
    g.setTransform(scala, 0, 0, scala, 0, 0);
    f(g, w, h);
  };
  disegna();
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = schermoTattile ? 4 : 8;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.g = g;
  if (!vuoto(g)) {
    const dipinto = { t, g, disegna };
    dipinti.add(dipinto);
    t.addEventListener('dispose', () => dipinti.delete(dipinto));
  }
  return t;
}

/** Un canvas svuotato dal sistema è trasparente ovunque: bastano pochi punti per accorgersene. */
function vuoto(g) {
  const { width, height } = g.canvas;
  for (const [x, y] of PUNTI) if (g.getImageData((x * width) | 0, (y * height) | 0, 1, 1).data[3]) return false;
  return true;
}
const PUNTI = [
  [0.5, 0.5],
  [0.13, 0.17],
  [0.81, 0.29],
  [0.31, 0.77],
  [0.67, 0.88],
];

/** Ridipinge le texture rimaste vuote. `t.compagne` sono quelle disegnate dalla stessa funzione. */
export function ridipingiVuote() {
  for (const { t, g, disegna } of dipinti) {
    if (!vuoto(g)) continue;
    disegna();
    for (const texture of [t, ...(t.compagne ?? [])]) texture.needsUpdate = true;
  }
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
