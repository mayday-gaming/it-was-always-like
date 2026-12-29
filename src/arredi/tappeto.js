/* Tappeto persiano. */

import { aggiungi, lastra } from '../grafica/forme.js';
import { conTexture } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, gauss, gradino, PI } from '../nucleo/matematica.js';

function texturePersiano(a, b, c, d) {
  return dipingi(1024, 1512, (g, w, h) => {
    const R4 = (f) => {
        for (const x of [1, -1])
          for (const y of [1, -1]) {
            g.save();
            g.translate(w / 2, h / 2);
            g.scale(x, y);
            f();
            g.restore();
          }
      },
      el = (x, y, p, q, t, k) => {
        g.fillStyle = k;
        g.beginPath();
        g.ellipse(x, y, p, q, t, 0, 7);
        g.fill();
      };
    g.fillStyle = c;
    g.fillRect(0, 0, w, h);
    const cor = (m, k) => {
      g.fillStyle = k;
      g.fillRect(m, m, w - 2 * m, h - 2 * m);
    };
    cor(14, b);
    cor(20, c);
    cor(54, b);
    cor(60, a);
    cor(150, b);
    cor(156, c);
    cor(190, b);
    cor(196, a);
    /* bordure: greca, boteh e rosette */
    const giro = (m, n0, f) => {
      const lx = w - 2 * m,
        ly = h - 2 * m,
        nx = Math.round(lx / n0),
        ny = Math.round(ly / n0);
      for (let i = 0; i <= nx; i++) {
        f(m + (i * lx) / nx, m, 0, i);
        f(m + (i * lx) / nx, h - m, PI, i);
      }
      for (let i = 1; i < ny; i++) {
        f(m, m + (i * ly) / ny, -PI / 2, i);
        f(w - m, m + (i * ly) / ny, PI / 2, i);
      }
    };
    for (const m of [37, 173])
      giro(m, 26, (x, y, t, i) => {
        g.save();
        g.translate(x, y);
        g.rotate(PI / 4);
        g.fillStyle = i % 2 ? b : d;
        g.fillRect(-7, -7, 14, 14);
        g.restore();
      });
    giro(105, 82, (x, y, t, i) => {
      g.save();
      g.translate(x, y);
      g.rotate(t);
      if (i % 2) {
        for (let k = 0; k < 8; k++)
          el(Math.cos((k * PI) / 4) * 18, Math.sin((k * PI) / 4) * 18, 10, 6, (k * PI) / 4, k % 2 ? b : d);
        el(0, 0, 9, 9, 0, c);
      } else {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(0, 28);
        g.bezierCurveTo(34, 20, 28, -22, -4, -24);
        g.bezierCurveTo(-26, -26, -24, -6, -8, -8);
        g.bezierCurveTo(-34, 8, -22, 30, 0, 28);
        g.fill();
        g.strokeStyle = b;
        g.lineWidth = 3;
        g.stroke();
        el(3, 8, 6, 10, 0.2, d);
      }
      g.restore();
    });
    /* campo fitto di fiori e tralci */
    R4(() => {
      for (let y = 0; y < 9; y++)
        for (let x = 0; x < 5; x++) {
          const X = 26 + x * 72 + (y % 2) * 36,
            Y = 30 + y * 64;
          if (X > 296 || Y > 535) continue;
          for (let k = 0; k < 6; k++)
            el(X + Math.cos(k * 1.047) * 9, Y + Math.sin(k * 1.047) * 9, 6, 4, k * 1.047, (x + y) % 3 ? b : d);
          el(X, Y, 4, 4, 0, c);
          g.strokeStyle = c;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(X + 12, Y + 8);
          g.quadraticCurveTo(X + 34, Y + 4, X + 30, Y + 30);
          g.stroke();
          el(X + 34, Y + 22, 8, 3.4, 1, c);
        }
      /* cantonali */
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(316, 560);
      g.lineTo(316, 250);
      g.bezierCurveTo(286, 300, 262, 300, 250, 344);
      g.bezierCurveTo(200, 350, 196, 404, 150, 414);
      g.bezierCurveTo(140, 470, 92, 480, 70, 560);
      g.closePath();
      g.fill();
      g.strokeStyle = b;
      g.lineWidth = 6;
      g.stroke();
      for (const [x, y, q] of [
        [262, 480, 1],
        [210, 510, 0.7],
        [286, 400, 0.7],
      ])
        for (let k = 0; k < 8; k++)
          el(
            x + Math.cos(k * 0.785) * 22 * q,
            y + Math.sin(k * 0.785) * 22 * q,
            12 * q,
            7 * q,
            k * 0.785,
            k % 2 ? a : b,
          );
    });
    /* medaglione */
    const med = (q, k) => {
      g.fillStyle = k;
      g.beginPath();
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * 2 * PI,
          m = q * (1 + 0.075 * Math.cos(t * 16));
        const X = w / 2 + Math.cos(t) * m * 0.8,
          Y = h / 2 + Math.sin(t) * m * 1.18;
        i ? g.lineTo(X, Y) : g.moveTo(X, Y);
      }
      g.fill();
    };
    for (const s of [-1, 1]) {
      g.fillStyle = b;
      g.beginPath();
      g.ellipse(w / 2, h / 2 + s * 350, 34, 62, 0, 0, 7);
      g.fill();
      el(w / 2, h / 2 + s * 350, 24, 50, 0, c);
      el(w / 2, h / 2 + s * 350, 9, 24, 0, d);
    }
    med(268, b);
    med(258, c);
    med(212, b);
    med(206, a);
    med(140, b);
    med(134, d);
    med(82, c);
    for (let k = 0; k < 16; k++) {
      const t = (k * PI) / 8;
      el(w / 2 + Math.cos(t) * 186, h / 2 + Math.sin(t) * 274, 15, 9, t, k % 2 ? b : d);
      el(w / 2 + Math.cos(t) * 138, h / 2 + Math.sin(t) * 204, 20, 8, t, k % 2 ? b : c);
      el(w / 2 + Math.cos(t) * 86, h / 2 + Math.sin(t) * 127, 17, 7, t, k % 2 ? a : b);
    }
    for (let k = 0; k < 8; k++)
      el(w / 2 + Math.cos(k * 0.785) * 30, h / 2 + Math.sin(k * 0.785) * 40, 18, 9, k * 0.785, k % 2 ? b : a);
    el(w / 2, h / 2, 15, 20, 0, c);
    /* nodi, consumo dove si cammina, macchie */
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = `rgba(${y % 2 ? '255,236,200' : '0,0,0'},.06)`;
      g.fillRect(0, y, w, 1.3);
    }
    for (let x = 0; x < w; x += 4) {
      g.fillStyle = 'rgba(0,0,0,.05)';
      g.fillRect(x, 0, 1.4, h);
    }
    const mc = (x, y, q, k) => {
      const G = g.createRadialGradient(x, y, 0, x, y, q);
      G.addColorStop(0, k);
      G.addColorStop(1, k.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    };
    for (let i = 0; i < 22; i++) mc(w * 0.6 + caso() * 150 - 75, i * 70, 120 + caso() * 80, 'rgba(176,150,112,.13)');
    for (let i = 0; i < 14; i++) mc(caso() * w, caso() * h, 40 + caso() * 130, 'rgba(14,6,3,.24)');
    mc(690, 1120, 110, 'rgba(10,3,2,.5)');
    mc(735, 1165, 70, 'rgba(10,3,2,.45)');
    grana(g, w, h, 22000, 0.13);
  });
}

