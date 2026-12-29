/* Il cavedio: un muro a due metri, persiane chiuse, un’inferriata. */

import { cilindro, gruppo, lastra, scatola } from '../grafica/forme.js';
import { colore, materiale } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';

/* il cavedio: un muro a due metri, e nient'altro */
const textureFacciata = () =>
  dipingi(1536, 2048, (g, w, h) => {
    let q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#10131a');
    q.addColorStop(0.45, '#23221f');
    q.addColorStop(1, '#050506');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const x = caso() * w,
        y = caso() * h,
        R0 = 40 + caso() * 170,
        G = g.createRadialGradient(x, y, 0, x, y, R0),
        d = caso() < 0.6;
      G.addColorStop(0, d ? 'rgba(4,4,4,.26)' : 'rgba(92,80,60,.11)');
      G.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = G;
      g.fillRect(x - R0, y - R0, 2 * R0, 2 * R0);
    }
    /* intonaco caduto, mattoni sotto */
    for (const [x, y, a, b] of [
      [1010, 1230, 120, 80],
      [330, 620, 100, 130],
      [1240, 480, 90, 60],
    ]) {
      g.save();
      g.beginPath();
      for (let k = 0; k < 22; k++) {
        const t = (k / 22) * 6.283,
          m = 0.72 + caso() * 0.4;
        g.lineTo(x + Math.cos(t) * a * m, y + Math.sin(t) * b * m);
      }
      g.closePath();
      g.fillStyle = '#0b0908';
      g.fill();
      g.clip();
      for (let r = -6; r < 7; r++)
        for (let c = -4; c < 5; c++) {
          g.fillStyle = ['#3a241c', '#32201a', '#412a20'][(r * 5 + c * 3 + 60) % 3];
          g.fillRect(x + c * 44 + (r % 2) * 22, y + r * 17, 40, 13);
        }
      g.restore();
    }
    /* la luce della nostra finestra sul muro di fronte, con l'ombra della croce e dell'inferriata */
    const cx = 768,
      cy = 1024 + 70;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [m, a] of [
      [1.5, 0.05],
      [1.25, 0.07],
      [1.08, 0.12],
    ]) {
      g.fillStyle = `rgba(190,138,66,${a})`;
      g.fillRect(cx - 215 * m, cy - 235 * m, 430 * m, 470 * m);
    }
    g.restore();
    g.fillStyle = 'rgba(6,5,5,.5)';
    g.fillRect(cx - 9, cy - 262, 18, 524);
    g.fillRect(cx - 240, cy - 86, 480, 12);
    for (let i = -3; i < 4; i++) g.fillRect(cx + i * 62 - 4, cy - 262, 7, 524);
    /* persiane chiuse, su ogni piano */
    const pers = (x, y, bw, bh, lit) => {
      g.fillStyle = '#0a0a0a';
      g.fillRect(x - 12, y - 12, bw + 24, bh + 24);
      g.fillStyle = '#3b3831';
      g.fillRect(x - 22, y + bh + 12, bw + 44, 14);
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x - 22, y + bh + 26, bw + 44, 16);
      for (const k of [0, 1]) {
        const X = x + (k * bw) / 2;
        g.fillStyle = '#1c2620';
        g.fillRect(X + 2, y, bw / 2 - 4, bh);
        for (let v = y + 12; v < y + bh - 10; v += 11) {
          g.fillStyle = '#080b09';
          g.fillRect(X + 12, v, bw / 2 - 24, 4);
          g.fillStyle = '#2b382f';
          g.fillRect(X + 12, v + 4, bw / 2 - 24, 3);
        }
      }
    };
    for (const y of [-60, 470, 1540]) for (const x of [150, 620, 1130]) pers(x, y, 250, 330);
    pers(120, 1000, 250, 340);
    pers(1180, 1000, 250, 340);
    /* quella di fronte non ha persiane: solo vetro e una tenda */
    g.fillStyle = '#0a0908';
    g.fillRect(636, 922, 272, 352);
    g.fillStyle = '#4a4337';
    g.fillRect(646, 932, 252, 332);
    g.fillStyle = '#07080a';
    g.fillRect(658, 944, 110, 308);
    g.fillRect(776, 944, 110, 308);
    for (const x of [658, 776]) {
      g.fillStyle = 'rgba(120,112,92,.17)';
      for (let i = 0; i < 7; i++) g.fillRect(x + i * 16, 944, 8, 308);
      q = g.createLinearGradient(x, 944, x + 110, 1250);
      q.addColorStop(0, 'rgba(210,160,90,.13)');
      q.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(x, 944, 110, 308);
    }
    g.fillStyle = '#4a4337';
    g.fillRect(618, 1276, 308, 16);
    /* colature e cavi */
    for (let i = 0; i < 70; i++) {
      const x = caso() * w,
        y = caso() * h,
        l = 100 + caso() * 480;
      q = g.createLinearGradient(0, y, 0, y + l);
      q.addColorStop(0, 'rgba(2,2,2,.5)');
      q.addColorStop(1, 'rgba(2,2,2,0)');
      g.fillStyle = q;
      g.fillRect(x, y, 2 + caso() * 13, l);
    }
    for (const [y, k] of [
      [884, 34],
      [1420, 22],
    ]) {
      g.strokeStyle = '#050505';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, y);
      g.quadraticCurveTo(w / 2, y + k * 2, w, y - 12);
      g.stroke();
    }
    grana(g, w, h, 26000, 0.13);
  });

