/* Le porte */

import { MEZZA_PROFONDITA } from '../arredi/misure.js';
import { boiserie, pannelloParete } from '../arredi/pareti.js';
import { porta } from '../arredi/porta.js';
import { giocatore } from '../gioco/giocatore.js';
import { sussultaQuando } from '../gioco/spavento.js';
import { aggiungi, cilindro, gruppo, scatola } from '../grafica/forme.js';
import { luceFinestra } from '../grafica/luci.js';
import { materiale } from '../grafica/materiali.js';
import { THREE } from '../grafica/three.js';
import { limita, PI } from '../nucleo/matematica.js';
import { inVista } from '../personaggi/in-vista.js';

export const ANOMALIE_PORTE = [
  {
    numero: 11,
    id: 'maniglia-invertita',
    nome: 'La maniglia era dal lato sbagliato',
    applica(stanza) {
      stanza.portaFondo.maniglia.position.x = 0.09;
      stanza.portaFondo.maniglia.scale.x = -1;
    },
  },
  {
    numero: 12,
    id: 'maniglia-assente',
    nome: 'La porta in fondo non aveva maniglia',
    applica(stanza) {
      stanza.portaFondo.maniglia.visible = false;
    },
  },
  {
    numero: 25,
    id: 'chiazza-sotto-la-porta',
    nome: 'Una chiazza scura usciva da sotto la porta',
    applica(stanza) {
      const m = aggiungi(
        stanza.gruppo,
        new THREE.CircleGeometry(1, 40),
        materiale(0x2a0505, 0.12),
        0,
        0.014,
        -MEZZA_PROFONDITA + 0.02,
        false,
      );
      m.rotation.x = -PI / 2;
      let s = 0.35;
      stanza.animazioni.push((dt) => {
        s = Math.min(2.1, s + dt * 0.06);
        m.scale.set(s * 0.8, s, 1);
      });
      for (const [x, z, q] of [
        [-0.4, 0.3, 0.3],
        [0.45, 0.22, 0.35],
      ]) {
        const d = aggiungi(
          stanza.gruppo,
          new THREE.CircleGeometry(q, 24),
          materiale(0x2a0505, 0.12),
          x,
          0.013,
          -MEZZA_PROFONDITA + z,
          false,
        );
        d.rotation.x = -PI / 2;
      }
    },
  },
  {
    numero: 26,
    id: 'porta-al-posto-della-finestra',
    nome: 'Al posto della finestra c’era una porta',
    applica(stanza) {
      stanza.finestra.visible = false;
      luceFinestra.intensity = 0;
      pannelloParete(stanza.pareteSinistra, -0.02, 1.22, 1, 2.36);
      const g = gruppo(stanza.pareteSinistra, 0.6, 0, 0.05);
      porta(g);
    },
  },
  {
    numero: 34,
    id: 'porta-in-fondo-sparita',
    nome: 'Non c’era più la porta in fondo',
    intensa: true,
    applica(stanza) {
      stanza.portaFondo.telaio.visible = false;
      pannelloParete(stanza.pareteFondo, -0.55, 0.55, 0, 2.18);
      boiserie(stanza.pareteFondo, -0.62, 0.62);
      stanza.senzaUscita = 1;
    },
  },
  {
    numero: 47,
    id: 'dita-sotto-la-porta',
    nome: 'Delle dita spuntavano da sotto la porta',
    intensa: true,
    applica(stanza) {
      const g = gruppo(stanza.pareteFondo, 0, 0, 0),
        k = materiale(0xb39b84, 0.7);
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const l = [0.1, 0.13, 0.135, 0.115][i],
            c = cilindro(g, 0.0125, 0.015, l, s * 0.17 + (i - 1.5) * 0.036 * s, 0.016, 0.05 + l / 2, k, 8);
          c.rotation.x = PI / 2 + 0.05;
          const u = scatola(
            g,
            0.013,
            0.004,
            0.016,
            s * 0.17 + (i - 1.5) * 0.036 * s,
            0.029,
            0.05 + l - 0.012,
            materiale(0x4a2d22, 0.4),
          );
          u.castShadow = false;
        }
      const dita = { testa: g };
      sussultaQuando(stanza, () => giocatore.z < -0.5 && inVista(dita), 0.45);
      let q = 0;
      stanza.animazioni.push((dt) => {
        const v = Math.hypot(giocatore.x, giocatore.z + MEZZA_PROFONDITA) < 2.3 ? 1 : 0;
        q += limita(v - q, -dt * 0.4, dt * 2.2);
        g.position.z = -0.24 * q;
        g.visible = q < 0.98;
      });
    },
  },
  {
    numero: 48,
    id: 'porta-ingresso-riaperta',
    nome: 'La porta da cui eri entrato si era riaperta',
    intensa: true,
    applica(stanza) {
      stanza.portaIngresso.anta.rotation.y = 0.5;
    },
  },
];
