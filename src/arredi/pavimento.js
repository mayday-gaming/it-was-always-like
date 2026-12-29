/* Parquet a spina di pesce e segni lasciati da anni di passi. */

import { lastra } from '../grafica/forme.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';
import { MEZZA_LARGHEZZA, MEZZA_PROFONDITA } from './misure.js';

/* spina di pesce: listelli 1x5, con rilievo e lucidità a parte */
function tessiParquet() {
  const n = 5,
    q = 1024 / (4 * n),
    bump = document.createElement('canvas'),
    ruv = document.createElement('canvas');
  for (const c of [bump, ruv]) c.width = c.height = 1024;
  const b = bump.getContext('2d', { willReadFrequently: true }),
    u = ruv.getContext('2d', { willReadFrequently: true });
  b.fillStyle = '#000';
  b.fillRect(0, 0, 1024, 1024);
  u.fillStyle = '#fff';
  u.fillRect(0, 0, 1024, 1024);
  const disegno = dipingi(
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = '#120804';
      g.fillRect(0, 0, w, h);
      const cs = ['#6e4426', '#7b4e2c', '#623b20', '#84552f', '#583319', '#74472a'];
      const asse = (x, y, o) => {
        const k = (((x % 20) + 20) % 20) * 7 + (((y % 20) + 20) % 20) * 13 + (o ? 5 : 0),
          col = cs[k % 6],
          L0 = n * q - 1.6,
          W0 = q - 1.6;
        let sd = k * 9301 + 77;
        const R1 = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
        const vene = [];
        for (let i = 0; i < 15; i++)
          vene.push([R1() * W0, R1() * 5 - 2.5, R1() < 0.7, 0.1 + R1() * 0.26, 0.6 + R1() * 1.5]);
        const nodo = R1() < 0.16 ? [L0 * (0.2 + R1() * 0.6), W0 * (0.3 + R1() * 0.4)] : null,
          gr = (130 + R1() * 70) | 0,
          lu = (90 + R1() * 90) | 0;
        for (const dx of [-1024, 0, 1024])
          for (const dy of [-1024, 0, 1024]) {
            const X = x * q + dx,
              Y = y * q + dy;
            if (X > 1024 + L0 || Y > 1024 + L0 || X < -L0 - q || Y < -L0 - q) continue;
            for (const [c, m] of [
              [g, 0],
              [b, 1],
              [u, 2],
            ]) {
              c.save();
              if (o) {
                c.translate(X + q, Y);
                c.rotate(PI / 2);
              } else c.translate(X, Y);
              c.translate(0.8, 0.8);
              c.beginPath();
              c.rect(0, 0, L0, W0);
              c.clip();
              if (m === 0) {
                c.fillStyle = col;
                c.fillRect(0, 0, L0, W0);
                for (const [y0, d, s0, a, l] of vene) {
                  c.strokeStyle = s0 ? `rgba(26,10,3,${a})` : `rgba(196,134,82,${a * 0.7})`;
                  c.lineWidth = l;
                  c.beginPath();
                  c.moveTo(0, y0);
                  c.bezierCurveTo(L0 * 0.3, y0 + d * 2, L0 * 0.7, y0 - d * 2, L0, y0 + d);
                  c.stroke();
                }
                if (nodo) {
                  for (let i = 5; i > 0; i--) {
                    c.strokeStyle = `rgba(24,8,2,${0.75 - i * 0.1})`;
                    c.lineWidth = 2;
                    c.beginPath();
                    c.ellipse(nodo[0], nodo[1], i * 3.4, i * 1.7, 0, 0, 7);
                    c.stroke();
                  }
                }
                const G = c.createLinearGradient(0, 0, 0, W0);
                G.addColorStop(0, 'rgba(255,210,160,.16)');
                G.addColorStop(0.16, 'rgba(0,0,0,0)');
                G.addColorStop(0.85, 'rgba(0,0,0,0)');
                G.addColorStop(1, 'rgba(0,0,0,.42)');
                c.fillStyle = G;
                c.fillRect(0, 0, L0, W0);
              } else if (m === 1) {
                c.fillStyle = `rgb(${gr},${gr},${gr})`;
                c.fillRect(0, 0, L0, W0);
                c.lineWidth = 3;
                c.strokeStyle = 'rgba(0,0,0,.55)';
                c.strokeRect(0, 0, L0, W0);
                for (const [y0, d] of vene) {
                  c.strokeStyle = 'rgba(0,0,0,.2)';
                  c.lineWidth = 1;
                  c.beginPath();
                  c.moveTo(0, y0);
                  c.lineTo(L0, y0 + d);
                  c.stroke();
                }
              } else {
                c.fillStyle = `rgb(${lu},${lu},${lu})`;
                c.fillRect(0, 0, L0, W0);
              }
              c.restore();
            }
          }
      };
      for (let y = 0; y < 4 * n; y++)
        for (let x = 0; x < 4 * n; x++) {
          const d = (((x - y) % (2 * n)) + 2 * n) % (2 * n);
          if (d === 0) asse(x, y, 0);
          if (d === 2 * n - 1) asse(x, y, 1);
        }
      grana(g, w, h, 9000, 0.1);
    },
    true,
  );
  const ripeti = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const [rilievo, lucidita] = [bump, ruv].map(ripeti);
  disegno.compagne = [rilievo, lucidita];
  return { disegno, rilievo, lucidita };
}

