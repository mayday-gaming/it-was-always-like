/* Appiglio per i test automatici e per la console: interno8.vai(4, 33) apre la realtà 4 con l'anomalia 33. */

import { catalogo } from './anomalie/catalogo.js';
import { giocatore } from './gioco/giocatore.js';
import { usa } from './gioco/interazione.js';
import { macchina } from './gioco/macchina.js';
import { partita } from './gioco/partita.js';
import { entraNellaStanza } from './gioco/scelta.js';
import { archivio } from './nucleo/archivio.js';
import { dissolvenza } from './ui/hud.js';

window.interno8 = {
  vai(livello, anomalia = -1) {
    partita.livello = livello;
    entraNellaStanza(anomalia < 0 ? null : anomalia);
    dissolvenza.subitoChiara();
    macchina.vai('esplora');
  },
  P: giocatore,
  go: usa,
  stato: () => ({
    fase: macchina.fase,
    livello: partita.livello,
    anomalia: partita.anomalia,
    trovate: archivio.trovate.length,
    totale: catalogo.totale,
  }),
};
