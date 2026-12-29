/* La testa di lui: trent'anni, baffi, una notte senza dormire. Oppure niente, quando il volto manca. */

import { aggiungi, cilindro, gruppo, sfera, tornito } from '../grafica/forme.js';
import { materiale, NERO } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, gradino, PI } from '../nucleo/matematica.js';
import { materialeOcchio, textureCapelli } from './signora.js';

const LARGHEZZA = 0.082;
const ALTEZZA_TESTA = 0.124;
const PROFONDITA = 0.099;

function geometriaVoltoUomo() {
  const G = new THREE.SphereGeometry(1, 72, 60);
  const p = G.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    const y = p.getY(i);
    let z = p.getZ(i);
    G.attributes.uv.setXY(i, 0.5 + x * 0.453, 0.5 + y * 0.453);
    const ax = Math.abs(x);
    const fronte = gradino(0.1, 0.55, z);
    let d = 0;
    /* naso dritto, arcate marcate, orbite, zigomi */
    d +=
      0.29 * gauss(x, 0, 0.085 + 0.055 * gradino(0.05, -0.2, y)) * gradino(0.26, -0.18, y) * gradino(-0.34, -0.22, y);
    d += 0.07 * gauss(x, 0, 0.1) * gauss(y, 0.12, 0.2);
    d -= 0.15 * gauss(ax, 0.36, 0.19) * gauss(y, 0.09, 0.13);
    d += 0.1 * gauss(y, 0.3, 0.09) * gradino(0.8, 0.25, ax);
    d += 0.05 * gauss(ax, 0.56, 0.17) * gauss(y, -0.08, 0.15);
    d -= 0.06 * gauss(ax, 0.48, 0.16) * gauss(y, -0.42, 0.17);
    /* labbra, solco, mento */
    d += 0.055 * gauss(y, -0.46, 0.05) * gauss(x, 0, 0.2);
    d += 0.06 * gauss(y, -0.55, 0.045) * gauss(x, 0, 0.17);
    d -= 0.035 * gauss(y, -0.65, 0.05) * gauss(x, 0, 0.2);
    d += 0.17 * gauss(y, -0.84, 0.13) * gauss(x, 0, 0.27);
    z = z * (z > 0 ? 0.93 : 1) + d * fronte;
    /* mascella squadrata */
    x *= 1 - 0.3 * Math.pow(Math.max(0, -y), 2.6) + 0.09 * gauss(y, -0.55, 0.2);
    x *= 1 - 0.05 * gauss(y, 0.25, 0.15) * fronte;
    p.setXYZ(i, x * LARGHEZZA, y * ALTEZZA_TESTA, z * PROFONDITA);
  }
  G.computeVertexNormals();
  return G;
}

/** Capelli corti con la riga di lato, basette e nuca. */
function geometriaCapelliUomo() {
  const G = new THREE.SphereGeometry(1, 84, 64);
  const p = G.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const ax = Math.abs(x);
    /* attaccatura: stempiata ai lati, poi scende nelle basette */
    const attaccatura = 0.64 + 0.09 * gauss(ax, 0.42, 0.14) - 0.95 * gradino(0.7, 0.93, ax);
    const viso = gradino(-0.02, 0.12, z) * gradino(attaccatura + 0.035, attaccatura - 0.035, y);
    const riga = gauss(x, 0.36, 0.035) * gradino(0.45, 0.75, y) * gradino(-0.5, 0, z);
    const ciuffo = gradino(0.45, 0.9, y) * gradino(0.4, 0.1, x);
    let k = 1.055 + 0.055 * ciuffo + 0.03 * gradino(0.4, 0.8, y) - 0.045 * riga;
    k += 0.008 * Math.sin(x * 60 + z * 9) * gradino(0, 0.5, y);
    if (y < -0.3) k *= 1 - 0.5 * gradino(-0.42, -0.72, y);
    k = k * (1 - viso) + 0.7 * viso;
    p.setXYZ(i, x * LARGHEZZA * k, y * ALTEZZA_TESTA * k, z * PROFONDITA * k - 0.003);
    G.attributes.uv.setXY(i, Math.atan2(x - 0.36, z + 1.2) * 0.9, y * 0.35 + z * 0.4);
  }
  G.computeVertexNormals();
  return G;
}

