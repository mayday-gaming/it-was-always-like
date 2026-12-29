/* Telefono a disco sul tavolino. */

import { aggiungi, cilindro, cordone, gruppo, morbida, sfera, tornito } from '../grafica/forme.js';
import { colore, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { materialeCentrino } from '../grafica/tessuti.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { PI } from '../nucleo/matematica.js';

const textureDisco = () =>
  dipingi(512, 512, (g, w, h) => {
    g.fillStyle = '#efe6cb';
    g.beginPath();
    g.arc(256, 256, 255, 0, 7);
    g.fill();
    g.fillStyle = '#120d0a';
    g.font = "bold 66px 'Special Elite','Courier New',monospace";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) {
      const a = -0.62 - i * 0.5;
      g.fillText((i + 1) % 10, 256 + Math.cos(a) * 176, 262 + Math.sin(a) * 176);
    }
    g.strokeStyle = '#8a6a34';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(256, 256, 97, 0, 7);
    g.stroke();
    g.fillStyle = '#7c1812';
    g.font = "33px 'Special Elite',monospace";
    g.fillText('non', 256, 240);
    g.fillText('rispondere', 256, 276, 172);
  });

function telefono(stanza, p) {
  const b = gruppo(p),
    ba = condiviso('bach', () => new THREE.MeshStandardMaterial({ color: colore(0x7c1812), roughness: 0.2 })),
    ne = condiviso('neroL', () => new THREE.MeshStandardMaterial({ color: colore(0x14100e), roughness: 0.3 }));
  aggiungi(
    b,
    tornito(
      [
        [0.001, 0.725],
        [0.25, 0.725],
        [0.262, 0.732],
        [0.262, 0.742],
        [0.25, 0.75],
        [0.001, 0.75],
      ],
      44,
    ),
    NOCE,
  );
  aggiungi(
    b,
    tornito(
      [
        [0.001, 0.2],
        [0.05, 0.2],
        [0.056, 0.24],
        [0.03, 0.28],
        [0.042, 0.34],
        [0.05, 0.42],
        [0.026, 0.5],
        [0.022, 0.6],
        [0.034, 0.64],
        [0.05, 0.68],
        [0.09, 0.726],
      ],
      24,
    ),
    NOCE,
  );
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.52,
      c = Math.cos(a),
      d = Math.sin(a);
    cordone(
      b,
      [
        [c * 0.03, 0.27, d * 0.03],
        [c * 0.1, 0.25, d * 0.1],
        [c * 0.15, 0.12, d * 0.15],
        [c * 0.2, 0.05, d * 0.2],
        [c * 0.235, 0.03, d * 0.235],
      ],
      0.018,
      NOCE,
      false,
    );
    const o = sfera(b, 0.024, c * 0.24, 0.024, d * 0.24, NOCE);
    o.scale.y = 0.85;
  }
  const ce = aggiungi(b, new THREE.CircleGeometry(0.215, 40), materialeCentrino(), 0, 0.7525, 0, false);
  ce.rotation.x = -PI / 2;
  fondi(b);
  const te = (stanza.telefono = gruppo(p, 0, 0.754, 0.01)),
    tb = gruppo(te);
  te.scale.setScalar(1.28);
  /* corpo in bachelite: base svasata, spalle, forcella */
  const G = morbida(
    0.21,
    0.115,
    0.18,
    0.03,
    (q) => {
      const t = (q.y + 0.0575) / 0.115;
      q.x *= 1 - 0.36 * t * t;
      q.z = q.z * (1 - 0.42 * t) - 0.012 * t;
    },
    [18, 14, 18],
  );
  aggiungi(tb, G, ba, 0, 0.06, 0);
  aggiungi(tb, morbida(0.225, 0.014, 0.195, 0.006, 0, [6, 1, 6]), ba, 0, 0.007, 0);
  for (const s of [-1, 1]) {
    for (const z of [-0.022, 0.014]) {
      cilindro(tb, 0.006, 0.009, 0.03, s * 0.052, 0.127, z, ba, 10);
    }
    cilindro(tb, 0.0045, 0.0045, 0.012, s * 0.052, 0.124, -0.004, OTTONE, 8);
  }
  const di = gruppo(tb, 0, 0.0705, 0.0725);
  di.rotation.x = -0.72;
  di.scale.setScalar(1.24);
  aggiungi(
    di,
    new THREE.CircleGeometry(0.05, 40),
    condiviso('disco', () => new THREE.MeshStandardMaterial({ map: textureDisco(), roughness: 0.5 })),
    0,
    0,
    0.004,
    false,
  );
  aggiungi(di, new THREE.TorusGeometry(0.0505, 0.0035, 8, 40), OTTONE, 0, 0, 0.004);
  /* disco combinatore con i dieci fori */
  {
    const sh = new THREE.Shape();
    sh.absarc(0, 0, 0.0465, 0, 2 * PI);
    const c = new THREE.Path();
    c.absarc(0, 0, 0.0205, 0, 2 * PI);
    sh.holes.push(c);
    for (let i = 0; i < 10; i++) {
      const a = 0.62 + i * 0.5,
        k = new THREE.Path();
      k.absarc(Math.cos(a) * 0.0345, Math.sin(a) * 0.0345, 0.0079, 0, 2 * PI);
      sh.holes.push(k);
    }
    aggiungi(
      di,
      new THREE.ExtrudeGeometry(sh, { depth: 0.0025, bevelEnabled: false, curveSegments: 18 }),
      ne,
      0,
      0,
      0.0062,
      false,
    );
    cordone(
      di,
      [
        [0.049, -0.018, 0.011],
        [0.04, -0.02, 0.013],
        [0.034, -0.024, 0.012],
      ],
      0.002,
      OTTONE,
      false,
    );
  }
  const hs = (stanza.cornetta = gruppo(te, 0, 0.135, 0));
  cordone(
    hs,
    [
      [-0.088, 0.004, -0.004],
      [-0.06, 0.022, -0.004],
      [0, 0.028, -0.004],
      [0.06, 0.022, -0.004],
      [0.088, 0.004, -0.004],
    ],
    0.0135,
    ba,
    false,
  );
  for (const s of [-1, 1]) {
    const c = aggiungi(
      hs,
      tornito(
        [
          [0.001, -0.03],
          [0.026, -0.03],
          [0.03, -0.024],
          [0.028, -0.012],
          [0.018, 0.004],
          [0.012, 0.014],
          [0.001, 0.018],
        ],
        24,
      ),
      ba,
      s * 0.092,
      0.0,
      -0.004,
    );
    c.rotation.z = s * 0.2;
    const o = aggiungi(
      hs,
      tornito(
        [
          [0.001, -0.0315],
          [0.019, -0.0315],
          [0.02, -0.029],
        ],
        18,
      ),
      materiale(0x2c2420, 0.6),
      s * 0.092,
      0,
      -0.004,
    );
    o.rotation.z = s * 0.2;
  }
  /* filo a spirale e filo al muro */
  const pts = [];
  for (let i = 0; i <= 150; i++) {
    const t = i / 150,
      x = -0.1 - 0.075 * Math.sin(t * PI) - 0.0 * t,
      y = 0.12 - 0.105 * Math.min(1, t * 1.6) + (t > 0.62 ? 0 : 0),
      z = 0.0 + 0.09 * t - 0.02,
      an2 = i * 1.35;
    pts.push([x + Math.cos(an2) * 0.0062, y + Math.sin(an2) * 0.0062 * 0.8 + 0.004, z + Math.sin(an2) * 0.004]);
  }
  const cv0 = new THREE.CatmullRomCurve3(pts.map((e) => new THREE.Vector3(...e)));
  aggiungi(te, new THREE.TubeGeometry(cv0, 420, 0.0019, 5), ne);
  cordone(
    te,
    [
      [0, 0.012, -0.09],
      [0.03, 0.006, -0.15],
      [0.055, -0.02, -0.17],
      [0.05, -0.3, -0.18],
      [0.07, -0.46, -0.165],
    ],
    0.0025,
    ne,
    false,
  );
}

export function montaTelefono(stanza) {
  telefono(stanza, (stanza.tavolino = gruppo(stanza.pareteDestra, 2.6, 0, 0.24)));
}
