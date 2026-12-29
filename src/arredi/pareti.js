/* Carta da parati, boiserie e macchie di umidità. */

import { gruppo, lastra, scatola } from '../grafica/forme.js';
import { conTexture, LEGNO, NOCE } from '../grafica/materiali.js';
import { condiviso, dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';
import { ALTEZZA, MEZZA_LARGHEZZA, MEZZA_PROFONDITA } from './misure.js';

/* damasco: melagrana e foglie d'acanto, in simmetria. A guardarlo troppo, ci si vede un volto */
const textureDamasco = (base, stripe, motif, eye) =>
  dipingi(
    1024,
    1024,
    (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        g.fillStyle = `rgba(${y % 2 ? '255,250,220' : '0,14,8'},${0.02 + caso() * 0.035})`;
        g.fillRect(0, y, w, 1.4);
      }
      const f = (c, ...d) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(d[0], d[1]);
          for (let i = 2; i < d.length; i += 6) g.bezierCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]);
          g.closePath();
          g.fill();
        },
        l = (c, q, ...d) => {
          g.strokeStyle = c;
          g.lineWidth = q;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(d[0], d[1]);
          for (let i = 2; i < d.length; i += 6) g.bezierCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]);
          g.stroke();
        };
      const mot = (X, Y) => {
        g.save();
        g.translate(X, Y);
        for (const s of [-1, 1]) {
          g.save();
          g.scale(s, 1);
          /* nastro a mandorla che chiude il motivo */
          l(stripe, 30, 0, -500, 40, -400, 258, -300, 256, 0, 254, 300, 40, 400, 0, 500);
          l(motif, 3, 0, -486, 54, -392, 240, -292, 239, 0, 240, 292, 54, 392, 0, 486);
          l(motif, 3, 14, -506, 62, -410, 274, -300, 273, 0, 274, 300, 62, 410, 14, 506);
          for (let i = -5; i < 6; i++) {
            const y = i * 72,
              x = 256 - Math.pow(Math.abs(i) / 5.6, 2.2) * 190;
            g.fillStyle = motif;
            g.beginPath();
            g.ellipse(x, y, 7, 11, -i * 0.13, 0, 7);
            g.fill();
          }
          /* foglie grandi, con nervature */
          f(motif, 0, 214, 60, 190, 186, 168, 196, 40, 150, 74, 112, 64, 86, 20, 120, 96, 70, 142, 0, 150);
          f(motif, 14, 130, 90, 120, 206, 30, 150, -96, 146, -30, 96, 10, 52, 26, 70, 72, 40, 104, 14, 130);
          f(motif, 18, -96, 70, -120, 176, -120, 176, -214, 140, -176, 96, -196, 60, -244, 72, -180, 44, -140, 18, -96);
          f(motif, 0, 222, 34, 250, 92, 262, 96, 330, 60, 300, 26, 306, 0, 372);
          f(motif, 0, -250, 26, -280, 30, -330, 0, -388, 0, -340, 0, -290, 0, -250);
          f(motif, 34, -262, 70, -300, 60, -350, 92, -372, 112, -330, 92, -276, 34, -262);
          for (const d of [
            [30, 182, 90, 176, 150, 140, 176, 70],
            [30, 112, 80, 100, 130, 40, 140, -50],
            [34, -116, 80, -136, 130, -150, 160, -196],
            [12, 240, 44, 262, 72, 276, 84, 312],
          ])
            l(base, 3.4, ...d);
          for (let i = 0; i < 5; i++) {
            const t = i / 5;
            l(
              base,
              2,
              60 + t * 92,
              170 - t * 44,
              72 + t * 92,
              160 - t * 50,
              82 + t * 84,
              140 - t * 52,
              84 + t * 84,
              122 - t * 52,
            );
            l(
              base,
              2,
              52 + t * 70,
              106 - t * 84,
              60 + t * 70,
              92 - t * 84,
              62 + t * 70,
              78 - t * 84,
              58 + t * 70,
              64 - t * 80,
            );
          }
          l(motif, 6, 196, 40, 214, -10, 214, -80, 186, -108, 166, -124, 150, -104, 164, -88);
          l(motif, 5, 30, 330, 64, 360, 60, 400, 30, 410, 16, 410, 12, 396, 24, 392);
          g.restore();
        }
        /* melagrana */
        f(stripe, 0, -122, 92, -122, 104, 70, 0, 122, -104, 70, -92, -122, 0, -122);
        f(motif, 0, -104, 74, -104, 86, 58, 0, 102, -86, 58, -74, -104, 0, -104);
        if (eye) {
          g.fillStyle = '#d9d0b2';
          g.beginPath();
          g.moveTo(-74, -6);
          g.quadraticCurveTo(0, -74, 74, -6);
          g.quadraticCurveTo(0, 58, -74, -6);
          g.fill();
          const q = g.createRadialGradient(0, -8, 4, 0, -8, 31);
          q.addColorStop(0, '#0a0604');
          q.addColorStop(0.42, '#0a0604');
          q.addColorStop(0.5, '#5d4a22');
          q.addColorStop(1, '#2a1d0c');
          g.fillStyle = q;
          g.beginPath();
          g.arc(0, -8, 30, 0, 7);
          g.fill();
          g.fillStyle = 'rgba(255,250,230,.8)';
          g.beginPath();
          g.arc(-9, -18, 4.5, 0, 7);
          g.fill();
          g.strokeStyle = '#120c08';
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(-78, -5);
          g.quadraticCurveTo(0, -78, 78, -5);
          g.stroke();
          g.lineWidth = 2;
          for (let i = 0; i < 7; i++) {
            g.strokeStyle = 'rgba(130,34,26,.7)';
            const a = caso() < 0.5 ? -1 : 1;
            g.beginPath();
            g.moveTo(a * (66 - caso() * 8), -8 + caso() * 8);
            g.lineTo(a * (38 + caso() * 8), -16 + caso() * 20);
            g.stroke();
          }
        } else
          for (let y = -3; y < 4; y++)
            for (let x = -3; x < 4; x++) {
              const a = x * 21 + (y & 1) * 10,
                b = y * 24;
              if ((a / 68) ** 2 + (b / 84) ** 2 > 0.92) continue;
              g.fillStyle = base;
              g.beginPath();
              g.ellipse(a, b, 6, 9, 0, 0, 7);
              g.fill();
            }
        g.fillStyle = motif;
        for (let i = -2; i < 3; i++) {
          g.beginPath();
          g.ellipse(i * 17, -128 - Math.abs(i) * -7, 6, 18, i * 0.28, 0, 7);
          g.fill();
        }
        g.restore();
      };
      for (const [x, y] of [
        [512, 512],
        [0, 0],
        [1024, 0],
        [0, 1024],
        [1024, 1024],
      ])
        mot(x, y);
      /* filo consumato: il disegno si spegne a chiazze */
      g.save();
      g.globalAlpha = 0.34;
      for (let i = 0; i < 34; i++) {
        const x = caso() * w,
          y = caso() * h,
          q = 40 + caso() * 120;
        for (const dx of [-w, 0, w])
          for (const dy of [-h, 0, h]) {
            const G = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q);
            G.addColorStop(0, base);
            G.addColorStop(1, base + '00');
            g.fillStyle = G;
            g.fillRect(x + dx - q, y + dy - q, 2 * q, 2 * q);
          }
      }
      g.restore();
      /* giunta del telo, appena scollata */
      let G = g.createLinearGradient(0, 0, 12, 0);
      G.addColorStop(0, 'rgba(8,12,8,.62)');
      G.addColorStop(0.35, 'rgba(210,214,180,.2)');
      G.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = G;
      g.fillRect(0, 0, 12, h);
      grana(g, w, h, 16000, 0.075);
    },
    true,
  );

