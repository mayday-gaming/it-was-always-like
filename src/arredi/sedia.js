/* Sedie da pranzo. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera } from '../grafica/forme.js';
import { LEGNO, NOCE, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { gauss, PI } from '../nucleo/matematica.js';

const textureDamascoSedia = () =>
  dipingi(512, 512, (g, w, h) => {
    g.fillStyle = '#64201c';
    g.fillRect(0, 0, w, h);
    const fi = (x, y, k) => {
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      g.fillStyle = '#8f4a34';
      for (const s of [-1, 1]) {
        g.save();
        g.scale(s, 1);
        g.beginPath();
        g.moveTo(0, -62);
        g.bezierCurveTo(34, -40, 40, -4, 12, 18);
        g.bezierCurveTo(26, -8, 18, -30, 0, -40);
        g.fill();
        g.beginPath();
        g.moveTo(4, 24);
        g.bezierCurveTo(40, 20, 50, 50, 24, 66);
        g.bezierCurveTo(34, 46, 22, 36, 4, 36);
        g.fill();
        g.restore();
      }
      g.beginPath();
      g.ellipse(0, -8, 8, 20, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(0, 52, 6, 15, 0, 0, 7);
      g.fill();
      g.restore();
    };
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) fi(x * 128 + (y % 2) * 64, y * 128, 0.72);
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = 'rgba(20,4,2,.16)';
      g.fillRect(0, y, w, 1);
    }
    const G = g.createRadialGradient(256, 256, 20, 256, 256, 230);
    G.addColorStop(0, 'rgba(170,130,100,.34)');
    G.addColorStop(0.6, 'rgba(150,110,80,.12)');
    G.addColorStop(1, 'rgba(20,6,4,.35)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    grana(g, w, h, 7000, 0.12);
  });

function costruisciSedia(p, x, z, ry) {
  const g = gruppo(p, x, 0, z, ry),
    V = (a) =>
      new THREE.LatheGeometry(
        a.map((q) => new THREE.Vector2(...q)),
        14,
      );
  for (const s of [-1, 1]) {
    aggiungi(
      g,
      V([
        [0.011, 0],
        [0.015, 0.012],
        [0.012, 0.03],
        [0.015, 0.12],
        [0.019, 0.25],
        [0.022, 0.3],
        [0.015, 0.312],
        [0.024, 0.326],
        [0.015, 0.34],
        [0.023, 0.352],
        [0.023, 0.42],
      ]),
      NOCE,
      s * 0.185,
      0,
      0.18,
    );
    /* gamba posteriore e montante in un pezzo solo, piegato */
    cordone(
      g,
      [
        [s * 0.17, 0.0, -0.225],
        [s * 0.178, 0.2, -0.195],
        [s * 0.182, 0.44, -0.187],
        [s * 0.18, 0.62, -0.2],
        [s * 0.172, 0.82, -0.235],
        [s * 0.166, 0.985, -0.275],
      ],
      0.0165,
      NOCE,
      false,
    );
    sfera(g, 0.017, s * 0.166, 0.988, -0.276, NOCE);
  }
  scatola(g, 0.39, 0.055, 0.022, 0, 0.415, 0.186, NOCE);
  scatola(g, 0.36, 0.05, 0.02, 0, 0.415, -0.19, NOCE);
  for (const s of [-1, 1]) {
    scatola(g, 0.02, 0.055, 0.36, s * 0.19, 0.415, 0, NOCE);
    const t = cilindro(g, 0.009, 0.009, 0.38, s * 0.18, 0.17, -0.01, NOCE, 8);
    t.rotation.x = PI / 2;
  }
  const t = cilindro(g, 0.009, 0.009, 0.36, 0, 0.17, -0.01, NOCE, 8);
  t.rotation.z = PI / 2;
  aggiungi(
    g,
    morbida(
      0.43,
      0.07,
      0.42,
      0.03,
      (q) => {
        const e = Math.max(0, (1 - (q.x / 0.215) ** 2) * (1 - (q.z / 0.21) ** 2));
        if (q.y > 0) q.y += 0.022 * e - 0.014 * gauss(q.x, 0, 0.09) * gauss(q.z, -0.02, 0.09);
        if (q.z < -0.1) q.x *= 0.93;
      },
      [22, 5, 22],
    ),
    condiviso('damasco', () => new THREE.MeshStandardMaterial({ map: textureDamascoSedia(), roughness: 0.88 })),
    0,
    0.462,
    0,
  );
  for (let i = 0; i < 13; i++) {
    const c = sfera(g, 0.0052, -0.186 + i * 0.031, 0.446, 0.212, OTTONE);
    c.castShadow = false;
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const c = sfera(g, 0.0052, s * (0.213 - (i < 3 ? 0.009 : 0)), 0.446, -0.16 + i * 0.033, OTTONE);
      c.castShadow = false;
    }
  /* traverse curve, stecche e cimasa intagliata */
  const arc = (y, z0, w, q, b) => {
    const c = [];
    for (let i = 0; i <= 10; i++) {
      const u = (i / 10) * 2 - 1;
      c.push([u * w, y + (b || 0) * (1 - u * u), z0 - 0.028 * (1 - u * u)]);
    }
    return cordone(g, c, q, NOCE, false);
  };
  arc(0.6, -0.198, 0.178, 0.0115);
  arc(0.965, -0.27, 0.17, 0.021, 0.034);
  arc(0.925, -0.258, 0.17, 0.011, 0.026);
  for (let i = -2; i < 3; i++) {
    const u = i / 2.6,
      zb = -0.198 - 0.028 * (1 - u * u),
      zt = -0.258 - 0.028 * (1 - u * u),
      m = [u * 0.17, 0.77, (zb + zt) / 2 + 0.006];
    cordone(g, [[u * 0.165, 0.6, zb], m, [u * 0.165, 0.93 + 0.024 * (1 - u * u), zt]], i ? 0.0068 : 0.011, NOCE, false);
    if (!i) {
      const o = sfera(g, 0.03, 0, 0.775, m[2], LEGNO);
      o.scale.set(1, 1.55, 0.42);
    }
  }
  const f = gruppo(g, 0, 1.006, -0.3);
  sfera(f, 0.021, 0, 0, 0, NOCE).scale.z = 0.6;
  for (const s of [-1, 1]) {
    sfera(f, 0.015, s * 0.03, -0.004, 0.002, NOCE).scale.set(1.5, 0.75, 0.6);
    sfera(f, 0.011, s * 0.055, -0.01, 0.004, NOCE).scale.set(1.5, 0.7, 0.6);
  }
  return fondi(g);
}

export const sedia = (padre, x, z, ry) =>
  daPrefabbricato(gruppo(padre, x, 0, z, ry), 'sedia', (q) => costruisciSedia(q, 0, 0, 0));

export function montaSedie(stanza) {
  stanza.sediaDiLei = sedia(stanza.gruppo, -0.93, 0.7, PI);
  stanza.sediaLibera = sedia(stanza.gruppo, -0.93, -1.3, 0);
}
