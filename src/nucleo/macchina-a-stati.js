/* Macchina a stati: ogni fase è un oggetto con entra, esci e aggiorna, tutti facoltativi. */

export class MacchinaAStati {
  #fasi = new Map();
  #attuale = null;
  #alCambio;

  constructor(alCambio = () => {}) {
    this.#alCambio = alCambio;
  }

  registra(nome, fase) {
    this.#fasi.set(nome, fase);
    return this;
  }

  get fase() {
    return this.#attuale;
  }

  in(...nomi) {
    return nomi.includes(this.#attuale);
  }

  vai(nome, dati) {
    if (!this.#fasi.has(nome)) throw new Error(`Fase sconosciuta: ${nome}`);
    const da = this.#attuale;
    this.#fasi.get(da)?.esci?.(nome);
    this.#attuale = nome;
    this.#fasi.get(nome).entra?.(dati, da);
    this.#alCambio({ da, a: nome, dati });
  }

  aggiorna(dt, adesso) {
    this.#fasi.get(this.#attuale)?.aggiorna?.(dt, adesso);
  }
}
