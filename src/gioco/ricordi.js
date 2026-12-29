/* I ricordi: guardando a lungo un oggetto, la voce dice cosa è successo. Queste frasi sono tutte vere. */

import { testi } from '../lingue/lingua.js';
import { archivio } from '../nucleo/archivio.js';
import { eventi } from '../nucleo/eventi.js';
import { ULTIMA_REALTA } from './regole.js';
import { oggettoFissato } from './sguardo.js';

const SGUARDO_LUNGO = 2.6;
const PAUSA_TRA_RICORDI = 16;

let attesa = 0;

export const ricordiTotali = Object.keys(testi.voce.ricordi).length;
export const ricordaTutto = () => archivio.ricordi.length >= ricordiTotali;

export function azzeraRicordi() {
  attesa = 5;
}

/** Restituisce true se ha parlato, così la voce non si sovrappone. */
export function aggiornaRicordi(dt, livello) {
  attesa -= dt;
  if (attesa > 0 || livello < 1 || livello >= ULTIMA_REALTA) return false;
  const oggetto = oggettoFissato(SGUARDO_LUNGO);
  if (!testi.voce.ricordi[oggetto] || !archivio.segnaRicordo(oggetto)) return false;
  attesa = PAUSA_TRA_RICORDI;
  const testo = ricordaTutto() ? testi.voce.ultimoRicordo : testi.voce.ricordi[oggetto];
  eventi.emetti('voce:sussurro', { testo, secondi: 6.5 });
  return true;
}
