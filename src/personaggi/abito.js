/* Il vestito di lui: giacca di lana, camicia, cravatta, pantaloni. Scolpito per sezioni, non assemblato a pezzi. */

import { aggiungi, cilindro, daVertici, gruppo, morbida, tubo } from '../grafica/forme.js';
import { materiale, NERO } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { gradino, limita, morbido, PI } from '../nucleo/matematica.js';
import { ossoLaterale, pesiBusto, pesiGamba, pesiManica, segue } from './scheletro.js';

/** Sezioni del busto dal basso: altezza, mezza larghezza, profondità davanti, profondità dietro. */
const SEZIONI = [
  [0.76, 0.19, 0.12, 0.112],
  [0.86, 0.191, 0.124, 0.115],
  [1.0, 0.18, 0.119, 0.102],
  [1.08, 0.177, 0.119, 0.098],
  [1.2, 0.189, 0.126, 0.108],
  [1.32, 0.2, 0.125, 0.115],
  [1.39, 0.196, 0.113, 0.11],
  [1.435, 0.172, 0.094, 0.1],
  [1.465, 0.128, 0.078, 0.086],
  [1.49, 0.082, 0.064, 0.071],
  [1.505, 0.066, 0.057, 0.063],
];
const SPIGOLO = 2.4;
const ORLO = SEZIONI[0][0];
const COLLO = SEZIONI[SEZIONI.length - 1][0];
const CHIUSURA = 1.13;
const TRAMA = 0.07;

function sezione(y) {
  let i = SEZIONI.findIndex((s) => s[0] >= y);
  if (i < 0) i = SEZIONI.length - 1;
  if (i === 0) i = 1;
  const [y0, ...prima] = SEZIONI[i - 1];
  const [y1, ...dopo] = SEZIONI[i];
  const k = morbido(limita((y - y0) / (y1 - y0), 0, 1)) * 0.4 + limita((y - y0) / (y1 - y0), 0, 1) * 0.6;
  return prima.map((valore, j) => valore + (dopo[j] - valore) * k);
}

/** Quanto sporge il petto in un punto: serve ad appoggiarci sopra camicia, risvolti e tasche. */
function petto(x, y) {
  const [larghezza, davanti] = sezione(y);
  const k = Math.min(0.999, Math.abs(x) / larghezza);
  return davanti * Math.pow(1 - Math.pow(k, SPIGOLO), 1 / SPIGOLO);
}

function geometriaBusto() {
  const giri = 56;
  const file = 44;
  const posizioni = [];
  const uv = [];
  const indici = [];
  const punta = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / SPIGOLO);
  for (let r = 0; r <= file; r++) {
    const y = ORLO + ((COLLO - ORLO) * r) / file;
    const [larghezza, davanti, dietro] = sezione(y);
    for (let c = 0; c <= giri; c++) {
      const a = (c / giri) * 2 * PI - PI / 2;
      const s = Math.sin(a);
      posizioni.push(punta(Math.cos(a)) * larghezza, y, punta(s) * (s > 0 ? davanti : dietro));
      uv.push(((c / giri) * 1.05) / TRAMA, y / TRAMA);
      if (r < file && c < giri) {
        const i = r * (giri + 1) + c;
        indici.push(i, i + giri + 1, i + 1, i + 1, i + giri + 1, i + giri + 2);
      }
    }
  }
  return daVertici(posizioni, uv, indici);
}

/** Pezza di stoffa appoggiata sul petto, tra due bordi che dipendono dall'altezza. */
function pezza(sinistra, destra, basso, alto, stacco) {
  const colonne = 6;
  const file = 26;
  const posizioni = [];
  const uv = [];
  const indici = [];
  for (let r = 0; r <= file; r++) {
    const y = basso + ((alto - basso) * r) / file;
    for (let c = 0; c <= colonne; c++) {
      const x = sinistra(y) + ((destra(y) - sinistra(y)) * c) / colonne;
      posizioni.push(x, y, petto(x, y) + stacco);
      uv.push(x / TRAMA, y / TRAMA);
      if (r < file && c < colonne) {
        const i = r * (colonne + 1) + c;
        indici.push(i, i + 1, i + colonne + 1, i + 1, i + colonne + 2, i + colonne + 1);
      }
    }
  }
  return daVertici(posizioni, uv, indici);
}

