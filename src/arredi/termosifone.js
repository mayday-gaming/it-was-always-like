/* Termosifone in ghisa. */

import { aggiungi, cilindro, cordone, morbida, scatola, sfera, tornito } from '../grafica/forme.js';
import { materiale, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, limita, PI } from '../nucleo/matematica.js';

/* termosifone in ghisa, smalto ingiallito che si scrosta, ruggine che cola */
const textureGhisa = () =>
  dipingi(512, 512, (g, w, h) => {
    g.fillStyle = '#aca183';
    g.fillRect(0, 0, w, h);
    const sm = (x, y, q, c) => {
      const G = g.createRadialGradient(x, y, 0, x, y, q);
      G.addColorStop(0, c);
      G.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    };
    for (let i = 0; i < 40; i++)
      sm(caso() * w, caso() * h, 20 + caso() * 90, caso() < 0.5 ? 'rgba(90,72,36,.2)' : 'rgba(210,200,168,.16)');
    for (let i = 0; i < 34; i++) {
      const x = caso() * w,
        y = caso() < 0.6 ? h - caso() * 120 : caso() * h,
        q = 4 + caso() * 15;
      g.fillStyle = '#3d1d0e';
      g.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = k * 0.524,
          m = q * (0.55 + caso() * 0.6);
        g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m);
      }
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(222,212,182,.6)';
      g.lineWidth = 1.4;
      g.stroke();
      sm(x, y, q * 2.2, 'rgba(110,50,18,.35)');
      const l = 30 + caso() * 110,
        G = g.createLinearGradient(0, y, 0, y + l);
      G.addColorStop(0, 'rgba(104,46,16,.5)');
      G.addColorStop(1, 'rgba(104,46,16,0)');
      g.fillStyle = G;
      g.fillRect(x - q * 0.3, y, q * 0.6, l);
    }
    const G = g.createLinearGradient(0, 0, 0, h);
    G.addColorStop(0, 'rgba(40,28,14,.32)');
    G.addColorStop(0.2, 'rgba(40,28,14,0)');
    G.addColorStop(0.75, 'rgba(40,24,10,0)');
    G.addColorStop(1, 'rgba(40,20,8,.6)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    grana(g, w, h, 5000, 0.12);
  });

