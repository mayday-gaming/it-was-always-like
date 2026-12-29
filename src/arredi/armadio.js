/* Armadio in radica con l’anta a specchio. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera, tornito } from '../grafica/forme.js';
import { LEGNO, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { materialeSpecchio } from '../grafica/specchio.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, gradino, PI } from '../nucleo/matematica.js';

/* radica a libro aperto: due metà specchiate, e guardandola a lungo ci si vede una faccia */
const textureRadica = () =>
  dipingi(512, 1024, (g, w, h) => {
    g.fillStyle = '#6a3a1e';
    g.fillRect(0, 0, w, h);
    const q = document.createElement('canvas');
    q.width = 256;
    q.height = h;
    const c = q.getContext('2d');
    c.fillStyle = '#6d3c1f';
    c.fillRect(0, 0, 256, h);
    const nd = [
      [150, 250, 1],
      [60, 470, 1.3],
      [190, 640, 0.9],
      [90, 830, 1.2],
      [215, 90, 0.8],
    ];
    for (const [x, y, k] of nd)
      for (let i = 0; i < 34; i++) {
        c.strokeStyle = `rgba(${i % 3 ? '34,14,5' : '168,104,58'},${0.1 + caso() * 0.24})`;
        c.lineWidth = 0.8 + caso() * 2.2;
        c.beginPath();
        for (let a = 0; a <= 6.4; a += 0.2) {
          const R0 = (6 + i * 5.4) * k * (1 + 0.18 * Math.sin(a * 3 + i * 0.12) + 0.1 * Math.sin(a * 5 + x));
          const X = x + Math.cos(a) * R0 * 0.72,
            Y = y + Math.sin(a) * R0 * 1.25;
          a ? c.lineTo(X, Y) : c.moveTo(X, Y);
        }
        c.stroke();
      }
    for (const [x, y, k] of nd) {
      const G = c.createRadialGradient(x, y, 1, x, y, 30 * k);
      G.addColorStop(0, 'rgba(14,5,2,.5)');
      G.addColorStop(1, 'rgba(14,5,2,0)');
      c.fillStyle = G;
      c.fillRect(x - 40, y - 50, 80, 100);
    }
    g.drawImage(q, 0, 0);
    g.save();
    g.translate(w, 0);
    g.scale(-1, 1);
    g.drawImage(q, 0, 0);
    g.restore();
    g.fillStyle = 'rgba(10,4,2,.4)';
    g.fillRect(255, 0, 2, h);
    grana(g, w, h, 5000, 0.1);
  });

const materialeRadica = () =>
  condiviso('radica', () => new THREE.MeshStandardMaterial({ map: textureRadica(), roughness: 0.26 }));

