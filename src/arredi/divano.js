/* Divano trapuntato e cuscino ricamato. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera } from '../grafica/forme.js';
import { LEGNO, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { materialeCentrino, textureVelluto } from '../grafica/tessuti.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, gradino, PI } from '../nucleo/matematica.js';

/* il cuscino della nonna: rose a punto croce e un augurio */
const textureRicamo = () =>
  dipingi(512, 512, (g, w, h) => {
    const n = 64,
      k = w / n,
      px = (x, y, c) => {
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(x * k + 0.5, y * k + 0.8, k - 0.4, k - 0.4);
        g.strokeStyle = c;
        g.lineWidth = 2.7;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x * k + 1.4, y * k + 1.4);
        g.lineTo(x * k + k - 1.4, y * k + k - 1.4);
        g.moveTo(x * k + k - 1.4, y * k + 1.4);
        g.lineTo(x * k + 1.4, y * k + k - 1.4);
        g.stroke();
      };
    g.fillStyle = '#a8853f';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) {
      g.fillStyle = 'rgba(70,46,12,.16)';
      g.fillRect(i, 0, 1, h);
      g.fillRect(0, i, w, 1);
    }
    for (let i = 6; i < 58; i++) {
      const c = (i >> 1) % 2 ? '#6b231d' : '#33473a';
      px(i, 6, c);
      px(i, 57, c);
      px(6, i, c);
      px(57, i, c);
    }
    const rosa = (cx, cy, R0) => {
      for (let y = -R0; y <= R0; y++)
        for (let x = -R0; x <= R0; x++) {
          const d = Math.hypot(x, y),
            a = Math.atan2(y, x);
          if (d > R0 * (0.86 + 0.14 * Math.sin(a * 5))) continue;
          px(cx + x, cy + y, d < 1.5 ? '#3d0f0d' : Math.sin(d * 1.9 + a * 2) > 0 ? '#8f2f28' : '#b9584a');
        }
    };
    const fo = (cx, cy, a) => {
      for (let t = 0; t < 8; t++)
        for (let u = -2; u <= 2; u++)
          if (Math.abs(u) <= 2.2 * Math.sin(((t + 1) / 9) * 3.14))
            px(
              Math.round(cx + Math.cos(a) * t - Math.sin(a) * u),
              Math.round(cy + Math.sin(a) * t + Math.cos(a) * u),
              u ? '#3e5a41' : '#26382a',
            );
    };
    fo(39, 24, -0.7);
    fo(24, 24, -2.4);
    fo(41, 30, 0.35);
    fo(22, 30, 2.75);
    fo(32, 18, -1.57);
    rosa(32, 26, 7);
    rosa(20, 35, 4);
    rosa(44, 35, 4);
    g.fillStyle = '#3a1a12';
    g.textAlign = 'center';
    g.font = "italic 45px 'Homemade Apple',cursive";
    g.fillText('buon riposo', 256, 400);
    const G = g.createRadialGradient(256, 256, 90, 256, 256, 370);
    G.addColorStop(0, 'rgba(50,28,8,0)');
    G.addColorStop(1, 'rgba(50,28,8,.6)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const x = caso() * w,
        y = caso() * h,
        Q = g.createRadialGradient(x, y, 10, x, y, 60);
      Q.addColorStop(0, 'rgba(60,34,10,.3)');
      Q.addColorStop(1, 'rgba(60,34,10,0)');
      g.fillStyle = Q;
      g.fillRect(x - 60, y - 60, 120, 120);
    }
  });

function cuscino(p) {
  const g = gruppo(p),
    mk = (s) => {
      const G = new THREE.PlaneGeometry(0.42, 0.42, 30, 30),
        a = G.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i) / 0.21,
          y = a.getY(i) / 0.21,
          e = Math.pow(Math.max(0, (1 - x * x) * (1 - y * y)), 0.42);
        let z = 0.082 * e;
        z -= 0.03 * gauss(x, 0, 0.2) * gradino(-0.35, 0.8, y) * e;
        z += 0.004 * Math.sin(x * 9 + y * 4) * gauss(Math.max(Math.abs(x), Math.abs(y)), 0.8, 0.2);
        const k = 1 - 0.09 * (1 - Math.pow(Math.abs(x * y), 1.4)) * Math.pow(Math.max(Math.abs(x), Math.abs(y)), 6);
        a.setXYZ(i, x * 0.21 * k, y * 0.21 * k - 0.018 * gauss(x, 0, 0.25) * gradino(0.6, 1, y), z * s);
      }
      G.computeVertexNormals();
      return G;
    };
  aggiungi(
    g,
    mk(1),
    condiviso('ricamo', () => new THREE.MeshStandardMaterial({ map: textureRicamo(), roughness: 0.95, side: 2 })),
  );
  aggiungi(g, mk(-1), materiale(0x7f6430, 1, { side: 2 }));
  const cm = materiale(0x5e2019, 0.9),
    b = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * 4,
      k = (t % 1) * 2 - 1,
      q = [
        [k, 1],
        [1, -k],
        [-k, -1],
        [-1, k],
      ][t | 0],
      m = 1 - 0.09 * (1 - Math.pow(Math.abs(q[0] * q[1]), 1.4));
    b.push([q[0] * 0.21 * m, q[1] * 0.21 * m - (q[1] === 1 ? 0.018 * gauss(k, 0, 0.25) : 0), 0]);
  }
  cordone(g, b, 0.0062, cm);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const n = gruppo(g, x * 0.214, y * 0.214, 0);
      sfera(n, 0.012, 0, 0, 0, cm);
      const f = cilindro(n, 0.0065, 0.015, 0.055, 0, -0.036, 0, cm, 9);
      f.castShadow = false;
    }
  return g;
}

