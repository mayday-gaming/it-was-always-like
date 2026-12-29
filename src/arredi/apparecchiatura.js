/* La tavola pronta per due: piatti, minestra ormai fredda, posate, calici, pane e una caraffa di vino. */

import { aggiungi, daVertici, gruppo, morbida, tornito } from '../grafica/forme.js';
import { colore, LEGNO, materiale } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gradino, PI } from '../nucleo/matematica.js';

const POSTO = 0.31;

const argento = () => materiale(0xcfcabd, 0.24, { metalness: 0.45 });
const vino = () => materiale(0x4a0a10, 0.12);

/** Vetro sottile: quasi invisibile di fronte, bianco sui bordi. */
const cristallo = () =>
  condiviso('cristallo', () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x8f9a92,
      roughness: 0.06,
      transparent: true,
      depthWrite: false,
      side: 2,
    });
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float bordo = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.4);
        float lustro = smoothstep(.62, 1., max(gl_FragColor.r, gl_FragColor.g));
        gl_FragColor.a = clamp(.02 + .42 * bordo + .8 * lustro, 0., .9);`,
      );
    };
    return m;
  });

/* porcellana buona: filo d'oro e ghirlanda blu sulla tesa */
const texturePiatto = () =>
  dipingi(512, 512, (g) => {
    const c = 256;
    g.fillStyle = '#e4dccb';
    g.fillRect(0, 0, 512, 512);
    const anello = (raggio, spessore, tinta) => {
      g.strokeStyle = tinta;
      g.lineWidth = spessore;
      g.beginPath();
      g.arc(c, c, raggio, 0, 7);
      g.stroke();
    };
    anello(247, 7, '#a5813c');
    anello(233, 1.8, '#a5813c');
    anello(176, 2, '#34476e');
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 2 * PI;
      g.save();
      g.translate(c + Math.cos(a) * 205, c + Math.sin(a) * 205);
      g.rotate(a + PI / 2);
      g.strokeStyle = g.fillStyle = '#34476e';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(-23, i % 2 ? 7 : -7);
      g.quadraticCurveTo(0, i % 2 ? -12 : 12, 23, i % 2 ? 7 : -7);
      g.stroke();
      for (const [x, y, giro] of [
        [-11, 6, 0.7],
        [10, -7, 0.7],
      ]) {
        g.beginPath();
        g.ellipse(x, i % 2 ? y : -y, 8, 3.4, i % 2 ? giro : -giro, 0, 7);
        g.fill();
      }
      if (i % 4 === 0) {
        g.fillStyle = '#8c3427';
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(Math.cos(k * 1.257) * 5, Math.sin(k * 1.257) * 5, 4, 0, 7);
          g.fill();
        }
      }
      g.restore();
    }
    /* cavillature: ha i suoi anni */
    g.strokeStyle = 'rgba(96,74,44,.2)';
    g.lineWidth = 0.7;
    for (let i = 0; i < 26; i++) {
      let x = caso() * 512;
      let y = caso() * 512;
      let a = caso() * 6.3;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) {
        a += caso() - 0.5;
        x += Math.cos(a) * 14;
        y += Math.sin(a) * 14;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });

const textureMinestra = () =>
  dipingi(384, 384, (g, w, h) => {
    const G = g.createRadialGradient(192, 192, 30, 192, 192, 192);
    G.addColorStop(0, '#8a5a24');
    G.addColorStop(0.75, '#7a4c1d');
    G.addColorStop(1, '#4f2d10');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    const sparso = () => {
      const a = caso() * 6.3;
      const r = Math.sqrt(caso()) * 165;
      return [192 + Math.cos(a) * r, 192 + Math.sin(a) * r];
    };
    /* ditalini, carote, sedano */
    for (let i = 0; i < 64; i++) {
      const [x, y] = sparso();
      g.save();
      g.translate(x, y);
      g.rotate(caso() * 6.3);
      const tipo = i % 4;
      g.shadowColor = 'rgba(40,18,4,.8)';
      g.shadowBlur = 5;
      g.fillStyle = ['#d9bd7c', '#d3b26c', '#b4501c', '#77803a'][tipo];
      g.globalAlpha = 0.65 + caso() * 0.35;
      if (tipo < 2) {
        g.fillRect(-10, -6, 20, 12);
        g.fillStyle = 'rgba(80,44,14,.7)';
        g.beginPath();
        g.ellipse(9, 0, 3, 5, 0, 0, 7);
      } else {
        g.beginPath();
        g.arc(0, 0, 6 + caso() * 5, 0, tipo === 2 ? 7 : 3.6);
      }
      g.fill();
      g.restore();
    }
    /* occhi di grasso rappreso */
    for (let i = 0; i < 70; i++) {
      const [x, y] = sparso();
      const r = 2 + caso() * 8;
      g.fillStyle = 'rgba(226,186,104,.16)';
      g.strokeStyle = 'rgba(240,208,136,.42)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
      g.stroke();
    }
  });

const textureTovagliolo = () =>
  dipingi(128, 384, (g, w, h) => {
    g.fillStyle = '#6b2620';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 3) {
      g.fillStyle = `rgba(90,74,50,${0.04 + caso() * 0.06})`;
      g.fillRect(0, i, w, 1);
    }
    for (let i = 0; i < w; i += 3) {
      g.fillStyle = `rgba(90,74,50,${0.03 + caso() * 0.05})`;
      g.fillRect(i, 0, 1, h);
    }
    g.setLineDash([6, 4]);
    g.strokeStyle = '#d8c79c';
    g.lineWidth = 2;
    g.strokeRect(9, 9, w - 18, h - 18);
    grana(g, w, h, 900, 0.08);
  });

const textureCrosta = () =>
  dipingi(256, 128, (g, w, h) => {
    g.fillStyle = '#9a5e26';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const r = 4 + caso() * 16;
      const x = caso() * w;
      const y = caso() * h;
      const G = g.createRadialGradient(x, y, 0, x, y, r);
      const tinta = caso() < 0.5 ? '70,34,10' : '206,150,82';
      G.addColorStop(0, `rgba(${tinta},.3)`);
      G.addColorStop(1, `rgba(${tinta},0)`);
      g.fillStyle = G;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    grana(g, w, h, 1600, 0.2);
  });

const tessuta = (chiave, crea, roughness) =>
  condiviso(chiave, () => new THREE.MeshStandardMaterial({ map: crea(), roughness, side: 2 }));

/** Mette in piano le coordinate della texture: il disegno si legge dall'alto. */
function dallAlto(geometria, raggio) {
  const { position, uv } = geometria.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5 + position.getX(i) / (2 * raggio), 0.5 - position.getZ(i) / (2 * raggio));
  return geometria;
}

function piatti(g) {
  const porcellana = tessuta('porcellana', texturePiatto, 0.16);
  const piano = [
    [0.001, 0.004],
    [0.07, 0.004],
    [0.078, 0.006],
    [0.088, 0.012],
    [0.113, 0.0165],
    [0.1165, 0.0165],
    [0.115, 0.0135],
    [0.088, 0.0085],
    [0.074, 0],
    [0.001, 0],
  ];
  aggiungi(g, dallAlto(tornito(piano, 64), 0.1165), porcellana);
  const fondo = [
    [0.001, 0.004],
    [0.05, 0.004],
    [0.062, 0.009],
    [0.071, 0.024],
    [0.075, 0.0268],
    [0.097, 0.0305],
    [0.0995, 0.0305],
    [0.098, 0.0275],
    [0.074, 0.0235],
    [0.062, 0.004],
    [0.052, 0],
    [0.001, 0],
  ];
  aggiungi(g, dallAlto(tornito(fondo, 64), 0.0995), porcellana, 0, 0.006, 0);
  const minestra = aggiungi(
    g,
    new THREE.CircleGeometry(0.0705, 48),
    tessuta('minestra', textureMinestra, 0.2),
    0,
    0.0285,
    0,
    false,
  );
  minestra.rotation.x = -PI / 2;
}

/**
 * Lamina sagomata lungo z. Ogni stazione è [z, mezza larghezza, altezza, mezzo spessore]:
 * bastano pochi numeri per un manico, una lama o un rebbio.
 */
function lamina(stazioni, x = 0) {
  const file = (stazioni.length - 1) * 5;
  const giri = 14;
  const posizioni = [];
  const uv = [];
  const indici = [];
  for (let r = 0; r <= file; r++) {
    const k = r / 5;
    const i = Math.min(stazioni.length - 2, Math.floor(k));
    const t = k - i;
    const [z, larghezza, y, spessore] = stazioni[i].map(
      (v, j) => v + (stazioni[i + 1][j] - v) * (j ? t * t * (3 - 2 * t) : t),
    );
    for (let c = 0; c <= giri; c++) {
      const a = (c / giri) * 2 * PI;
      posizioni.push(x + Math.cos(a) * larghezza, y + Math.sin(a) * spessore, z);
      uv.push(c / giri, r / file);
      if (r < file && c < giri) {
        const q = r * (giri + 1) + c;
        indici.push(q, q + giri + 1, q + 1, q + 1, q + giri + 1, q + giri + 2);
      }
    }
  }
  return daVertici(posizioni, uv, indici);
}

/** Manico Impero: largo in fondo, strozzato al collo. */
const MANICO = [
  [0.098, 0.0005, 0.0035, 0.0005],
  [0.095, 0.0068, 0.0036, 0.0014],
  [0.082, 0.0082, 0.0042, 0.0018],
  [0.055, 0.0052, 0.0056, 0.0019],
  [0.015, 0.0032, 0.0068, 0.0019],
  [-0.018, 0.0032, 0.0062, 0.0018],
];

function forchetta(g, x) {
  const f = gruppo(g, x, 0, 0);
  aggiungi(
    f,
    lamina([
      ...MANICO,
      [-0.034, 0.0095, 0.0042, 0.0014],
      [-0.046, 0.0118, 0.004, 0.0013],
      [-0.052, 0.0118, 0.0046, 0.0012],
    ]),
    argento(),
  );
  for (const lato of [-3, -1, 1, 3])
    aggiungi(
      f,
      lamina(
        [
          [-0.05, 0.0018, 0.0045, 0.0012],
          [-0.075, 0.0017, 0.0068, 0.001],
          [-0.096, 0.0006, 0.0108, 0.0005],
        ],
        lato * 0.0033,
      ),
      argento(),
    );
}

function cucchiaio(g, x) {
  const c = gruppo(g, x, 0, 0);
  aggiungi(c, lamina([...MANICO, [-0.034, 0.005, 0.0066, 0.0014]]), argento());
  const conca = new THREE.SphereGeometry(1, 28, 12, 0, 2 * PI, PI / 2, PI / 2);
  const lucido = condiviso(
    'argento-conca',
    () => new THREE.MeshStandardMaterial({ color: colore(0xcfcabd), roughness: 0.22, metalness: 0.45, side: 2 }),
  );
  const coppa = aggiungi(c, conca, lucido, 0, 0.0085, -0.064);
  coppa.scale.set(0.0205, 0.0078, 0.032);
  const orlo = aggiungi(c, new THREE.TorusGeometry(1, 0.035, 6, 36), argento(), 0, 0.0085, -0.064);
  orlo.rotation.x = PI / 2;
  orlo.scale.set(0.0205, 0.032, 0.03);
}

function coltello(g, x) {
  const c = gruppo(g, x, 0, 0);
  aggiungi(
    c,
    lamina([
      [0.1, 0.0005, 0.005, 0.0005],
      [0.097, 0.0072, 0.005, 0.0036],
      [0.07, 0.008, 0.005, 0.0042],
      [0.02, 0.0062, 0.005, 0.0038],
      [0.008, 0.0068, 0.005, 0.0042],
      [0.004, 0.005, 0.005, 0.002],
    ]),
    argento(),
  );
  aggiungi(
    c,
    lamina([
      [0.006, 0.006, 0.005, 0.0012],
      [-0.02, 0.0082, 0.005, 0.0009],
      [-0.07, 0.0092, 0.005, 0.0008],
      [-0.1, 0.0074, 0.005, 0.0007],
      [-0.113, 0.0008, 0.005, 0.0004],
    ]),
    argento(),
  );
}

const CALICE = [
  [0.001, 0.0035],
  [0.024, 0.0025],
  [0.0315, 0.0012],
  [0.032, 0.0022],
  [0.02, 0.0055],
  [0.006, 0.0095],
  [0.0036, 0.02],
  [0.0034, 0.045],
  [0.0058, 0.0515],
  [0.0036, 0.057],
  [0.008, 0.064],
  [0.022, 0.074],
  [0.0315, 0.09],
  [0.0345, 0.108],
  [0.033, 0.126],
  [0.0305, 0.14],
];
const BICCHIERE = [
  [0.001, 0.004],
  [0.022, 0.004],
  [0.0235, 0.001],
  [0.025, 0.004],
  [0.0275, 0.04],
  [0.0305, 0.084],
];

function orlo(g, raggio, y) {
  aggiungi(g, new THREE.TorusGeometry(raggio, 0.0007, 6, 48), cristallo(), 0, y, 0, false).rotation.x = PI / 2;
}

function calice(g, x, z) {
  const c = gruppo(g, x, 0, z);
  const liquido = [
    [0.001, 0.064],
    [0.0085, 0.0655],
    [0.0208, 0.0752],
    [0.0298, 0.0905],
    [0.032, 0.1],
    [0.001, 0.1],
  ];
  aggiungi(c, tornito(liquido, 40), vino());
  aggiungi(c, tornito(CALICE, 48), cristallo(), 0, 0, 0, false);
  orlo(c, 0.0305, 0.14);
}

function bicchiere(g, x, z) {
  const c = gruppo(g, x, 0, z);
  aggiungi(c, tornito(BICCHIERE, 40), cristallo(), 0, 0, 0, false);
  aggiungi(c, new THREE.CircleGeometry(0.0275, 36), cristallo(), 0, 0.052, 0, false).rotation.x = -PI / 2;
  orlo(c, 0.0305, 0.084);
}

/** Un posto, visto da chi siede verso +z. */
function coperto(g) {
  piatti(g);
  aggiungi(
    g,
    morbida(0.052, 0.005, 0.2, 0.002, null, [4, 1, 6]),
    tessuta('tovagliolo', textureTovagliolo, 0.95),
    -0.142,
    0.0028,
    0,
  );
  const suTela = gruppo(g, 0, 0.0052, 0);
  forchetta(suTela, -0.142);
  coltello(g, 0.138);
  cucchiaio(g, 0.166);
  calice(g, 0.125, -0.155);
  bicchiere(g, 0.19, -0.12);
}

function pane(g, x, z) {
  const p = gruppo(g, x, 0, z, 0.5);
  aggiungi(p, morbida(0.19, 0.014, 0.115, 0.006, null, [6, 2, 6]), LEGNO, 0, 0.007, 0);
  const crosta = tessuta('crosta', textureCrosta, 0.85);
  const forma = (v) => {
    v.y *= 1 - 0.35 * (v.x / 0.06) ** 2;
    v.y += 0.0025 * Math.sin(v.x * 95) * gradino(0, 0.02, v.y);
  };
  aggiungi(p, morbida(0.115, 0.056, 0.068, 0.026, forma), crosta, -0.028, 0.041, 0);
  /* una fetta tagliata, appoggiata lì accanto */
  const fetta = gruppo(p, 0.058, 0.02, 0.012, 0.3);
  fetta.rotation.z = 0.12;
  aggiungi(fetta, morbida(0.056, 0.012, 0.062, 0.006, null, [6, 2, 6]), crosta);
  aggiungi(fetta, morbida(0.046, 0.0125, 0.052, 0.005, null, [6, 2, 6]), materiale(0xd9c394, 1), 0, 0.0008, 0);
}

function caraffa(g, x, z) {
  const c = gruppo(g, x, 0, z);
  const vetro = [
    [0.001, 0.005],
    [0.036, 0.004],
    [0.041, 0.001],
    [0.045, 0.006],
    [0.052, 0.035],
    [0.05, 0.07],
    [0.034, 0.105],
    [0.0215, 0.13],
    [0.02, 0.155],
    [0.024, 0.178],
    [0.0285, 0.186],
  ];
  const dentro = [
    [0.001, 0.007],
    [0.036, 0.007],
    [0.0425, 0.01],
    [0.0492, 0.035],
    [0.0475, 0.068],
    [0.04, 0.086],
    [0.001, 0.086],
  ];
  aggiungi(c, tornito(dentro, 40), vino());
  aggiungi(c, tornito(vetro, 48), cristallo(), 0, 0, 0, false);
  orlo(c, 0.0285, 0.186);
}

const TUTTO = 'apparecchiatura';

/** Apparecchia sul piano del tavolo: `g` ha l'origine al centro, all'altezza del legno. */
export function apparecchia(g) {
  daPrefabbricato(g, TUTTO, (modello) => {
    for (const giro of [0, PI]) {
      const posto = gruppo(modello, 0, 0, giro ? -POSTO : POSTO, giro);
      coperto(posto);
    }
    pane(modello, -0.37, -0.05);
    caraffa(modello, -0.27, 0.17);
    fondi(modello);
  });
}
