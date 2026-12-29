/* La foto delle nozze: uno studio di provincia, lei giovane, e il pezzo di lui strappato via. */

import { aggiungi, daVertici, gruppo, tubo } from '../grafica/forme.js';
import { scatta, seppia } from '../grafica/fotografia.js';
import { colore, materiale } from '../grafica/materiali.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gradino, PI } from '../nucleo/matematica.js';
import { figura } from '../personaggi/figura.js';
import { signora } from '../personaggi/signora.js';

const LARGA = 400;
const ALTA = 520;
const MARGINE = 56;

const texturePizzo = () =>
  dipingi(
    256,
    256,
    (g) => {
      g.fillStyle = '#e6dfcf';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(150,136,108,.6)';
      g.lineWidth = 2;
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const [cx, cy] = [x * 64 + (y % 2 ? 32 : 0) + 16, y * 64 + 32];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 2 * PI;
            g.beginPath();
            g.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 10, 5, a, 0, 7);
            g.stroke();
          }
        }
    },
    true,
  );

/** Velo di tulle: scende dalla nuca, si apre sulle spalle e fa le pieghe. */
function velo(sc, x) {
  const giri = 90;
  const file = 40;
  const posizioni = [];
  const uv = [];
  const indici = [];
  for (let r = 0; r <= file; r++) {
    const t = r / file;
    for (let c = 0; c <= giri; c++) {
      /* aperto davanti: gira solo dietro e ai lati */
      const a = PI * (-0.12 + (1.24 * c) / giri);
      const pieghe = 0.012 * Math.sin(c * 0.9) * gradino(0.15, 0.6, t);
      const raggio =
        0.1 + 0.05 * gradino(0, 0.18, t) + 0.17 * gradino(0.2, 0.62, t) + 0.1 * gradino(0.6, 1, t) + pieghe;
      posizioni.push(
        x + Math.cos(a) * raggio,
        1.735 - 1.6 * t * t * 0.55 - 0.72 * t,
        -0.03 - Math.sin(a) * raggio * 0.72,
      );
      uv.push(c / giri, t);
      if (r < file && c < giri) {
        const q = r * (giri + 1) + c;
        indici.push(q, q + 1, q + giri + 1, q + 1, q + giri + 2, q + giri + 1);
      }
    }
  }
  const tulle = new THREE.MeshStandardMaterial({
    color: 0xf4efe2,
    transparent: true,
    opacity: 0.4,
    side: 2,
    roughness: 1,
    depthWrite: false,
  });
  aggiungi(sc, daVertici(posizioni, uv, indici), tulle);
}

function fiore(p, x, y, z, raggio) {
  const f = gruppo(p, x, y, z);
  const petalo = materiale(0xf1ecdf, 0.9);
  for (let giro = 0; giro < 3; giro++)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * PI + giro * 0.35;
      const apre = 1 - giro * 0.3;
      const m = aggiungi(
        f,
        new THREE.SphereGeometry(1, 8, 6),
        petalo,
        Math.cos(a) * raggio * 0.55 * apre,
        Math.sin(a) * raggio * 0.55 * apre,
        raggio * 0.32 * giro,
      );
      m.scale.set(raggio * 0.52, raggio * 0.17, raggio * 0.12);
      m.rotation.z = a;
    }
}

/** Un mazzo di crisantemi bianchi: a guardarlo bene, non sono fiori da matrimonio. */
function mazzo(p, x, y, z) {
  const m = gruppo(p, x, y, z);
  const foglia = materiale(0x3f4d32, 0.9);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const r = 0.024 * Math.sqrt(i);
    fiore(m, Math.cos(a) * r, Math.sin(a) * r * 0.95, 0.045 - r * 0.45, 0.04);
  }
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * 2 * PI + caso() * 0.25;
    const f = aggiungi(m, new THREE.SphereGeometry(1, 8, 6), foglia, Math.cos(a) * 0.098, Math.sin(a) * 0.097, -0.01);
    f.scale.set(0.026 + caso() * 0.012, 0.011, 0.005);
    f.rotation.z = a;
  }
  /* nastri */
  for (const [dx, lungo] of [
    [-0.018, 0.3],
    [0.004, 0.36],
    [0.022, 0.27],
  ])
    aggiungi(
      m,
      tubo(
        [
          [dx * 0.4, -0.08, 0.02],
          [dx, -0.16, 0.035],
          [dx * 1.6, -0.08 - lungo * 0.7, 0.02],
          [dx * 1.2, -0.08 - lungo, 0.03],
        ],
        [0.006, 0.005, 0.005, 0.006],
        0,
        6,
      ),
      materiale(0xe9e2d0, 0.5),
    );
}

/** Mette in posa un braccio: spalla libera, gomito piegato in avanti e poi verso il lato voluto. */
function piega(ossa, lato, spalla, [avanti, diLato], polso) {
  ossa['spalla' + lato].rotation.set(...spalla);
  ossa['gomito' + lato].rotation.set(avanti, diLato, 0, 'YXZ');
  ossa['polso' + lato].rotation.set(...polso);
}