const textureLana = (fondo, chiaro, scuro) =>
  dipingi(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = fondo;
      g.fillRect(0, 0, w, h);
      /* spina di pesce */
      for (let x = 0; x < 8; x++)
        for (let y = -2; y < 18; y++) {
          g.strokeStyle = y % 2 ? chiaro : scuro;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x * 16, y * 8 + (x % 2 ? 0 : 12));
          g.lineTo(x * 16 + 16, y * 8 + (x % 2 ? 12 : 0));
          g.stroke();
        }
      grana(g, w, h, 1800, 0.12);
    },
    true,
  );

const lana = (chiave, ...tinte) =>
  condiviso(chiave, () => new THREE.MeshStandardMaterial({ map: textureLana(...tinte), roughness: 0.95, side: 2 }));
const lanaGiacca = () => lana('lana-giacca', '#6a5947', 'rgba(150,128,100,.3)', 'rgba(40,28,18,.34)');
const lanaRisvolti = () => lana('lana-risvolti', '#766450', 'rgba(160,138,108,.3)', 'rgba(48,34,22,.3)');
const lanaPantaloni = () => lana('lana-pantaloni', '#47423c', 'rgba(110,102,92,.22)', 'rgba(20,18,16,.3)');
const cotone = () => materiale(0xd8cfba, 0.85, { side: 2 });

/** Mezza larghezza dello scollo a V. */
const scollo = (y) =>
  0.064 * Math.pow(limita((y - CHIUSURA) / 0.34, 0, 1), 0.85) * (1 - 0.55 * gradino(1.465, 1.49, y));

function risvolto(y) {
  if (y > 1.385) return 0.05 - (y - 1.385) * 0.2;
  if (y > 1.365) return 0.036;
  return 0.074 * Math.pow(limita((y - CHIUSURA) / 0.235, 0, 1), 0.7);
}

function davanti(g) {
  aggiungi(
    g,
    pezza(
      (y) => -scollo(y) - 0.012,
      (y) => scollo(y) + 0.012,
      CHIUSURA,
      1.5,
      0.006,
    ),
    cotone(),
  );
  const seta = materiale(0x5c1d17, 0.45, { side: 2 });
  const cravatta = (y) => 0.011 + (1.46 - y) * 0.062;
  aggiungi(
    g,
    pezza((y) => -cravatta(y), cravatta, CHIUSURA + 0.02, 1.462, 0.008),
    seta,
  );
  aggiungi(
    g,
    morbida(0.036, 0.036, 0.024, 0.01, (v) => (v.x *= 1 + v.y * 9)),
    seta,
    0,
    1.468,
    petto(0, 1.468) + 0.012,
  );

  for (const s of [-1, 1]) {
    aggiungi(
      g,
      pezza(
        (y) => s * scollo(y),
        (y) => s * (scollo(y) + risvolto(y)),
        CHIUSURA,
        1.47,
        0.013,
      ),
      lanaRisvolti(),
    ).material.side = 2;
    aggiungi(
      g,
      pezza(
        () => s * 0.07,
        () => s * 0.15,
        0.925,
        0.965,
        0.009,
      ),
      lanaRisvolti(),
    );
    /* punte del colletto */
    const z = petto(0.045, 1.44);
    const ala = [
      s * 0.006,
      1.498,
      0.071,
      s * 0.056,
      1.515,
      0.034,
      s * 0.056,
      1.442,
      z + 0.02,
      s * 0.012,
      1.474,
      petto(0, 1.474) + 0.022,
    ];
    aggiungi(g, daVertici(ala, [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 2, 0, 2, 3]), cotone());
  }
  aggiungi(
    g,
    pezza(
      () => 0.074,
      () => 0.134,
      1.268,
      1.282,
      0.008,
    ),
    lanaRisvolti(),
  );
  aggiungi(
    g,
    pezza(
      () => 0.082,
      (y) => 0.126 - (y - 1.28) * 0.5,
      1.28,
      1.302,
      0.005,
    ),
    cotone(),
  );

  /* la giacca si chiude con due bottoni e si apre sotto */
  aggiungi(
    g,
    pezza(
      () => 0.012,
      () => 0.0155,
      ORLO,
      CHIUSURA + 0.01,
      0.003,
    ),
    NERO,
    0,
    0,
    0,
    false,
  );
  const apertura = (y) => 0.045 * Math.pow(limita((0.85 - y) / 0.09, 0, 1), 1.5);
  aggiungi(
    g,
    pezza(
      (y) => 0.014 - apertura(y),
      (y) => 0.014 + apertura(y),
      ORLO,
      0.85,
      0.004,
    ),
    lanaPantaloni(),
    0,
    0,
    0,
    false,
  );
  for (const y of [1.105, 0.99]) {
    const bottone = cilindro(g, 0.0105, 0.0105, 0.005, 0, y, petto(0, y) + 0.004, materiale(0x1d130c, 0.35), 16);
    bottone.rotation.x = PI / 2;
  }
}