function divano(p) {
  const v = condiviso(
      'vel',
      () =>
        new THREE.MeshStandardMaterial({
          map: textureVelluto('#2b4146', 'rgba(120,150,146,', 'rgba(8,16,20,'),
          roughness: 0.93,
        }),
    ),
    d = condiviso(
      'velS',
      () =>
        new THREE.MeshStandardMaterial({
          map: textureVelluto('#22363b', 'rgba(100,130,126,', 'rgba(6,12,16,'),
          roughness: 0.96,
        }),
    ),
    co = materiale(0x1c2b2f, 0.8);
  /* fascia di noce intagliata e piedi torniti */
  scatola(p, 1.86, 0.075, 0.05, 0, 0.165, 0.4, NOCE);
  scatola(p, 1.86, 0.075, 0.04, 0, 0.165, -0.38, NOCE);
  for (const x of [-0.93, 0.93]) scatola(p, 0.05, 0.075, 0.78, x, 0.165, 0, NOCE);
  scatola(p, 1.78, 0.012, 0.01, 0, 0.19, 0.428, OTTONE, false);
  for (let i = -4; i < 5; i++) {
    const c = sfera(p, 0.013, i * 0.19, 0.16, 0.426, LEGNO);
    c.scale.set(1.9, 0.8, 0.5);
  }
  for (const x of [-0.88, 0.88])
    for (const z of [-0.34, 0.37])
      aggiungi(
        p,
        new THREE.LatheGeometry(
          [
            [0.012, 0],
            [0.024, 0.006],
            [0.026, 0.022],
            [0.016, 0.04],
            [0.03, 0.075],
            [0.036, 0.1],
            [0.026, 0.12],
            [0.034, 0.135],
          ].map((a) => new THREE.Vector2(...a)),
          16,
        ),
        NOCE,
        x,
        0,
        z,
      );
  aggiungi(p, morbida(1.72, 0.16, 0.78, 0.02, 0, [4, 2, 4]), d, 0, 0.265, 0.0);
  /* schienale capitonné */
  const B = morbida(
    1.82,
    0.66,
    0.2,
    0.075,
    (q) => {
      const u = (q.x + 0.91) / 1.82;
      if (q.y > 0) q.y += (0.07 * Math.sin(u * PI) + 0.018 * Math.cos(u * PI * 4)) * gradino(0, 0.3, q.y);
      if (q.z > 0.02) {
        const X = q.x / 0.2,
          Y = (q.y + 0.05) / 0.17;
        let dm = 9;
        for (let j = -2; j < 4; j++)
          for (let i = -5; i < 6; i++) dm = Math.min(dm, Math.hypot((X - i - (j & 1) * 0.5) * 1.05, Y - j));
        const pl = Math.min(
          Math.abs(((((X + Y * 0.5) % 1) + 1.5) % 1) - 0.5),
          Math.abs(((((X - Y * 0.5) % 1) + 1.5) % 1) - 0.5),
        );
        q.z += 0.04 * Math.min(1, dm * 1.5) - 0.034 - 0.013 * (1 - gradino(0, 0.13, pl));
      }
      q.z -= q.y * 0.16;
    },
    [90, 38, 4],
  );
  aggiungi(p, B, v, 0, 0.66, -0.29);
  for (let j = -1; j < 3; j++)
    for (let i = -5; i < 6; i++) {
      const x = (i + (j & 1) * 0.5) * 0.2,
        y = j * 0.17 - 0.05;
      if (Math.abs(x) > 0.82 || y > 0.3 || y < -0.12) continue;
      const b = sfera(p, 0.0125, x, 0.66 + y, -0.29 + 0.1 - 0.026 - y * 0.16, co);
      b.scale.z = 0.6;
    }
  /* cornice di legno in cima */
  {
    const c = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      c.push([-0.9 + 1.8 * u, 1.0 + 0.07 * Math.sin(u * PI) + 0.018 * Math.cos(u * PI * 4), -0.345]);
    }
    cordone(p, c, 0.02, NOCE, false);
    const f = gruppo(p, 0, 1.088, -0.33);
    sfera(f, 0.036, 0, 0, 0, NOCE).scale.set(1.2, 0.9, 0.6);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const l = sfera(f, 0.026 - i * 0.005, s * (0.045 + i * 0.034), -0.006 - i * 0.004, 0, NOCE);
        l.scale.set(1.3, 0.7, 0.6);
      }
  }
  /* braccioli arrotolati con la rosetta di pieghe */
  for (const s of [-1, 1]) {
    aggiungi(p, morbida(0.17, 0.4, 0.8, 0.05, 0, [6, 10, 16]), v, s * 0.9, 0.4, 0.0);
    const r0 = cilindro(p, 0.108, 0.108, 0.79, s * 0.915, 0.625, 0.0, v, 30);
    r0.rotation.x = PI / 2;
    const fr = aggiungi(p, new THREE.CircleGeometry(0.108, 36, 0, 2 * PI), d, s * 0.915, 0.625, 0.396);
    fr.castShadow = false;
    const G = new THREE.CylinderGeometry(0.108, 0.03, 0.022, 40, 3),
      a = G.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        z = a.getZ(i),
        k = 1 + 0.07 * Math.sin(Math.atan2(z, x) * 20);
      a.setX(i, x * k);
      a.setZ(i, z * k);
    }
    G.computeVertexNormals();
    const ro = aggiungi(p, G, d, s * 0.915, 0.625, 0.402);
    ro.rotation.x = -PI / 2;
    sfera(p, 0.02, s * 0.915, 0.625, 0.416, co).scale.z = 0.6;
    const c = [];
    for (let i = 0; i < 20; i++) {
      const t = (i / 20) * 2 * PI;
      c.push([s * 0.915 + Math.cos(t) * 0.109, 0.625 + Math.sin(t) * 0.109, 0.397]);
    }
    cordone(p, c, 0.006, co);
    const fa = aggiungi(p, morbida(0.15, 0.36, 0.03, 0.012, 0, [4, 6, 2]), d, s * 0.9, 0.37, 0.4);
    fa.castShadow = false;
  }
  /* due sedute; in una qualcuno si siede sempre */
  for (const s of [-1, 1]) {
    const w = 0.8,
      G = morbida(
        w,
        0.17,
        0.66,
        0.055,
        (q) => {
          const e = (1 - (q.x / 0.4) ** 2) * (1 - (q.z / 0.33) ** 2);
          if (q.y > 0) {
            q.y += 0.03 * Math.max(0, e);
            if (s > 0) {
              q.y -= 0.052 * gauss(q.x, -0.02, 0.17) * gauss(q.z, 0.02, 0.17);
              q.y += 0.0045 * Math.sin(Math.atan2(q.z, q.x) * 11) * gauss(Math.hypot(q.x, q.z), 0.19, 0.06);
            }
          }
          if (q.z > 0.2) q.z += 0.018 * (1 - (q.x / 0.4) ** 2);
        },
        [40, 8, 34],
      );
    const m = aggiungi(p, G, v, s * 0.403, 0.395, 0.085);
    m.rotation.x = 0.03;
    for (const y of [0.075, -0.075]) {
      const c = [],
        a = w / 2 - 0.018,
        b = 0.33 - 0.018;
      for (const [x, z] of [
        [-a, -b],
        [0, -b],
        [a, -b],
        [a + 0.012, 0],
        [a, b],
        [a * 0.5, b + 0.016],
        [0, b + 0.02],
        [-a * 0.5, b + 0.016],
        [-a, b],
        [-a - 0.012, 0],
      ])
        c.push([s * 0.403 + x, 0.395 + y, 0.085 + z]);
      cordone(p, c, 0.0065, co);
    }
  }
  /* centrino all'uncinetto sulla spalliera */
  const cm = materialeCentrino();
  {
    const G = new THREE.PlaneGeometry(0.46, 0.46, 18, 18),
      a = G.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        y = a.getY(i);
      if (y > 0.1) {
        const t = (y - 0.1) / 0.05;
        a.setXYZ(
          i,
          x,
          0.1 + 0.028 * Math.sin(Math.min(t, 3) * 0.9) - (t > 1.75 ? (t - 1.75) * 0.04 : 0),
          -Math.min(t, 3) * 0.05,
        );
      } else a.setZ(i, 0.004 * Math.sin(x * 40));
    }
    G.computeVertexNormals();
    const c = aggiungi(p, G, cm, 0.36, 0.985, -0.222);
    c.rotation.x = -0.12;
  }
  const cu = cuscino(p);
  cu.position.set(-0.56, 0.665, -0.045);
  cu.rotation.set(-0.32, 0.2, 0.1);
  fondi(p);
}

export function montaDivano(stanza) {
  daPrefabbricato((stanza.divano = gruppo(stanza.pareteDestra, 0.15, 0, 0.47)), 'divano', divano);
}
