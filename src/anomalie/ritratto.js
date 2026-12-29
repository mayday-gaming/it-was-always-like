/* Il ritratto e i quadretti */

import { giocatore } from '../gioco/giocatore.js';
import { cambiaTexture, conTexture } from '../grafica/materiali.js';
import { camera } from '../grafica/renderer.js';
import { diretta } from '../grafica/riprese.js';
import { condiviso } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { nuovoBersaglio, posa, ritratto } from '../personaggi/ritratto.js';

export const ANOMALIE_RITRATTO = [
  {
    numero: 2,
    id: 'ritratto-senza-volto',
    nome: 'Il ritratto non aveva volto',
    applica(stanza) {
      cambiaTexture(
        stanza.ritratto,
        condiviso('p0', () => ritratto('noface')),
        0.6,
      );
    },
  },
  {
    numero: 3,
    id: 'ritratto-sorride',
    nome: 'Il ritratto sorrideva',
    applica(stanza) {
      cambiaTexture(
        stanza.ritratto,
        condiviso('p1', () => ritratto('smile')),
        0.6,
      );
    },
  },
  {
    numero: 4,
    id: 'ritratto-di-spalle',
    nome: 'Il ritratto ti dava le spalle',
    applica(stanza) {
      cambiaTexture(
        stanza.ritratto,
        condiviso('p2', () => ritratto('back')),
        0.6,
      );
    },
  },
  {
    numero: 5,
    id: 'ritratto-ti-segue',
    nome: 'Gli occhi del ritratto ti seguivano',
    applica(stanza) {
      const t = nuovoBersaglio();
      stanza.bersagli.push(t);
      const v = new THREE.Vector3(),
        q = new THREE.Vector3();
      cambiaTexture(stanza.ritratto, t.texture, 0.55);
      let a = 9;
      stanza.animazioni.push((dt) => {
        a += dt;
        if (a < 0.1) return;
        a = 0;
        v.copy(camera.position);
        stanza.cornice.worldToLocal(v);
        q.set(v.x * 0.55, 1.6 + v.y * 0.4, Math.max(0.35, v.z * 0.5));
        posa(t, 'calma', q);
      });
    },
  },
  {
    numero: 44,
    id: 'ritratto-sei-tu',
    nome: 'Nel quadro c’eri tu, visto da dietro',
    intensa: true,
    applica(stanza) {
      const h = diretta(stanza, stanza.ritratto, 180, 240, 0xc9b48c);
      h.inquadra = () => {
        h.camera.position.set(
          limita(giocatore.x + Math.sin(giocatore.yaw) * 1.25, -2.85, 2.85),
          1.85,
          limita(giocatore.z + Math.cos(giocatore.yaw) * 1.25, -4.3, 4.3),
        );
        h.camera.rotation.set(-0.12, giocatore.yaw, 0, 'YXZ');
      };
    },
  },
  {
    numero: 50,
    id: 'quadretti-voltati',
    nome: 'I quadretti erano voltati verso il muro',
    intensa: true,
    applica(stanza) {
      stanza.quadretti.forEach((g) => {
        g.rotation.y = PI;
        g.position.z = 0.026;
      });
    },
  },
  {
    numero: 51,
    id: 'quadretti-con-lei',
    nome: 'In ogni quadretto c’era lei',
    intensa: true,
    applica(stanza) {
      const m = conTexture(
        condiviso('por', () => ritratto()),
        0.5,
      );
      stanza.quadretti.forEach((g) => {
        const u = g.pic.geometry.attributes.uv,
          p = g.pic.geometry.attributes.position;
        for (let i = 0; i < u.count; i++) u.setXY(i, 0.5 + p.getX(i) * 0.66, 0.62 + p.getY(i) * 0.66);
        u.needsUpdate = true;
        g.pic.material = m;
      });
    },
  },
];
