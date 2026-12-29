/* Mobili e oggetti */

import { crisantemi } from '../arredi/fiori.js';
import { ALTEZZA } from '../arredi/misure.js';
import { TAPPETO_BLU } from '../arredi/tappeto.js';
import { effetti } from '../audio/effetti.js';
import { giocatore } from '../gioco/giocatore.js';
import { cilindro, gruppo, scatola } from '../grafica/forme.js';
import { luceFinestra } from '../grafica/luci.js';
import { cambiaTexture, materiale, NERO } from '../grafica/materiali.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { diretta } from '../grafica/riprese.js';
import { dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { caso, PI } from '../nucleo/matematica.js';

export const ANOMALIE_OGGETTI = [
  {
    numero: 8,
    id: 'sedia-mancante',
    nome: 'Mancava una sedia',
    applica(stanza) {
      stanza.sediaDiLei.visible = false;
      delete stanza.solidi.sediaDiLei;
    },
  },
  {
    numero: 9,
    id: 'sedia-sul-soffitto',
    nome: 'Una sedia stava sul soffitto',
    applica(stanza) {
      stanza.sediaLibera.position.set(1.1, ALTEZZA, -1.7);
      stanza.sediaLibera.rotation.set(PI, 0.5, 0);
      delete stanza.solidi.sediaLibera;
    },
  },
  {
    numero: 37,
    id: 'sedie-verso-di-te',
    nome: 'Le sedie si giravano verso di te',
    intensa: true,
    applica(stanza) {
      const v = new THREE.Vector3(),
        f = (c) => {
          c.rotation.y = Math.atan2(giocatore.x - c.position.x, giocatore.z - c.position.z);
        };
      [stanza.sediaDiLei, stanza.sediaLibera].forEach((c) => {
        c.rotation.y = Math.atan2(-c.position.x, 3.75 - c.position.z);
        stanza.animazioni.push(() => {
          v.set(c.position.x, 0.6, c.position.z).project(camera);
          if (v.z > 1 || Math.abs(v.x) > 1.25) {
            f(c);
            aggiornaOmbre();
          }
        });
      });
    },
  },
  {
    numero: 45,
    id: 'tavola-per-due',
    nome: 'La tavola era apparecchiata per due',
    intensa: true,
    applica(stanza) {
      const w = materiale(0xd9d2bf, 0.35),
        g = gruppo(stanza.tavolo, 0, 0.765, 0);
      for (const s of [-1, 1]) {
        cilindro(g, 0.135, 0.09, 0.018, 0, 0.01, s * 0.34, w, 30);
        cilindro(g, 0.09, 0.09, 0.004, 0, 0.021, s * 0.34, materiale(0x3a1d14, 0.4), 24);
        for (const x of [-0.19, 0.19])
          scatola(g, 0.014, 0.006, 0.17, x, 0.004, s * 0.34, materiale(0xb8b8b4, 0.3, { metalness: 0.7 }));
        cilindro(g, 0.034, 0.028, 0.1, s * 0.24, 0.05, s * 0.2, materiale(0x5b1416, 0.2), 16);
      }
    },
  },
  {
    numero: 10,
    id: 'televisore-acceso',
    nome: 'Il televisore era acceso',
    applica(stanza) {
      const t = dipingi(96, 78, () => {}),
        g = t.g;
      t.magFilter = THREE.NearestFilter;
      stanza.schermo.material = new THREE.MeshBasicMaterial({ map: t });
      let a = 1;
      luceFinestra.position.set(-2.1, 1.1, -3.1);
      luceFinestra.color.set(0xa9c4d8);
      luceFinestra.intensity = 0.7;
      stanza.animazioni.push((dt) => {
        a += dt;
        if (a < 0.12) return;
        a = 0;
        for (let y = 0; y < 78; y += 2)
          for (let x = 0; x < 96; x += 2) {
            const s =
                Math.hypot((x - 48) / 13, (y - 32) / 16) < 1 || (y > 50 && Math.abs(x - 48) < 13 + (y - 50) * 0.7),
              k = s ? 12 + caso() * 22 : 70 + caso() * 75;
            g.fillStyle = `rgb(${(k * 0.9) | 0},${k | 0},${k | 0})`;
            g.fillRect(x, y, 2, 2);
          }
        t.needsUpdate = true;
      });
    },
  },
  {
    numero: 32,
    id: 'televisore-in-diretta',
    nome: 'Il televisore ti riprendeva. Non eri solo',
    intensa: true,
    applica(stanza) {
      luceFinestra.position.set(-2.1, 1.1, -3.1);
      luceFinestra.color.set(0xa9c4d8);
      luceFinestra.intensity = 0.5;
      const h = diretta(stanza, stanza.schermo, 208, 168, 0xb4d0c4, 1);
      h.camera.position.set(2.7, 2.55, -4.2);
      h.inquadra = () => h.camera.lookAt(giocatore.x * 0.7, 1.1, giocatore.z * 0.75);
    },
  },
  {
    numero: 19,
    id: 'colpi-nell-armadio',
    nome: 'Qualcosa bussava nell’armadio',
    applica(stanza) {
      let t = 2,
        k = 0;
      stanza.animazioni.push((dt) => {
        t -= dt;
        if (t < 0) {
          t = 3.6;
          k = 0.75;
          effetti.colpi();
        }
        k = Math.max(0, k - dt);
        stanza.ante.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * (k ? Math.abs(Math.sin(k * 13.6)) * 0.09 : 0)));
      });
    },
  },
  {
    numero: 20,
    id: 'telefono-squilla',
    nome: 'Il telefono squillava',
    applica(stanza) {
      let t = 1.5,
        k = 0;
      stanza.animazioni.push((dt) => {
        t -= dt;
        if (t < 0) {
          t = 3.4;
          k = 0.9;
          effetti.squillo();
        }
        k = Math.max(0, k - dt);
        stanza.cornetta.position.y = 0.135 + (k ? Math.abs(Math.sin(k * 40)) * 0.012 : 0);
        stanza.cornetta.rotation.z = k ? Math.sin(k * 46) * 0.05 : 0;
      });
    },
  },
  {
    numero: 23,
    id: 'tappeto-blu',
    nome: 'Il tappeto era di un altro colore',
    applica(stanza) {
      cambiaTexture(stanza.tappeto, TAPPETO_BLU(), 1);
    },
  },
  {
    numero: 24,
    id: 'libri-neri',
    nome: 'I libri erano tutti neri',
    applica(stanza) {
      stanza.libri.forEach((b) => (b.material = NERO));
    },
  },
  {
    numero: 27,
    id: 'fiori-appassiti',
    nome: 'I fiori erano appassiti',
    applica(stanza) {
      stanza.fiori.visible = false;
      stanza.fiori = crisantemi(stanza.tavolo, true);
    },
  },
];