const TINTE = ['#33503f', '#2a4435', '#5f7a5c'];
const PARATI_T = textureDamasco(...TINTE);
export const PARATI_CON_OCCHI = () => textureDamasco(...TINTE, 1);
export const PARATI = conTexture(PARATI_T, 0.95);

const textureMacchie = () =>
  dipingi(1024, 512, (g, w, h) => {
    let sd = 7;
    const q = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      const x = q() * w,
        y = q() < 0.6 ? q() * h * 0.35 : h - q() * h * 0.3,
        R0 = 22 + q() * 70,
        a = 0.05 + q() * 0.1;
      for (let k = 0; k < 11; k++) {
        const X = x + (q() - 0.5) * R0 * 2.4,
          Y = y + (q() - 0.5) * R0 * 1.5,
          G = g.createRadialGradient(X, Y, 0, X, Y, R0);
        G.addColorStop(0, `rgba(38,26,10,${a * 0.5})`);
        G.addColorStop(0.82, `rgba(38,26,10,${a * 0.6})`);
        G.addColorStop(0.9, `rgba(24,14,4,${a})`);
        G.addColorStop(1, 'rgba(24,14,4,0)');
        g.fillStyle = G;
        g.fillRect(X - R0, Y - R0, 2 * R0, 2 * R0);
      }
    }
    for (let i = 0; i < 34; i++) {
      const x = q() * w,
        l = 60 + q() * 300,
        G = g.createLinearGradient(0, 0, 0, l);
      G.addColorStop(0, 'rgba(30,20,8,.42)');
      G.addColorStop(1, 'rgba(30,20,8,0)');
      g.fillStyle = G;
      g.fillRect(x, 0, 2 + q() * 9, l);
    }
    const G = g.createLinearGradient(0, 0, 0, h);
    G.addColorStop(0, 'rgba(10,8,4,.5)');
    G.addColorStop(0.3, 'rgba(10,8,4,0)');
    G.addColorStop(0.75, 'rgba(10,8,4,0)');
    G.addColorStop(1, 'rgba(10,8,4,.4)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
  });

