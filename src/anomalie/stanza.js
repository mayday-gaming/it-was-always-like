/* La stanza */

import { ALTEZZA } from '../arredi/misure.js';
import { PARATI, PARATI_CON_OCCHI } from '../arredi/pareti.js';
import { effetti } from '../audio/effetti.js';
import { gruppo, lastra } from '../grafica/forme.js';
import { luceLampada } from '../grafica/luci.js';
import { conTexture, luminoso } from '../grafica/materiali.js';
import { aggiornaOmbre } from '../grafica/renderer.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { PI } from '../nucleo/matematica.js';

export const ANOMALIE_STANZA = [
  {
    numero: 13,
    id: 'luce-rossa',
    nome: 'La luce era rossa',
    applica(stanza) {
      luceLampada.color.set(0xff4a36);
      stanza.paralume.material.color.set(0xb8281c);
      stanza.paralume.material.emissive.set(0xb01c10);
      stanza.lampadina.material = luminoso(0xff9a80);
    },
  },
  {
    numero: 21,
    id: 'soffitto-che-scende',
    nome: 'Il soffitto si abbassava',
    applica(stanza) {
      let y = ALTEZZA - 0.08;
      stanza.animazioni.push((dt) => {
        y = Math.max(1.98, y - dt * 0.022);
        stanza.soffitto.position.y = y;
      });
    },
  },
  {
    numero: 29,
    id: 'lampadario-che-oscilla',
    nome: 'Il lampadario oscillava da solo',
    applica(stanza) {
      let t = 0;
      stanza.animazioni.push((dt) => {
        t += dt;
        stanza.lampadario.rotation.z = Math.sin(t * 1.9) * 0.42;
        aggiornaOmbre();
      });
    },
  },
  {
    numero: 35,
    id: 'pareti-che-respirano',
    nome: 'Le pareti respiravano',
    intensa: true,
    applica(stanza) {
      let t = 0,
        h = 0;
      stanza.animazioni.push((dt) => {
        t += dt;
        const q = Math.sin(t * 1.45);
        stanza.gruppo.scale.x = stanza.scalaLarghezza + q * 0.022;
        stanza.gruppo.scale.z = 1 + q * 0.012;
        const u = Math.cos(t * 1.45) > 0 ? 1 : 2;
        if (u !== h) {
          h = u;
          effetti.respiro(u === 2);
        }
      });
    },
  },
  {
    numero: 41,
    id: 'parati-con-gli-occhi',
    nome: 'La carta da parati aveva gli occhi',
    intensa: true,
    applica(stanza) {
      const m = conTexture(condiviso('eyes', PARATI_CON_OCCHI), 0.95);
      stanza.gruppo.traverse((o) => {
        if (o.material === PARATI) o.material = m;
      });
    },
  },
  {
    numero: 43,
    id: 'orme-bagnate',
    nome: 'Orme bagnate andavano dalla porta all’armadio',
    intensa: true,
    applica(stanza) {
      const m = new THREE.MeshBasicMaterial({
        side: 2,
        map: condiviso('orma', () =>
          dipingi(64, 128, (g) => {
            g.fillStyle = 'rgba(8,5,4,.85)';
            g.beginPath();
            g.ellipse(30, 58, 17, 26, 0.08, 0, 7);
            g.fill();
            g.beginPath();
            g.ellipse(33, 102, 13, 19, 0, 0, 7);
            g.fill();
            [
              [14, 24, 7],
              [26, 17, 6],
              [37, 17, 5.5],
              [46, 22, 5],
              [53, 30, 4.5],
            ].forEach(([x, y, q]) => {
              g.beginPath();
              g.arc(x, y, q, 0, 7);
              g.fill();
            });
          }),
        ),
        transparent: true,
        depthWrite: false,
      });
      const A0 = [
        [0, 3.9],
        [0.9, 1.6],
        [1.1, -1.6],
        [2.15, -3.1],
      ];
      let k = 1,
        n = 0;
      for (let i = 0; i < 3; i++) {
        const [x0, z0] = A0[i],
          [x1, z1] = A0[i + 1],
          d = Math.hypot(x1 - x0, z1 - z0),
          a = Math.atan2(x0 - x1, z0 - z1);
        for (let q = 0; q < d; q += 0.42) {
          const p = gruppo(stanza.gruppo, x0 + ((x1 - x0) * q) / d, 0.017 + n++ * 0.0001, z0 + ((z1 - z0) * q) / d, a),
            o = lastra(p, 0.13 * k, 0.27, 0.09 * k, 0, 0, m);
          o.rotation.x = -PI / 2;
          k = -k;
        }
      }
    },
  },
];