const parquet = tessiParquet();
const PARQUET = new THREE.MeshStandardMaterial({
  map: parquet.disegno,
  bumpMap: parquet.rilievo,
  bumpScale: 0.006,
  roughnessMap: parquet.lucidita,
  roughness: 0.85,
});

/* cinquant'anni di passi: il cammino tra le due porte, e qualcosa trascinato fuori dall'armadio */
const textureUsura = () =>
  dipingi(1024, 1536, (g, w, h) => {
    const X = (x) => ((x + 3) / 6) * w,
      Y = (z) => ((z + 4.5) / 9) * h,
      so = (x, z, q, c) => {
        const G = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), q);
        G.addColorStop(0, c);
        G.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
        g.fillStyle = G;
        g.fillRect(X(x) - q, Y(z) - q, 2 * q, 2 * q);
      };
    for (let i = 0; i < 46; i++) so(Math.sin(i * 0.5) * 0.32, -4.4 + i * 0.196, 95, 'rgba(196,158,112,.055)');
    for (let i = 0; i < 60; i++) {
      const e = i % 4,
        t = caso() * 2 - 1;
      so(
        e < 2 ? (e ? 2.85 : -2.85) : t * 3,
        e < 2 ? t * 4.5 : e > 2 ? 4.35 : -4.35,
        70 + caso() * 110,
        'rgba(8,4,2,.3)',
      );
    }
    for (let i = 0; i < 9; i++) {
      const x = caso() * 6 - 3,
        z = caso() * 9 - 4.5,
        q = 26 + caso() * 50;
      g.strokeStyle = 'rgba(14,6,2,.3)';
      g.lineWidth = 4 + caso() * 5;
      g.beginPath();
      g.ellipse(X(x), Y(z), q, q * (0.8 + caso() * 0.3), 0, 0, 7);
      g.stroke();
      so(x, z, q, 'rgba(14,6,2,.16)');
    }
    /* due solchi paralleli, dall'armadio verso la porta da cui sei entrato */
    for (const o of [-0.17, 0.17])
      for (let k = 0; k < 7; k++) {
        g.strokeStyle = `rgba(${k % 2 ? '206,164,116' : '10,4,1'},${0.05 + caso() * 0.13})`;
        g.lineWidth = 1 + caso() * 3;
        const j0 = (caso() - 0.5) * 0.05;
        g.beginPath();
        g.moveTo(X(2.2), Y(-3.1 + o + j0));
        g.bezierCurveTo(X(1.75 + o), Y(-3 + o), X(1.62 + o + j0), Y(-1.4), X(1.6 + o + j0), Y(0.6));
        g.bezierCurveTo(X(1.58 + o), Y(2.2), X(0.7 + o), Y(3.2), X(0.25 + o * 1.2 + j0), Y(4.45));
        g.stroke();
      }
    for (const [cx, cz, q, a0, a1] of [
      [2.36, -3.82, 0.72, 0.0, 1.3],
      [2.36, -2.38, 0.72, -1.3, 0],
    ])
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = 'rgba(204,164,118,.09)';
        g.lineWidth = 1 + caso() * 2;
        g.beginPath();
        g.arc(X(cx), Y(cz), ((q + k * 0.012) * w) / 6, PI - a1, PI - a0);
        g.stroke();
      }
    for (let i = 0; i < 170; i++) {
      const x = caso() * w,
        y = caso() * h,
        a = caso() * 6.3,
        l = 12 + caso() * 90;
      g.strokeStyle = `rgba(${caso() < 0.6 ? '208,168,120' : '10,4,1'},${0.05 + caso() * 0.16})`;
      g.lineWidth = 0.6 + caso() * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  });

export function montaPavimento(stanza) {
  const fl = lastra(stanza.gruppo, 2 * MEZZA_LARGHEZZA, 2 * MEZZA_PROFONDITA, 0, 0, 0, PARQUET);
  fl.rotation.x = -PI / 2;
  const fu = fl.geometry.attributes.uv;
  for (let i = 0; i < 4; i++) {
    const x = ((fu.getX(i) - 0.5) * 2 * MEZZA_LARGHEZZA) / 1.6,
      y = ((fu.getY(i) - 0.5) * 2 * MEZZA_PROFONDITA) / 1.6;
    fu.setXY(i, (x + y) * 0.7071, (y - x) * 0.7071);
  }
  const us = lastra(
    stanza.gruppo,
    2 * MEZZA_LARGHEZZA,
    2 * MEZZA_PROFONDITA,
    0,
    0.004,
    0,
    condiviso(
      'usuraM',
      () =>
        new THREE.MeshStandardMaterial({ map: textureUsura(), transparent: true, depthWrite: false, roughness: 0.8 }),
    ),
  );
  us.rotation.x = -PI / 2;
}