export function pannelloParete(p, x0, x1, y0, y1) {
  const m = lastra(p, x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, 0, PARATI),
    u = m.geometry.attributes.uv,
    q = m.geometry.attributes.position;
  for (let i = 0; i < 4; i++) u.setXY(i, (q.getX(i) + (x0 + x1) / 2) / 0.9, (q.getY(i) + (y0 + y1) / 2) / 0.9);
}

export function boiserie(p, x0, x1) {
  const w = x1 - x0,
    c = (x0 + x1) / 2;
  scatola(p, w, 0.86, 0.03, c, 0.43, 0.015, NOCE, false);
  scatola(p, w, 0.06, 0.06, c, 0.89, 0.03, NOCE, false);
  scatola(p, w, 0.13, 0.05, c, 0.065, 0.03, NOCE, false);
  const n = Math.max(1, Math.round(w / 0.75));
  for (let i = 0; i < n; i++) scatola(p, w / n - 0.16, 0.52, 0.02, x0 + ((i + 0.5) * w) / n, 0.47, 0.035, LEGNO, false);
}

export function montaPareti(stanza) {
  const F = (stanza.pareteFondo = gruppo(stanza.gruppo, 0, 0, -MEZZA_PROFONDITA)),
    B = (stanza.pareteIngresso = gruppo(stanza.gruppo, 0, 0, MEZZA_PROFONDITA, PI)),
    Lw = (stanza.pareteSinistra = gruppo(stanza.gruppo, -MEZZA_LARGHEZZA, 0, 0, PI / 2)),
    Rw = (stanza.pareteDestra = gruppo(stanza.gruppo, MEZZA_LARGHEZZA, 0, 0, -PI / 2));
  for (const w of [F, B]) {
    pannelloParete(w, -MEZZA_LARGHEZZA, -0.55, 0, ALTEZZA);
    pannelloParete(w, 0.55, MEZZA_LARGHEZZA, 0, ALTEZZA);
    pannelloParete(w, -0.55, 0.55, 2.18, ALTEZZA);
    boiserie(w, -MEZZA_LARGHEZZA, -0.62);
    boiserie(w, 0.62, MEZZA_LARGHEZZA);
  }
  for (const w of [Lw, Rw]) {
    if (w === Rw) pannelloParete(w, -MEZZA_PROFONDITA, MEZZA_PROFONDITA, 0, ALTEZZA);
    else {
      pannelloParete(w, -MEZZA_PROFONDITA, -0.02, 0, ALTEZZA);
      pannelloParete(w, 1.22, MEZZA_PROFONDITA, 0, ALTEZZA);
      pannelloParete(w, -0.02, 1.22, 0, 1);
      pannelloParete(w, -0.02, 1.22, 2.36, ALTEZZA);
    }
    boiserie(w, -MEZZA_PROFONDITA, MEZZA_PROFONDITA);
  }
  const ms = condiviso(
    'macchieM',
    () => new THREE.MeshStandardMaterial({ map: textureMacchie(), transparent: true, depthWrite: false, roughness: 1 }),
  );
  for (const [w, x, q] of [
    [F, -1.8, 2.35],
    [F, 1.8, 2.35],
    [B, -1.8, 2.35],
    [B, 1.8, 2.35],
    [Lw, -2.3, 4.3],
    [Lw, 2.9, 3.1],
    [Rw, 0, 8.9],
  ])
    lastra(w, q, 1.96, x, 1.9, 0.006, ms);
  const mc = lastra(stanza.soffitto, 5.8, 8.8, 0, -0.004, 0, ms);
  mc.rotation.x = PI / 2;
}