function sposa(sc, camera) {
  const x = -0.2;
  const l = signora(sc, x, 0, 0.1);
  l.stoffa.map = condiviso('pizzo', texturePizzo);
  l.stoffa.map.repeat.set(4, 4);
  l.stoffa.color.copy(colore(0xf0eadb));
  l.capelli.color.copy(colore(0x6b5038));
  l.volto('giovane');
  /* a braccetto: la sinistra posa sulla manica di lui, la destra tiene i fiori */
  piega(l.ossa, 'Dx', [-0.1, 0, -0.06], [-1.28, 0.62], [0.25, 0, 0.35]);
  piega(l.ossa, 'Sx', [-0.12, 0, 0.2], [-1.4, 0.2], [0.55, 0, 0]);
  l.guarda(camera.position);
  velo(sc, x);
  /* coroncina */
  for (let i = 0; i < 9; i++) {
    const a = PI * (0.08 + (0.84 * i) / 8);
    fiore(sc, x + 0.01 + Math.cos(a) * 0.094, 1.655 + Math.sin(a) * 0.088, 0.052, 0.019);
  }
  mazzo(sc, x - 0.035, 1.08, 0.27);
}

function sposo(sc) {
  const lui = figura(sc, 0.35, -0.03, -0.08, 1);
  lui.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    o.material = o.material.clone();
    if (o.material.map) o.material.color.setScalar(0.16);
  });
  piega(lui.ossa, 'Dx', [-0.06, 0, -0.06], [-1.5, 1.15], [0, 0, 0]);
}

/** Fondale dipinto: una tenda, una colonna, un giardino sfocato. */
const textureFondale = () =>
  dipingi(512, 666, (g, w, h) => {
    const G = g.createRadialGradient(w * 0.44, h * 0.36, 40, w * 0.5, h * 0.45, h * 0.72);
    G.addColorStop(0, '#c9bfa8');
    G.addColorStop(0.55, '#8d836d');
    G.addColorStop(1, '#3f392d');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = caso() * w;
      const y = h * (0.32 + caso() * 0.42);
      const r = 14 + caso() * 46;
      const F = g.createRadialGradient(x, y, 0, x, y, r);
      F.addColorStop(0, caso() < 0.5 ? 'rgba(60,56,42,.2)' : 'rgba(206,196,170,.16)');
      F.addColorStop(1, 'rgba(80,74,58,0)');
      g.fillStyle = F;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    /* tenda a sinistra */
    for (let i = 0; i < 9; i++) {
      const x = i * 15;
      const T = g.createLinearGradient(x, 0, x + 15, 0);
      T.addColorStop(0, '#2f291f');
      T.addColorStop(0.45, '#7a705a');
      T.addColorStop(1, '#2f291f');
      g.fillStyle = T;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 15, 0);
      g.quadraticCurveTo(x * 0.75 + 12, h * 0.5, x * 0.45 + 7, h * 0.66);
      g.lineTo(x * 0.85 + 13, h);
      g.lineTo(x * 0.85, h);
      g.lineTo(x * 0.45, h * 0.66);
      g.quadraticCurveTo(x * 0.75, h * 0.5, x, 0);
      g.fill();
    }
  });

function studio(sc) {
  const fondale = aggiungi(
    sc,
    new THREE.PlaneGeometry(2.1, 2.73),
    new THREE.MeshBasicMaterial({ map: condiviso('fondale', textureFondale) }),
    0.05,
    1.12,
    -0.75,
    false,
  );
  fondale.receiveShadow = false;
  const contro = new THREE.DirectionalLight(0xffffff, 0.55);
  contro.position.set(1.6, 2.2, -1.2);
  sc.add(contro);
}

/** Profilo dello strappo, in pixel della foto. */
const STRAPPO = [
  [222, -4],
  [236, 40],
  [224, 82],
  [243, 118],
  [236, 160],
  [252, 196],
  [246, 236],
  [270, 262],
  [292, 290],
  [286, 322],
  [268, 344],
  [262, 392],
  [276, 430],
  [264, 476],
  [272, 524],
];

function frastagliato(punti, passo, ampiezza) {
  const fuori = [];
  for (let i = 0; i < punti.length - 1; i++) {
    const [x0, y0] = punti[i];
    const [x1, y1] = punti[i + 1];
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / passo));
    for (let k = 0; k < n; k++)
      fuori.push([
        x0 + ((x1 - x0) * k) / n + (caso() - 0.5) * ampiezza,
        y0 + ((y1 - y0) * k) / n + (caso() - 0.5) * ampiezza,
      ]);
  }
  fuori.push(punti[punti.length - 1]);
  return fuori;
}

