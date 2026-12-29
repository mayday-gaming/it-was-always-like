/* Tavolo intarsiato con vaso e fiori. */

import { aggiungi, cilindro, cordone, gruppo, sfera, tornito } from '../grafica/forme.js';
import { LEGNO, materiale, NOCE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { materialeCentrino } from '../grafica/tessuti.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { testi } from '../lingue/lingua.js';
import { caso, PI } from '../nucleo/matematica.js';
import { crisantemi, textureVaso } from './fiori.js';

/* tavolo: piano intarsiato, colonna a balaustro, zampe di leone */
/** `parola` è quella incisa davanti al posto libero. */
export const texturePiano = (parola) =>
  dipingi(1024, 1024, (g, w, h) => {
    const c = 512;
    g.fillStyle = '#4a2614';
    g.fillRect(0, 0, w, h);
    /* otto spicchi di radica, venature che corrono al centro */
    for (let k = 0; k < 8; k++) {
      g.save();
      g.translate(c, c);
      g.rotate((k * PI) / 4);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 470, -PI / 8, PI / 8);
      g.closePath();
      g.clip();
      g.fillStyle = k % 2 ? '#6b3a1f' : '#5f3119';
      g.fillRect(0, -300, 480, 600);
      for (let i = 0; i < 120; i++) {
        const y = (caso() - 0.5) * 400;
        g.strokeStyle = caso() < 0.65 ? 'rgba(30,12,4,.34)' : 'rgba(176,110,62,.24)';
        g.lineWidth = 0.7 + caso() * 2;
        g.beginPath();
        g.moveTo(0, y * 0.1);
        g.bezierCurveTo(150, y * 0.5 + caso() * 20, 300, y * 0.8 - caso() * 20, 480, y);
        g.stroke();
      }
      g.restore();
    }
    /* filetti e greca d'acero */
    g.strokeStyle = '#b08a4e';
    for (const [q, l] of [
      [468, 4],
      [404, 4],
      [128, 3],
    ]) {
      g.lineWidth = l;
      g.beginPath();
      g.arc(c, c, q, 0, 7);
      g.stroke();
    }
    g.strokeStyle = '#1c0c05';
    g.lineWidth = 50;
    g.beginPath();
    g.arc(c, c, 436, 0, 7);
    g.stroke();
    for (let i = 0; i < 48; i++) {
      const a = (i * PI) / 24;
      g.save();
      g.translate(c + Math.cos(a) * 436, c + Math.sin(a) * 436);
      g.rotate(a);
      g.fillStyle = '#b08a4e';
      g.beginPath();
      g.moveTo(0, -19);
      g.quadraticCurveTo(15, 0, 0, 19);
      g.quadraticCurveTo(-15, 0, 0, -19);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#b08a4e';
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8,
        q = i % 2 ? 74 : 120;
      g.beginPath();
      g.moveTo(c, c);
      g.lineTo(c + Math.cos(a - 0.12) * q * 0.45, c + Math.sin(a - 0.12) * q * 0.45);
      g.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q);
      g.closePath();
      g.fill();
    }
    /* aloni di bicchieri, tagli di coltello, cera */
    for (const [x, y, q] of [
      [330, 640, 46],
      [356, 668, 46],
      [690, 330, 44],
      [610, 760, 48],
      [250, 420, 42],
    ]) {
      g.strokeStyle = 'rgba(226,204,164,.2)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(x, y, q, caso() * 3, caso() * 3 + 5);
      g.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const x = c + (caso() - 0.5) * 800,
        y = c + (caso() - 0.5) * 800,
        a = caso() * 6.3,
        l = 10 + caso() * 70;
      g.strokeStyle = `rgba(${caso() < 0.5 ? '214,170,120' : '14,6,2'},${0.08 + caso() * 0.2})`;
      g.lineWidth = 0.6 + caso() * 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    /* davanti al posto vuoto, qualcuno ha inciso una parola */
    g.save();
    g.translate(730, 232);
    g.rotate(PI + 0.62);
    g.textAlign = 'center';
    g.font = "52px 'Homemade Apple',cursive";
    g.fillStyle = 'rgba(12,5,2,.85)';
    g.fillText(parola, 0, 0);
    g.fillStyle = 'rgba(222,180,130,.5)';
    g.fillText(parola, 1.6, 2);
    g.restore();
    const G = g.createRadialGradient(c, c, 200, c, c, 500);
    G.addColorStop(0, 'rgba(200,150,96,.1)');
    G.addColorStop(1, 'rgba(10,4,1,.42)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    grana(g, w, h, 8000, 0.08);
  });

/** Il piano di legno con incisa una parola. */
export const materialePiano = (parola) =>
  condiviso('piano-' + parola, () => new THREE.MeshStandardMaterial({ map: texturePiano(parola), roughness: 0.24 }));

/* il prefabbricato si costruisce una volta sola: il piano vero, nella lingua giusta, si mette a ogni stanza */
const pianoProvvisorio = new THREE.MeshStandardMaterial();

function tavolo(p) {
  const to = aggiungi(p, new THREE.CircleGeometry(0.548, 72), pianoProvvisorio, 0, 0.7625, 0);
  to.rotation.x = -PI / 2;
  cilindro(p, 0.54, 0.54, 0.012, 0, 0.752, 0, NOCE, 48);
  /* bordo modanato con perline, fascia con festoni */
  aggiungi(
    p,
    tornito(
      [
        [0.5, 0.715],
        [0.535, 0.716],
        [0.556, 0.722],
        [0.563, 0.732],
        [0.556, 0.741],
        [0.564, 0.748],
        [0.562, 0.757],
        [0.552, 0.7624],
        [0.546, 0.7625],
      ],
      72,
    ),
    NOCE,
  );
  for (let i = 0; i < 72; i++) {
    const a = (i * PI) / 36;
    aggiungi(p, new THREE.SphereGeometry(0.0062, 8, 6), LEGNO, Math.cos(a) * 0.552, 0.716, Math.sin(a) * 0.552, false);
  }
  aggiungi(
    p,
    tornito(
      [
        [0.44, 0.655],
        [0.455, 0.65],
        [0.462, 0.66],
        [0.456, 0.672],
        [0.46, 0.716],
      ],
      72,
    ),
    NOCE,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      fe = [];
    for (let k = 0; k <= 8; k++) {
      const u = (k / 8) * 2 - 1,
        b = a + u * 0.34;
      fe.push([Math.cos(b) * 0.464, 0.703 - 0.03 * (1 - u * u), Math.sin(b) * 0.464]);
    }
    cordone(p, fe, 0.006, LEGNO, false);
    const b = a + PI / 8;
    const o = sfera(p, 0.015, Math.cos(b) * 0.463, 0.697, Math.sin(b) * 0.463, LEGNO);
    o.scale.set(0.8, 1.2, 0.8);
  }
  /* balaustro */
  aggiungi(
    p,
    tornito(
      [
        [0.001, 0.17],
        [0.06, 0.17],
        [0.082, 0.185],
        [0.088, 0.205],
        [0.07, 0.225],
        [0.052, 0.235],
        [0.062, 0.25],
        [0.05, 0.268],
        [0.066, 0.3],
        [0.088, 0.345],
        [0.092, 0.385],
        [0.074, 0.43],
        [0.048, 0.47],
        [0.04, 0.505],
        [0.054, 0.52],
        [0.042, 0.535],
        [0.046, 0.57],
        [0.07, 0.61],
        [0.13, 0.64],
        [0.2, 0.655],
        [0.22, 0.715],
      ],
      40,
    ),
    NOCE,
  );
  for (let i = 0; i < 14; i++) {
    const a = (i * 2 * PI) / 14,
      o = sfera(p, 0.013, Math.cos(a) * 0.082, 0.365, Math.sin(a) * 0.082, LEGNO);
    o.scale.set(0.75, 3.4, 0.75);
  }
  aggiungi(
    p,
    tornito(
      [
        [0.001, 0.12],
        [0.02, 0.125],
        [0.035, 0.145],
        [0.05, 0.17],
      ],
      20,
    ),
    NOCE,
  );
  /* quattro gambe a voluta con zampa */
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4,
      q = gruppo(p, 0, 0, 0, -a);
    cordone(
      q,
      [
        [0.05, 0.205, 0],
        [0.12, 0.245, 0],
        [0.205, 0.215, 0],
        [0.27, 0.125, 0],
        [0.325, 0.07, 0],
        [0.375, 0.055, 0],
      ],
      0.0265,
      NOCE,
      false,
    );
    cordone(
      q,
      [
        [0.1, 0.262, 0],
        [0.15, 0.268, 0],
        [0.185, 0.245, 0],
        [0.172, 0.222, 0],
        [0.15, 0.23, 0],
      ],
      0.0105,
      LEGNO,
      false,
    );
    for (let k = -1; k < 3; k++) {
      const o = sfera(q, 0.0165, 0.395 + (k === 0 || k === 1 ? 0.012 : 0), 0.024, (k - 0.5) * 0.021, NOCE);
      o.scale.set(1.5, 1, 0.72);
      const u = aggiungi(
        q,
        new THREE.ConeGeometry(0.0046, 0.018, 8),
        materiale(0x1a100a, 0.35),
        0.42 + (k === 0 || k === 1 ? 0.012 : 0),
        0.017,
        (k - 0.5) * 0.021,
      );
      u.rotation.z = -PI / 2 - 0.45;
    }
    const o = sfera(q, 0.034, 0.366, 0.04, 0, NOCE);
    o.scale.set(1.15, 0.95, 1);
  }
  /* centrino sotto il vaso */
  const ce = aggiungi(p, new THREE.CircleGeometry(0.185, 44), materialeCentrino(), 0, 0.7638, 0, false);
  ce.rotation.x = -PI / 2;
  fondi(p);
}

export function montaTavolo(stanza) {
  const ta = (stanza.tavolo = gruppo(stanza.gruppo, -0.93, 0, -0.3));
  daPrefabbricato(ta, 'tavolo', tavolo);
  stanza.piano = ta.children.find((pezzo) => pezzo.material === pianoProvvisorio);
  stanza.piano.material = materialePiano(testi.scritte.resta);
  stanza.vaso = aggiungi(
    ta,
    new THREE.LatheGeometry(
      [
        [0.001, 0.004],
        [0.05, 0.004],
        [0.058, 0.012],
        [0.078, 0.05],
        [0.096, 0.1],
        [0.097, 0.135],
        [0.08, 0.175],
        [0.05, 0.21],
        [0.042, 0.235],
        [0.047, 0.255],
        [0.06, 0.27],
        [0.056, 0.272],
        [0.041, 0.25],
        [0.036, 0.235],
      ].map((a) => new THREE.Vector2(...a)),
      40,
    ),
    condiviso('vasoM', () => new THREE.MeshStandardMaterial({ map: textureVaso(), roughness: 0.22, side: 2 })),
    0,
    0.763,
    0,
  );
  stanza.fiori = crisantemi(ta, false);
}
