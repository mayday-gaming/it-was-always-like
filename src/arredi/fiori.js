/* Crisantemi, freschi o secchi, e il loro vaso. */

import { aggiungi, gruppo } from '../grafica/forme.js';
import { materiale } from '../grafica/materiali.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';

export const textureVaso = () =>
  dipingi(512, 256, (g, w, h) => {
    g.fillStyle = '#cfc8b4';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#33465c';
    g.fillStyle = '#33465c';
    for (const y of [60, 68, 188]) {
      g.fillRect(0, y, w, y === 68 ? 2 : 4);
    }
    for (let k = 0; k < 6; k++) {
      const x = (k * w) / 6 + 42;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x - 34, 150);
      g.bezierCurveTo(x - 12, 96, x + 10, 176, x + 34, 116);
      g.stroke();
      for (const [a, b] of [
        [-22, 122],
        [-4, 138],
        [12, 134],
        [26, 122],
      ]) {
        g.beginPath();
        g.ellipse(x + a, b, 4, 9, a * 0.05, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(x + Math.cos(i * 0.9) * 8, 104 + Math.sin(i * 0.9) * 8, 3, 6, i * 0.9 + 1.57, 0, 7);
        g.fill();
      }
    }
    g.strokeStyle = 'rgba(60,44,24,.4)';
    g.lineWidth = 0.7;
    for (let i = 0; i < 70; i++) {
      let x = caso() * w,
        y = caso() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += caso() * 22 - 11;
        y += caso() * 22 - 11;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    const G = g.createLinearGradient(0, 0, 0, h);
    G.addColorStop(0, 'rgba(60,40,16,.05)');
    G.addColorStop(1, 'rgba(60,40,16,.4)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
  });

function geometriaCorolla(sec, seed) {
  const pos = [],
    col = [],
    idx = [],
    c = new THREE.Color(),
    c1 = new THREE.Color();
  let sd = seed;
  const q = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rings = sec
    ? [
        [14, 0.5, 0.034],
        [12, 1.0, 0.03],
        [8, 1.9, 0.024],
      ]
    : [
        [8, 1.42, 0.017],
        [12, 1.16, 0.025],
        [15, 0.88, 0.034],
        [17, 0.56, 0.042],
        [18, 0.24, 0.048],
        [16, -0.08, 0.05],
      ];
  rings.forEach(([n, el, len], ri) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + (ri % 2) * 0.5) / n) * 6.283 + (q() - 0.5) * 0.16,
        L0 = len * (0.85 + q() * 0.3),
        E = el + (q() - 0.5) * 0.2,
        wd = sec ? 0.0042 : 0.0064,
        b = pos.length / 3,
        curl = sec ? 2.6 + q() : 0.9 + q() * 0.8;
      for (let k = 0; k <= 5; k++) {
        const t = k / 5,
          wi = wd * Math.sin(Math.PI * (0.13 + t * 0.78)),
          th = E + (sec ? -curl * t * t : curl * t * t * 0.8),
          rr = 0.004 + L0 * t * Math.cos(E + (th - E) * 0.5),
          y = L0 * t * Math.sin(E + (th - E) * 0.5);
        for (const s of [-1, 0, 1]) {
          pos.push(
            Math.cos(a) * rr - Math.sin(a) * s * wi,
            y + (s ? wi * 0.45 : 0),
            Math.sin(a) * rr + Math.cos(a) * s * wi,
          );
          if (sec) c.setRGB(0.17 + q() * 0.05, 0.105 + q() * 0.03, 0.055);
          else {
            c.setRGB(0.86, 0.83, 0.73);
            c1.setRGB(0.5, 0.47, 0.24);
            c.lerp(c1, (1 - t) * 0.65 + (ri === 0 ? 0.25 : 0));
          }
          col.push(c.r, c.g, c.b);
        }
        if (k < 5) {
          const o = b + k * 3;
          for (const d of [0, 1]) idx.push(o + d, o + d + 1, o + d + 3, o + d + 1, o + d + 4, o + d + 3);
        }
      }
    }
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  G.setIndex(idx);
  G.computeVertexNormals();
  return G;
}