const textureSpecchioMacchiato = () =>
  dipingi(384, 960, (g, w, h) => {
    g.fillStyle = 'rgba(20,22,20,.1)';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const e = caso() < 0.8,
        x = e ? (caso() < 0.5 ? caso() * 46 : w - caso() * 46) : caso() * w,
        y = e && caso() < 0.3 ? (caso() < 0.5 ? caso() * 50 : h - caso() * 60) : caso() * h,
        q = 4 + caso() * 34,
        G = g.createRadialGradient(x, y, 0, x, y, q);
      G.addColorStop(0, `rgba(8,6,4,${0.5 + caso() * 0.45})`);
      G.addColorStop(1, 'rgba(8,6,4,0)');
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(6,5,4,${caso() * 0.7})`;
      g.beginPath();
      g.arc(caso() * w, caso() * h, caso() * 2.2, 0, 7);
      g.fill();
    }
    const G = g.createLinearGradient(0, 0, w, h * 0.5);
    G.addColorStop(0.3, 'rgba(210,214,196,0)');
    G.addColorStop(0.45, 'rgba(210,214,196,.1)');
    G.addColorStop(0.6, 'rgba(210,214,196,0)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    /* una crepa parte dall'angolo basso; qualcuno ha pulito un cerchio, all'altezza degli occhi */
    const cr = (x, y, a, n, q) => {
      g.beginPath();
      g.moveTo(x, y);
      const b = [];
      for (let i = 0; i < n; i++) {
        a += (caso() - 0.5) * 0.5;
        x += Math.cos(a) * q;
        y += Math.sin(a) * q;
        g.lineTo(x, y);
        if (caso() < 0.22) b.push([x, y, a + (caso() < 0.5 ? -0.8 : 0.8)]);
      }
      g.strokeStyle = 'rgba(6,6,5,.85)';
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = 'rgba(224,230,214,.5)';
      g.lineWidth = 0.8;
      g.stroke();
      if (n > 6) b.forEach((e) => cr(e[0], e[1], e[2], (n / 2) | 0, q * 0.8));
    };
    cr(w, h * 0.86, -2.5, 15, 24);
    const Q = g.createRadialGradient(w * 0.5, h * 0.27, 60, w * 0.5, h * 0.27, 96);
    Q.addColorStop(0, 'rgba(190,196,178,0)');
    Q.addColorStop(0.7, 'rgba(190,196,178,.12)');
    Q.addColorStop(1, 'rgba(190,196,178,0)');
    g.fillStyle = Q;
    g.fillRect(0, 0, w, h);
  });

function armadio(stanza, p) {
  daPrefabbricato(p, 'armadio', (b) => {
    scatola(b, 1.5, 2.08, 0.03, 0, 1.14, -0.285, NOCE);
    for (const s of [-1, 1]) {
      scatola(b, 0.035, 2.08, 0.58, s * 0.7425, 1.14, 0, NOCE);
      scatola(b, 0.006, 1.5, 0.4, s * 0.762, 1.2, 0, LEGNO, false);
      aggiungi(
        b,
        tornito(
          [
            [0.03, 0.2],
            [0.036, 0.23],
            [0.024, 0.27],
            [0.03, 0.34],
            [0.024, 0.42],
            [0.024, 1.85],
            [0.03, 1.93],
            [0.022, 1.98],
            [0.034, 2.05],
            [0.036, 2.1],
          ],
          18,
        ),
        NOCE,
        s * 0.745,
        0,
        0.295,
      );
    }
    /* zoccolo, piedi a cipolla, base e cornicione */
    for (const x of [-0.68, 0.68])
      for (const z of [-0.22, 0.24])
        aggiungi(
          b,
          tornito(
            [
              [0.02, 0],
              [0.05, 0.012],
              [0.062, 0.04],
              [0.05, 0.068],
              [0.03, 0.08],
            ],
            20,
          ),
          NOCE,
          x,
          0,
          z,
        );
    scatola(b, 1.56, 0.06, 0.66, 0, 0.105, 0.0, NOCE);
    for (const [y, d, h] of [
      [0.142, 0.64, 0.018],
      [0.158, 0.62, 0.014],
    ])
      scatola(b, 1.52 + d - 0.62, h, d, 0, y, 0, NOCE);
    scatola(b, 1.44, 0.02, 0.56, 0, 0.17, 0, LEGNO);
    scatola(b, 1.5, 0.12, 0.6, 0, 2.2, 0, NOCE);
    for (const [y, w, d, h] of [
      [2.265, 1.56, 0.65, 0.024],
      [2.29, 1.63, 0.7, 0.026],
      [2.316, 1.58, 0.67, 0.022],
    ])
      scatola(b, w, h, d, 0, y, 0.01, NOCE);
    for (let i = -11; i < 12; i++) scatola(b, 0.034, 0.034, 0.02, i * 0.066, 2.235, 0.31, LEGNO, false);
    /* cimasa: volute e una conchiglia al centro */
    {
      const c = [];
      for (let i = 0; i <= 20; i++) {
        const u = (i / 20) * 2 - 1;
        c.push([u * 0.72, 2.335 + 0.13 * Math.pow(Math.max(0, 1 - u * u), 1.3), 0.3]);
      }
      cordone(b, c, 0.018, NOCE, false);
      for (const s of [-1, 1]) {
        const v = [];
        for (let i = 0; i <= 22; i++) {
          const a = i * 0.42,
            R0 = 0.052 * (1 - i / 26);
          v.push([s * (0.3 + Math.cos(a) * R0), 2.38 + Math.sin(a) * R0, 0.3]);
        }
        cordone(b, v, 0.0085, NOCE, false);
      }
      for (let i = -3; i < 4; i++) {
        const l = sfera(b, 0.018, Math.sin(i * 0.4) * 0.052, 2.375 + Math.cos(i * 0.4) * 0.052, 0.305, NOCE);
        l.scale.set(0.62, 2, 0.6);
        l.rotation.z = -i * 0.4;
      }
      sfera(b, 0.024, 0, 2.362, 0.31, NOCE).scale.z = 0.6;
    }
    /* dentro: buio, asta, vestiti suoi */
    scatola(b, 1.44, 2, 0.006, 0, 1.16, -0.262, materiale(0x0a0705, 1), false);
    const as = cilindro(b, 0.011, 0.011, 1.42, 0, 2.02, -0.04, OTTONE, 10);
    as.rotation.z = PI / 2;
    for (const [x, q, c] of [
      [0.12, 1.0, 0x17151a],
      [0.24, 0.92, 0x241b1b],
      [0.37, 1.06, 0x15171c],
      [0.5, 0.95, 0x1f1a14],
      [0.62, 1.0, 0x17151a],
    ]) {
      const G = new THREE.PlaneGeometry(1, 1, 26, 12),
        a = G.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const th = (a.getX(i) + 0.5) * 2 * PI,
          t = 0.5 - a.getY(i),
          A0 = 0.02 + 0.012 * t + 0.006 * Math.sin(th * 5) * t,
          B0 = 0.05 + 0.15 * gradino(0, 0.12, t) - 0.03 * gauss(t, 0.4, 0.12) + 0.05 * t;
        a.setXYZ(i, x + Math.cos(th) * A0, 1.93 - t * q * 1.25, -0.04 + Math.sin(th) * B0);
      }
      G.computeVertexNormals();
      aggiungi(b, G, materiale(c, 1, { side: 2 }));
      cordone(
        b,
        [
          [x, 1.93, -0.04],
          [x, 1.985, -0.04],
          [x, 2.035, -0.04],
          [x, 2.03, -0.02],
        ],
        0.003,
        OTTONE,
        false,
      );
    }
    /* sopra: una valigia già pronta e una cappelliera */
    const ca = gruppo(b, 0.38, 2.325, 0.0);
    cilindro(ca, 0.17, 0.17, 0.15, 0, 0.077, 0, materiale(0x6d6246, 0.9), 36);
    cilindro(ca, 0.177, 0.177, 0.045, 0, 0.158, 0, materiale(0x5a2a26, 0.9), 36);
    cordone(
      ca,
      [
        [-0.177, 0.16, 0],
        [-0.12, 0.2, 0.04],
        [0, 0.214, 0.0],
        [0.12, 0.2, -0.04],
        [0.177, 0.16, 0],
      ],
      0.005,
      materiale(0x2a1512, 0.8),
      false,
    );
    /* le ante, costruite qui solo per la base comune */
    fondi(b);
  });
  stanza.ante = [-1, 1].map((s) => {
    const q = gruppo(p, s * 0.725, 0, 0.285);
    daPrefabbricato(q, 'anta' + s, (a) => {
      const x0 = -s * 0.36,
        ra = materialeRadica();
      scatola(a, 0.712, 1.99, 0.028, x0, 1.168, 0, NOCE);
      const w = 0.52,
        h = 1.72,
        cy = 1.17;
      for (const [o, t, z] of [
        [0, 0.015, 0.018],
        [0.024, 0.009, 0.016],
      ]) {
        const A0 = w / 2 - o,
          B0 = h / 2 - o,
          c = [];
        for (let i = 0; i <= 12; i++) {
          const u = (i / 12) * 2 - 1;
          c.push([x0 + u * A0, cy + B0 - 0.11 + 0.11 * Math.sqrt(Math.max(0, 1 - u * u)), z]);
        }
        cordone(
          a,
          [[x0 - A0, cy - B0, z], [x0 - A0, cy, z], ...c, [x0 + A0, cy, z], [x0 + A0, cy - B0, z]],
          t,
          NOCE,
          false,
        );
        const l = cilindro(a, t, t, 2 * A0, x0, cy - B0, z, NOCE, 8);
        l.rotation.z = PI / 2;
      }
      if (s < 0) {
        const sh = new THREE.Shape(),
          A0 = w / 2 - 0.03,
          B0 = h / 2 - 0.03;
        sh.moveTo(-A0, -B0);
        sh.lineTo(A0, -B0);
        sh.lineTo(A0, B0 - 0.11);
        sh.quadraticCurveTo(A0 * 0.75, B0, 0, B0);
        sh.quadraticCurveTo(-A0 * 0.75, B0, -A0, B0 - 0.11);
        const G = new THREE.ShapeGeometry(sh, 14),
          v = G.attributes.position,
          u = G.attributes.uv;
        for (let i = 0; i < v.count; i++) u.setXY(i, 0.5 + v.getX(i) / (2 * A0), 0.5 + v.getY(i) / (2 * B0));
        aggiungi(a, G, ra, x0, cy, 0.0165);
      }
      for (const y of [0.4, 1.17, 1.94]) {
        cilindro(a, 0.009, 0.009, 0.09, 0, y, 0.016, OTTONE, 10);
        sfera(a, 0.0105, 0, y + 0.048, 0.016, OTTONE);
        sfera(a, 0.0105, 0, y - 0.048, 0.016, OTTONE);
      }
      aggiungi(a, morbida(0.034, 0.15, 0.008, 0.003, 0, [2, 6, 1]), OTTONE, -s * 0.69, 1.13, 0.018);
      sfera(a, 0.0165, -s * 0.69, 1.165, 0.036, OTTONE);
      if (s > 0) {
        const k = cilindro(a, 0.0035, 0.0035, 0.03, -s * 0.69, 1.095, 0.035, OTTONE, 8);
        k.rotation.x = PI / 2;
        aggiungi(a, new THREE.TorusGeometry(0.012, 0.003, 6, 16), OTTONE, -s * 0.69, 1.095, 0.058);
        cordone(
          a,
          [
            [-s * 0.69, 1.083, 0.058],
            [-s * 0.692, 1.06, 0.05],
            [-s * 0.69, 1.03, 0.034],
          ],
          0.0022,
          materiale(0x5e2019, 0.9),
          false,
        );
        cilindro(a, 0.004, 0.012, 0.07, -s * 0.69, 0.992, 0.032, materiale(0x5e2019, 0.9), 10);
      }
      fondi(a);
    });
    return q;
  });
  /* l'anta destra è uno specchio vero, vecchio: riflette la stanza da dove la guardi. Tu non ci sei */
  const sh = new THREE.Shape(),
    A0 = 0.232,
    B0 = 0.832;
  sh.moveTo(-A0, -B0);
  sh.lineTo(A0, -B0);
  sh.lineTo(A0, B0 - 0.11);
  sh.quadraticCurveTo(A0 * 0.75, B0, 0, B0);
  sh.quadraticCurveTo(-A0 * 0.75, B0, -A0, B0 - 0.11);
  const G = new THREE.ShapeGeometry(sh, 16),
    v = G.attributes.position,
    u = G.attributes.uv;
  for (let i = 0; i < v.count; i++) u.setXY(i, 0.5 + v.getX(i) / (2 * A0), 0.5 + v.getY(i) / (2 * B0));
  stanza.specchio = aggiungi(stanza.ante[1], G, materialeSpecchio(), -0.36, 1.17, 0.0162, false);
  const mc = aggiungi(
    stanza.ante[1],
    G,
    condiviso(
      'macchia',
      () =>
        new THREE.MeshStandardMaterial({
          map: textureSpecchioMacchiato(),
          transparent: true,
          depthWrite: false,
          roughness: 0.35,
        }),
    ),
    -0.36,
    1.17,
    0.0168,
    false,
  );
  mc.renderOrder = 1;
}

export function montaArmadio(stanza) {
  armadio(stanza, (stanza.armadio = gruppo(stanza.pareteDestra, -3.1, 0, 0.32)));
}
