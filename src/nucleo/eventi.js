/* Bus di eventi: il gioco annuncia cosa succede, interfaccia e audio reagiscono senza che lui li conosca. */

const ascoltatori = new Map();

export const eventi = {
  su(nome, reagisci) {
    if (!ascoltatori.has(nome)) ascoltatori.set(nome, new Set());
    ascoltatori.get(nome).add(reagisci);
    return () => ascoltatori.get(nome).delete(reagisci);
  },
  emetti(nome, dati) {
    ascoltatori.get(nome)?.forEach((reagisci) => reagisci(dati));
  },
};
