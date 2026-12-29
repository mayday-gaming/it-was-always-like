/* Porta a pannelli e targa della realtà. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera } from '../grafica/forme.js';
import { LEGNO, LEGNO_T, materiale, NERO, NOCE, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { testi } from '../lingue/lingua.js';
import { caso, PI } from '../nucleo/matematica.js';

const texturePorta = () =>
  dipingi(512, 1024, (g, w, h) => {
    g.fillStyle = '#6a3e24';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = caso() * w;
      g.strokeStyle = caso() < 0.7 ? '#2a1408' : '#8c5a36';
      g.globalAlpha = 0.06 + caso() * 0.2;
      g.lineWidth = 0.8 + caso() * 2.4;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + caso() * 22 - 11, h * 0.3, x + caso() * 22 - 11, h * 0.7, x + caso() * 10 - 5, h);
      g.stroke();
    }
    g.globalAlpha = 1;
    /* mani, scarpe e unghie di anni */
    const sm = (x, y, q, c) => {
      const G = g.createRadialGradient(x, y, 0, x, y, q);
      G.addColorStop(0, c);
      G.addColorStop(1, 'rgba(12,6,2,0)');
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    };
    sm(455, 530, 130, 'rgba(12,6,2,.6)');
    sm(256, 1010, 300, 'rgba(12,6,2,.5)');
    sm(60, 1000, 170, 'rgba(12,6,2,.4)');
    for (let i = 0; i < 16; i++) {
      const x = 395 + caso() * 90,
        y = 570 + caso() * 90;
      g.strokeStyle = `rgba(196,150,104,${0.14 + caso() * 0.3})`;
      g.lineWidth = 0.8 + caso() * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x - 6 + caso() * 8, y + 30, x - 10 + caso() * 18, y + 50 + caso() * 60);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = 'rgba(200,160,116,.13)';
      g.lineWidth = 1;
      const x = caso() * w,
        y = h - caso() * 150;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + caso() * 50 - 25, y + caso() * 14 - 7);
      g.stroke();
    }
    grana(g, w, h, 5000, 0.1);
  });

