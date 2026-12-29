/* Si cammina, si osserva, si decide. */

import { carillon } from '../../audio/tema.js';
import { caso } from '../../nucleo/matematica.js';
import { comandi } from '../../ui/comandi.js';
import { dissolvenza, messaggi } from '../../ui/hud.js';
import { cercaQualcosaDaUsare } from '../interazione.js';
import { cammina } from '../movimento.js';
import { partita } from '../partita.js';
import { osserva } from '../sguardo.js';
import { aggiornaVoce } from '../voce.js';

let attesaCarillon = 25;

export const esplora = {
  entra(dati, da) {
    if (da !== 'uscita') return;
    dissolvenza.apri();
    if (dati?.messaggio) messaggi.mostra(dati.messaggio, 4);
  },
  aggiorna(dt) {
    partita.secondi += dt;
    cammina(dt, comandi.direzione());
    cercaQualcosaDaUsare();
    aggiornaVoce(dt, partita.livello);
    osserva(dt);
    if (partita.livello < 4) return;
    attesaCarillon -= dt;
    if (attesaCarillon < 0) {
      attesaCarillon = 24 + caso() * 22;
      carillon();
    }
  },
};