export function giacca(g, base) {
  const busto = segue(gruppo(g, 0, base, 0), 'petto');
  const stoffa = pesiBusto(base, base === 0);
  segue(aggiungi(busto, geometriaBusto(), lanaGiacca()), stoffa);
  davanti(segue(gruppo(busto), stoffa));
  const fascetta = cilindro(busto, 0.0575, 0.061, 0.045, 0, 1.507, 0.001, cotone(), 28);
  fascetta.rotation.x = 0.12;
}

export function maniche(g, base, seduto) {
  for (const s of [-1, 1]) {
    const punti = seduto
      ? [
          [0.12, 1.085, 0],
          [0.172, 1.074, 0],
          [0.212, 1.0, 0.01],
          [0.24, 0.85, 0.07],
          [0.2, 0.72, 0.21],
          [0.135, 0.662, 0.32],
        ]
      : [
          [0.12, 1.385, 0],
          [0.172, 1.374, 0],
          [0.207, 1.3, 0],
          [0.227, 1.13, -0.012],
          [0.232, 0.99, 0.012],
          [0.237, 0.875, 0.045],
        ];
    const lungo = punti.map(([x, y, z]) => [s * x, y, z]);
    segue(aggiungi(g, tubo(lungo, [0.04, 0.057, 0.057, 0.051, 0.047, 0.043]), lanaGiacca()), pesiManica(s));
    const [prima, polso] = lungo.slice(-2);
    const oltre = polso.map((v, i) => v + (v - prima[i]) * 0.13);
    segue(aggiungi(g, tubo([polso, oltre], [0.034, 0.033]), cotone()), ossoLaterale('gomito', s));
  }
}

export function pantaloni(g, seduto) {
  const suola = materiale(0x0c0908, 0.7);
  const cuoio = materiale(0x2a1710, 0.28);
  for (const s of [-1, 1]) {
    const punti = seduto
      ? [
          [0.09, 0.51, -0.06],
          [0.1, 0.53, 0.18],
          [0.108, 0.53, 0.38],
          [0.11, 0.47, 0.45],
          [0.11, 0.3, 0.45],
          [0.11, 0.07, 0.44],
        ]
      : [
          [0.082, 0.9, 0],
          [0.09, 0.74, 0],
          [0.094, 0.48, 0.01],
          [0.096, 0.28, 0],
          [0.098, 0.12, -0.004],
          [0.1, 0.055, 0],
        ];
    const raggi = seduto ? [0.1, 0.09, 0.072, 0.068, 0.058, 0.06] : [0.1, 0.092, 0.069, 0.062, 0.06, 0.063];
    const gamba = tubo(
      punti.map(([x, y, z]) => [s * x, y, z]),
      raggi,
      0.09,
    );
    segue(aggiungi(g, gamba, lanaPantaloni()), pesiGamba(s, seduto ? 0.5 : 0.4));
    const scarpa = gruppo(g, s * (seduto ? 0.11 : 0.104), 0, seduto ? 0.49 : 0.05, s * 0.14);
    segue(scarpa, ossoLaterale('caviglia', s));
    const tomaia = (v) => {
      const punta = gradino(0.02, 0.14, v.z);
      if (v.y > 0.008) v.y -= (v.y + 0.035) * punta * 0.38;
      v.x *= 1 - punta * 0.24 - gradino(-0.06, -0.14, v.z) * 0.16;
    };
    aggiungi(scarpa, morbida(0.094, 0.076, 0.282, 0.034, tomaia), cuoio, 0, 0.052, 0);
    aggiungi(scarpa, morbida(0.093, 0.014, 0.282, 0.006, tomaia), suola, 0, 0.008, 0);
  }
}
