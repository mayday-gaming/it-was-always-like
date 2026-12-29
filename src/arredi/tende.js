/* Tende di velluto con cordoni e mantovana. */

import { aggiungi, cilindro, cordone, scatola, sfera, tornito } from '../grafica/forme.js';
import { LEGNO, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { textureVelluto } from '../grafica/tessuti.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, PI } from '../nucleo/matematica.js';

/* tende di velluto fino a terra, raccolte dai cordoni, con mantovana e frange */
export function tende(p) {
  const ve = condiviso(
      'vtenda',
      () =>
        new THREE.MeshStandardMaterial({
          map: textureVelluto('#5a1512', 'rgba(176,72,58,', 'rgba(14,2,2,'),
          roughness: 0.94,
          side: 2,
        }),
    ),
    or = materiale(0x9a7636, 0.75, { metalness: 0.25 }),
    frT = condiviso(
      'frangiaO',
      () =>
        new THREE.MeshStandardMaterial({
          map: dipingi(
            512,
            64,
            (g, w, h) => {
              g.clearRect(0, 0, w, h);
              g.fillStyle = '#8f6c2e';
              g.fillRect(0, 0, w, 15);
              for (let x = 0; x < w; x += 8) {
                g.fillStyle = '#5c4318';
                g.fillRect(x, 3, 3, 9);
              }
              for (let x = 2; x < w; x += 5) {
                g.strokeStyle = ['#a37d38', '#7f5f28', '#b48d46'][x % 3];
                g.lineWidth = 3;
                g.beginPath();
                g.moveTo(x, 13);
                g.lineTo(x + caso() * 4 - 2, 46 + caso() * 17);
                g.stroke();
              }
            },
            true,
          ),
          transparent: true,
          alphaTest: 0.4,
          roughness: 0.9,
          side: 2,
        }),
    );
  /* sagoma: larghezza e centro cambiano con l'altezza; al cordone tutto si stringe */
  const yT = 2.5,
    yC = 1.16,
    sag = (y, s) => {
      const giu = y < yC,
        t = giu ? (yC - y) / (yC - 0.02) : (y - yC) / (yT - yC),
        e = Math.pow(t, giu ? 0.55 : 0.8);
      return { l: giu ? 0.17 + 0.2 * e : 0.17 + 0.5 * e, c: s * (giu ? 0.86 - 0.03 * e : 0.86 - 0.3 * e), e };
    };
  for (const s of [-1, 1]) {
    const nx = 110,
      ny = 64,
      G = new THREE.PlaneGeometry(1, 1, nx, ny),
      a = G.attributes.position,
      uv = G.attributes.uv;
    for (let i = 0; i < a.count; i++) {
      const u = a.getX(i) + 0.5,
        y = 0.02 + (a.getY(i) + 0.5) * (yT - 0.02),
        q = sag(y, s),
        b = u * 2 - 1,
        f = 9,
        am = (0.014 + 0.03 * q.e) * (1 + 0.25 * Math.sin(u * 31));
      const pi = Math.sin(u * f * 2 * PI + 0.7 * Math.sin(y * 1.9 + u * 4)),
        x = q.c + b * q.l * 0.5 + 0.006 * Math.sin(y * 7 + u * 9),
        z =
          0.165 +
          am * pi +
          0.018 * Math.cos(u * PI * 3) * q.e -
          (y < yC + 0.1 && y > yC - 0.1 ? 0.02 * Math.cos(((y - yC) * PI) / 0.2) * 0 : 0);
      /* sopra il cordone la stoffa ricade un poco */
      const ca = 0.045 * gauss(y, yC + 0.13, 0.09) * Math.cos(b * 1.5);
      a.setXYZ(i, x, y, z + ca + (1 - q.e) * 0.02 * Math.cos(b * 1.4));
      uv.setXY(i, u * 2.4, y * 1.3);
    }
    G.computeVertexNormals();
    aggiungi(p, G, ve);
    /* orlo pesante a terra */
    const or0 = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40,
        q = sag(0.03, s);
      or0.push([
        q.c + (u * 2 - 1) * q.l * 0.5,
        0.03,
        0.165 + 0.044 * Math.sin(u * 18 * PI + 0.7 * Math.sin(0.06 + u * 4)) + 0.018 * Math.cos(u * PI * 3),
      ]);
    }
    cordone(p, or0, 0.007, or, false);
    /* cordone con le nappe */
    const cx = s * 0.86,
      an = [];
    for (let i = 0; i <= 22; i++) {
      const t = (i / 22) * 2 * PI;
      an.push([
        cx + Math.cos(t) * 0.105,
        yC + 0.02 * Math.sin(t * 2) - 0.018 * Math.sin(t),
        0.175 + Math.sin(t) * 0.064,
      ]);
    }
    cordone(p, an, 0.0105, or, false);
    cordone(
      p,
      an.map((e) => [e[0], e[1] + 0.019, e[2]]),
      0.0085,
      or,
      false,
    );
    sfera(p, 0.026, s * 0.985, yC + 0.03, 0.07, OTTONE);
    cilindro(p, 0.007, 0.007, 0.07, s * 0.985, yC + 0.03, 0.035, OTTONE, 8).rotation.x = PI / 2;
    for (const [dx, l] of [
      [-0.018, 0.0],
      [0.022, 0.05],
    ]) {
      const X = cx - s * 0.05 + dx,
        Y = yC - 0.03 - l;
      cordone(
        p,
        [
          [X, yC - 0.005, 0.24],
          [X + 0.004, Y - 0.05, 0.246],
          [X, Y - 0.09, 0.246],
        ],
        0.0042,
        or,
        false,
      );
      sfera(p, 0.0165, X, Y - 0.1, 0.246, or);
      aggiungi(
        p,
        tornito(
          [
            [0.011, -0.0],
            [0.016, -0.012],
            [0.021, -0.05],
            [0.024, -0.095],
            [0.001, -0.093],
          ],
          16,
        ),
        or,
        X,
        Y - 0.108,
        0.246,
      );
    }
  }
  /* mantovana di legno e festone di velluto */
  for (const [y, W0, d, h] of [
    [2.61, 1.98, 0.27, 0.03],
    [2.585, 1.92, 0.245, 0.024],
    [2.545, 1.88, 0.225, 0.06],
  ])
    scatola(p, W0, h, d, 0, y, d / 2, NOCE);
  for (const e of [-1, 1]) scatola(p, 0.03, 0.13, 0.2, e * 0.925, 2.5, 0.1, NOCE);
  for (let i = -11; i < 12; i++) sfera(p, 0.0095, i * 0.08, 2.545, 0.229, LEGNO);
  const N0 = 5,
    lar = 1.84 / N0;
  for (let k = 0; k < N0; k++) {
    const G = new THREE.PlaneGeometry(1, 1, 26, 14),
      a = G.attributes.position,
      uv = G.attributes.uv,
      cx = (k - (N0 - 1) / 2) * lar;
    for (let i = 0; i < a.count; i++) {
      const b = a.getX(i) * 2,
        t = 0.5 - a.getY(i),
        lu = 0.15 + 0.1 * (1 - b * b);
      a.setXYZ(
        i,
        cx + b * lar * 0.5,
        2.535 - t * lu,
        0.222 +
          0.03 * (1 - b * b) * Math.sin(t * PI * 0.9) +
          0.007 * Math.sin(t * (1.6 - 0.6 * b * b) * 22) * (1 - b * b * 0.6),
      );
      uv.setXY(i, b * 0.5 + k, t * 0.5);
    }
    G.computeVertexNormals();
    aggiungi(p, G, ve);
    const F = new THREE.PlaneGeometry(1, 1, 20, 1),
      v = F.attributes.position,
      fu = F.attributes.uv;
    for (let i = 0; i < v.count; i++) {
      const b = v.getX(i) * 2,
        lu = 0.15 + 0.1 * (1 - b * b);
      v.setXYZ(i, cx + b * lar * 0.5, 2.54 - lu - (v.getY(i) < 0 ? 0.052 : 0), 0.226 + 0.03 * (1 - b * b) * 0.31);
      fu.setX(i, fu.getX(i) * 1.6);
    }
    F.computeVertexNormals();
    aggiungi(p, F, frT, 0, 0, 0, false);
  }
  for (let k = 1; k < N0; k++) {
    const X = (k - N0 / 2) * lar;
    aggiungi(
      p,
      tornito(
        [
          [0.018, 0],
          [0.026, -0.02],
          [0.02, -0.06],
          [0.034, -0.17],
          [0.038, -0.22],
          [0.002, -0.215],
        ],
        16,
      ),
      ve,
      X,
      2.535,
      0.222,
    ).scale.z = 0.55;
    sfera(p, 0.017, X, 2.525, 0.24, OTTONE);
  }
  fondi(p);
}
