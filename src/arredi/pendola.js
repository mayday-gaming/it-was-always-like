/* Pendola da parete. */

import { aggiungi, cilindro, cordone, gruppo, lastra, scatola, sfera, tornito } from '../grafica/forme.js';
import { conTexture, LEGNO, materiale, NOCE, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';

/* quadrante smaltato, crepato, con i numeri romani */
export function textureQuadrante(otto) {
  return dipingi(768, 768, (g, w, h) => {
    const c = w / 2,
      RN = ['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    let G = g.createRadialGradient(c * 0.85, c * 0.8, 40, c, c, c);
    G.addColorStop(0, '#e9e0c8');
    G.addColorStop(0.75, '#d8cba8');
    G.addColorStop(1, '#8f7c55');
    g.fillStyle = G;
    g.beginPath();
    g.arc(c, c, c - 1, 0, 7);
    g.fill();
    g.strokeStyle = g.fillStyle = '#1d150e';
    for (const [q, l] of [
      [362, 4],
      [336, 2],
      [214, 2],
    ]) {
      g.lineWidth = l;
      g.beginPath();
      g.arc(c, c, q, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const a = (i * PI) / 30;
      g.lineWidth = i % 5 ? 2.5 : 9;
      g.beginPath();
      g.moveTo(c + Math.sin(a) * 337, c - Math.cos(a) * 337);
      g.lineTo(c + Math.sin(a) * 361, c - Math.cos(a) * 361);
      g.stroke();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = "84px 'Oranienbaum',Georgia,serif";
    for (let i = 1; i <= 12; i++) {
      const a = (i * PI) / 6;
      g.save();
      g.translate(c + Math.sin(a) * 275, c - Math.cos(a) * 275);
      g.rotate(a + (i > 3 && i < 9 ? PI : 0));
      g.scale(0.82, 1.18);
      g.fillText(otto ? 'VIII' : RN[i - 1], 0, 0);
      g.restore();
    }
    g.font = "27px 'Oranienbaum',Georgia,serif";
    g.fillText('F.lli Ritorno', c, c - 112);
    g.font = "19px 'Oranienbaum',Georgia,serif";
    g.fillText('Roma', c, c - 84);
    g.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) {
      let a = caso() * 6.3,
        x = c + Math.cos(a) * 370,
        y = c + Math.sin(a) * 370;
      a += PI + (caso() - 0.5);
      g.strokeStyle = `rgba(46,30,14,${0.4 + caso() * 0.35})`;
      g.beginPath();
      g.moveTo(x, y);
      for (let i = 0; i < 9 + caso() * 9; i++) {
        a += (caso() - 0.5) * 0.7;
        x += Math.cos(a) * 22;
        y += Math.sin(a) * 22;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const a = caso() * 6.3,
        d = caso() * 360,
        x = c + Math.cos(a) * d,
        y = c + Math.sin(a) * d,
        q = 16 + caso() * 50;
      G = g.createRadialGradient(x, y, 0, x, y, q);
      G.addColorStop(0, 'rgba(96,62,24,.28)');
      G.addColorStop(1, 'rgba(96,62,24,0)');
      g.fillStyle = G;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    }
    for (const y of [c + 38]) {
      G = g.createRadialGradient(c, c, 8, c, c, 40);
      G.addColorStop(0, 'rgba(30,20,10,.6)');
      G.addColorStop(1, 'rgba(30,20,10,0)');
      g.fillStyle = G;
      g.fillRect(c - 40, c - 40, 80, 80);
    }
    for (const s of [-1, 1]) {
      g.fillStyle = '#8c6a30';
      g.beginPath();
      g.arc(c + s * 105, c + 70, 15, 0, 7);
      g.fill();
      g.fillStyle = '#0c0806';
      g.beginPath();
      g.arc(c + s * 105, c + 70, 9, 0, 7);
      g.fill();
    }
  });
}

/* pendola da parete: cassa a tempietto, pendolo dietro il vetro */
function lancetta(p, z, l, w, q) {
  const g = gruppo(p, 0, 0, z),
    sh = new THREE.Shape();
  sh.moveTo(-w * 0.5, -l * 0.2);
  sh.lineTo(w * 0.5, -l * 0.2);
  sh.lineTo(w * 0.7, l * 0.5);
  sh.quadraticCurveTo(w * 3.2, l * 0.62, w * 0.7, l * 0.76);
  sh.lineTo(0, l);
  sh.lineTo(-w * 0.7, l * 0.76);
  sh.quadraticCurveTo(-w * 3.2, l * 0.62, -w * 0.7, l * 0.5);
  const o = new THREE.Path();
  o.absellipse(0, l * 0.63, w * 0.95, l * 0.075, 0, 2 * PI);
  sh.holes.push(o);
  aggiungi(g, new THREE.ShapeGeometry(sh, 10), q, 0, 0, 0, false);
  return g;
}

function pendola(stanza, p) {
  daPrefabbricato(p, 'pendola', (b) => {
    const fo = materiale(0x120b07, 1);
    /* cassa: fondo, fianchi, colonnine tornite */
    scatola(b, 0.4, 0.98, 0.014, 0, -0.24, 0.008, fo);
    for (const s of [-1, 1]) {
      scatola(b, 0.022, 0.98, 0.13, s * 0.2, -0.24, 0.066, NOCE);
      aggiungi(
        b,
        tornito(
          [
            [0.012, -0.62],
            [0.017, -0.6],
            [0.011, -0.57],
            [0.015, -0.52],
            [0.0115, -0.4],
            [0.0125, -0.05],
            [0.0155, 0.08],
            [0.011, 0.12],
            [0.017, 0.15],
            [0.011, 0.175],
          ],
          16,
        ),
        NOCE,
        s * 0.187,
        0,
        0.133,
      );
      for (const y of [-0.6, 0.16]) scatola(b, 0.042, 0.026, 0.04, s * 0.187, y + 0.005, 0.128, NOCE);
    }
    for (const [y, w, d, h] of [
      [0.255, 0.45, 0.15, 0.03],
      [0.282, 0.5, 0.18, 0.02],
      [0.302, 0.54, 0.2, 0.018],
      [-0.735, 0.45, 0.155, 0.03],
      [-0.76, 0.49, 0.175, 0.02],
    ])
      scatola(b, w, h, d, 0, y, d / 2, NOCE);
    for (let i = -5; i < 6; i++) scatola(b, 0.018, 0.016, 0.01, i * 0.04, 0.262, 0.153, LEGNO, false);
    /* timpano spezzato con una testina che guarda in basso */
    for (const s of [-1, 1]) {
      cordone(
        b,
        [
          [s * 0.255, 0.32, 0.12],
          [s * 0.2, 0.35, 0.12],
          [s * 0.12, 0.405, 0.12],
          [s * 0.065, 0.47, 0.12],
          [s * 0.075, 0.5, 0.12],
          [s * 0.1, 0.495, 0.12],
          [s * 0.095, 0.472, 0.12],
        ],
        0.013,
        NOCE,
        false,
      );
      scatola(b, 0.2, 0.05, 0.02, s * 0.13, 0.335, 0.1, NOCE);
      aggiungi(
        b,
        tornito(
          [
            [0.018, 0.31],
            [0.024, 0.325],
            [0.012, 0.345],
            [0.02, 0.37],
            [0.008, 0.4],
            [0.001, 0.42],
          ],
          14,
        ),
        NOCE,
        s * 0.24,
        0,
        0.12,
      );
    }
    {
      const t = gruppo(b, 0, 0.39, 0.125);
      t.rotation.x = 0.35;
      sfera(t, 0.034, 0, 0, 0, NOCE).scale.set(0.85, 1.15, 0.8);
      for (const s of [-1, 1]) {
        sfera(t, 0.006, s * 0.0115, 0.006, 0.025, fo);
        sfera(t, 0.02, s * 0.027, 0.016, -0.004, NOCE).scale.set(0.7, 1.3, 1);
      }
      sfera(t, 0.0055, 0, -0.005, 0.029, NOCE).scale.y = 1.8;
      scatola(t, 0.016, 0.003, 0.004, 0, -0.02, 0.0255, fo, false);
      scatola(b, 0.09, 0.03, 0.06, 0, 0.335, 0.12, NOCE);
    }
    /* pendente sotto */
    aggiungi(
      b,
      tornito(
        [
          [0.001, -0.93],
          [0.012, -0.915],
          [0.02, -0.895],
          [0.01, -0.875],
          [0.03, -0.85],
          [0.055, -0.82],
          [0.075, -0.79],
          [0.11, -0.77],
        ],
        24,
      ),
      NOCE,
      0,
      0,
      0.085,
    ).scale.z = 0.7;
    for (const s of [-1, 1])
      aggiungi(
        b,
        tornito(
          [
            [0.001, -0.835],
            [0.012, -0.82],
            [0.017, -0.8],
            [0.008, -0.785],
            [0.02, -0.77],
          ],
          14,
        ),
        NOCE,
        s * 0.187,
        0,
        0.12,
      );
    /* sportello, lunetta d'ottone, pesi */
    for (const s of [-1, 1]) scatola(b, 0.018, 0.85, 0.012, s * 0.165, -0.225, 0.14, NOCE, false);
    scatola(b, 0.35, 0.018, 0.012, 0, -0.65, 0.14, NOCE, false);
    scatola(b, 0.35, 0.018, 0.012, 0, 0.2, 0.14, NOCE, false);
    scatola(b, 0.33, 0.012, 0.01, 0, -0.215, 0.14, NOCE, false);
    aggiungi(b, new THREE.TorusGeometry(0.176, 0.0095, 12, 56), OTTONE, 0, 0, 0.112, false);
    aggiungi(b, new THREE.TorusGeometry(0.163, 0.004, 8, 56), OTTONE, 0, 0, 0.115, false);
    sfera(b, 0.007, 0.163, -0.3, 0.15, OTTONE);
    for (const [x, y] of [
      [-0.085, -0.4],
      [0.085, -0.33],
    ]) {
      cilindro(b, 0.0011, 0.0011, -y - 0.17, x, (y - 0.17) / 2, 0.05, OTTONE, 5);
      aggiungi(
        b,
        tornito(
          [
            [0.001, y - 0.135],
            [0.006, y - 0.13],
            [0.021, y - 0.122],
            [0.021, y - 0.02],
            [0.008, y - 0.008],
            [0.003, y + 0.012],
          ],
          20,
        ),
        OTTONE,
        x,
        0,
        0.05,
      );
    }
    fondi(b);
  });
  stanza.quadrante = aggiungi(
    p,
    new THREE.CircleGeometry(0.17, 56),
    conTexture(
      condiviso('ck', () => textureQuadrante()),
      0.4,
    ),
    0,
    0,
    0.1,
    false,
  );
  /* pendolo */
  const q = (stanza.pendolo = gruppo(p, 0, -0.05, 0.075));
  cilindro(q, 0.0032, 0.0032, 0.43, 0, -0.215, 0, LEGNO, 8);
  const di = cilindro(q, 0.05, 0.05, 0.012, 0, -0.445, 0, OTTONE, 40);
  di.rotation.x = PI / 2;
  aggiungi(q, new THREE.TorusGeometry(0.05, 0.004, 8, 40), OTTONE, 0, -0.445, 0.004);
  aggiungi(q, new THREE.TorusGeometry(0.03, 0.002, 6, 32), OTTONE, 0, -0.445, 0.007);
  sfera(q, 0.007, 0, -0.507, 0, OTTONE);
  const az = materiale(0x0e1320, 0.35, { metalness: 0.5, side: 2 });
  stanza.lancettaOre = lancetta(p, 0.104, 0.098, 0.0085, az);
  stanza.lancettaMinuti = lancetta(p, 0.107, 0.145, 0.0062, az);
  stanza.lancettaSecondi = gruppo(p, 0, 0, 0.11);
  scatola(stanza.lancettaSecondi, 0.0022, 0.17, 0.001, 0, 0.05, 0, materiale(0x5e1712, 0.5), false);
  const pe = cilindro(p, 0.0065, 0.0065, 0.008, 0, 0, 0.111, OTTONE, 16);
  pe.rotation.x = PI / 2;
  /* vetro con il riflesso della finestra */
  const ve = lastra(
    p,
    0.33,
    0.85,
    0,
    -0.225,
    0.143,
    condiviso(
      'vetroP',
      () =>
        new THREE.MeshStandardMaterial({
          map: dipingi(256, 640, (g, w, h) => {
            const G = g.createLinearGradient(0, 0, w, h * 0.6);
            G.addColorStop(0.2, 'rgba(216,222,205,0)');
            G.addColorStop(0.32, 'rgba(216,222,205,.13)');
            G.addColorStop(0.42, 'rgba(216,222,205,.03)');
            G.addColorStop(0.47, 'rgba(216,222,205,.1)');
            G.addColorStop(0.56, 'rgba(216,222,205,0)');
            g.fillStyle = G;
            g.fillRect(0, 0, w, h);
            for (let i = 0; i < 170; i++) {
              g.fillStyle = `rgba(200,200,180,${caso() * 0.14})`;
              g.beginPath();
              g.arc(caso() * w, caso() * h, 0.6 + caso() * 1.7, 0, 7);
              g.fill();
            }
          }),
          transparent: true,
          depthWrite: false,
          roughness: 0.1,
        }),
    ),
  );
  ve.renderOrder = 1;
}

export function montaPendola(stanza) {
  pendola(stanza, (stanza.pendola = gruppo(stanza.pareteFondo, -1.65, 1.94, 0.0)));
}