export const TAPPETO_ROSSO = () =>
  condiviso('tappeto', () => texturePersiano('#5e1c1a', '#b1915a', '#1b2430', '#7c8b6c'));
export const TAPPETO_BLU = () =>
  condiviso('tappeto-blu', () => texturePersiano('#1d3440', '#b1915a', '#4a1a18', '#8a7a52'));

export function montaTappeto(stanza) {
  {
    const G = new THREE.PlaneGeometry(2.3, 3.4, 40, 60),
      a = G.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        y = a.getY(i),
        e = Math.max(0, x / 1.15 + y / 1.7 - 1.66);
      a.setZ(
        i,
        0.0035 +
          0.016 * gauss(y + 0.1 * Math.sin(x * 3), -0.95, 0.055) * gradino(1.15, 0.2, Math.abs(x - 0.4)) +
          0.55 * e * e +
          0.002 * Math.sin(x * 7) * Math.sin(y * 5),
      );
      a.setX(i, x - 0.35 * e * e);
      a.setY(i, y - 0.5 * e * e);
    }
    G.computeVertexNormals();
    stanza.tappeto = aggiungi(stanza.gruppo, G, conTexture(TAPPETO_ROSSO(), 1), 0, 0.007, -0.1, false);
    stanza.tappeto.rotation.x = -PI / 2;
    const fm = condiviso(
      'frangia',
      () =>
        new THREE.MeshStandardMaterial({
          map: dipingi(1024, 64, (g, w, h) => {
            g.clearRect(0, 0, w, h);
            for (let x = 2; x < w; x += 7) {
              g.strokeStyle = caso() < 0.8 ? '#b3a27a' : '#85754f';
              g.lineWidth = 3.4;
              const k = (caso() - 0.5) * 12,
                l = 36 + caso() * 26;
              if (caso() < 0.05) continue;
              g.beginPath();
              g.moveTo(x, 0);
              g.quadraticCurveTo(x + k * 0.3, l * 0.5, x + k, l);
              g.stroke();
            }
          }),
          transparent: true,
          alphaTest: 0.3,
          roughness: 1,
          side: 2,
        }),
    );
    for (const s of [-1, 1]) {
      const f = lastra(stanza.gruppo, 2.28, 0.09, 0, 0.0095, -0.1 + s * 1.742, fm);
      f.rotation.set(-PI / 2, 0, s > 0 ? 0 : PI);
    }
  }
}
