/* Calendario da cucina, novembre 1974. */

import { aggiungi, cilindro, gruppo, scatola } from '../grafica/forme.js';
import { conTexture, materiale } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';

const MESI = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre',
];

/* calendario da cucina: novembre 1974, con la vignetta in alto */
export function textureCalendario(mode) {
  const oggi = mode === 'oggi' ? new Date() : null,
    mm = oggi ? oggi.getMonth() : 10,
    yy = oggi ? oggi.getFullYear() : 1974,
    n = new Date(yy, mm + 1, 0).getDate(),
    st = (new Date(yy, mm, 1).getDay() + 6) % 7,
    q = oggi ? oggi.getDate() : 0;
  return dipingi(640, 960, (g, w, h) => {
    const SE = (z, b) => `${b || ''} ${z}px 'Oranienbaum',Georgia,serif`;
    g.fillStyle = '#e2d6b8';
    g.fillRect(0, 0, w, h);
    let G = g.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 640);
    G.addColorStop(0, 'rgba(120,80,30,0)');
    G.addColorStop(1, 'rgba(104,66,22,.45)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    /* incisione: viale di cipressi e una casa con una finestra accesa */
    g.save();
    g.beginPath();
    g.rect(40, 64, w - 80, 268);
    g.clip();
    G = g.createLinearGradient(0, 64, 0, 332);
    G.addColorStop(0, '#8c8163');
    G.addColorStop(0.7, '#cbbb90');
    G.addColorStop(1, '#8b7b56');
    g.fillStyle = G;
    g.fillRect(40, 64, w - 80, 268);
    g.fillStyle = '#776b4c';
    g.beginPath();
    g.moveTo(40, 262);
    g.quadraticCurveTo(200, 205, 350, 246);
    g.quadraticCurveTo(480, 215, 600, 250);
    g.lineTo(600, 332);
    g.lineTo(40, 332);
    g.fill();
    g.fillStyle = '#b5a578';
    g.beginPath();
    g.moveTo(312, 238);
    g.lineTo(330, 238);
    g.lineTo(420, 332);
    g.lineTo(220, 332);
    g.fill();
    g.fillStyle = '#4b412c';
    g.fillRect(290, 196, 62, 46);
    g.beginPath();
    g.moveTo(282, 198);
    g.lineTo(321, 172);
    g.lineTo(360, 198);
    g.fill();
    g.fillStyle = '#e9d28a';
    g.fillRect(314, 209, 11, 14);
    for (const [x, y, k] of [
      [262, 250, 0.62],
      [378, 250, 0.62],
      [222, 276, 0.95],
      [422, 276, 0.95],
      [160, 312, 1.45],
      [492, 312, 1.45],
      [78, 334, 2],
      [572, 334, 2],
    ]) {
      g.fillStyle = '#332c1d';
      g.beginPath();
      g.moveTo(x, y - 104 * k);
      g.bezierCurveTo(x + 19 * k, y - 60 * k, x + 15 * k, y - 10 * k, x + 3 * k, y);
      g.lineTo(x - 3 * k, y);
      g.bezierCurveTo(x - 15 * k, y - 10 * k, x - 19 * k, y - 60 * k, x, y - 104 * k);
      g.fill();
    }
    g.globalAlpha = 0.2;
    g.strokeStyle = '#1d1608';
    g.lineWidth = 1;
    for (let y = 66; y < 332; y += 4) {
      g.beginPath();
      g.moveTo(40, y + caso());
      g.lineTo(600, y + caso());
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#4d3f26';
    g.lineWidth = 3;
    g.strokeRect(40, 64, w - 80, 268);
    g.fillStyle = '#7d2318';
    g.textAlign = 'center';
    g.font = SE(74);
    g.fillText(MESI[mm], w / 2, 410);
    g.fillStyle = '#4d3f26';
    g.font = SE(28);
    g.fillText(yy, w / 2, 444);
    const cw = (w - 80) / 7,
      X = (i) => 40 + cw * (i + 0.5),
      ry = n + st > 35 ? 70 : 80;
    g.font = SE(27);
    'LMMGVSD'.split('').forEach((c, i) => {
      g.fillStyle = i === 6 ? '#8d2a1e' : '#4d3f26';
      g.fillText(c, X(i), 492);
    });
    g.fillStyle = '#4d3f26';
    g.fillRect(40, 504, w - 80, 2);
    for (let i = 1; i <= n; i++) {
      const k = i + st - 1,
        x = X(k % 7),
        y = 560 + ((k / 7) | 0) * ry,
        f = k % 7 === 6 || (!oggi && i === 1);
      g.fillStyle = f ? '#8d2a1e' : '#241b10';
      g.font = SE(46);
      g.fillText(mode === 'otto' ? 8 : i, x, y);
      if (!oggi && mode !== 'otto' && (i === 1 || i === 2)) {
        g.font = SE(13);
        g.fillText(i === 1 ? 'Ognissanti' : 'Defunti', x, y + 18);
      }
      if (oggi) {
        g.strokeStyle = 'rgba(120,18,12,.88)';
        g.lineCap = 'round';
        if (i < q) {
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(x - 24 + caso() * 6, y - 34 + caso() * 8);
          g.lineTo(x + 24 - caso() * 6, y + 3 + caso() * 6);
          g.moveTo(x + 22 - caso() * 6, y - 34 + caso() * 8);
          g.lineTo(x - 24 + caso() * 6, y + 4);
          g.stroke();
        } else if (i === q) {
          g.lineWidth = 6;
          for (let c = 0; c < 3; c++) {
            g.beginPath();
            g.ellipse(x + caso() * 4 - 2, y - 15 + caso() * 4 - 2, 34 + caso() * 5, 31 + caso() * 5, caso(), 0, 6.6);
            g.stroke();
          }
        }
      }
    }
    if (!oggi) {
      g.strokeStyle = 'rgba(50,44,60,.75)';
      g.lineWidth = 3;
      const x = X((2 + st - 1) % 7),
        y = 560;
      g.beginPath();
      g.ellipse(x, y - 14, 31, 27, 0.2, 0.3, 6.5);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = caso() * w,
        y = caso() * h,
        R0 = 20 + caso() * 60,
        Q = g.createRadialGradient(x, y, R0 * 0.7, x, y, R0);
      Q.addColorStop(0, 'rgba(110,70,24,.05)');
      Q.addColorStop(0.85, 'rgba(96,58,18,.2)');
      Q.addColorStop(1, 'rgba(96,58,18,0)');
      g.fillStyle = Q;
      g.fillRect(x - R0, y - R0, 2 * R0, 2 * R0);
    }
    grana(g, w, h, 5000, 0.1);
  });
}

export function montaCalendario(stanza) {
  const F = stanza.pareteFondo;
  {
    const c = gruppo(F, 1.6, 1.72, 0),
      pg = (z, k, m, sh) => {
        const G = new THREE.PlaneGeometry(0.43, 0.645, 12, 22),
          a = G.attributes.position;
        for (let i = 0; i < a.count; i++) {
          const x = a.getX(i),
            y = a.getY(i),
            b = Math.max(0, -y / 0.3225),
            e = Math.max(0, x / 0.215 + b * 1.5 - 1.35);
          a.setZ(i, z + k * b * b * 0.02 + e * e * 0.05 * k);
          a.setX(i, x - e * e * 0.012 * k);
          a.setY(i, y + e * e * 0.02 * k);
        }
        G.computeVertexNormals();
        return aggiungi(c, G, m, 0, -0.01, 0, sh);
      };
    scatola(c, 0.45, 0.67, 0.006, 0, -0.01, 0.004, materiale(0x6d5a3c, 1));
    const st = materiale(0xc3b48f, 1, { side: 2 });
    pg(0.009, 0.35, st, false);
    pg(0.012, 0.6, st, false);
    stanza.calendario = pg(
      0.0155,
      1,
      conTexture(
        condiviso('cal', () => textureCalendario()),
        0.95,
      ),
      true,
    );
    scatola(c, 0.455, 0.026, 0.016, 0, 0.318, 0.014, materiale(0x8d8a80, 0.35, { metalness: 0.8 }));
    cilindro(c, 0.006, 0.006, 0.03, 0, 0.44, 0.012, materiale(0x4b4a46, 0.4, { metalness: 0.8 }), 8).rotation.x =
      PI / 2;
    for (const s of [-1, 1]) {
      const w = cilindro(c, 0.0016, 0.0016, 0.155, s * 0.056, 0.385, 0.014, materiale(0x9c8d68, 1), 5);
      w.rotation.z = s * 0.81;
    }
  }
}