export function porta(p) {
  const g = gruppo(p),
    st = gruppo(g),
    bev = condiviso('bev', () => new THREE.MeshStandardMaterial({ map: LEGNO_T, roughness: 0.42 }));
  /* stipiti sagomati, architrave con cornice, soglia consumata */
  for (const x of [-0.56, 0.56]) {
    scatola(st, 0.115, 2.2, 0.12, x, 1.1, 0.0, NOCE);
    for (const [o, q] of [
      [-0.036, 0.011],
      [0, 0.016],
      [0.036, 0.011],
    ])
      cilindro(st, q, q, 1.98, x + o, 1.2, 0.06, NOCE, 10);
    scatola(st, 0.13, 0.2, 0.15, x, 0.1, 0.0, NOCE);
    scatola(st, 0.1, 0.012, 0.012, x, 0.16, 0.078, LEGNO, false);
  }
  scatola(st, 1.23, 0.1, 0.13, 0, 2.2, 0, NOCE);
  for (const [y, w, d, h] of [
    [2.255, 1.27, 0.17, 0.022],
    [2.278, 1.32, 0.21, 0.024],
    [2.3, 1.28, 0.18, 0.02],
  ])
    scatola(st, w, h, d, 0, y, 0, NOCE);
  for (let i = -7; i < 8; i++) scatola(st, 0.034, 0.03, 0.02, i * 0.078, 2.228, 0.074, LEGNO, false);
  scatola(st, 1.02, 0.018, 0.2, 0, 0.009, -0.02, materiale(0x4a3626, 0.6));
  fondi(st);
  const v = gruppo(g, -0.51, 0, -0.02),
    lv = gruppo(v),
    leaf = condiviso('porta', () => new THREE.MeshStandardMaterial({ map: texturePorta(), roughness: 0.46 }));
  scatola(lv, 1.02, 2.15, 0.045, 0.51, 1.078, 0, leaf);
  /* specchiature bugnate */
  for (const [y, h] of [
    [0.5, 0.62],
    [1.03, 0.2],
    [1.6, 0.78],
  ])
    for (const x of [0.285, 0.735]) {
      const w = 0.35;
      for (const [o, q, z] of [
        [0, 0.013, 0.026],
        [0.02, 0.008, 0.024],
      ]) {
        const a = w / 2 - o,
          b = h / 2 - o;
        for (const e of [-1, 1]) {
          cilindro(lv, q, q, 2 * b, x + e * a, y, z, NOCE, 8);
          const t = cilindro(lv, q, q, 2 * a, x, y + e * b, z, NOCE, 8);
          t.rotation.z = PI / 2;
          for (const f of [-1, 1]) sfera(lv, q, x + e * a, y + f * b, z, NOCE);
        }
      }
      aggiungi(lv, morbida(w - 0.075, h - 0.075, 0.026, 0.012, 0, [4, 4, 2]), bev, x, y, 0.026);
    }
  /* cerniere, spioncino, zoccolo d'ottone */
  for (const y of [0.28, 1.08, 1.88]) {
    cilindro(lv, 0.011, 0.011, 0.1, 0.004, y, 0.03, OTTONE, 10);
    sfera(lv, 0.012, 0.004, y + 0.054, 0.03, OTTONE);
    sfera(lv, 0.012, 0.004, y - 0.054, 0.03, OTTONE);
  }
  const oc = cilindro(lv, 0.018, 0.018, 0.014, 0.51, 1.6, 0.03, OTTONE, 18);
  oc.rotation.x = PI / 2;
  const ov = cilindro(lv, 0.009, 0.009, 0.016, 0.51, 1.6, 0.031, NERO, 14);
  ov.rotation.x = PI / 2;
  scatola(lv, 0.96, 0.13, 0.004, 0.51, 0.085, 0.0245, materiale(0x8d6a34, 0.45, { metalness: 0.6 }), false);
  fondi(lv);
  /* maniglia: piastra lunga, leva curva, buco della serratura */
  const k = gruppo(v, 0.93, 1.03, 0.026);
  aggiungi(
    k,
    morbida(
      0.052,
      0.27,
      0.01,
      0.004,
      (q) => {
        if (Math.abs(q.y) > 0.1) q.x *= 1 - 0.5 * ((Math.abs(q.y) - 0.1) / 0.035) ** 2 * 0.6;
      },
      [4, 14, 2],
    ),
    OTTONE,
    0,
    -0.02,
    0,
  );
  for (const y of [0.095, -0.135]) {
    const c = sfera(k, 0.006, 0, y, 0.006, OTTONE);
    c.scale.z = 0.5;
  }
  const ro = cilindro(k, 0.021, 0.024, 0.014, 0, 0.045, 0.01, OTTONE, 20);
  ro.rotation.x = PI / 2;
  const nk = cilindro(k, 0.0105, 0.0105, 0.05, 0, 0.045, 0.034, OTTONE, 12);
  nk.rotation.x = PI / 2;
  cordone(
    k,
    [
      [0, 0.045, 0.058],
      [-0.03, 0.047, 0.062],
      [-0.07, 0.043, 0.06],
      [-0.1, 0.04, 0.055],
      [-0.122, 0.047, 0.052],
    ],
    0.0095,
    OTTONE,
    false,
  );
  sfera(k, 0.013, -0.125, 0.049, 0.052, OTTONE);
  sfera(k, 0.0125, 0, 0.045, 0.058, OTTONE);
  const bu = cilindro(k, 0.0062, 0.0062, 0.004, 0, -0.075, 0.0055, NERO, 12);
  bu.rotation.x = PI / 2;
  scatola(k, 0.006, 0.02, 0.004, 0, -0.088, 0.0055, NERO, false);
  return { telaio: g, anta: v, maniglia: k };
}

/** Una targa per ogni scritta, dipinta una volta sola. */
export const textureTarga = (n, flip = 0, txt = testi.realta(n)) =>
  condiviso(`targa-${flip}-${txt}`, () => dipingiTarga(flip, txt));

function dipingiTarga(flip, txt) {
  return dipingi(512, 160, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, '#e8c57a');
    q.addColorStop(0.5, '#c0913f');
    q.addColorStop(1, '#dcb566');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a3d12';
    g.lineWidth = 5;
    g.strokeRect(12, 12, w - 24, h - 24);
    if (flip) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    g.fillStyle = '#2b1b06';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '92px Oranienbaum,Georgia,serif';
    g.fillText(txt, w / 2, h / 2 + 4);
  });
}

export function montaPorte(stanza) {
  const F = stanza.pareteFondo;
  stanza.portaFondo = porta(F);
  stanza.portaIngresso = porta(stanza.pareteIngresso);
  stanza.targa = scatola(
    F,
    0.98,
    0.31,
    0.025,
    0,
    2.48,
    0.02,
    [
      OTTONE,
      OTTONE,
      OTTONE,
      OTTONE,
      new THREE.MeshStandardMaterial({ map: textureTarga(stanza.livello), roughness: 0.45 }),
      OTTONE,
    ],
    false,
  );
}