const geometriaFoglia = () => {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  [
    [0.008, 0.012],
    [0.02, 0.016],
    [0.013, 0.026],
    [0.027, 0.036],
    [0.015, 0.043],
    [0.018, 0.058],
    [0.006, 0.058],
    [0, 0.076],
    [-0.006, 0.058],
    [-0.018, 0.058],
    [-0.015, 0.043],
    [-0.027, 0.036],
    [-0.013, 0.026],
    [-0.02, 0.016],
    [-0.008, 0.012],
  ].forEach((p) => sh.lineTo(...p));
  const G = new THREE.ShapeGeometry(sh),
    a = G.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, -Math.abs(a.getX(i)) * 0.35 - a.getY(i) ** 2 * 3.2);
  G.computeVertexNormals();
  return G;
};

export function crisantemi(ta, sec) {
  const f = gruppo(ta, 0, 1.0, 0),
    pm = condiviso('petali', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: 2 })),
    gm = sec ? materiale(0x2e2616, 1, { side: 2 }) : materiale(0x3c5730, 0.85, { side: 2 }),
    up = new THREE.Vector3(0, 1, 0);
  [
    [0, 0, 0.3],
    [0.085, 0.02, 0.24],
    [-0.07, 0.055, 0.26],
    [0.02, 0.095, 0.215],
    [-0.045, -0.085, 0.235],
    [0.062, -0.078, 0.27],
    [-0.125, -0.012, 0.185],
  ].forEach(([x, z, y], i) => {
    const o = Math.hypot(x, z) || 0.03,
      dx = x / o,
      dz = z / o,
      k = sec ? 1.35 : 1,
      A = new THREE.Vector3(-x * 0.12, -0.12, -z * 0.12),
      Bq = new THREE.Vector3(x * 0.45, y * 0.72, z * 0.45),
      e = sec ? new THREE.Vector3(x * k + dx * 0.05, y * 0.62, z * k + dz * 0.05) : new THREE.Vector3(x, y, z);
    if (sec) Bq.set(x * 0.75, y * 1.12, z * 0.75);
    const cu = new THREE.QuadraticBezierCurve3(A, Bq, e);
    aggiungi(f, new THREE.TubeGeometry(cu, 12, 0.0033, 6), gm);
    const d = cu.getTangent(1).normalize();
    if (!sec) d.lerp(up, 0.45).normalize();
    const h = aggiungi(f, geometriaCorolla(sec, 77 + i * 31), pm);
    h.position.copy(e);
    h.quaternion.setFromUnitVectors(up, d);
    h.rotateY(i * 1.3);
    h.scale.setScalar(1.08 - (i % 3) * 0.1);
    const ca = aggiungi(f, new THREE.SphereGeometry(0.0105, 10, 8), gm);
    ca.position.copy(e).addScaledVector(d, -0.003);
    ca.scale.y = 0.7;
    for (const t of [0.5, 0.68, 0.82]) {
      const pt = cu.getPoint(t),
        l = aggiungi(f, geometriaFoglia(), gm);
      l.position.copy(pt);
      l.rotation.set(sec ? 2.5 : 1.05, i * 1.9 + t * 9, 0, 'YXZ');
      l.scale.setScalar(sec ? 0.75 : 0.95);
    }
  });
  /* petali caduti sul tavolo */
  const n = sec ? 26 : 5,
    pg = new THREE.CircleGeometry(0.006, 7);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 1,
      q = 0.1 + (((i * 37) % 23) / 23) * (sec ? 0.26 : 0.12),
      m = aggiungi(
        f,
        pg,
        sec ? materiale(0x3a2614, 1, { side: 2 }) : materiale(0xd8d0b8, 0.9, { side: 2 }),
        Math.cos(a) * q,
        -0.234,
        Math.sin(a) * q,
        false,
      );
    m.rotation.set(-PI / 2 + 0.12, 0, a);
    m.scale.set(0.75, 2, 1);
  }
  return f;
}