export function termosifone(p) {
  const m = condiviso('ghisa', () => new THREE.MeshStandardMaterial({ map: textureGhisa(), roughness: 0.5 })),
    N0 = 11,
    pa = 0.088,
    uvv = (o) => {
      const a = o.geometry.attributes.position,
        u = o.geometry.attributes.uv;
      for (let i = 0; i < a.count; i++)
        u.setXY(
          i,
          (((o.position.x + a.getX(i) + o.position.z + a.getZ(i)) * 1.1 + 9) % 1) * 0.999,
          limita((o.position.y + a.getY(i) - 0.06) / 0.72, 0.01, 0.99),
        );
      return o;
    };
  for (let k = 0; k < N0; k++) {
    const x = (k - (N0 - 1) / 2) * pa;
    /* tre colonne per elemento, teste tonde, fregio in rilievo */
    for (const z of [0.075, 0.128, 0.181]) {
      uvv(
        aggiungi(
          p,
          tornito(
            [
              [0.0, 0.1],
              [0.017, 0.105],
              [0.023, 0.14],
              [0.0165, 0.19],
              [0.0155, 0.4],
              [0.0165, 0.62],
              [0.023, 0.67],
              [0.017, 0.705],
              [0.0, 0.71],
            ],
            14,
          ),
          m,
          x,
          0,
          z,
        ),
      );
    }
    uvv(aggiungi(p, morbida(pa * 0.86, 0.075, 0.17, 0.034, 0, [5, 5, 8]), m, x, 0.715, 0.128));
    uvv(aggiungi(p, morbida(pa * 0.86, 0.07, 0.165, 0.032, 0, [5, 5, 8]), m, x, 0.115, 0.128));
    for (const y of [0.24, 0.56]) uvv(aggiungi(p, morbida(pa * 0.5, 0.03, 0.125, 0.012, 0, [2, 2, 4]), m, x, y, 0.128));
    const f = (y, l, t, sx, sy) => {
      const o = aggiungi(p, new THREE.SphereGeometry(0.013, 12, 8), m, x + l, y, 0.213, false);
      o.scale.set(sx, sy, 0.42);
      o.rotation.z = t;
    };
    f(0.727, 0, 0, 0.7, 1.25);
    for (const s of [-1, 1]) {
      f(0.72, s * 0.0145, -s * 0.6, 0.5, 1.15);
      f(0.707, s * 0.0225, -s * 1.1, 0.4, 0.9);
    }
    if (k < N0 - 1)
      for (const y of [0.115, 0.71]) {
        const c = cilindro(p, 0.021, 0.021, 0.03, x + pa / 2, y, 0.128, m, 14);
        c.rotation.z = PI / 2;
      }
  }
  /* piedini a zampa, tubi, valvola d'ottone, sfiato */
  for (const s of [-1, 1])
    for (const z of [0.07, 0.186]) {
      const o = aggiungi(
        p,
        tornito(
          [
            [0.0, 0],
            [0.026, 0],
            [0.029, 0.012],
            [0.018, 0.03],
            [0.013, 0.055],
            [0.02, 0.095],
          ],
          14,
        ),
        m,
        ((s * (N0 - 1)) / 2) * pa,
        0,
        z,
      );
      uvv(o);
    }
  const X = (N0 / 2) * pa + 0.005,
    tu = materiale(0x7d7358, 0.6);
  for (const s of [-1, 1]) {
    const c = cilindro(p, 0.0115, 0.0115, 0.07, s * (X + 0.02), 0.115, 0.128, s > 0 ? OTTONE : tu, 14);
    c.rotation.z = PI / 2;
    cordone(
      p,
      [
        [s * (X + 0.05), 0.115, 0.128],
        [s * (X + 0.066), 0.105, 0.128],
        [s * (X + 0.07), 0.08, 0.128],
        [s * (X + 0.07), 0.0, 0.128],
      ],
      0.0115,
      tu,
      false,
    );
    cilindro(p, 0.026, 0.03, 0.008, s * (X + 0.07), 0.004, 0.128, OTTONE, 20);
    const d = aggiungi(p, new THREE.CylinderGeometry(0.019, 0.019, 0.02, 6), OTTONE, s * (X + 0.012), 0.115, 0.128);
    d.rotation.z = PI / 2;
  }
  cilindro(p, 0.013, 0.016, 0.035, X + 0.045, 0.142, 0.128, OTTONE, 14);
  cilindro(p, 0.0055, 0.0055, 0.03, X + 0.045, 0.17, 0.128, OTTONE, 8);
  const vo = aggiungi(
    p,
    new THREE.TorusGeometry(0.024, 0.0052, 8, 24),
    materiale(0x5d1a14, 0.5),
    X + 0.045,
    0.186,
    0.128,
  );
  vo.rotation.x = PI / 2;
  for (let i = 0; i < 4; i++) {
    const c = cilindro(p, 0.0035, 0.0035, 0.046, X + 0.045, 0.186, 0.128, materiale(0x5d1a14, 0.5), 6);
    c.rotation.set(PI / 2, 0, (i * PI) / 4);
  }
  cilindro(p, 0.006, 0.006, 0.022, -X - 0.004, 0.712, 0.128, OTTONE, 8).rotation.z = PI / 2;
  /* vaschetta umidificatrice in ceramica, appesa. L'acqua non c'è più */
  const ce = materiale(0x9fae9f, 0.25);
  uvv(aggiungi(p, morbida(0.2, 0.13, 0.034, 0.013, 0, [6, 4, 2]), ce, -0.13, 0.6, 0.236));
  scatola(p, 0.172, 0.006, 0.02, -0.13, 0.664, 0.236, materiale(0x0d0b09, 1), false);
  for (const e of [-0.07, 0.07])
    cordone(
      p,
      [
        [-0.13 + e, 0.655, 0.224],
        [-0.13 + e, 0.735, 0.224],
        [-0.13 + e, 0.762, 0.2],
        [-0.13 + e, 0.757, 0.17],
      ],
      0.0028,
      OTTONE,
      false,
    );
  for (let i = 0; i < 5; i++) {
    const o = sfera(p, 0.011, -0.13 + (i - 2) * 0.031, 0.6, 0.254, materiale(0x5f7568, 0.3));
    o.scale.set(0.8, 1.7, 0.3);
  }
  fondi(p);
}
