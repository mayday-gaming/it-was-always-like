/* La voce: quando parla, quando mente e quando dice il vero. */

import { effetti } from '../audio/effetti.js';
import { testi } from '../lingue/lingua.js';
import { eventi } from '../nucleo/eventi.js';
import { caso } from '../nucleo/matematica.js';
import { messaggi, voceNelBuio } from '../ui/hud.js';
import { partita } from './partita.js';
import { ULTIMA_REALTA } from './regole.js';
import { aggiornaRicordi, azzeraRicordi } from './ricordi.js';
import { cosaHaiSaltato, osservazioneVera } from './sguardo.js';

const REALTA_CON_DOMANDA = [3, 5, 7];

let attesa = 9;
let bugie = [];
let errori = 0;
let domande = [];

const mescolate = (lista) => lista.slice().sort(() => caso() - 0.5);

/** Sussurro in sovrimpressione, dentro la stanza. */
export function sussurraInStanza(testo, secondi) {
  messaggi.sussurra(testo, secondi);
  effetti.sussurro(testo);
}

eventi.su('voce:sussurro', ({ testo, secondi }) => sussurraInStanza(testo, secondi));

eventi.su('lingua', () => {
  bugie = [];
  domande = [];
});

/** Frase al centro dello schermo nero. */
export function parlaNelBuio(testo) {
  voceNelBuio.scrivi(testo);
  effetti.sussurro(testo);
}

export function azzeraVoce() {
  attesa = 7 + caso() * 8;
  azzeraRicordi();
}

export function aggiornaVoce(dt, livello) {
  if (aggiornaRicordi(dt, livello)) {
    attesa = 22 + caso() * 10;
    return;
  }
  if (livello < 2 || livello >= ULTIMA_REALTA) return;
  attesa -= dt;
  if (attesa >= 0) return;
  attesa = 22 + caso() * 14;
  if (!bugie.length) bugie = mescolate(testi.voce.bugie);
  const verita = caso() < 0.7 && osservazioneVera();
  sussurraInStanza(verita || bugie.pop(), 5);
}

/** Cosa succede nel buio dopo una scelta: una frase, una domanda o niente. */
export function commentaScelta(giusta, livello) {
  if (livello >= ULTIMA_REALTA) return {};
  if (!giusta)
    return {
      frase: caso() < 0.4 ? cosaHaiSaltato() : testi.voce.dopoUnErrore[errori++ % testi.voce.dopoUnErrore.length],
    };
  const prossima = livello + 1;
  if (!partita.raggiunte.has(prossima)) {
    partita.raggiunte.add(prossima);
    return REALTA_CON_DOMANDA.includes(prossima)
      ? { domanda: scegliDomanda(prossima) }
      : { frase: testi.voce.arrivi[prossima] };
  }
  if (caso() < 0.35) return { frase: prossima > 2 && caso() < 0.4 ? testi.voce.sbagliato : cosaHaiSaltato() };
  return {};
}

function scegliDomanda(livello) {
  if (livello === ULTIMA_REALTA - 1) return testi.voce.ultimaDomanda;
  if (!domande.length) domande = mescolate(testi.voce.domande);
  return domande.pop();
}

/** Qualunque risposta è sbagliata. */
export function replicaA(domanda, scelta) {
  if (domanda.giusta === null) return testi.voce.senzaRisposta;
  const repliche = scelta === domanda.giusta ? testi.voce.seRispondiBene : testi.voce.seRispondiMale;
  return repliche[(caso() * repliche.length) | 0];
}
