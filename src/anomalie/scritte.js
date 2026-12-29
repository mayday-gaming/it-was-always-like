/* Ore, date e scritte */

import { textureAvviso } from '../arredi/avviso.js';
import { textureCalendario } from '../arredi/calendario.js';
import { textureQuadrante } from '../arredi/pendola.js';
import { textureTarga } from '../arredi/porta.js';
import { partita } from '../gioco/partita.js';
import { lastra } from '../grafica/forme.js';
import { cambiaTexture } from '../grafica/materiali.js';
import { condiviso, dipingi } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { testi } from '../lingue/lingua.js';
import { caso, limita } from '../nucleo/matematica.js';

export const ANOMALIE_SCRITTE = [
  {
    numero: 0,
    id: 'orologio-al-contrario',
    applica(stanza) {
      stanza.versoOrologio = -6;
    },
  },
  {
    numero: 1,
    id: 'orologio-solo-otto',
    applica(stanza) {
      cambiaTexture(
        stanza.quadrante,
        condiviso('ck8', () => textureQuadrante(1)),
      );
    },
  },
  {
    numero: 6,
    id: 'calendario-solo-otto',
    applica(stanza) {
      cambiaTexture(
        stanza.calendario,
        condiviso('cal8', () => textureCalendario('otto')),
        0.95,
      );
    },
  },
  {
    numero: 39,
    id: 'calendario-di-oggi',
    intensa: true,
    applica(stanza) {
      cambiaTexture(stanza.calendario, textureCalendario('oggi'), 0.95);
    },
  },
  {
    numero: 7,
    id: 'avviso-non-girarti',
    applica(stanza) {
      cambiaTexture(
        stanza.avviso,
        condiviso('noteX-' + testi.codice, () => textureAvviso(1)),
      );
    },
  },
  {
    numero: 38,
    id: 'avviso-su-di-te',
    intensa: true,
    applica(stanza) {
      const d = new Date(),
        h = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      cambiaTexture(
        stanza.avviso,
        textureAvviso(0, testi.scritte.avviso.suDiTe(h, partita.stanzeViste, partita.errori)),
      );
    },
  },
  {
    numero: 28,
    id: 'targa-a-rovescio',
    applica(stanza) {
      stanza.targa.material[4] = new THREE.MeshStandardMaterial({
        map: textureTarga(stanza.livello, 1),
        roughness: 0.45,
      });
    },
  },
  {
    numero: 40,
    id: 'targa-resta',
    intensa: true,
    applica(stanza) {
      stanza.targa.material[4] = new THREE.MeshStandardMaterial({
        map: textureTarga(0, 0, testi.scritte.targaResta),
        roughness: 0.45,
      });
    },
  },
  {
    numero: 49,
    id: 'conto-sul-muro',
    intensa: true,
    applica(stanza) {
      const t = dipingi(512, 512, (g) => {
        g.strokeStyle = 'rgba(226,214,180,.85)';
        g.lineCap = 'round';
        let n = limita(partita.stanzeViste + 5, 8, 75);
        for (let i = 0; i < n; i++) {
          const q = (i / 5) | 0,
            k = i % 5,
            x = 34 + (q % 5) * 96,
            y = 30 + ((q / 5) | 0) * 104;
          g.lineWidth = 3 + caso() * 2.5;
          g.beginPath();
          if (k < 4) {
            g.moveTo(x + k * 16 + caso() * 4, y + caso() * 7);
            g.lineTo(x + k * 16 + caso() * 6 - 3, y + 68 + caso() * 10);
          } else {
            g.moveTo(x - 10, y + 56);
            g.lineTo(x + 62, y + 14);
          }
          g.stroke();
        }
        g.fillStyle = 'rgba(226,214,180,.85)';
        g.textAlign = 'center';
        g.font = `${testi.scritte.muro.length > 14 ? 34 : 46}px 'Homemade Apple',cursive`;
        g.fillText(testi.scritte.muro, 256, 440, 500);
      });
      lastra(
        stanza.pareteSinistra,
        1.02,
        1.02,
        -1.07,
        1.62,
        0.012,
        new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1 }),
      );
    },
  },
];
