/* Mobili e oggetti */

import { apparecchia } from '../arredi/apparecchiatura.js';
import { crisantemi } from '../arredi/fiori.js';
import { ALTEZZA } from '../arredi/misure.js';
import { TAPPETO_BLU } from '../arredi/tappeto.js';
import { texturePiano } from '../arredi/tavolo.js';
import { effetti } from '../audio/effetti.js';
import { giocatore } from '../gioco/giocatore.js';
import { sussulta } from '../gioco/spavento.js';
import { gruppo } from '../grafica/forme.js';
import { luceFinestra } from '../grafica/luci.js';
import { cambiaTexture, NERO } from '../grafica/materiali.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { diretta } from '../grafica/riprese.js';
import { condiviso, dipingi } from '../grafica/texture.js';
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
      apparecchia(gruppo(stanza.tavolo, 0, 0.7635, 0));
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
      const h = diretta(stanza, stanza.schermo, 208, 168, 0xb4d0c4, { inCompagnia: true });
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
        k = 0,
        risposto = false;
      stanza.animazioni.push((dt) => {
        t -= dt;
        if (t < 0) {
          t = 3.4;
          k = 0.9;
          effetti.squillo();
          if (!risposto) sussulta(0.35);
          risposto = true;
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
  {
    numero: 54,
    id: 'cornetta-staccata',
    nome: 'La cornetta era staccata e qualcuno respirava',
    intensa: true,
    applica(stanza) {
      stanza.cornetta.position.set(0.02, 0.035, 0.14);
      stanza.cornetta.rotation.set(1.45, 0.5, 0);
      let attesa = 1.2;
      let dentro = false;
      stanza.animazioni.push((dt) => {
        attesa -= dt;
        if (attesa > 0) return;
        attesa = 2.3;
        dentro = !dentro;
        effetti.respiroAlTelefono(dentro, Math.hypot(giocatore.x - 2.76, giocatore.z - 2.6));
      });
    },
  },
  {
    numero: 55,
    id: 'tavolo-vattene',
    nome: 'Sul tavolo era inciso «vattene»',
    applica(stanza) {
      stanza.piano.material = condiviso(
        'piano-vattene',
        () => new THREE.MeshStandardMaterial({ map: texturePiano('vattene'), roughness: 0.24 }),
      );
    },
  },
  {
    numero: 56,
    id: 'valigia-alla-porta',
    nome: 'La valigia era pronta accanto alla porta',
    applica(stanza) {
      stanza.gruppo.add(stanza.valigia);
      stanza.valigia.position.set(0.92, 0.19, -4.2);
      stanza.valigia.rotation.set(-PI / 2, 0, 0.0);
      stanza.solidi.valigia = [0.6, 1.24, -4.5, -4.05];
    },
  },
];
