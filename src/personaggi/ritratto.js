/* Il quadro è una fotografia del modello 3D. */

import { disegnaSu } from '../grafica/renderer.js';
import { dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';
import { signora } from './signora.js';

/* il quadro è una fotografia di lei */
let studio = null;

/** Bersagli in uso, con l'ultima posa: vanno rifatti se la scheda grafica li perde. */
const pose = new Map();

export function posa(rt, mode, mira) {
  if (!studio) {
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffe6c0, 0x3a2414, 0.34));
    const k = new THREE.DirectionalLight(0xffdfae, 1.25);
    k.position.set(-1.1, 1.3, 1.5);
    sc.add(k);
    const f = new THREE.DirectionalLight(0x8a6a48, 0.3);
    f.position.set(1.4, 0.2, 0.8);
    sc.add(f);
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.4),
      new THREE.MeshBasicMaterial({
        map: dipingi(256, 256, (g, w, h) => {
          const q = g.createRadialGradient(95, 95, 10, 128, 128, 185);
          q.addColorStop(0, '#6b5b3c');
          q.addColorStop(1, '#150f09');
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          grana(g, w, h, 2500, 0.1);
        }),
      }),
    );
    bg.position.set(0, 1.5, -0.6);
    sc.add(bg);
    const cr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.88),
      new THREE.MeshBasicMaterial({
        map: dipingi(512, 680, (g, w, h) => {
          for (let i = 0; i < 150; i++) {
            g.strokeStyle = `rgba(18,10,4,${0.1 + caso() * 0.24})`;
            g.lineWidth = 0.7;
            let x = caso() * w,
              y = caso() * h;
            g.beginPath();
            g.moveTo(x, y);
            for (let k = 0; k < 7; k++) {
              x += (caso() - 0.5) * 34;
              y += (caso() - 0.35) * 34;
              g.lineTo(x, y);
            }
            g.stroke();
          }
          g.fillStyle = 'rgba(96,62,18,.13)';
          g.fillRect(0, 0, w, h);
          grana(g, w, h, 5000, 0.14);
        }),
        transparent: true,
      }),
    );
    sc.add(cr);
    const g = signora(sc, 0, 0, 0),
      c = new THREE.PerspectiveCamera(24, 0.75, 0.1, 9);
    c.position.set(0, 1.56, 1.42);
    c.lookAt(0, 1.505, 0);
    c.updateMatrixWorld();
    cr.position.set(0, 1.515, 0.28);
    cr.scale.setScalar(0.86);
    cr.lookAt(c.position);
    studio = { sc, g, c };
  }
  const { sc, g, c } = studio;
  g.visible = mode !== 'empty';
  if (mode !== 'empty' && mode !== 'back') g.volto(mode);
  g.rotation.y = mode === 'back' ? PI : 0;
  g.updateMatrixWorld(true);
  g.guarda(mira || c.position);
  disegnaSu(rt, sc, c);
  pose.set(rt, [mode, mira]);
}

export function rifaiIRitratti() {
  for (const [rt, [mode, mira]] of [...pose]) posa(rt, mode, mira);
}

export const nuovoBersaglio = () => {
  const t = new THREE.WebGLRenderTarget(420, 560);
  t.texture.encoding = THREE.sRGBEncoding;
  t.addEventListener('dispose', () => pose.delete(t));
  return t;
};

export const ritratto = (mode) => {
  const t = nuovoBersaglio();
  posa(t, mode || 'calma');
  return t.texture;
};