export const textureMattoni = () =>
  dipingi(384, 448, (g, w, h) => {
    g.fillStyle = '#5a5148';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 18; y++)
      for (let x = -1; x < 8; x++) {
        const k = caso();
        g.fillStyle = `rgb(${(84 + k * 36) | 0},${(46 + k * 18) | 0},${(34 + k * 12) | 0})`;
        g.fillRect(x * 58 + (y % 2) * 29 + 2 + caso() * 2, y * 25 + 2 + caso() * 2, 53, 20);
      }
    for (let y = 1; y < 18; y++) {
      g.fillStyle = 'rgba(128,116,98,.55)';
      for (let x = 0; x < w; x += 9) g.fillRect(x, y * 25 - 1 + caso() * 2, 9, 3 + caso() * 4);
    }
    grana(g, w, h, 6000, 0.2);
  });

const textureVetro = () =>
  dipingi(512, 560, (g, w, h) => {
    for (let i = 0; i < 46; i++) {
      const x = caso() * w,
        y = caso() * h,
        l = 40 + caso() * 220,
        q = g.createLinearGradient(0, y, 0, y + l);
      q.addColorStop(0, 'rgba(200,205,195,0)');
      q.addColorStop(0.7, 'rgba(200,205,195,.07)');
      q.addColorStop(1, 'rgba(200,205,195,0)');
      g.fillStyle = q;
      g.fillRect(x, y, 2 + caso() * 5, l);
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(210,215,205,${caso() * 0.13})`;
      g.beginPath();
      g.arc(caso() * w, caso() * h, 0.7 + caso() * 2.2, 0, 7);
      g.fill();
    }
    for (const [x, y] of [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ]) {
      const q = g.createRadialGradient(x, y, 0, x, y, 230);
      q.addColorStop(0, 'rgba(150,150,130,.3)');
      q.addColorStop(1, 'rgba(150,150,130,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    }
  });

export function cavedio(w) {
  const e = gruppo(w),
    B = (c) => {
      const m = new THREE.MeshBasicMaterial({ color: c });
      m.map = condiviso('fac', textureFacciata);
      return m;
    };
  e.muri = [B(0xffffff), B(0x8a8a90), B(0x77777c)];
  [1.75, 1.05, 0.9].forEach((k, i) => e.muri[i].color.setScalar(k));
  lastra(e, 6, 8, 0, 1.68, -2.05, e.muri[0]);
  const a = lastra(e, 2.1, 8, -1.5, 1.68, -1.08, e.muri[1]),
    b = lastra(e, 2.1, 8, 1.62, 1.68, -1.08, e.muri[2]);
  a.rotation.y = PI / 2;
  b.rotation.y = -PI / 2;
  for (const [m, o] of [
    [a, 0.02],
    [b, 0.6],
  ]) {
    const u = m.geometry.attributes.uv;
    for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * 0.35 + o);
  }
  const N = (c) => condiviso('nb' + c, () => new THREE.MeshBasicMaterial({ color: colore(c) }));
  /* tubi di scarico, condizionatore, filo con un lenzuolo dimenticato */
  for (const [x, q, c] of [
    [-1.02, 0.055, 0x17181a],
    [-0.86, 0.03, 0x222120],
    [1.2, 0.045, 0x141517],
  ]) {
    cilindro(e, q, q, 8, x, 1.68, -1.93, N(c), 12);
    const hi = cilindro(e, q * 0.35, q * 0.35, 8, x + q * 0.5, 1.68, -1.93 + q * 0.75, N(0x3a3630), 8);
    hi.castShadow = false;
    for (let y = -1; y < 5; y += 1.3) cilindro(e, q * 1.3, q * 1.3, 0.06, x, y + 0.4, -1.93, N(0x0c0c0d), 12);
  }
  /* spalle del muro e davanzale */
  const J = materiale(0x6b6252, 0.95);
  scatola(e, 0.03, 1.42, 0.26, -0.635, 1.68, -0.13, J, false);
  scatola(e, 0.03, 1.42, 0.26, 0.635, 1.68, -0.13, J, false);
  scatola(e, 1.3, 0.03, 0.26, 0, 2.375, -0.13, J, false);
  scatola(e, 1.36, 0.04, 0.32, 0, 0.98, -0.15, materiale(0x7d7566, 0.8), false);
  /* inferriata */
  const I = materiale(0x15130f, 0.6, { metalness: 0.4 });
  for (let i = -4; i < 5; i++) cilindro(e, 0.009, 0.009, 1.4, i * 0.142, 1.68, -0.2, I, 8);
  for (const y of [1.22, 1.68, 2.14]) scatola(e, 1.27, 0.02, 0.012, 0, y, -0.2, I);
  const v = lastra(
    e,
    1.24,
    1.36,
    0,
    1.68,
    0.0,
    condiviso(
      'vetro',
      () =>
        new THREE.MeshStandardMaterial({ map: textureVetro(), transparent: true, depthWrite: false, roughness: 0.15 }),
    ),
  );
  v.renderOrder = 2;
  return e;
}
