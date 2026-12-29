/* Contenuto degli otto quadretti, in un’unica texture 4x2. Le foto sono scatti dei modelli 3D. */

import { scatta, seppia } from '../grafica/fotografia.js';
import { colore, materiale } from '../grafica/materiali.js';
import { dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';
import { figura } from '../personaggi/figura.js';
import { mano, signora } from '../personaggi/signora.js';
import { crisantemi } from './fiori.js';
import { sedia } from './sedia.js';

/** Centro dei volti da mettere fuori fuoco nella foto di famiglia, in pixel dello scatto. */
const VOLTI_MOSSI = [
  [122, 88],
  [203, 73],
];

/** Strascica un volto come in una posa lunga: resta una macchia chiara con dentro qualcosa. */
function voltoMosso(g, scatto, x, y) {
  const raggio = 25;
  for (let i = 0; i < 26; i++) {
    const dx = Math.sin(i * 0.9) * 11 + (caso() - 0.5) * 5;
    const dy = (caso() - 0.5) * 7;
    g.save();
    g.globalAlpha = 0.16;
    g.beginPath();
    g.ellipse(56 + x + dx, 56 + y + dy, raggio * 0.72, raggio, 0, 0, 7);
    g.clip();
    g.drawImage(scatto, 56 + dx, 56 + dy);
    g.restore();
  }
}

export const textureQuadretti = () =>
  dipingi(2048, 1360, (g) => {
    const CW = 512,
      CH = 680,
      cel = (i, f) => {
        g.save();
        g.translate((i % 4) * CW, (i >> 2) * CH);
        g.beginPath();
        g.rect(0, 0, CW, CH);
        g.clip();
        f();
        g.restore();
      },
      /* passepartout smussato, ingiallito verso i bordi */
      pass = (m, mb, c = '#c9bd9d') => {
        const x = m,
          y = m,
          w = CW - 2 * m,
          h = CH - m - mb;
        g.fillStyle = c;
        g.beginPath();
        g.rect(0, 0, CW, CH);
        g.rect(x, y, w, h);
        g.fill('evenodd');
        g.lineWidth = 5;
        g.strokeStyle = '#efe6cd';
        g.strokeRect(x, y, w, h);
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(50,34,14,.7)';
        g.strokeRect(x - 3, y - 3, w + 6, h + 6);
        g.strokeStyle = 'rgba(110,82,40,.5)';
        g.strokeRect(x - 17, y - 17, w + 34, h + 34);
      },
      fine = (k = 1) => {
        for (let i = 0; i < 6; i++) {
          const e = caso() < 0.6,
            x = e ? (caso() < 0.5 ? caso() * 90 : CW - caso() * 90) : caso() * CW,
            y = caso() * CH,
            q = 26 + caso() * 90,
            Q = g.createRadialGradient(x, y, q * 0.4, x, y, q);
          Q.addColorStop(0, `rgba(74,46,14,${0.1 * k})`);
          Q.addColorStop(0.8, `rgba(66,40,12,${0.13 * k})`);
          Q.addColorStop(1, 'rgba(66,40,12,0)');
          g.fillStyle = Q;
          g.fillRect(x - q, y - q, 2 * q, 2 * q);
        }
        const G = g.createRadialGradient(CW / 2, CH / 2, 190, CW / 2, CH / 2, 440);
        G.addColorStop(0, 'rgba(30,18,6,0)');
        G.addColorStop(1, `rgba(30,18,6,${0.5 * k})`);
        g.fillStyle = G;
        g.fillRect(0, 0, CW, CH);
        grana(g, CW, CH, 2600, 0.12);
      },
      did = (t, y) => {
        g.fillStyle = 'rgba(46,30,18,.9)';
        g.textAlign = 'center';
        g.font = "25px 'Homemade Apple',cursive";
        g.fillText(t, CW / 2, y);
      },
      fond = (sc, c) => {
        const b = new THREE.Mesh(
          new THREE.PlaneGeometry(9, 6),
          new THREE.MeshBasicMaterial({
            map: dipingi(256, 256, (q, w, h) => {
              const G = q.createRadialGradient(118, 100, 10, 128, 120, 170);
              G.addColorStop(0, '#c2b79c');
              G.addColorStop(1, '#5d5341');
              q.fillStyle = G;
              q.fillRect(0, 0, w, h);
            }),
          }),
        );
        b.position.set(0, 1.6, -1.6);
        sc.add(b);
        const p0 = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), materiale(0x7b705a, 1));
        p0.rotation.x = -PI / 2;
        sc.add(p0);
      };
    /* 0: la famiglia. I bambini hanno già la sua faccia; un volto è stato grattato via */
    cel(0, () => {
      const cv = seppia(
        scatta(
          400,
          520,
          29.5,
          [0, 1.3, 4.25],
          [0, 1.07, 0],
          (sc, c) => {
            fond(sc);
            const l = signora(sc, 0, 0.18, 0, true);
            sedia(sc, 0, 0.18, 0);
            l.guarda(c.position);
            for (const [x, z, k, m] of [
              [-0.62, 0.42, 0.6, 'calma'],
              [0.6, 0.42, 0.56, 'noface'],
              [0.5, -0.3, 0.97, 'calma'],
            ]) {
              const b = signora(sc, x, z, -x * 0.22);
              b.scale.setScalar(k);
              b.volto(m);
              b.guarda(c.position);
              b.stoffa.color.copy(colore(k < 0.8 ? 0x9c917a : 0x2c2822));
            }
            for (const [x, k] of [
              [-0.52, 0.99],
              [0.02, 1.03],
            ]) {
              figura(sc, x, -0.42, 0, k);
            }
          },
          0x8a7d64,
        ),
      );
      g.drawImage(cv, 56, 56, 400, 520);
      /* gli zii si sono mossi durante la posa */
      for (const [x, y] of VOLTI_MOSSI) voltoMosso(g, cv, x, y);
      const X = 56 + 344,
        Y = 56 + 292;
      g.save();
      for (let i = 0; i < 120; i++) {
        const a = caso() * PI,
          q = 5 + caso() * 17;
        g.strokeStyle = caso() < 0.75 ? 'rgba(236,224,192,.75)' : 'rgba(40,24,10,.7)';
        g.lineWidth = 0.8 + caso() * 2;
        g.beginPath();
        g.moveTo(X + Math.cos(a) * q + caso() * 18 - 9, Y + Math.sin(a) * q * 1.2 + caso() * 12 - 6);
        g.lineTo(X - Math.cos(a) * q + caso() * 18 - 9, Y - Math.sin(a) * q * 1.2 + caso() * 12 - 6);
        g.stroke();
      }
      g.restore();
      pass(56, 104);
      did('noi, novembre 1974', 634);
      fine();
    });
    /* 1 e 2: silhouette ritagliate. Le hanno prese dal vero */
    const prof = (b) => {
      const cv = scatta(
          512,
          680,
          20,
          [b ? -1.5 : 1.5, 1.6, 0],
          [0, 1.5, 0.02],
          (sc) => {
            const l = signora(sc, 0, 0, 0);
            l.volto(b ? 'urlo' : 'calma');
            const n = new THREE.MeshBasicMaterial({ color: 0 });
            l.traverse((o) => {
              if (o.isMesh) o.material = n;
            });
          },
          0xffffff,
        ),
        q = cv.getContext('2d'),
        I = q.getImageData(0, 0, 512, 680),
        d = I.data;
      for (let i = 0; i < d.length; i += 4) {
        const l = d[i] / 255;
        d[i] = 13;
        d[i + 1] = 10;
        d[i + 2] = 8;
        d[i + 3] = 255 * (1 - l);
      }
      q.putImageData(I, 0, 0);
      const G = g.createRadialGradient(256, 300, 40, 256, 340, 430);
      G.addColorStop(0, '#dccfae');
      G.addColorStop(1, '#a18f66');
      g.fillStyle = G;
      g.fillRect(0, 0, CW, CH);
      g.save();
      g.globalAlpha = 0.35;
      g.drawImage(cv, 5, 7);
      g.restore();
      g.drawImage(cv, 0, 0);
      g.strokeStyle = 'rgba(70,48,20,.6)';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(256, 340, 228, 304, 0, 0, 7);
      g.stroke();
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(256, 340, 218, 294, 0, 0, 7);
      g.stroke();
      fine(0.7);
    };
    cel(1, () => prof(0));
    cel(2, () => prof(1));
    /* 3: imparaticcio a punto croce */
    cel(3, () => {
      g.scale(4 / 3, 680 / 512);
      g.fillStyle = '#c3b48d';
      g.fillRect(0, 0, 384, 512);
      for (let i = 0; i < 384; i += 3) {
        g.fillStyle = `rgba(80,58,28,${i % 2 ? 0.14 : 0.07})`;
        g.fillRect(i, 0, 1, 512);
      }
      for (let i = 0; i < 512; i += 3) {
        g.fillStyle = `rgba(80,58,28,${i % 2 ? 0.14 : 0.07})`;
        g.fillRect(0, i, 384, 1);
      }
      const x = (X, Y, c, q = 3) => {
          g.lineCap = 'round';
          g.strokeStyle = 'rgba(40,26,8,.35)';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(X - q + 0.6, Y - q + 1.2);
          g.lineTo(X + q + 0.6, Y + q + 1.2);
          g.stroke();
          g.strokeStyle = c;
          g.lineWidth = 1.9;
          g.beginPath();
          g.moveTo(X - q, Y - q);
          g.lineTo(X + q, Y + q);
          g.moveTo(X + q, Y - q);
          g.lineTo(X - q, Y + q);
          g.stroke();
        },
        R0 = '#7a2a22',
        V0 = '#33503f',
        O = '#a27a34',
        B0 = '#4e3620';
      const mos = (X, Y, q, l, c) =>
        l.forEach((t, j) => [...t].forEach((k, i) => c[k] && x(X + i * q, Y + j * q, c[k], q * 0.42)));
      for (let i = 0; i < 52; i++)
        for (const [y, o] of [
          [24, 0],
          [488, 1],
        ]) {
          x(22 + i * 6.67, y + (o ? -1 : 1) * Math.abs((i % 8) - 4) * 3, i % 8 < 4 ? V0 : O, 2.6);
          if (i % 8 === 4) x(22 + i * 6.67, y, R0, 2.6);
        }
      for (let i = 0; i < 68; i++)
        for (const [X, o] of [
          [24, 1],
          [360, -1],
        ]) {
          x(X + o * Math.abs((i % 8) - 4) * 3, 40 + i * 6.4, i % 8 < 4 ? V0 : O, 2.6);
          if (i % 8 === 4) x(X, 40 + i * 6.4, R0, 2.6);
        }
      mos(
        137,
        92,
        6,
        [
          '........r........',
          '.......rrr.......',
          '......rrrrr......',
          '.....rrrrrrr.....',
          '....rrrrrrrrr....',
          '...rrrrrrrrrrr...',
          '..rrrrrrrrrrrrr..',
          '...bbbbbbbbbbb...',
          '...b..bbbbb..b...',
          '...b..bbbbb..b...',
          '...bbbbbbbbbbb...',
          '...bbbb...bbbb...',
          '...b..b...b..b...',
          '...b..b...b..b...',
          '...bbbb...bbbb...',
        ],
        { r: R0, b: B0 },
      );
      for (const X of [78, 278])
        mos(
          X,
          104,
          6,
          [
            '...v...',
            '..vvv..',
            '..vvv..',
            '.vvvvv.',
            '.vvvvv.',
            'vvvvvvv',
            'vvvvvvv',
            '.vvvvv.',
            '...b...',
            '...b...',
          ],
          { v: V0, b: B0 },
        );
      /* alla finestra di destra, quattro punti neri */
      for (const [a, b] of [
        [0, 0],
        [6, 0],
        [0, 6],
        [6, 6],
      ])
        x(218 + a, 140 + b, '#0d0908', 2.4);
      const al = {
        C: ['.###', '#...', '#...', '#...', '.###'],
        A: ['.##.', '#..#', '####', '#..#', '#..#'],
        S: ['.###', '#...', '.##.', '...#', '###.'],
        D: ['###.', '#..#', '#..#', '#..#', '###.'],
        O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
        L: ['#...', '#...', '#...', '#...', '####'],
        E: ['####', '#...', '###.', '#...', '####'],
      };
      ['CASA', 'DOLCE', 'CASA', 'DOLCE', 'CASA'].forEach((t, j) => {
        const W0 = t.length * 30 - 6;
        [...t].forEach((c, i) =>
          mos(
            192 - W0 / 2 + i * 30 + 2,
            214 + j * 45,
            6,
            al[c].map((e) => e.replace(/#/g, j % 2 ? 'o' : 'r')),
            { r: R0, o: B0 },
          ),
        );
      });
      g.setTransform(1, 0, 0, 1, (3 % 4) * CW, 0);
      fine(0.8);
    });
    /* 4: falena sotto vetro */
    cel(4, () => {
      g.fillStyle = '#cfc4a4';
      g.fillRect(0, 0, CW, CH);
      for (const s of [-1, 1]) {
        g.save();
        g.translate(256, 300);
        g.scale(s * 1.42, 1.42);
        const ala = (pt, c0, c1, c2, n0, ox, oy) => {
          g.save();
          g.beginPath();
          g.moveTo(pt[0], pt[1]);
          for (let i = 2; i < pt.length; i += 6) g.bezierCurveTo(...pt.slice(i, i + 6));
          g.closePath();
          g.shadowColor = 'rgba(30,18,6,.6)';
          g.shadowBlur = 14;
          g.shadowOffsetX = 5;
          g.shadowOffsetY = 8;
          const G = g.createRadialGradient(ox, oy, 4, ox + 50, oy, 140);
          G.addColorStop(0, c0);
          G.addColorStop(0.55, c1);
          G.addColorStop(1, c2);
          g.fillStyle = G;
          g.fill();
          g.shadowColor = 'transparent';
          g.clip();
          for (let i = 0; i < 900; i++) {
            const a = caso() * 6.3,
              d = caso() * 160,
              X = ox + Math.cos(a) * d,
              Y = oy + Math.sin(a) * d;
            g.strokeStyle = caso() < 0.5 ? 'rgba(24,14,6,.32)' : 'rgba(214,184,130,.26)';
            g.lineWidth = 0.8;
            g.beginPath();
            g.moveTo(X, Y);
            g.lineTo(X + Math.cos(a) * 6, Y + Math.sin(a) * 6);
            g.stroke();
          }
          for (let i = 0; i < n0; i++) {
            const a = (oy < 0 ? -1.0 : -0.05) + i * (oy < 0 ? 0.17 : 0.23);
            g.strokeStyle = 'rgba(20,11,4,.62)';
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(ox, oy);
            g.quadraticCurveTo(
              ox + Math.cos(a) * 80,
              oy + Math.sin(a) * 80 - 6,
              ox + Math.cos(a) * 180,
              oy + Math.sin(a) * 180,
            );
            g.stroke();
          }
          for (const q of [70, 78, 112, 120]) {
            g.strokeStyle = q % 4 ? 'rgba(20,11,4,.5)' : 'rgba(206,176,118,.55)';
            g.lineWidth = q > 100 ? 5 : 3;
            g.beginPath();
            g.arc(ox - 6, oy, q + (oy < 0 ? 0 : -14), -1.6, 1.7);
            g.stroke();
          }
          g.restore();
        };
        ala([8, 8, 60, 14, 116, 58, 94, 116, 74, 140, 20, 86, 5, 40], '#33200f', '#7a5a34', '#38240f', 8, 8, 18);
        ala(
          [5, -32, 50, -128, 142, -124, 166, -92, 154, -26, 112, 22, 7, 20],
          '#241509',
          '#76552f',
          '#2f1d0c',
          9,
          6,
          -12,
        );
        for (const [x, y, q] of [
          [96, -52, 21],
          [64, 66, 17],
        ]) {
          for (const [k, c] of [
            [1, '#120b05'],
            [0.8, '#c6a45c'],
            [0.58, '#5d2a16'],
            [0.4, '#070403'],
          ]) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(x, y, q * k, q * k * 0.94, 0, 0, 7);
            g.fill();
          }
          g.fillStyle = 'rgba(255,250,230,.75)';
          g.beginPath();
          g.arc(x - q * 0.16, y - q * 0.18, q * 0.1, 0, 7);
          g.fill();
        }
        g.strokeStyle = '#241809';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(3, -46);
        g.quadraticCurveTo(22, -84, 44, -92);
        g.stroke();
        for (let i = 0; i < 16; i++) {
          const t = i / 15,
            X = 3 + 41 * t,
            Y = -46 - 60 * t + 14 * t * t;
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(X, Y);
          g.lineTo(X + 7, Y - 8);
          g.moveTo(X, Y);
          g.lineTo(X - 5, Y - 9);
          g.stroke();
        }
        g.restore();
      }
      g.save();
      g.translate(256, 300);
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? '#2b1b0d' : '#5b432a';
        g.beginPath();
        g.ellipse(0, 2 + i * 11, 17 - i * 1.2, 8, 0, 0, 7);
        g.fill();
      }
      for (let i = 0; i < 330; i++) {
        const a = caso() * 6.3,
          q = caso() * 22;
        g.strokeStyle = caso() < 0.5 ? '#c0a272' : '#4a331c';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(Math.cos(a) * q * 0.6, -34 + Math.sin(a) * q);
        g.lineTo(Math.cos(a) * q, -34 + Math.sin(a) * q * 1.35);
        g.stroke();
      }
      /* il disegno sul dorso somiglia a un viso */
      g.fillStyle = '#d8c394';
      g.beginPath();
      g.ellipse(0, -34, 11, 15, 0, 0, 7);
      g.fill();
      g.fillStyle = '#140c06';
      for (const e of [-1, 1]) {
        g.beginPath();
        g.ellipse(e * 4.6, -37, 2.9, 3.6, 0, 0, 7);
        g.fill();
      }
      g.beginPath();
      g.ellipse(0, -27, 2.2, 3.6, 0, 0, 7);
      g.fill();
      g.fillStyle = '#d5d5d0';
      g.beginPath();
      g.arc(0, -12, 5, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(-1.5, -13.5, 1.6, 0, 7);
      g.fill();
      g.restore();
      g.fillStyle = '#e6dcc0';
      g.save();
      g.translate(256, 566);
      g.rotate(-0.02);
      g.fillRect(-150, -32, 300, 66);
      g.strokeStyle = 'rgba(60,40,18,.6)';
      g.lineWidth = 1.5;
      g.strokeRect(-144, -26, 288, 54);
      g.fillStyle = '#2c1c12';
      g.textAlign = 'center';
      g.font = "25px 'Homemade Apple',cursive";
      g.fillText('trovata in casa', 0, 12);
      g.restore();
      fine(0.8);
    });
    /* 5: un corridoio di porte, e in fondo qualcuno */
    cel(5, () => {
      const cv = seppia(
        scatta(
          400,
          520,
          44,
          [0, 1.45, 2.5],
          [0, 1.25, -3],
          (sc, c) => {
            for (let i = 0; i < 7; i++) {
              const z = -i * 1.7;
              const b = (w, h, x, y, k) => {
                const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), materiale(k, 0.8));
                o.position.set(x, y, z);
                sc.add(o);
              };
              b(1.4, 3, -1.22, 1.5, 0x77694f);
              b(1.4, 3, 1.22, 1.5, 0x77694f);
              b(1.2, 0.9, 0, 2.6, 0x77694f);
              b(0.1, 2.2, -0.56, 1.1, 0x31200f);
              b(0.1, 2.2, 0.56, 1.1, 0x31200f);
              b(1.22, 0.1, 0, 2.2, 0x31200f);
              const d = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.1, 0.05), materiale(0x4a2f18, 0.6));
              const g0 = new THREE.Group();
              g0.position.set((i % 2 ? 1 : -1) * 0.5, 0, z - 0.06);
              d.position.set((i % 2 ? -1 : 1) * 0.48, 1.06, 0);
              g0.rotation.y = (i % 2 ? -1 : 1) * 1.35;
              g0.add(d);
              sc.add(g0);
              const l = new THREE.PointLight(0xffe6bc, i < 6 ? 0.55 - i * 0.06 : 1.1, 2.6, 1.2);
              l.position.set(0, 2.3, z - 0.85);
              sc.add(l);
            }
            const p0 = new THREE.Mesh(new THREE.PlaneGeometry(4, 16), materiale(0x5a4224, 0.7));
            p0.rotation.x = -PI / 2;
            p0.position.z = -6;
            sc.add(p0);
            const l = signora(sc, 0, -7.6, 0);
            l.guarda(c.position);
          },
          0x050302,
          0.12,
        ),
        1.3,
      );
      g.drawImage(cv, 56, 56, 400, 520);
      pass(56, 104, '#3a2c1c');
      g.fillStyle = 'rgba(214,190,140,.8)';
      g.textAlign = 'center';
      g.font = "25px 'Homemade Apple',cursive";
      g.fillText('il corridoio', CW / 2, 634);
      fine();
    });
    /* 6: gli sposi. Lui è stato ritagliato, la mano no */
    cel(6, () => {
      const cv = seppia(
        scatta(
          400,
          520,
          26,
          [0.12, 1.36, 3.05],
          [0.12, 1.22, 0],
          (sc, c) => {
            fond(sc);
            const l = signora(sc, -0.16, 0, 0.12);
            l.stoffa.color.copy(colore(0xd9d2c0));
            l.guarda(c.position);
            const v = new THREE.Mesh(
              new THREE.SphereGeometry(0.2, 28, 18, 0, 2 * PI, 0, PI * 0.62),
              new THREE.MeshStandardMaterial({
                color: 0xe8e2d2,
                transparent: true,
                opacity: 0.42,
                side: 2,
                roughness: 1,
              }),
            );
            v.position.set(-0.16, 1.62, -0.06);
            v.scale.set(0.95, 1.5, 0.85);
            sc.add(v);
            figura(sc, 0.36, -0.1, -0.1, 1.0);
            mano(sc, -0.03, 1.43, 0.075, -0.35, 1.25, 1.25);
          },
          0x8a7d64,
        ),
      );
      g.drawImage(cv, 56, 56, 400, 520);
      const T1 = [
        [258, 64],
        [330, 57],
        [384, 60],
        [392, 140],
        [372, 196],
        [424, 236],
        [452, 330],
        [456, 576],
        [262, 576],
        [272, 470],
        [282, 392],
        [270, 322],
        [268, 250],
        [288, 214],
        [262, 168],
        [254, 118],
      ];
      g.save();
      g.shadowColor = 'rgba(30,16,4,.8)';
      g.shadowBlur = 7;
      g.shadowOffsetX = -3;
      g.shadowOffsetY = 3;
      g.fillStyle = '#b7a57c';
      g.beginPath();
      T1.forEach((e, i) => {
        const n = T1[(i + 1) % T1.length];
        for (let t = 0; t < 4; t++) {
          const X = e[0] + ((n[0] - e[0]) * t) / 4 + caso() * 5 - 2.5,
            Y = e[1] + ((n[1] - e[1]) * t) / 4 + caso() * 5 - 2.5;
          i || t ? g.lineTo(X, Y) : g.moveTo(X, Y);
        }
      });
      g.closePath();
      g.fill();
      g.restore();
      g.strokeStyle = '#e9dfc4';
      g.lineWidth = 2;
      g.stroke();
      pass(56, 104);
      did('oggi sposi', 634);
      fine();
    });
    /* 7: erbario, un crisantemo pressato */
    cel(7, () => {
      const cv = scatta(
          512,
          680,
          19,
          [0, 0.09, 1.55],
          [0, 0.09, 0],
          (sc) => {
            const a = crisantemi(sc, true);
            a.position.y = 0;
            a.scale.set(1.05, 1.05, 0.25);
          },
          0xffffff,
          1.6,
        ),
        q = cv.getContext('2d'),
        I = q.getImageData(0, 0, 512, 680),
        d = I.data;
      for (let i = 0; i < d.length; i += 4) {
        const l = Math.min(d[i], d[i + 1], d[i + 2]);
        if (l > 236) d[i + 3] = 0;
        else {
          d[i] = Math.min(255, d[i] * 1.7 + 16);
          d[i + 1] = Math.min(255, d[i + 1] * 1.5 + 10);
          d[i + 2] = Math.min(255, d[i + 2] * 1.3 + 6);
        }
      }
      q.putImageData(I, 0, 0);
      g.fillStyle = '#d2c6a2';
      g.fillRect(0, 0, CW, CH);
      g.save();
      g.shadowColor = 'rgba(60,38,12,.7)';
      g.shadowBlur = 9;
      g.shadowOffsetX = 4;
      g.shadowOffsetY = 6;
      g.drawImage(cv, 0, -36);
      g.restore();
      for (const [x, y, t] of [
        [256, 410, 0.12],
        [250, 470, -0.1],
      ]) {
        g.save();
        g.translate(x, y);
        g.rotate(t);
        g.fillStyle = 'rgba(236,228,204,.85)';
        g.fillRect(-56, -9, 112, 18);
        g.strokeStyle = 'rgba(90,64,30,.35)';
        g.strokeRect(-56, -9, 112, 18);
        g.restore();
      }
      g.fillStyle = '#2c1c12';
      g.textAlign = 'center';
      g.font = "24px 'Homemade Apple',cursive";
      g.fillText('dal suo mazzo,', 256, 578);
      g.fillText('2 novembre', 256, 622);
      fine(0.8);
    });
  });
