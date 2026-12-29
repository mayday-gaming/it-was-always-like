/* La domanda nel buio, con tre risposte. */

import { effetti } from '../audio/effetti.js';
import { parlaNelBuio, replicaA } from '../gioco/voce.js';
import { $, scriviAMano } from '../nucleo/dom.js';
import { bloccaPuntatore, rilasciaPuntatore } from './puntatore.js';

export function chiedi(domanda, poi) {
  scriviAMano($('askQ'), domanda.testo);
  effetti.sussurro(domanda.testo);
  domanda.risposte.forEach((risposta, i) => {
    const bottone = $('a' + i);
    bottone.textContent = risposta;
    bottone.dataset.k = i + 1;
    bottone.onclick = () => {
      $('ask').hidden = true;
      bloccaPuntatore();
      parlaNelBuio(replicaA(domanda, i));
      poi();
    };
  });
  rilasciaPuntatore();
  $('ask').hidden = false;
}
