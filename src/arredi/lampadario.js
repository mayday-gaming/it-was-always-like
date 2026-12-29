/* Lampadario di seta plissettata: rosone di gesso, catena, tre lampadine a fiamma e frangia di perline. */

import { aggiungi, cordone, daVertici, gruppo, tornito, tubo } from '../grafica/forme.js';
import { colore, luminoso, materiale, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gradino, PI } from '../nucleo/matematica.js';

const SPICCHI = 10;
const CIMA = -0.2;
const FONDO = -0.4;
const LAMPADINE = 3;

const gesso = () => materiale(0xc4bba5, 0.95);

/** Raggio e altezza della seta: `t` va dalla cima all'orlo, `a` gira intorno. */
function seta(t, a) {
  const smerlo = Math.sin((a * SPICCHI) / 2) ** 2;
  const raggio = 0.082 + 0.2 * Math.pow(t, 1.55) + 0.012 * gradino(0.88, 1, t);
  return {
    r: raggio * (1 - 0.055 * smerlo * Math.sin(Math.min(1, t * 1.15) * PI * 0.62)),
    y: CIMA + (FONDO - CIMA) * t - 0.03 * smerlo * Math.pow(t, 5),
  };
}

function geometriaSeta() {
  const giri = SPICCHI * 12;
  const file = 22;
  const posizioni = [];
  const uv = [];
  const indici = [];
  for (let i = 0; i <= file; i++)
    for (let c = 0; c <= giri; c++) {
      const a = (c / giri) * 2 * PI;
      const { r, y } = seta(i / file, a);
      posizioni.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uv.push((c / giri) * SPICCHI, 1 - i / file);
      if (i < file && c < giri) {
        const q = i * (giri + 1) + c;
        indici.push(q, q + 1, q + giri + 1, q + 1, q + giri + 2, q + giri + 1);
      }
    }
  return daVertici(posizioni, uv, indici);
}

