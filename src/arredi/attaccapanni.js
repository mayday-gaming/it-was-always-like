/* Attaccapanni con cappotto, cappello e ombrello. */

import { aggiungi, cilindro, cordone, gruppo, morbida, scatola, sfera, tornito } from '../grafica/forme.js';
import { materiale, NERO, NOCE, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { gauss, PI } from '../nucleo/matematica.js';

const textureLana = () =>
  dipingi(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#34312c';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4)
        for (let x = 0; x < w; x += 4) {
          const z = (x >> 4) % 2 ? 1 : -1,
            k = ((y * z + x) & 7) < 4;
          g.fillStyle = k ? 'rgba(120,112,98,.34)' : 'rgba(10,9,8,.4)';
          g.fillRect(x, y, 3.4, 3.4);
        }
      grana(g, w, h, 2500, 0.12);
    },
    true,
  );

function attaccapanni(stanza, p) {
  const b = gruppo(p);
  aggiungi(
    b,
    tornito([
      [0.001, 0],
      [0.05, 0.02],
      [0.03, 0.05],
      [0.034, 0.12],
      [0.022, 0.2],
      [0.026, 0.5],
      [0.02, 0.56],
      [0.03, 0.6],
      [0.02, 0.64],
      [0.021, 1.3],
      [0.028, 1.36],
      [0.018, 1.42],
      [0.02, 1.72],
      [0.03, 1.77],
      [0.036, 1.82],
      [0.02, 1.86],
      [0.028, 1.9],
      [0.001, 1.935],
    ]),
    NOCE,
  );
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5,
      c = Math.cos(a),
      d = Math.sin(a);
    cordone(
      b,
      [
        [c * 0.02, 0.2, d * 0.02],
        [c * 0.1, 0.17, d * 0.1],
        [c * 0.17, 0.07, d * 0.17],
        [c * 0.25, 0.018, d * 0.25],
      ],
      0.017,
      NOCE,
      false,
    );
    sfera(b, 0.022, c * 0.25, 0.02, d * 0.25, NOCE);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.4,
      c = Math.cos(a),
      d = Math.sin(a);
    cordone(
      b,
      [
        [c * 0.015, 1.7, d * 0.015],
        [c * 0.08, 1.68, d * 0.08],
        [c * 0.135, 1.73, d * 0.135],
        [c * 0.14, 1.8, d * 0.14],
      ],
      0.0095,
      NOCE,
      false,
    );
    sfera(b, 0.016, c * 0.14, 1.808, d * 0.14, NOCE);
  }
  /* ombrello appoggiato */
  const om = materiale(0x15151a, 0.8);
  const u = gruppo(b, 0.2, 0.0, 0.02);
  u.rotation.z = 0.12;
  aggiungi(
    u,
    tornito(
      [
        [0.002, 0.03],
        [0.008, 0.08],
        [0.026, 0.3],
        [0.03, 0.56],
        [0.014, 0.72],
      ],
      9,
    ),
    om,
  );
  cilindro(u, 0.005, 0.005, 0.86, 0, 0.45, 0, OTTONE, 8);
  cordone(
    u,
    [
      [0, 0.86, 0],
      [0, 0.92, 0],
      [0.03, 0.95, 0],
      [0.055, 0.92, 0],
      [0.05, 0.89, 0],
    ],
    0.009,
    NOCE,
    false,
  );
  fondi(b);
  /* cappotto vuoto, che tiene ancora la forma di qualcuno */
  const lm = condiviso('lana', () => new THREE.MeshStandardMaterial({ map: textureLana(), roughness: 1, side: 2 })),
    bt = materiale(0x1a1310, 0.35),
    q = gruppo(p, 0, 0, 0.045);
  const G = new THREE.PlaneGeometry(1, 1, 72, 34),
    a = G.attributes.position,
    uv = G.attributes.uv,
    I = (v, t) => {
      for (let i = 1; i < t.length; i++)
        if (v <= t[i][0]) {
          const k = (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
          return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * k * k * (3 - 2 * k);
        }
      return t[t.length - 1][1];
    };
  for (let i = 0; i < a.count; i++) {
    const u0 = uv.getX(i),
      t = 1 - uv.getY(i),
      th = u0 * 2 * PI - PI / 2,
      A0 = I(t, [
        [0, 0.05],
        [0.09, 0.185],
        [0.2, 0.182],
        [0.5, 0.158],
        [1, 0.222],
      ]),
      B0 = I(t, [
        [0, 0.045],
        [0.12, 0.085],
        [0.5, 0.078],
        [1, 0.128],
      ]),
      f = 1 + t * t * 0.12 * Math.sin(th * 7 + 1) + t * 0.05 * Math.sin(th * 13);
    const lap = 0.012 * gauss(((u0 - 0.02 + 0.5) % 1) - 0.5, 0, 0.012);
    a.setXYZ(
      i,
      -Math.cos(th) * A0 * f,
      1.63 - t * 1.06 - (t < 0.12 ? 0.0 : 0) + 0.01 * Math.sin(th * 7) * t,
      -Math.sin(th) * B0 * f * (Math.sin(th) < 0 ? 1.05 : 0.9) + lap * 0,
    );
    uv.setXY(i, u0 * 5, t * 5);
  }
  G.computeVertexNormals();
  stanza.coatM = aggiungi(q, G, lm);
  for (const s of [-1, 1]) {
    const S0 = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            [s * 0.15, 1.54, 0],
            [s * 0.2, 1.44, 0.01],
            [s * 0.222, 1.2, 0.015],
            [s * 0.222, 1.02, 0.04],
            [s * 0.215, 0.9, 0.06],
          ].map((e) => new THREE.Vector3(...e)),
        ),
        26,
        0.052,
        16,
      ),
      b0 = S0.attributes.position,
      c0 = S0.attributes.uv;
    for (let i = 0; i < b0.count; i++) {
      b0.setX(i, b0.getX(i) + 0.005 * Math.sin(b0.getY(i) * 46 + b0.getZ(i) * 30));
      c0.setXY(i, c0.getX(i) * 4, c0.getY(i) * 1.5);
    }
    S0.computeVertexNormals();
    aggiungi(q, S0, lm);
    const c = aggiungi(q, new THREE.CircleGeometry(0.047, 16), NERO, s * 0.2145, 0.903, 0.0595, false);
    c.rotation.x = PI / 2 - 0.3;
    /* bavero */
    const sh = new THREE.Shape();
    [
      [0, 0],
      [0.018, 0.05],
      [0.05, 0.17],
      [0.105, 0.2],
      [0.085, 0.145],
      [0.115, 0.125],
      [0.075, 0.05],
      [0.012, -0.09],
    ].forEach((e, i) => (i ? sh.lineTo(...e) : sh.moveTo(...e)));
    const bv = new THREE.ExtrudeGeometry(sh, {
        depth: 0.006,
        bevelEnabled: true,
        bevelSize: 0.003,
        bevelThickness: 0.003,
        bevelSegments: 1,
      }),
      l = aggiungi(q, bv, materiale(0x2a2723, 1));
    l.position.set(s * 0.004, 1.36, 0.101);
    l.rotation.set(-0.12, s * 0.28, 0);
    l.scale.x = s;
    l.material = materiale(0x2a2723, 1, { side: 2 });
    aggiungi(q, morbida(0.095, 0.038, 0.014, 0.006, 0, [4, 2, 2]), lm, s * 0.095, 1.0, 0.096).rotation.y = s * 0.42;
    scatola(q, 0.05, 0.012, 0.012, s * 0.215, 0.945, 0.095, lm, false);
  }
  const co = aggiungi(q, new THREE.TorusGeometry(0.06, 0.02, 10, 24, PI * 1.35), lm, 0, 1.625, -0.005);
  co.rotation.set(PI / 2 - 0.25, 0, PI * 0.825 + PI);
  co.scale.z = 1.5;
  for (let i = 0; i < 4; i++) {
    const c = cilindro(q, 0.0125, 0.0125, 0.006, 0.018, 1.24 - i * 0.13, 0.098 + i * 0.004, bt, 16);
    c.rotation.x = PI / 2;
  }
  /* cappello */
  const h = gruppo(p, 0, 1.86, 0.01),
    fe = materiale(0x2a2724, 1, { side: 2 }),
    HG = tornito(
      [
        [0.001, 0.12],
        [0.05, 0.128],
        [0.082, 0.112],
        [0.092, 0.06],
        [0.098, 0.0],
        [0.13, -0.006],
        [0.165, -0.002],
        [0.172, 0.008],
      ],
      36,
    ),
    hp = HG.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i),
      y = hp.getY(i),
      z = hp.getZ(i);
    hp.setY(
      i,
      y - (y > 0.09 ? 0.045 * gauss(x, 0, 0.03) : 0) - (y < 0.02 ? 0.018 * (z / 0.17) * Math.abs(z / 0.17) + 0.0 : 0),
    );
  }
  HG.computeVertexNormals();
  aggiungi(h, HG, fe).scale.z = 1.14;
  const na = cilindro(h, 0.0955, 0.0995, 0.03, 0, 0.018, 0, materiale(0x100e0d, 0.6), 30);
  na.scale.z = 1.14;
  h.rotation.set(0.12, 0.3, 0.06);
}

export function montaAttaccapanni(stanza) {
  attaccapanni(stanza, (stanza.cappotto = gruppo(stanza.pareteIngresso, -1.9, 0, 0.3)));
}
