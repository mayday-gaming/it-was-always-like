/* Catalogo delle anomalie. Ognuna è una strategia: { numero, id, applica(stanza) }.
   Il nome che si legge nel registro sta nei dizionari, sotto lo stesso id.
   Il numero finisce nei salvataggi: non va mai riusato né cambiato. Il 30 è stato ritirato. */

import { ANOMALIE_FINESTRA } from './finestra.js';
import { ANOMALIE_OGGETTI } from './oggetti.js';
import { ANOMALIE_PORTE } from './porte.js';
import { ANOMALIE_PRESENZE } from './presenze.js';
import { ANOMALIE_RITRATTO } from './ritratto.js';
import { ANOMALIE_SCRITTE } from './scritte.js';
import { ANOMALIE_STANZA } from './stanza.js';

export const GRUPPI = [
  { id: 'ritratto', voci: ANOMALIE_RITRATTO },
  { id: 'porte', voci: ANOMALIE_PORTE },
  { id: 'finestra', voci: ANOMALIE_FINESTRA },
  { id: 'scritte', voci: ANOMALIE_SCRITTE },
  { id: 'oggetti', voci: ANOMALIE_OGGETTI },
  { id: 'stanza', voci: ANOMALIE_STANZA },
  { id: 'presenze', voci: ANOMALIE_PRESENZE },
];

const tutte = GRUPPI.flatMap((gruppo) => gruppo.voci).sort((a, b) => a.numero - b.numero);
const indice = new Map();
for (const anomalia of tutte) {
  for (const chiave of [anomalia.numero, anomalia.id]) {
    if (indice.has(chiave)) throw new Error(`Anomalia doppia in catalogo: ${chiave}`);
    indice.set(chiave, anomalia);
  }
}

export const catalogo = {
  tutte,
  totale: tutte.length,
  esiste: (chiave) => indice.has(chiave),
  trova: (chiave) => indice.get(chiave),
  /** Applica un'anomalia per numero o per id. */
  applica: (chiave, stanza) => indice.get(chiave).applica(stanza),
};