/* uno spicchio di seta: pieghe fitte, un ramo ricamato, l'ingiallito vicino alle lampadine */
const textureSeta = () =>
  dipingi(
    256,
    512,
    (g, w, h) => {
      const G = g.createLinearGradient(0, 0, 0, h);
      G.addColorStop(0, '#8d5a24');
      G.addColorStop(0.3, '#d59a4c');
      G.addColorStop(0.68, '#f2cf8c');
      G.addColorStop(0.9, '#dba659');
      G.addColorStop(1, '#a86a2e');
      g.fillStyle = G;
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = 'rgba(96,48,12,.2)';
        g.fillRect(x, 0, 2.4, h);
        g.fillStyle = 'rgba(255,240,200,.16)';
        g.fillRect(x + 4, 0, 1.6, h);
      }
      g.strokeStyle = g.fillStyle = 'rgba(112,36,22,.62)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(128, 470);
      g.bezierCurveTo(96, 390, 164, 330, 128, 236);
      g.stroke();
      for (const [x, y, giro] of [
        [104, 414, -0.8],
        [142, 372, 0.8],
        [152, 326, 0.6],
        [112, 292, -0.7],
      ]) {
        g.beginPath();
        g.ellipse(x, y, 22, 8, giro, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 2 * PI;
        g.beginPath();
        g.ellipse(128 + Math.cos(a) * 15, 226 + Math.sin(a) * 15, 13, 7, a, 0, 7);
        g.fill();
      }
      /* stecche e bordi */
      const S = g.createLinearGradient(0, 0, w, 0);
      S.addColorStop(0, 'rgba(60,26,6,.72)');
      S.addColorStop(0.05, 'rgba(60,26,6,.1)');
      S.addColorStop(0.95, 'rgba(60,26,6,.1)');
      S.addColorStop(1, 'rgba(60,26,6,.72)');
      g.fillStyle = S;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(92,40,14,.8)';
      g.fillRect(0, h - 15, w, 15);
      g.fillRect(0, 0, w, 12);
      /* polvere e una vecchia bruciatura */
      for (let i = 0; i < 26; i++) {
        const x = caso() * w;
        const y = caso() * h * 0.5;
        const r = 12 + caso() * 40;
        const P = g.createRadialGradient(x, y, 0, x, y, r);
        P.addColorStop(0, 'rgba(66,40,16,.2)');
        P.addColorStop(1, 'rgba(66,40,16,0)');
        g.fillStyle = P;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    },
    true,
  );

function materialeSeta() {
  const mappa = condiviso('seta-lampadario', textureSeta);
  return new THREE.MeshStandardMaterial({
    map: mappa,
    emissiveMap: mappa,
    color: colore(0xe9c98f),
    emissive: colore(0xf2b566),
    emissiveIntensity: 0.75,
    side: 2,
    roughness: 0.85,
  });
}

function rosone(c) {
  aggiungi(
    c,
    tornito(
      [
        [0.001, -0.024],
        [0.07, -0.024],
        [0.085, -0.016],
        [0.11, -0.02],
        [0.13, -0.012],
        [0.2, -0.012],
        [0.212, -0.022],
        [0.232, -0.022],
        [0.246, -0.008],
        [0.26, 0],
      ],
      64,
    ),
    gesso(),
  ).material.side = 2;
  for (let i = 0; i < 16; i++) {
    const foglia = gruppo(c, 0, -0.013, 0, (i / 16) * 2 * PI);
    aggiungi(foglia, new THREE.SphereGeometry(1, 12, 8), gesso(), 0.166, 0, 0).scale.set(
      0.034,
      0.011,
      i % 2 ? 0.012 : 0.02,
    );
    aggiungi(foglia, new THREE.SphereGeometry(0.0085, 8, 6), gesso(), 0.222, -0.011, 0);
  }
}

/** Tutto l'ottone: rosetta, catena, fusto, bracci e portalampade. */
function armatura(p) {
  aggiungi(
    p,
    tornito(
      [
        [0.001, -0.064],
        [0.012, -0.062],
        [0.02, -0.052],
        [0.052, -0.042],
        [0.062, -0.03],
        [0.064, -0.022],
      ],
      36,
    ),
    OTTONE,
  ).material.side = 2;
  for (let i = 0; i < 6; i++) {
    const anello = aggiungi(p, new THREE.TorusGeometry(0.0095, 0.0023, 8, 18), OTTONE, 0, -0.072 - i * 0.0145, 0);
    anello.scale.set(0.72, 1.15, 1);
    anello.rotation.y = i % 2 ? PI / 2 : 0;
  }
  const fusto = [
    [0.001, -0.152],
    [0.006, -0.155],
    [0.0145, -0.166],
    [0.008, -0.178],
    [0.0065, -0.2],
    [0.0065, -0.262],
    [0.016, -0.274],
    [0.0225, -0.292],
    [0.016, -0.312],
    [0.0075, -0.324],
    [0.0115, -0.336],
    [0.0055, -0.352],
    [0.0095, -0.364],
    [0.001, -0.378],
  ];
  aggiungi(p, tornito(fusto, 28), OTTONE).material.side = 2;
  aggiungi(p, new THREE.TorusGeometry(0.083, 0.003, 8, 48), OTTONE, 0, CIMA + 0.001, 0).rotation.x = PI / 2;
  for (let i = 0; i < LAMPADINE; i++) {
    const a = (i / LAMPADINE) * 2 * PI + 0.4;
    const [x, z] = [Math.cos(a), Math.sin(a)];
    const curva = [
      [0.012, -0.292],
      [0.05, -0.318],
      [0.088, -0.312],
      [0.098, -0.288],
    ].map(([r, y]) => [x * r, y, z * r]);
    aggiungi(p, tubo(curva, [0.0042, 0.0038, 0.0038, 0.0042], 0, 10), OTTONE);
    aggiungi(
      p,
      tornito(
        [
          [0.001, -0.29],
          [0.014, -0.288],
          [0.021, -0.281],
          [0.011, -0.28],
          [0.0095, -0.262],
          [0.001, -0.262],
        ],
        20,
      ),
      OTTONE,
      x * 0.098,
      0,
      z * 0.098,
    ).material.side = 2;
    /* raggi che reggono la seta */
    const b = a + PI / LAMPADINE;
    cordone(
      p,
      [
        [Math.cos(b) * 0.006, -0.196, Math.sin(b) * 0.006],
        [Math.cos(b) * 0.045, -0.192, Math.sin(b) * 0.045],
        [Math.cos(b) * 0.083, -0.2, Math.sin(b) * 0.083],
      ],
      0.0018,
      OTTONE,
      false,
    );
  }
}

function fiamme(p) {
  const vetro = luminoso(0xffe9bd);
  const profilo = [
    [0.001, -0.262],
    [0.009, -0.26],
    [0.0165, -0.244],
    [0.0165, -0.23],
    [0.009, -0.208],
    [0.001, -0.194],
  ];
  for (let i = 0; i < LAMPADINE; i++) {
    const a = (i / LAMPADINE) * 2 * PI + 0.4;
    aggiungi(p, tornito(profilo, 16), vetro, Math.cos(a) * 0.098, 0, Math.sin(a) * 0.098);
  }
}

function frangia(p) {
  const filo = condiviso(
    'frangia',
    () =>
      new THREE.MeshStandardMaterial({
        color: colore(0x8a5526),
        emissive: colore(0x6b3510),
        emissiveIntensity: 0.35,
        roughness: 0.7,
      }),
  );
  const perla = condiviso(
    'perline',
    () =>
      new THREE.MeshStandardMaterial({
        color: colore(0xb0561f),
        emissive: colore(0x8a3510),
        emissiveIntensity: 0.4,
        roughness: 0.15,
      }),
  );
  const quanti = SPICCHI * 11;
  for (let i = 0; i < quanti; i++) {
    const a = (i / quanti) * 2 * PI;
    const { r, y } = seta(1, a);
    const lungo = 0.03 + 0.008 * Math.sin((a * SPICCHI) / 2) ** 2 + caso() * 0.003;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    aggiungi(p, new THREE.CylinderGeometry(0.0011, 0.0011, lungo, 4, 1), filo, x, y - lungo / 2, z);
    aggiungi(p, new THREE.SphereGeometry(0.0042, 7, 5), perla, x, y - lungo, z).scale.y = 1.35;
  }
}

/** Niente qui fa ombra: la luce della stanza nasce proprio in mezzo. */
const senzaOmbra = (g) => g.traverse((o) => (o.castShadow = false));

export function montaLampadario(stanza) {
  daPrefabbricato(stanza.soffitto, 'rosone', (m) => {
    rosone(m);
    senzaOmbra(m);
    fondi(m);
  });
  const lampadario = (stanza.lampadario = gruppo(stanza.soffitto));
  daPrefabbricato(lampadario, 'lampadario', (m) => {
    armatura(m);
    frangia(m);
    senzaOmbra(m);
    fondi(m);
  });
  const lampadine = daPrefabbricato(new THREE.Group(), 'lampadine', (m) => {
    fiamme(m);
    senzaOmbra(m);
    fondi(m);
  });
  stanza.lampadina = lampadine.children[0];
  lampadario.add(stanza.lampadina);
  stanza.paralume = aggiungi(lampadario, geometriaSeta(), materialeSeta(), 0, 0, 0, false);
}
