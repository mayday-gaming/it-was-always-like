/* Archivio: unico punto che legge e scrive localStorage. Le chiavi non vanno cambiate, o si perdono i progressi. */

const PREFISSO = 'interno8.';
const VERSIONE = 2;

/** Il salvataggio può mancare o essere vietato: in quel caso si gioca lo stesso. */
function leggi(chiave, predefinito) {
  try {
    const testo = localStorage.getItem(PREFISSO + chiave);
    return testo === null ? predefinito : JSON.parse(testo);
  } catch {
    return predefinito;
  }
}

function scrivi(chiave, valore) {
  try {
    localStorage.setItem(PREFISSO + chiave, JSON.stringify(valore));
  } catch {
    /* niente memoria: pazienza */
  }
}

const lista = (valore) => (Array.isArray(valore) ? valore : []);

let trovate = lista(leggi('found', []));
const finali = lista(leggi('finali', []));
const ricordi = lista(leggi('ricordi', []));
let sviste = Number(leggi('miss', 0)) || 0;
let vittorie = Number(leggi('won', 0)) || 0;

/* dalla versione 2 l'anomalia 16 è un'altra: chi l'aveva trovata deve ritrovarla */
if (Number(leggi('v', 0)) !== VERSIONE) {
  trovate = trovate.filter((numero) => numero !== 16);
  scrivi('found', trovate);
  scrivi('v', VERSIONE);
}

export const archivio = {
  get trovate() {
    return trovate;
  },
  get finali() {
    return finali;
  },
  get ricordi() {
    return ricordi;
  },
  get sviste() {
    return sviste;
  },
  get vittorie() {
    return vittorie;
  },
  haTrovato: (numero) => trovate.includes(numero),

  /** Dimentica i numeri che il catalogo non conosce più. */
  tieniSolo(valida) {
    trovate = trovate.filter(valida);
  },
  /** Restituisce true se l'anomalia è nuova. */
  segnaTrovata(numero) {
    if (trovate.includes(numero)) return false;
    trovate.push(numero);
    scrivi('found', trovate);
    return true;
  },
  /** Restituisce true se è la prima volta che torna in mente. */
  segnaRicordo(oggetto) {
    if (ricordi.includes(oggetto)) return false;
    ricordi.push(oggetto);
    scrivi('ricordi', ricordi);
    return true;
  },
  segnaSvista() {
    scrivi('miss', ++sviste);
  },
  segnaFinale(id) {
    if (!finali.includes(id)) {
      finali.push(id);
      scrivi('finali', finali);
    }
    scrivi('won', ++vittorie);
  },
  leggiPreferenza: (nome, predefinita) => leggi(nome, predefinita),
  scriviPreferenza: (nome, valore) => scrivi(nome, valore),
};
