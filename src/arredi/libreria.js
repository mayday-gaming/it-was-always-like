/* Libreria: i libri stanno in una mesh sola. */

import { aggiungi, cilindro, cordone, gruppo, lastra, scatola, sfera, tornito } from '../grafica/forme.js';
import { conTexture, LEGNO, materiale, NERO, NOCE, OTTONE } from '../grafica/materiali.js';
import { fondi } from '../grafica/prefabbricati.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';
import { ritratto } from '../personaggi/ritratto.js';

const textureDorsi = () =>
  dipingi(1024, 1024, (g, w, h) => {
    const c = ['#5e211b', '#22384a', '#7d5f2c', '#2d4430', '#41283e', '#867a5c', '#2b2521', '#6b3b20'],
      ti = [
        'Il ritorno',
        'Memorie',
        'Le stanze',
        'Storia',
        'La casa',
        'Lettere',
        'Album',
        'Preghiere',
        'Il pozzo',
        'Romanzi',
        'Novelle',
        'Erbario',
        'Atlante',
        'La madre',
        'Diario',
        'Le ore',
      ];
    for (let k = 0; k < 16; k++) {
      const x = (k % 8) * 128,
        y = (k >> 3) * 448;
      g.fillStyle = c[(k * 3 + (k >> 3)) % 8];
      g.fillRect(x, y, 128, 448);
      let G = g.createLinearGradient(x, 0, x + 128, 0);
      G.addColorStop(0, 'rgba(0,0,0,.5)');
      G.addColorStop(0.35, 'rgba(255,240,210,.12)');
      G.addColorStop(1, 'rgba(0,0,0,.5)');
      g.fillStyle = G;
      g.fillRect(x, y, 128, 448);
      g.fillStyle = 'rgba(206,166,88,.85)';
      for (const o of [22, 30, 96, 360, 368, 424]) g.fillRect(x + 6, y + o, 116, o === 22 || o === 424 ? 5 : 2);
      if (k % 3 === 0) {
        g.fillStyle = 'rgba(14,8,6,.6)';
        g.fillRect(x + 8, y + 106, 112, 150);
      }
      g.save();
      g.translate(x + 64, y + (k % 3 === 0 ? 181 : 226));
      g.rotate(-PI / 2);
      g.fillStyle = 'rgba(222,184,106,.92)';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = "42px 'Oranienbaum',Georgia,serif";
      g.fillText(ti[k], 0, 0, k % 3 === 0 ? 142 : 236);
      g.restore();
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(214,190,150,${caso() * 0.28})`;
        g.fillRect(
          x + caso() * 126,
          y + (caso() < 0.5 ? caso() * 14 : 434 + caso() * 14),
          1 + caso() * 9,
          1 + caso() * 4,
        );
      }
    }
    g.fillStyle = '#b8a57e';
    g.fillRect(0, 896, w, 128);
    for (let i = 0; i < 340; i++) {
      g.fillStyle = `rgba(70,48,20,${caso() * 0.4})`;
      g.fillRect(0, 896 + caso() * 128, w, 0.8);
    }
  });

function libreria(stanza, p) {
  const b = gruppo(p),
    VV = NOCE;
  scatola(b, 1.36, 2.0, 0.02, 0, 1.03, -0.17, LEGNO);
  for (const s of [-1, 1]) {
    scatola(b, 0.035, 2.0, 0.34, s * 0.685, 1.04, 0, VV);
    cilindro(b, 0.014, 0.017, 1.78, s * 0.69, 1.06, 0.172, VV, 12);
    for (const y of [0.18, 0.62, 1.06, 1.5, 1.94]) {
      const o = sfera(b, 0.021, s * 0.69, y, 0.172, VV);
      o.scale.y = 0.7;
    }
  }
  for (let i = 0; i < 5; i++) {
    scatola(b, 1.34, 0.03, 0.34, 0, 0.08 + i * 0.475, 0, VV);
    scatola(b, 1.34, 0.012, 0.012, 0, 0.08 + i * 0.475, 0.174, LEGNO, false);
  }
  for (const [y, w, d, h] of [
    [2.045, 1.46, 0.38, 0.03],
    [2.075, 1.52, 0.42, 0.028],
    [2.1, 1.47, 0.39, 0.022],
  ])
    scatola(b, w, h, d, 0, y, 0.005, VV);
  scatola(b, 1.44, 0.07, 0.38, 0, 0.035, 0.003, VV);
  {
    const c = [];
    for (let i = 0; i <= 16; i++) {
      const u = (i / 16) * 2 - 1;
      c.push([u * 0.5, 2.115 + 0.1 * Math.pow(1 - u * u, 1.4), 0.1]);
    }
    cordone(b, c, 0.014, VV, false);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const l = sfera(b, 0.03 - i * 0.005, s * (0.03 + i * 0.05), 2.155 - i * 0.013, 0.1, VV);
        l.scale.set(1.1, 0.8, 0.45);
      }
  }
  /* i libri: dorso tondo, altezze diverse, qualcuno si appoggia al vicino */
  const gb = [];
  const libro = (x, y, z, w, h, k, lean = 0, giu = false) => {
    const G = new THREE.BoxGeometry(w, h, 0.215, 5, 1, 1),
      a = G.attributes.position,
      uv = G.attributes.uv,
      cx = (k % 8) / 8,
      cy = 1 - (k >> 3) * 0.4375;
    for (let i = 0; i < a.count; i++) {
      const f = i < 8 ? 0 : i < 28 ? 1 : i < 40 ? 2 : 3,
        X = a.getX(i) / (w / 2);
      if (a.getZ(i) > 0.1) a.setZ(i, 0.1 + 0.011 * (1 - X * X) + (k % 5) * 0.004);
      if (f === 2) uv.setXY(i, cx + uv.getX(i) * 0.125, cy - (1 - uv.getY(i)) * 0.4375);
      else if (f === 1) uv.setXY(i, uv.getX(i), 0.01 + uv.getY(i) * 0.1);
      else uv.setXY(i, cx + 0.012, cy - 0.2);
    }
    const m = new THREE.Mesh(G, null);
    m.position.set(x, y, z);
    if (giu) m.rotation.z = PI / 2;
    else m.rotation.z = lean;
    m.updateMatrix();
    G.applyMatrix4(m.matrix);
    G.computeVertexNormals();
    gb.push(G);
  };
  const pieno = [
    [-0.655, 0.655],
    [-0.655, 0.3],
    [-0.32, 0.655],
    [-0.655, 0.655],
  ];
  pieno.forEach(([x0, x1], f) => {
    let x = x0,
      i = 0;
    const y = 0.095 + f * 0.475;
    while (x < x1 - 0.03) {
      const w = 0.028 + ((i * 7 + f * 5) % 6) * 0.0062,
        h = 0.27 + ((i * 11 + f * 3) % 7) * 0.017,
        k = (i * 5 + f * 7 + (i >> 2)) % 16;
      if ((i * 3 + f) % 13 === 9) {
        x += 0.035;
        i++;
        continue;
      }
      const l = (i * 3 + f) % 13 === 10 ? 0.13 : 0;
      libro(x + w / 2 + (l ? 0.018 : 0), y + h / 2, -0.02 - (i % 4) * 0.006, w, h, k, l);
      x += w + (l ? 0.04 : 0.0012);
      i++;
    }
  });
  for (let i = 0; i < 4; i++)
    libro(0.5 - (i % 2) * 0.012, 0.57 + 0.018 + i * 0.036, -0.01, 0.034, 0.27 - i * 0.012, (i * 6 + 3) % 16, 0, true);
  const tmp = gruppo(p),
    bm = condiviso('dorsi', () => new THREE.MeshStandardMaterial({ map: textureDorsi(), roughness: 0.72 }));
  gb.forEach((G) => aggiungi(tmp, G, bm));
  fondi(tmp);
  stanza.libri = tmp.children.slice();
  /* una foto incorniciata, una candela consumata, una campanella */
  const fo = gruppo(b, -0.5, 1.045, 0.05, 0.22);
  fo.rotation.x = -0.12;
  scatola(fo, 0.17, 0.22, 0.014, 0, 0.115, 0, OTTONE);
  fondi(b);
  const pic = lastra(
    p,
    0.135,
    0.18,
    -0.4985,
    1.1615,
    0.0465,
    conTexture(
      condiviso('por', () => ritratto()),
      0.4,
    ),
  );
  pic.rotation.set(-0.12, 0.22, 0, 'YXZ');
  pic.position.set(-0.4983, 1.16, 0.0445);
  const cs = gruppo(p, 0.42, 0.72, 0.06);
  cs.position.y = 0.73;
  aggiungi(
    cs,
    tornito([
      [0.001, 0],
      [0.045, 0],
      [0.047, 0.008],
      [0.014, 0.014],
      [0.012, 0.03],
      [0.022, 0.036],
      [0.02, 0.05],
    ]),
    OTTONE,
  );
  aggiungi(
    cs,
    tornito([
      [0.001, 0.05],
      [0.0135, 0.05],
      [0.0135, 0.12],
      [0.009, 0.128],
      [0.001, 0.122],
    ]),
    materiale(0xcfc4a2, 0.6),
  );
  cilindro(cs, 0.0012, 0.0012, 0.014, 0, 0.13, 0, NERO, 5);
  cordone(
    cs,
    [
      [0.0135, 0.118, 0],
      [0.017, 0.09, 0.002],
      [0.016, 0.066, 0.003],
    ],
    0.003,
    materiale(0xcfc4a2, 0.6),
    false,
  );
}

export function montaLibreria(stanza) {
  libreria(stanza, (stanza.libreria = gruppo(stanza.pareteSinistra, -2.4, 0, 0.19)));
}