function strappa(g) {
  const taglio = frastagliato(STRAPPO, 5, 4.5);
  const area = (scarto) => {
    g.beginPath();
    taglio.forEach(([x, y], i) => (i ? g.lineTo(x + scarto(i), y) : g.moveTo(x + scarto(i), y)));
    g.lineTo(LARGA, ALTA);
    g.lineTo(LARGA, 0);
    g.closePath();
  };
  g.save();
  g.beginPath();
  g.rect(0, 0, LARGA, ALTA);
  g.clip();
  /* l'anima bianca della carta, larga in modo irregolare */
  area(() => 0);
  g.fillStyle = '#efe7d2';
  g.fill();
  const larghezze = taglio.map((_, i) => 6 + 4 * Math.sin(i * 0.7) + caso() * 4);
  g.save();
  g.shadowColor = 'rgba(30,16,4,.75)';
  g.shadowBlur = 9;
  g.shadowOffsetX = 3;
  g.shadowOffsetY = 2;
  area((i) => larghezze[i]);
  g.clip();
  /* il cartone sotto: colla secca e un'ombra più chiara dove c'era lui */
  const C = g.createLinearGradient(230, 0, LARGA, ALTA);
  C.addColorStop(0, '#a8956b');
  C.addColorStop(0.5, '#b9a67c');
  C.addColorStop(1, '#97845b');
  g.fillStyle = C;
  g.fillRect(0, 0, LARGA, ALTA);
  g.fillStyle = 'rgba(218,204,168,.28)';
  g.beginPath();
  g.ellipse(322, 128, 34, 46, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(268, 520);
  g.quadraticCurveTo(250, 210, 322, 184);
  g.quadraticCurveTo(396, 208, 392, 520);
  g.fill();
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${caso() < 0.5 ? '92,72,38' : '226,212,176'},${0.12 + caso() * 0.22})`;
    g.lineWidth = 1 + caso() * 5;
    const [x, y] = [250 + caso() * 150, caso() * ALTA];
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + caso() * 30 - 15, y + 20, x + caso() * 40 - 20, y + 30 + caso() * 40);
    g.stroke();
  }
  g.restore();
  /* ombra del bordo sul cartone */
  g.strokeStyle = 'rgba(44,26,8,.5)';
  g.lineWidth = 2.4;
  g.beginPath();
  taglio.forEach(([x, y], i) => (i ? g.lineTo(x + larghezze[i] + 1.4, y + 1) : g.moveTo(x + larghezze[i] + 1.4, y)));
  g.stroke();
  /* fibre */
  g.lineWidth = 0.7;
  g.strokeStyle = 'rgba(250,244,226,.85)';
  taglio.forEach(([x, y], i) => {
    if (caso() < 0.4) return;
    g.beginPath();
    g.moveTo(x + larghezze[i] - 2, y);
    g.lineTo(x + larghezze[i] + 2 + caso() * 5, y + (caso() - 0.5) * 6);
    g.stroke();
  });
  g.restore();
}

function invecchia(g) {
  const V = g.createRadialGradient(170, 210, 120, 200, 260, 350);
  V.addColorStop(0, 'rgba(40,22,6,0)');
  V.addColorStop(1, 'rgba(40,22,6,.5)');
  g.fillStyle = V;
  g.fillRect(0, 0, LARGA, ALTA);
  /* una piega, qualche graffio, il pollice di chi l'ha guardata troppo */
  g.strokeStyle = 'rgba(244,234,206,.55)';
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(0, 398);
  g.quadraticCurveTo(110, 390, 268, 402);
  g.stroke();
  for (let i = 0; i < 16; i++) {
    g.strokeStyle = `rgba(244,234,206,${0.1 + caso() * 0.3})`;
    g.lineWidth = 0.6;
    const [x, y] = [caso() * 230, caso() * ALTA];
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + caso() * 16 - 8, y + 10 + caso() * 50);
    g.stroke();
  }
  g.strokeStyle = 'rgba(78,48,18,.12)';
  g.lineWidth = 1.5;
  for (let i = 1; i < 9; i++) {
    g.beginPath();
    g.ellipse(46, 474, i * 3.4, i * 4.6, 0.4, 0.3, 5.7);
    g.stroke();
  }
}

/** Dipinge la foto dentro il passepartout: scattata al doppio, poi ridotta, per avere i bordi puliti. */
export function fotoDegliSposi(g) {
  const scatto = scatta(
    LARGA * 2,
    ALTA * 2,
    26,
    [0.02, 1.36, 3.05],
    [0.02, 1.24, 0],
    (sc, camera) => {
      studio(sc);
      sposa(sc, camera);
      sposo(sc);
    },
    0x8a7d64,
    1.05,
  );
  const foto = document.createElement('canvas');
  foto.width = LARGA * 2;
  foto.height = ALTA * 2;
  const f = foto.getContext('2d', { willReadFrequently: true });
  f.drawImage(scatto, 0, 0);
  seppia(foto, 1.02);
  g.save();
  g.translate(MARGINE, MARGINE);
  g.imageSmoothingQuality = 'high';
  g.drawImage(foto, 0, 0, LARGA, ALTA);
  invecchia(g);
  strappa(g);
  g.restore();
}