const textureVoltoUomo = (conVolto) =>
  dipingi(512, 512, (g, w, h) => {
    const X = (x) => 256 + x * 232;
    const Y = (y) => 256 - y * 232;
    const fondo = g.createLinearGradient(0, 0, 0, h);
    fondo.addColorStop(0, '#cba989');
    fondo.addColorStop(0.5, '#cfab8b');
    fondo.addColorStop(1, '#b08e72');
    g.fillStyle = fondo;
    g.fillRect(0, 0, w, h);
    const sfuma = (x, y, rx, ry, tinta) => {
      g.save();
      g.translate(X(x), Y(y));
      g.scale(rx * 232, ry * 232);
      const alone = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      alone.addColorStop(0, tinta);
      alone.addColorStop(1, tinta.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = alone;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    };
    const segno = (x0, y0, xc, yc, x1, y1, spessore, tinta) => {
      g.strokeStyle = tinta;
      g.lineWidth = spessore;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(X(x0), Y(y0));
      g.quadraticCurveTo(X(xc), Y(yc), X(x1), Y(y1));
      g.stroke();
    };
    for (const s of [-1, 1]) sfuma(s * 0.55, -0.1, 0.24, 0.18, 'rgba(186,104,80,.26)');
    if (conVolto) lineamenti(sfuma, segno);
    grana(g, w, h, 5000, 0.06);
  });

function lineamenti(sfuma, segno) {
  /* barba di un giorno */
  sfuma(0, -0.8, 0.62, 0.34, 'rgba(58,46,40,.5)');
  for (const s of [-1, 1]) sfuma(s * 0.52, -0.55, 0.3, 0.36, 'rgba(58,46,40,.42)');
  for (let i = 0; i < 1500; i++) {
    const a = caso() * PI;
    const r = 0.52 + caso() * 0.46;
    const x = Math.cos(a) * r * 0.86;
    const y = -0.2 - Math.sin(a) * r * 0.78;
    segno(x, y, x, y - 0.006, x, y - 0.012, 1.1, 'rgba(34,24,18,.3)');
  }
  for (const s of [-1, 1]) {
    /* occhiaie e palpebre */
    sfuma(s * 0.36, 0.1, 0.27, 0.2, 'rgba(84,46,36,.62)');
    sfuma(s * 0.36, -0.045, 0.22, 0.075, 'rgba(96,56,60,.5)');
    segno(s * 0.22, 0.155, s * 0.36, 0.235, s * 0.53, 0.14, 3, 'rgba(66,34,24,.7)');
    for (let i = 0; i < 46; i++) {
      const t = i / 45;
      const x = 0.14 + t * 0.44;
      const y = 0.285 + Math.sin(t * 2.6) * 0.055 + (caso() - 0.5) * 0.03;
      segno(s * x, y, s * (x + 0.02), y + 0.02, s * (x + 0.05), y + 0.018, 2.6, 'rgba(38,25,17,.75)');
    }
    segno(s * 0.17, -0.18, s * 0.32, -0.28, s * 0.36, -0.46, 2.6, 'rgba(96,56,40,.45)');
    segno(s * 0.085, -0.07, s * 0.15, -0.14, s * 0.13, -0.225, 2.5, 'rgba(104,60,44,.5)');
    sfuma(s * 0.07, -0.245, 0.045, 0.026, 'rgba(34,14,10,.9)');
  }
  for (const y of [0.45, 0.53]) segno(-0.3, y, 0, y - 0.025, 0.3, y, 1.6, 'rgba(120,78,58,.35)');
  segno(-0.045, 0.3, -0.03, 0.24, -0.045, 0.2, 1.8, 'rgba(100,60,44,.45)');
  /* bocca chiusa, poi i baffi sopra */
  sfuma(0, -0.545, 0.17, 0.05, 'rgba(158,82,70,.75)');
  segno(-0.2, -0.505, 0, -0.485, 0.2, -0.505, 3.4, 'rgba(54,20,16,.9)');
  sfuma(0, -0.63, 0.15, 0.04, 'rgba(84,46,36,.45)');
  for (let i = 0; i < 230; i++) {
    const x = (caso() - 0.5) * 0.52;
    const alto = -0.31 - Math.abs(x) * 0.28;
    const y = alto - caso() * 0.1;
    segno(x, y, x * 1.07, y - 0.025, x * 1.16, y - 0.055, 2.2, 'rgba(40,26,18,.7)');
  }
}

const pelleUomo = (conVolto) =>
  condiviso(
    `pelle-uomo-${conVolto}`,
    () => new THREE.MeshStandardMaterial({ map: textureVoltoUomo(conVolto), roughness: 0.6 }),
  );
export const incarnato = () => materiale(0xc6a282, 0.62);

const capelliCastani = () =>
  condiviso('capelli-castani', () => {
    const mappa = textureCapelli();
    return new THREE.MeshStandardMaterial({ map: mappa, color: 0x8a6a50, roughness: 0.62 });
  });

function occhio(testa, s) {
  const o = gruppo(testa, s * 0.0292, 0.0125, 0.0642);
  o.b = aggiungi(o, new THREE.SphereGeometry(0.0148, 24, 18), materialeOcchio(), 0, 0, 0, false);
  const palpebra = (raggio, apertura, giro) => {
    const g = new THREE.SphereGeometry(raggio, 20, 10, 0, 2 * PI, 0, PI * apertura);
    const mesh = aggiungi(o, g, incarnato(), 0, 0, 0, false);
    mesh.rotation.x = giro;
    return mesh;
  };
  o.aperta = -0.02;
  o.up = palpebra(0.016, 0.38, o.aperta);
  o.lo = palpebra(0.0157, 0.33, PI - 0.02);
  return o;
}

function feltro(testa) {
  const panno = materiale(0x3a332c, 1, { side: 2 });
  const profilo = [
    [0.001, 0.118],
    [0.04, 0.128],
    [0.072, 0.124],
    [0.09, 0.104],
    [0.099, 0.05],
    [0.104, 0],
    [0.14, -0.008],
    [0.168, 0.003],
  ];
  const cappello = aggiungi(testa, tornito(profilo, 40), panno, 0, 0.066, -0.004);
  cappello.scale.z = 1.14;
  cappello.rotation.x = 0.1;
  cilindro(cappello, 0.1015, 0.1055, 0.028, 0, 0.018, 0, NERO, 36);
}

export function testaUomo(g, altezza, { cappello, volto }) {
  const collo = gruppo(g, 0, altezza, 0.002);
  cilindro(collo, 0.05, 0.055, 0.13, 0, 0, 0, incarnato(), 24);
  const testa = gruppo(collo, 0, 0.142, 0.016);
  const viso = aggiungi(testa, condiviso('viso-uomo', geometriaVoltoUomo).clone(), pelleUomo(volto));
  aggiungi(testa, condiviso('capelli-corti', geometriaCapelliUomo).clone(), capelliCastani());
  for (const s of [-1, 1]) {
    const orecchio = sfera(testa, 0.021, s * 0.083, 0.002, -0.004, incarnato());
    orecchio.scale.set(0.38, 1.35, 0.8);
    orecchio.rotation.set(0.15, s * 0.35, 0);
    sfera(testa, 0.011, s * 0.0885, 0.002, 0.001, materiale(0x9a7257, 0.8)).scale.set(0.3, 1.4, 0.7);
  }
  const occhi = [-1, 1].map((s) => occhio(testa, s));
  if (cappello) feltro(testa);

  /** true: il suo volto. false: pelle liscia dove dovrebbe esserci. */
  testa.mostraVolto = (visibile) => {
    viso.material = pelleUomo(visibile);
    for (const o of occhi) o.visible = visibile;
  };
  testa.mostraVolto(volto);
  testa.occhi = occhi;
  return testa;
}
