/* Uno dei due finali. */

import { effetti } from '../../audio/effetti.js';
import { archivio } from '../../nucleo/archivio.js';
import { dissolvenza } from '../../ui/hud.js';

export const fine = {
  entra({ finale }) {
    archivio.segnaFinale(finale);
    effetti.finale();
    dissolvenza.chiudi();
  },
};
