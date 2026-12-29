/* Quale lingua si parla adesso. `testi` è un'esportazione viva: chi la legge ha sempre il dizionario attuale,
   purché non se ne copi un pezzo in una costante. */

import { archivio } from '../nucleo/archivio.js';
import { eventi } from '../nucleo/eventi.js';
import { en } from './en.js';
import { it } from './it.js';

const DIZIONARI = { it, en };
const CHIAVE = 'lingua';

/** `?lang=en` vince su tutto, poi la scelta salvata, poi la lingua del browser; chi non legge l'italiano ha l'inglese. */
export function scegliLingua({ indirizzo = '', salvata = null, preferite = [] }) {
  const chiesta = new URLSearchParams(indirizzo).get('lang');
  for (const codice of [chiesta, salvata]) if (Object.hasOwn(DIZIONARI, codice ?? '')) return codice;
  return preferite[0]?.toLowerCase().startsWith('it') ? 'it' : 'en';
}

export let testi =
  DIZIONARI[
    scegliLingua({
      indirizzo: globalThis.location?.search,
      salvata: archivio.leggiPreferenza(CHIAVE, null),
      preferite: globalThis.navigator?.languages,
    })
  ];

export function cambiaLingua() {
  testi = testi === it ? en : it;
  archivio.scriviPreferenza(CHIAVE, testi.codice);
  traduciPagina();
  eventi.emetti('lingua', testi.codice);
}

/** Riempie gli elementi con `data-testo` (e `data-etichetta` per aria-label): il valore è il percorso nel dizionario. */
export function traduciPagina() {
  const cerca = (percorso) => percorso.split('.').reduce((dove, chiave) => dove[chiave], testi);
  document.documentElement.lang = testi.codice;
  for (const elemento of document.querySelectorAll('[data-testo]'))
    elemento.textContent = cerca(elemento.dataset.testo);
  for (const elemento of document.querySelectorAll('[data-etichetta]'))
    elemento.setAttribute('aria-label', cerca(elemento.dataset.etichetta));
}
