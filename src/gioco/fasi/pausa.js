/* Tutto fermo tranne il disegno. */

import { colonnaSonora } from '../../audio/colonna-sonora.js';
import { comandi } from '../../ui/comandi.js';
import { bottoneAzione } from '../../ui/hud.js';
import { partita } from '../partita.js';

export const pausa = {
  entra() {
    comandi.rilascia();
    bottoneAzione.nascondi();
    colonnaSonora.abbassa(partita.livello);
  },
};
