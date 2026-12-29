/* Lei: un solo modello per la stanza, il quadro, le foto e lo specchio. */

import { aggiungi, cilindro, gruppo, morbida, scatola, sfera, tubo } from '../grafica/forme.js';
import { colore, materiale, OTTONE } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, gradino, limita, PI } from '../nucleo/matematica.js';
import { ossoLaterale, pesiBusto, rivesti, segue, torsione } from './scheletro.js';

function texturePelle(mode) {
  return dipingi(512, 512, (g, w, h) => {
    const X = (x) => 256 + x * 232,
      Y = (y) => 256 - y * 232;
    let q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#c3ab8d');
    q.addColorStop(0.55, '#c9ae90');
    q.addColorStop(1, '#a88d72');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    const sm = (x, y, rx, ry, c) => {
      g.save();
      g.translate(X(x), Y(y));
      g.scale(rx * 232, ry * 232);
      const G = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      G.addColorStop(0, c);
      G.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = G;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    };
    const u = mode === 'urlo',
      ln = (p, lw, c) => {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(X(p[0]), Y(p[1]));
        g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5]));
        g.stroke();
      };
    for (const s of [-1, 1]) {
      sm(s * 0.62, -0.42, 0.3, 0.42, 'rgba(70,42,30,.5)');
      sm(s * 0.5, -0.12, 0.22, 0.16, 'rgba(190,120,96,.28)');
    }
    sm(0, -0.95, 0.7, 0.25, 'rgba(60,38,26,.4)');
    if (mode === 'giovane') lineamentiGiovani(sm, ln);
    else if (mode !== 'noface') {
      for (const s of [-1, 1]) {
        sm(s * 0.36, 0.1, 0.34, 0.27, u ? 'rgba(20,8,8,.95)' : 'rgba(66,38,32,.72)');
        sm(s * 0.36, -0.04, 0.26, 0.1, u ? 'rgba(40,10,12,.7)' : 'rgba(92,52,46,.5)');
        for (let i = 0; i < 9; i++)
          ln(
            [
              s * (0.2 + i * 0.04),
              0.345 + Math.sin((i / 8) * 3.1) * 0.045,
              s * (0.22 + i * 0.04),
              0.38 + Math.sin((i / 8) * 3.1) * 0.045,
              s * (0.26 + i * 0.042),
              0.365 + Math.sin((i / 8) * 3.1) * 0.04,
            ],
            3.2,
            'rgba(66,56,48,.75)',
          );
        ln([s * 0.17, -0.14, s * 0.32, -0.3, s * 0.33, -0.52], 2.6, 'rgba(80,48,36,.55)');
        ln([s * 0.24, -0.09, s * 0.38, -0.15, s * 0.54, -0.06], 1.8, 'rgba(80,46,38,.6)');
        ln([s * 0.62, 0.12, s * 0.72, 0.14, s * 0.8, 0.2], 1.5, 'rgba(90,58,44,.5)');
        ln([s * 0.62, 0.06, s * 0.73, 0.04, s * 0.8, 0.06], 1.5, 'rgba(90,58,44,.45)');
        sm(s * 0.075, -0.235, 0.05, 0.03, 'rgba(30,12,8,.9)');
      }
      for (let i = 0; i < 4; i++)
        ln(
          [-0.38 + i * 0.03, 0.52 + i * 0.075, 0, 0.49 + i * 0.075, 0.38 - i * 0.03, 0.52 + i * 0.075],
          1.5,
          'rgba(100,68,50,.42)',
        );
      for (let i = 0; i < 7; i++)
        ln([-0.12 + i * 0.04, -0.37, -0.115 + i * 0.038, -0.4, -0.11 + i * 0.037, -0.425], 1.3, 'rgba(90,54,42,.5)');
      if (u) {
        g.fillStyle = '#070202';
        g.beginPath();
        g.ellipse(X(0), Y(-0.6), 0.2 * 232, 0.27 * 232, 0, 0, 7);
        g.fill();
        g.strokeStyle = 'rgba(74,20,18,.9)';
        g.lineWidth = 7;
        g.stroke();
        g.fillStyle = '#8d8060';
        for (let i = 0; i < 7; i++)
          g.fillRect(
            X(-0.115 + i * 0.034),
            Y(-0.365 - 0.022 * Math.sin((i / 6) * 3.1) * -1),
            6.5,
            9 + ((i * 7) % 4) * 2,
          );
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++)
            ln(
              [
                s * (0.22 + i * 0.03),
                -0.35 - i * 0.09,
                s * (0.3 + i * 0.03),
                -0.4 - i * 0.08,
                s * (0.34 + i * 0.03),
                -0.3 - i * 0.09,
              ],
              1.8,
              'rgba(50,18,14,.6)',
            );
      } else if (mode === 'smile') {
        g.fillStyle = '#120403';
        g.beginPath();
        g.moveTo(X(-0.5), Y(-0.3));
        g.quadraticCurveTo(X(0), Y(-0.62), X(0.5), Y(-0.3));
        g.quadraticCurveTo(X(0), Y(-0.82), X(-0.5), Y(-0.3));
        g.fill();
        g.fillStyle = '#b3a582';
        for (let i = 0; i < 15; i++) {
          const t = -0.4 + i * 0.057;
          g.fillRect(X(t), Y(-0.45 + t * t * 0.72), 10, 13);
        }
      } else {
        ln([-0.21, -0.47, 0, -0.455, 0.21, -0.47], 7, 'rgba(122,58,50,.8)');
        ln([-0.22, -0.475, 0, -0.468, 0.22, -0.475], 2.6, 'rgba(44,14,12,.95)');
        sm(0, -0.56, 0.16, 0.045, 'rgba(90,50,40,.5)');
      }
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(96,60,38,${caso() * 0.2})`;
      g.beginPath();
      g.arc(caso() * w, caso() * h, 1 + caso() * 3.4, 0, 7);
      g.fill();
    }
    grana(g, w, h, 5000, 0.07);
  });
}

/** Lei il giorno delle nozze: gli stessi occhi, senza gli anni. */
function lineamentiGiovani(sm, ln) {
  for (const s of [-1, 1]) {
    sm(s * 0.36, 0.1, 0.24, 0.17, 'rgba(74,44,36,.5)');
    sm(s * 0.46, -0.16, 0.2, 0.15, 'rgba(200,110,96,.34)');
    ln([s * 0.19, 0.32, s * 0.36, 0.44, s * 0.58, 0.31], 6, 'rgba(46,32,24,.85)');
    ln([s * 0.2, 0.13, s * 0.36, 0.245, s * 0.56, 0.14], 4.5, 'rgba(24,14,10,.9)');
    ln([s * 0.54, 0.14, s * 0.6, 0.16, s * 0.64, 0.2], 3, 'rgba(24,14,10,.8)');
    sm(s * 0.065, -0.24, 0.035, 0.02, 'rgba(60,26,18,.8)');
  }
  sm(0, -0.49, 0.25, 0.085, 'rgba(110,22,24,1)');
  ln([-0.23, -0.455, 0, -0.51, 0.23, -0.455], 5.5, 'rgba(50,12,12,.9)');
  ln([-0.13, -0.43, -0.04, -0.405, 0, -0.42], 3, 'rgba(140,44,42,.8)');
  ln([0.13, -0.43, 0.04, -0.405, 0, -0.42], 3, 'rgba(140,44,42,.8)');
}

const textureOcchio = (u) =>
  dipingi(256, 128, (g, w, h) => {
    g.fillStyle = u ? '#cfc49c' : '#cbbfa6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(130,30,24,.55)';
    for (let i = 0; i < (u ? 34 : 10); i++) {
      const a = caso() * 6.3;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
      g.lineTo(64 + Math.cos(a + 0.2) * 22, 64 + Math.sin(a + 0.2) * 22);
      g.stroke();
    }
    g.fillStyle = u ? '#8f8f86' : '#3a3128';
    g.beginPath();
    g.arc(64, 64, u ? 11 : 17, 0, 7);
    g.fill();
    g.fillStyle = '#050303';
    g.beginPath();
    g.arc(64, 64, u ? 3.4 : 9.5, 0, 7);
    g.fill();
    if (!u) {
      g.fillStyle = 'rgba(255,250,235,.85)';
      g.beginPath();
      g.arc(59, 57, 2.6, 0, 7);
      g.fill();
    }
  });

export const textureCapelli = () =>
  dipingi(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#4b453f';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        const c = (52 + caso() * 90) | 0;
        g.strokeStyle = `rgba(${c},${(c * 0.94) | 0},${(c * 0.86) | 0},.55)`;
        g.lineWidth = 0.6 + caso() * 1.5;
        const x = caso() * w;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + caso() * 8 - 4, 80, x + caso() * 8 - 4, 170, x + caso() * 10 - 5, h);
        g.stroke();
      }
    },
    true,
  );

export function geometriaVolto(u) {
  const G = new THREE.SphereGeometry(1, 72, 60),
    a = G.attributes.position,
    uv = G.attributes.uv;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    uv.setXY(i, 0.5 + x * 0.453, 0.5 + y * 0.453);
    const f = gradino(0.1, 0.55, z),
      ax = Math.abs(x);
    let d = 0;
    d += 0.27 * gauss(x, 0, 0.1 + 0.05 * gradino(0.1, -0.2, y)) * gradino(0.3, -0.15, y) * gradino(-0.33, -0.2, y);
    d += 0.05 * gauss(x, 0, 0.12) * gauss(y, 0.12, 0.2);
    d -= 0.15 * gauss(ax, 0.36, 0.19) * gauss(y, 0.1, 0.14);
    d += 0.075 * gauss(y, 0.34, 0.1) * gradino(0.75, 0.2, ax);
    d += 0.07 * gauss(ax, 0.55, 0.18) * gauss(y, -0.1, 0.16);
    d -= 0.13 * gauss(ax, 0.52, 0.2) * gauss(y, -0.48, 0.2);
    d += 0.065 * gauss(y, -0.47, 0.09) * gauss(x, 0, 0.2);
    d += 0.12 * gauss(y, -0.88, 0.14) * gauss(x, 0, 0.26);
    if (u) d -= 0.42 * gauss(x, 0, 0.15) * gauss(y, -0.6, 0.2);
    z = z * (z > 0 ? 0.93 : 1) + d * f;
    x *= 1 - 0.36 * Math.pow(Math.max(0, -y), 1.5);
    x *= 1 - 0.06 * gauss(y, 0.2, 0.2) * f;
    if (u && y < -0.4) y -= (-0.4 - y) * 0.42;
    a.setXYZ(i, x * 0.078, y * 0.12, z * 0.096);
  }
  G.computeVertexNormals();
  return G;
}

function geometriaCapelli() {
  const G = new THREE.SphereGeometry(1, 60, 48),
    a = G.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      ax = Math.abs(x),
      line = 0.66 - 0.62 * Math.pow(ax, 2.1),
      f = gradino(0.02, 0.2, z) * gradino(line + 0.05, line - 0.05, y);
    let k = 1.1 + 0.018 * Math.sin(x * 46 + y * 5);
    k -= 0.03 * gauss(x, 0, 0.03) * gradino(0.2, 0.7, y);
    if (y < -0.35) k *= 1 - 0.5 * gradino(-0.35, -0.8, y);
    k = k * (1 - f) + 0.72 * f;
    a.setXYZ(i, x * 0.081 * k, y * 0.119 * k, z * 0.101 * k - 0.004);
  }
  G.computeVertexNormals();
  return G;
}

export const materialePelle = (m) =>
  condiviso('pelle' + m, () => new THREE.MeshStandardMaterial({ map: texturePelle(m), roughness: 0.62 }));

export const materialeOcchio = () =>
  condiviso('occhio', () => new THREE.MeshStandardMaterial({ map: textureOcchio(0), roughness: 0.18 }));

/** Colori di una mano anziana: pelle sottile, nocche arrossate, unghie curate. */
const PELLE_MANI = 0xc0a184;

/**
 * Mano di lei, con le dita lungo -y e il dorso verso +z; il pollice sta a +x (chi la usa la specchia).
 * `posata` la appoggia: nocche in alto e polpastrelli giù. `fede` le mette l'anello.
 */
export function mano(p, x, y, z, rx, rz, k = 1, { posata = false, fede = false } = {}) {
  const g = gruppo(p, x, y, z);
  const pelle = materiale(PELLE_MANI, 0.6);
  const nocche = materiale(0xbb9679, 0.62);
  const unghia = materiale(0xd9b9a4, 0.22);
  g.rotation.set(rx, 0, rz);
  g.scale.setScalar(k);
  const arco = posata ? 0.007 : 0.002;
  /* dorso: stretto al polso, largo alle nocche, coi tendini appena in rilievo */
  const dorso = morbida(0.05, 0.078, 0.021, 0.0098, (q) => {
    const giu = limita(0.5 - q.y / 0.078, 0, 1);
    q.x *= 0.72 + 0.4 * giu;
    if (q.z > 0) q.z += 0.0016 * Math.cos((q.x / 0.0135) * PI) * gradino(0.15, 0.7, giu);
    q.z += arco * giu * giu;
  });
  aggiungi(g, dorso, pelle, 0, -0.034, 0);
  aggiungi(
    g,
    tubo(
      [
        [0, 0.022, -0.002],
        [0, 0.004, -0.001],
        [0, -0.014, 0],
      ],
      [0.0165, 0.0172, 0.0185],
      0,
      16,
    ),
    pelle,
  ).scale.z = 0.78;

  /* anulare, medio, indice, mignolo: base x, lunghezza, apertura */
  const DITA = [
    [0.0195, 0.066, 0.07],
    [0.0065, 0.073, 0.015],
    [-0.0068, 0.069, -0.045],
    [-0.0192, 0.054, -0.13],
  ];
  DITA.forEach(([base, lungo, apri], i) => {
    /* tre falangi: ognuna si piega un po' più della precedente */
    const piega = posata ? [-0.12, -0.42, -0.62] : [-0.16 - i * 0.05, -0.42 - i * 0.05, -0.62 - i * 0.05];
    const inizio = [base, -0.066 + Math.abs(i - 1.2) * 0.0035, arco];
    const punti = [[base * 0.9, -0.05, arco * 0.6], inizio];
    let [px, py, pz] = inizio;
    [0.46, 0.31, 0.23].forEach((parte, j) => {
      const l = lungo * parte;
      px += Math.sin(apri) * l;
      py -= Math.cos(piega[j]) * l;
      pz += Math.sin(piega[j]) * l;
      punti.push([px, py, pz]);
    });
    const r = i === 3 ? 0.84 : 1;
    aggiungi(
      g,
      tubo(
        punti,
        [0.0082, 0.0082, 0.0071, 0.0062, 0.0048].map((q) => q * r),
        0,
        14,
      ),
      pelle,
    );
    const [, , seconda, terza, punta] = punti;
    sfera(g, 0.0049 * r, ...punta, pelle);
    /* nocche appena più larghe e rosse */
    aggiungi(
      g,
      new THREE.SphereGeometry(0.00715 * r, 12, 9),
      nocche,
      seconda[0],
      seconda[1],
      seconda[2] + 0.0006,
    ).scale.set(1.04, 1.1, 0.98);
    aggiungi(g, new THREE.SphereGeometry(0.00615 * r, 12, 9), nocche, terza[0], terza[1], terza[2] + 0.0003);
    aggiungi(
      g,
      new THREE.SphereGeometry(0.0088 * r, 12, 9),
      nocche,
      inizio[0],
      inizio[1] + 0.002,
      inizio[2] + 0.0035,
    ).scale.set(0.95, 1.1, 0.62);
    /* unghia ovale sul dorso dell'ultima falange */
    const u = aggiungi(
      g,
      new THREE.SphereGeometry(1, 12, 8),
      unghia,
      (terza[0] + punta[0] * 2) / 3,
      (terza[1] + punta[1] * 2) / 3,
      (terza[2] + punta[2] * 2) / 3 + 0.0036 * r,
      false,
    );
    u.scale.set(0.0036 * r, 0.0066 * r, 0.0014);
    u.rotation.x = -piega[2] * -1;
    if (fede && i === 2) {
      const anello = aggiungi(
        g,
        new THREE.TorusGeometry(0.0078, 0.0013, 8, 24),
        OTTONE,
        inizio[0] * 0.7 + seconda[0] * 0.3 - 0.0002,
        inizio[1] * 0.55 + seconda[1] * 0.45,
        inizio[2] * 0.55 + seconda[2] * 0.45,
      );
      anello.rotation.set(PI / 2 + piega[0], 0, 0);
    }
  });
  const pollice = posata
    ? [
        [0.012, -0.014, -0.002],
        [0.027, -0.03, -0.004],
        [0.037, -0.052, -0.007],
        [0.036, -0.073, -0.011],
      ]
    : [
        [0.012, -0.014, -0.002],
        [0.026, -0.031, -0.006],
        [0.032, -0.055, -0.013],
        [0.027, -0.077, -0.019],
      ];
  aggiungi(g, tubo(pollice, [0.0125, 0.0102, 0.0084, 0.0058], 0, 14), pelle);
  sfera(g, 0.006, ...pollice[3], pelle);
  aggiungi(g, new THREE.SphereGeometry(0.0084, 12, 9), nocche, ...pollice[2]);
  const u = aggiungi(
    g,
    new THREE.SphereGeometry(1, 12, 8),
    unghia,
    pollice[3][0] + 0.002,
    pollice[3][1] + 0.004,
    pollice[3][2] + 0.0046,
    false,
  );
  u.scale.set(0.0042, 0.0074, 0.0016);
  return g;
}

/* Gomito e polso nelle tre pose, misurati da terra. In grembo le mani si toccano; a tavola stanno sul legno. */
const BRACCIA = {
  inPiedi: { gomito: [0.215, 1.08, -0.005], polso: [0.205, 0.818, 0.052] },
  inGrembo: { gomito: [0.205, 0.745, 0.03], polso: [0.092, 0.742, 0.25] },
  aTavola: { gomito: [0.21, 0.815, 0.205], polso: [0.128, 0.79, 0.475] },
};

function giuntiSignora(posa) {
  const by = posa === 'inPiedi' ? 0 : -0.36;
  const elenco = {
    bacino: { punto: [0, 0.98 + by, 0] },
    gonna: { punto: [0, 0.94 + by, 0], padre: 'bacino' },
    busto: { punto: [0, 1.08 + by, 0], padre: 'bacino' },
    petto: { punto: [0, 1.22 + by, 0], padre: 'busto' },
  };
  for (const s of [-1, 1]) {
    const osso = (nome) => ossoLaterale(nome, s);
    const metti = (nome, padre, [x, y, z]) => (elenco[osso(nome)] = { punto: [s * x, y, z], padre });
    metti('spalla', 'petto', [0.162, 1.373 + by, 0]);
    metti('gomito', osso('spalla'), BRACCIA[posa].gomito);
    metti('polso', osso('gomito'), BRACCIA[posa].polso);
  }
  return elenco;
}
const GIUNTI_SIGNORA = Object.fromEntries(Object.keys(BRACCIA).map((posa) => [posa, giuntiSignora(posa)]));

const stoffaNera = () =>
  condiviso('stoffa-lei', () => new THREE.MeshStandardMaterial({ color: colore(0x1c1a20), roughness: 0.92, side: 2 }));

function corpoSignora(g, posa) {
  const sit = posa !== 'inPiedi';
  const V = (a) => a.map((q) => new THREE.Vector2(...q)),
    blk = stoffaNera(),
    wh = materiale(0xcfc6b2, 0.9);
  const by = sit ? -0.36 : 0;
  const bu = aggiungi(
    g,
    new THREE.LatheGeometry(
      V([
        [0.135, 1.0],
        [0.15, 1.12],
        [0.178, 1.26],
        [0.186, 1.35],
        [0.165, 1.41],
        [0.1, 1.452],
        [0.052, 1.475],
        [0.046, 1.5],
      ]),
      30,
    ),
    blk,
    0,
    by,
    0,
  );
  bu.scale.z = 0.66;
  segue(bu, pesiBusto(by, false, 1.03));
  if (sit) {
    const la = aggiungi(g, new THREE.SphereGeometry(1, 28, 18), blk, 0, 0.6, 0.2);
    la.scale.set(0.215, 0.115, 0.32);
    segue(la, 'bacino');
    const sk = aggiungi(
      g,
      new THREE.LatheGeometry(
        V([
          [0.2, 0],
          [0.19, 0.2],
          [0.175, 0.42],
          [0.15, 0.6],
        ]),
        26,
      ),
      blk,
      0,
      0,
      0.38,
    );
    sk.scale.z = 0.7;
    segue(sk, 'bacino');
  } else {
    const sk = aggiungi(
      g,
      new THREE.LatheGeometry(
        V([
          [0.31, 0.01],
          [0.285, 0.2],
          [0.245, 0.5],
          [0.2, 0.8],
          [0.142, 0.98],
          [0.135, 1.02],
        ]),
        34,
      ),
      blk,
    );
    sk.scale.z = 0.8;
    segue(sk, ({ y }) => {
      const orlo = gradino(1, 0.7, y);
      return [
        ['bacino', 1 - orlo],
        ['gonna', orlo],
      ];
    });
    const a = sk.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const X = a.getX(i),
        Y = a.getY(i),
        Z = a.getZ(i),
        k = 1 + 0.05 * Math.sin(Math.atan2(Z, X) * 13) * (1 - Y);
      a.setXYZ(i, X * k, Y, Z * k);
    }
    sk.geometry.computeVertexNormals();
  }
  const lim = (p, ax, ay, az, bx, yb, bz, r0, r1) => {
    const A = new THREE.Vector3(ax, ay, az),
      B = new THREE.Vector3(bx, yb, bz),
      d = B.clone().sub(A),
      m = aggiungi(p, new THREE.CylinderGeometry(r1, r0, d.length(), 12), blk);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  for (const s of [-1, 1]) {
    const braccio = segue(gruppo(g), ossoLaterale('spalla', s)),
      avambraccio = segue(gruppo(g), ossoLaterale('gomito', s));
    const sh = sfera(braccio, 0.058, s * 0.158, 1.375 + by, 0, blk);
    sh.scale.z = 0.85;
    const { gomito, polso } = BRACCIA[posa];
    const [gx, gy, gz] = gomito;
    const [px, py, pz] = polso;
    lim(braccio, s * 0.165, 1.37 + by, 0, s * gx, gy, gz, 0.052, 0.042);
    sfera(avambraccio, 0.042, s * gx, gy, gz, blk);
    /* polsino bianco, come il colletto */
    const k = 0.07;
    const orlo = [s * (px + (gx - px) * k), py + (gy - py) * k, pz + (gz - pz) * k];
    lim(avambraccio, s * gx, gy, gz, ...orlo, 0.042, 0.029);
    lim(avambraccio, ...orlo, s * px, py, pz, 0.0305, 0.0265).material = wh;
    const fede = s > 0;
    let h;
    if (posa === 'inPiedi') {
      h = mano(g, s * px, py - 0.004, pz + 0.001, -0.1, s * 0.03, 1.3, { fede });
      h.rotation.y = s * 1.05;
    } else if (posa === 'aTavola')
      h = mano(g, s * px, py - 0.002, pz + 0.006, -1.47, s * 0.32, 1.12, { posata: true, fede });
    else h = mano(g, s * px, py - 0.002, pz + 0.004, -1.32, s * 0.75, 1.12, { posata: true, fede });
    h.scale.x *= -s;
    segue(h, ossoLaterale('polso', s));
  }
  /* colletto e spilla del ritratto */
  for (const s of [-1, 1]) {
    const c = scatola(g, 0.1, 0.034, 0.008, s * 0.04, 1.437 + by, 0.082, wh, false);
    c.rotation.set(-0.62, s * 0.35, s * 0.72);
    segue(c, 'petto');
  }
  const br = sfera(g, 0.0135, 0, 1.402 + by, 0.108, OTTONE);
  br.scale.z = 0.5;
  segue(br, 'petto');
}

/** `seduta` può essere 'aTavola', con le mani sul legno, o true: in grembo. */
export function signora(p, x, z, ry = 0, seduta = false) {
  const g = gruppo(p, x, 0, z, ry);
  const sit = Boolean(seduta);
  const posa = seduta === 'aTavola' ? seduta : sit ? 'inGrembo' : 'inPiedi';
  /* la stoffa è solo sua: nelle foto cambia colore */
  g.stoffa = stoffaNera().clone();
  g.stoffa.skinning = true;
  const { petto } = rivesti(
    g,
    'signora-' + posa,
    GIUNTI_SIGNORA[posa],
    (modello) => corpoSignora(modello, posa),
    (m) => (m === stoffaNera() ? g.stoffa : null),
  );
  const N0 = gruppo(petto, 0, 0.27, 0.004);
  cilindro(N0, 0.037, 0.046, 0.12, 0, 0, 0, materialePelle('noface'), 20);
  const hd = (g.testa = gruppo(N0, 0, 0.135, 0.012));
  const fc = aggiungi(hd, condiviso('volto', () => geometriaVolto(0)).clone(), materialePelle('calma'));
  const ha = (g.capelli = new THREE.MeshStandardMaterial({
    map: condiviso('capelli', textureCapelli),
    roughness: 0.8,
  }));
  aggiungi(hd, geometriaCapelli(), ha);
  const bn = aggiungi(hd, new THREE.SphereGeometry(0.05, 26, 18), ha, 0, 0.142, -0.026);
  bn.scale.set(1.05, 0.82, 1);
  const rg = aggiungi(hd, new THREE.TorusGeometry(0.03, 0.008, 8, 24), ha, 0, 0.118, -0.022);
  rg.rotation.x = PI / 2;
  g.occhi = [-1, 1].map((s) => {
    const o = gruppo(hd, s * 0.0275, 0.0125, 0.0625);
    const b = aggiungi(o, new THREE.SphereGeometry(0.0152, 24, 18), materialeOcchio(), 0, 0, 0, false);
    const up = aggiungi(
        o,
        new THREE.SphereGeometry(0.0164, 20, 10, 0, 2 * PI, 0, PI * 0.41),
        materialePelle('noface'),
        0,
        0,
        0,
        false,
      ),
      lo = aggiungi(
        o,
        new THREE.SphereGeometry(0.0161, 20, 10, 0, 2 * PI, 0, PI * 0.33),
        materialePelle('noface'),
        0,
        0,
        0,
        false,
      );
    up.rotation.x = 0.1;
    lo.rotation.x = PI - 0.06;
    o.b = b;
    o.up = up;
    o.lo = lo;
    o.aperta = 0.1;
    return o;
  });
  g.volto = (m) => {
    if (g.m === m) return;
    g.m = m;
    const u = (g.sbarrati = m === 'urlo');
    fc.geometry = u
      ? condiviso('voltoU', () => geometriaVolto(1)).clone()
      : condiviso('volto', () => geometriaVolto(0)).clone();
    fc.material = materialePelle(m);
    g.occhi.forEach((o) => {
      o.visible = m !== 'noface';
      o.b.material = u
        ? condiviso(
            'occhioU',
            () => new THREE.MeshStandardMaterial({ map: textureOcchio(1), roughness: 0.12, emissive: 0x2a261a }),
          )
        : materialeOcchio();
      o.up.rotation.x = o.aperta = u ? -0.22 : 0.1;
      o.lo.rotation.x = u ? PI + 0.2 : PI - 0.06;
      o.b.scale.setScalar(u ? 1.09 : 1);
    });
  };
  const v = new THREE.Vector3();
  g.guarda = (t) => {
    g.occhi.forEach((o) => {
      v.copy(t);
      o.worldToLocal(v);
      const x = limita(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.4, 0.4);
      const y = limita(Math.atan2(v.x, v.z), -0.62, 0.62);
      if (g.viva) o.mira = { x, y };
      else o.b.rotation.set(x, y, 0, 'YXZ');
    });
  };
  /* gira la testa verso di te: oltre quello che un collo permette */
  g.gira = (t, inclinazione = 0) => {
    v.copy(t);
    N0.worldToLocal(v);
    const pitch = limita(-Math.atan2(v.y - 0.13, Math.hypot(v.x, v.z)), -0.4, 0.5);
    const yaw = Math.atan2(v.x, v.z) + torsione(g);
    if (g.viva) Object.assign(g.mira, { yaw, pitch, inclinazione });
    else hd.rotation.set(pitch, yaw, inclinazione, 'YXZ');
  };
  return g;
}
