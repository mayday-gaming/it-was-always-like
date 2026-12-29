/* Regole: chi ha ragione, chi ricomincia, quale stanza viene dopo. */

import { Estrattore } from '../anomalie/estrattore.js';
import { effetti } from '../audio/effetti.js';
import { testi } from '../lingue/lingua.js';
import { archivio } from '../nucleo/archivio.js';
import { eventi } from '../nucleo/eventi.js';
import { apriStanza } from '../stanza/corrente.js';
import { tornaAllIngresso } from './movimento.js';
import { azzeraPartita, partita } from './partita.js';
import { INDIETRO, ULTIMA_REALTA } from './regole.js';

const estrattore = new Estrattore();

export function ricomincia() {
  azzeraPartita();
  estrattore.azzera();
}

/** Prepara la stanza del livello attuale e riporta il giocatore alla porta d'ingresso. */
export function entraNellaStanza(anomalia) {
  partita.anomalia = anomalia;
  partita.stanzeViste++;
  apriStanza(partita.livello, anomalia);
  tornaAllIngresso();
  eventi.emetti('stanza:aperta', partita.livello);
}

/** Avanti se è tutto uguale, indietro se qualcosa è cambiato. */
export const sceltaGiusta = (verso) => (partita.anomalia !== null) === (verso === INDIETRO);

/** Applica l'esito della scelta, apre la stanza successiva e restituisce il messaggio da mostrare. */
export function risolviScelta(verso) {
  const cera = partita.anomalia !== null;
  let messaggio = '';
  if (sceltaGiusta(verso)) {
    if (cera && archivio.segnaTrovata(partita.anomalia)) partita.nuove++;
    partita.livello++;
    if (partita.livello === ULTIMA_REALTA) messaggio = testi.messaggi.mattina;
  } else {
    partita.errori++;
    partita.livello = 0;
    if (cera) archivio.segnaSvista();
    messaggio = cera ? testi.messaggi.eraCambiato : testi.messaggi.eraUguale;
    effetti.errore();
  }
  entraNellaStanza(estrattore.estrai(partita.livello));
  return messaggio;
}
