/* Dati della partita in corso. Solo dati: le regole stanno in scelta.js. */

const iniziale = () => ({
  livello: 0,
  /** Numero dell'anomalia presente, o null. */
  anomalia: null,
  errori: 0,
  secondi: 0,
  /** Anomalie riconosciute per la prima volta in questa partita. */
  nuove: 0,
  stanzeViste: 0,
  /** Realtà già raggiunte almeno una volta in questa partita. */
  raggiunte: new Set(),
});

export const partita = iniziale();

export const azzeraPartita = () => Object.assign(partita, iniziale());
