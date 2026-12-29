/* Quando la pagina viene aggiornata mentre qualcuno gioca (dentro Claude), si riparte dalla stessa realtà. */

import { mettiInPausa, nuovaPartita } from './gioco/comandi-di-gioco.js';
import { macchina } from './gioco/macchina.js';
import { partita } from './gioco/partita.js';
import { ULTIMA_REALTA } from './gioco/regole.js';
import { entraNellaStanza } from './gioco/scelta.js';
import { testi } from './lingue/lingua.js';
import { limita } from './nucleo/matematica.js';
import { messaggi } from './ui/hud.js';

const caldo = window.claude?.hot;

caldo?.snapshot?.(() => ({
  on: !macchina.in('titolo', 'fine'),
  N: partita.livello,
  errs: partita.errori,
  time: partita.secondi,
}));

export function quandoPronto(avvia) {
  if (caldo?.ready) caldo.ready(avvia);
  else avvia(caldo?.data);
}

export function ripristina(dati) {
  if (!dati?.on) return;
  nuovaPartita();
  partita.livello = limita(dati.N | 0, 0, ULTIMA_REALTA - 1);
  partita.errori = dati.errs | 0;
  partita.secondi = Number(dati.time) || 0;
  entraNellaStanza(null);
  messaggi.mostra(testi.realta(partita.livello) + '.');
  mettiInPausa();
}
