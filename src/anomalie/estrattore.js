/* Decide se la prossima stanza è normale o quale anomalia contiene. */

import { ULTIMA_REALTA } from '../gioco/regole.js';
import { archivio } from '../nucleo/archivio.js';
import { caso } from '../nucleo/matematica.js';
import { catalogo } from './catalogo.js';

const MAX_NORMALI_DI_FILA = 2;
const PROBABILITA_NORMALE = 0.38;
const PROBABILITA_INTENSA = 0.75;
const MEMORIA_RECENTI = 8;

const mescola = (lista) =>
  lista
    .map((voce) => [caso(), voce])
    .sort((a, b) => a[0] - b[0])
    .map((coppia) => coppia[1]);

export class Estrattore {
  #sacchetto = [];
  #recenti = [];
  #normaliDiFila = 0;

  azzera() {
    this.#sacchetto = [];
    this.#normaliDiFila = 0;
  }

  /** Restituisce il numero di un'anomalia, o null se la stanza è normale. */
  estrai(livello) {
    /* la prima e l'ultima sono sempre in ordine */
    if (livello === 0 || livello >= ULTIMA_REALTA) return null;
    if (this.#normaliDiFila < MAX_NORMALI_DI_FILA && caso() < PROBABILITA_NORMALE) {
      this.#normaliDiFila++;
      return null;
    }
    this.#normaliDiFila = 0;
    if (!this.#sacchetto.length) this.#riempi();
    const { numero } = this.#sacchetto.splice(this.#scegli(livello), 1)[0];
    this.#recenti.push(numero);
    if (this.#recenti.length > MEMORIA_RECENTI) this.#recenti.shift();
    return numero;
  }

  /** Si pesca dal fondo, dove stanno quelle mai trovate; dalla realtà 2 si preferiscono le più intense. */
  #scegli(livello) {
    const ultima = this.#sacchetto.length - 1;
    if (livello >= 2 && caso() < PROBABILITA_INTENSA) {
      const intensa = this.#sacchetto.findLastIndex((anomalia) => anomalia.intensa);
      if (intensa >= 0) return intensa;
    }
    return ultima;
  }

  #riempi() {
    const possibili = catalogo.tutte.filter(({ numero }) => !this.#recenti.includes(numero));
    const viste = possibili.filter(({ numero }) => archivio.haTrovato(numero));
    const nuove = possibili.filter(({ numero }) => !archivio.haTrovato(numero));
    this.#sacchetto = [...mescola(viste), ...mescola(nuove)];
  }
}
