/* Televisore Radiosera sul suo mobile. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera } from '../grafica/forme.js';
import { LEGNO, materiale, NERO, NOCE, NOCE_T, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { gradino, PI } from '../nucleo/matematica.js';

const textureGriglia = () =>
  dipingi(128, 256, (g, w, h) => {
    g.fillStyle = '#3a2f24';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5)
      for (let x = 0; x < w; x += 5) {
        g.fillStyle = (x + y) % 10 ? '#7a6846' : '#1a140e';
        g.fillRect(x, y, 3.6, 3.6);
      }
  });

function televisore(stanza, p) {
  const b = gruppo(p),
    ve = condiviso('piuma', () => new THREE.MeshStandardMaterial({ map: NOCE_T, roughness: 0.28 }));
  /* mobile basso con ante bombate e piedini a spillo */
  aggiungi(b, morbida(1.25, 0.42, 0.47, 0.025, 0, [6, 4, 4]), ve, 0, 0.345, 0);
  for (const x of [-0.52, 0.52])
    for (const z of [-0.17, 0.17]) {
      const c = cilindro(b, 0.018, 0.009, 0.15, x * 1.02, 0.07, z * 1.05, NOCE, 12);
      c.rotation.set(z * 0.7, 0, -x * 0.24);
      cilindro(b, 0.011, 0.011, 0.014, x * 1.045, 0.008, z * 1.1, OTTONE, 10);
    }
  for (const s of [-1, 1]) {
    aggiungi(
      b,
      morbida(
        0.575,
        0.34,
        0.022,
        0.009,
        (q) => {
          if (q.z > 0) q.z += 0.012 * (1 - (q.x / 0.29) ** 2);
        },
        [14, 4, 2],
      ),
      LEGNO,
      s * 0.298,
      0.345,
      0.238,
    );
    cilindro(b, 0.006, 0.006, 0.11, s * 0.05, 0.35, 0.274, OTTONE, 10);
    for (const y of [0.3, 0.4]) {
      const c = cilindro(b, 0.0045, 0.0045, 0.026, s * 0.05, y, 0.262, OTTONE, 8);
      c.rotation.x = PI / 2;
    }
  }
  scatola(b, 1.2, 0.006, 0.4, 0, 0.558, 0.01, LEGNO, false);
  /* apparecchio: impiallacciatura lucida, maschera avorio, vetro bombato */
  aggiungi(
    b,
    morbida(
      0.8,
      0.58,
      0.4,
      0.05,
      (q) => {
        if (q.z < -0.05) {
          q.x *= 1 - 0.12 * gradino(-0.05, -0.2, q.z);
          q.y *= 1 - 0.12 * gradino(-0.05, -0.2, q.z);
        }
      },
      [12, 10, 10],
    ),
    ve,
    0,
    0.86,
    0.0,
  );
  aggiungi(b, morbida(0.755, 0.535, 0.03, 0.014, 0, [8, 6, 2]), materiale(0x1b1512, 0.5), 0, 0.86, 0.196);
  aggiungi(b, morbida(0.56, 0.455, 0.028, 0.013, 0, [6, 6, 2]), materiale(0xb8ab8a, 0.55), -0.082, 0.865, 0.206);
  const buco = aggiungi(b, morbida(0.495, 0.39, 0.012, 0.005, 0, [4, 4, 1]), NERO, -0.082, 0.865, 0.2165);
  buco.castShadow = false;
  aggiungi(
    b,
    new THREE.PlaneGeometry(0.125, 0.2),
    condiviso('gri', () => new THREE.MeshStandardMaterial({ map: textureGriglia(), roughness: 0.9 })),
    0.29,
    0.735,
    0.213,
    false,
  );
  for (const [w, h, x, y] of [
    [0.14, 0.006, 0.29, 0.838],
    [0.14, 0.006, 0.29, 0.632],
    [0.006, 0.21, 0.223, 0.735],
    [0.006, 0.21, 0.357, 0.735],
  ])
    scatola(b, w, h, 0.006, x, y, 0.214, OTTONE, false);
  for (const [y, q] of [
    [1.04, 0.036],
    [0.935, 0.03],
  ]) {
    const o = cilindro(b, q, q, 0.012, 0.29, y, 0.216, materiale(0xb8ab8a, 0.5), 28);
    o.rotation.x = PI / 2;
    const k = cilindro(b, q * 0.62, q * 0.72, 0.03, 0.29, y, 0.236, materiale(0x18120e, 0.4), 20);
    k.rotation.x = PI / 2;
    scatola(b, 0.006, q * 1.1, 0.01, 0.29, y, 0.252, OTTONE, false).rotation.z = y > 1 ? 0.6 : -0.9;
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      scatola(
        b,
        0.0022,
        0.0055,
        0.002,
        0.29 + Math.sin(a) * q * 0.86,
        y + Math.cos(a) * q * 0.86,
        0.2225,
        NERO,
        false,
      ).rotation.z = -a;
    }
  }
  for (let i = 0; i < 4; i++)
    aggiungi(
      b,
      morbida(0.02, 0.012, 0.018, 0.003, 0, [1, 1, 1]),
      materiale(0xb8ab8a, 0.5),
      0.25 + i * 0.027,
      0.875,
      0.218,
    );
  const G = new THREE.PlaneGeometry(0.5, 0.395, 18, 16),
    a = G.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i) / 0.25,
      y = a.getY(i) / 0.1975;
    a.setXYZ(
      i,
      a.getX(i) * (1 - 0.035 * y * y),
      a.getY(i) * (1 - 0.045 * x * x),
      0.026 * (1 - x * x * 0.6 - y * y * 0.4) - 0.006,
    );
  }
  G.computeVertexNormals();
  /* antenna a baffo su un centrino */
  aggiungi(b, new THREE.CylinderGeometry(0.052, 0.062, 0.03, 24), materiale(0x18120e, 0.4), 0, 1.17, -0.02);
  for (const s of [-1, 1]) {
    cordone(
      b,
      [
        [s * 0.02, 1.185, -0.02],
        [s * 0.12, 1.33, -0.03],
        [s * 0.27, 1.55, -0.05],
      ],
      0.0032,
      OTTONE,
      false,
    );
    cilindro(b, 0.0055, 0.0055, 0.12, s * 0.05, 1.232, -0.024, OTTONE, 8).rotation.z = -s * 0.64;
    sfera(b, 0.008, s * 0.272, 1.553, -0.05, OTTONE);
  }
  fondi(b);
  stanza.schermo = aggiungi(
    p,
    G,
    condiviso(
      'spento',
      () =>
        new THREE.MeshStandardMaterial({
          map: dipingi(256, 200, (g, w, h) => {
            g.fillStyle = '#0b110f';
            g.fillRect(0, 0, w, h);
            let q = g.createRadialGradient(80, 60, 4, 90, 70, 150);
            q.addColorStop(0, 'rgba(120,140,120,.32)');
            q.addColorStop(1, 'rgba(120,140,120,0)');
            g.fillStyle = q;
            g.fillRect(0, 0, w, h);
            g.save();
            g.translate(176, 58);
            g.rotate(0.12);
            g.fillStyle = 'rgba(190,200,170,.16)';
            g.fillRect(-20, -24, 18, 46);
            g.fillRect(2, -24, 18, 46);
            g.restore();
            grana(g, w, h, 900, 0.12);
          }),
          roughness: 0.12,
        }),
    ),
    -0.082,
    0.865,
    0.224,
    false,
  );
  aggiungi(
    p,
    new THREE.PlaneGeometry(0.12, 0.024),
    condiviso(
      'marca',
      () =>
        new THREE.MeshStandardMaterial({
          map: dipingi(256, 52, (g, w, h) => {
            g.fillStyle = '#1b1512';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#caa45a';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.font = "38px 'Oranienbaum',Georgia,serif";
            g.fillText('Radiosera', w / 2, h / 2);
          }),
          roughness: 0.5,
        }),
    ),
    -0.082,
    0.612,
    0.2125,
    false,
  );
}

export function montaTelevisore(stanza) {
  televisore(stanza, (stanza.televisore = gruppo(stanza.pareteSinistra, 3.1, 0, 0.3)));
}
