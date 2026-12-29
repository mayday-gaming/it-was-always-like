/* Catalogo delle anomalie. Ognuna è una strategia: { numero, id, nome, applica(stanza) }.
   Il numero finisce nei salvataggi: non va mai riusato né cambiato. Il 30 è stato ritirato. */

import { ANOMALIE_FINESTRA } from './finestra.js';
import { ANOMALIE_OGGETTI } from './oggetti.js';
import { ANOMALIE_PORTE } from './porte.js';
import { ANOMALIE_PRESENZE } from './presenze.js';
import { ANOMALIE_RITRATTO } from './ritratto.js';
import { ANOMALIE_SCRITTE } from './scritte.js';
import { ANOMALIE_STANZA } from './stanza.js';

export const GRUPPI = [
  { titolo: 'Il ritratto e i quadretti', voci: ANOMALIE_RITRATTO },
  { titolo: 'Le porte', voci: ANOMALIE_PORTE },
  { titolo: 'La finestra', voci: ANOMALIE_FINESTRA },
  { titolo: 'Ore, date e scritte', voci: ANOMALIE_SCRITTE },
  { titolo: 'Mobili e oggetti', voci: ANOMALIE_OGGETTI },
  { titolo: 'La stanza', voci: ANOMALIE_STANZA },
  { titolo: 'Qualcuno', voci: ANOMALIE_PRESENZE },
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
