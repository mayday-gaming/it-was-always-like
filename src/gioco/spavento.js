/* Le reazioni di chi gioca: un sussulto, il fiato corto, le mani che tremano. È solo recitazione: non sposta
   il giocatore e non cambia le regole. Reagisce a ciò che è evidente, mai ai dettagli: sarebbe un suggerimento. */

import { effetti } from '../audio/effetti.js';

const RIGIDITA = 130;
const ATTRITO = 11;
const SPINTA = 21;
const DURATA_PAURA = 6;
const TEMPO_PER_CAPIRE = 0.22;

/** `colpo` è il sussulto, che rimbalza e si spegne; `paura` va da 0 a 1 e cala piano. */
export const spavento = { colpo: 0, paura: 0 };

let velocita = 0;

export function azzeraSpavento() {
  spavento.colpo = spavento.paura = velocita = 0;
}

export function sussulta(forza) {
  velocita += SPINTA * forza;
  spavento.paura = Math.max(spavento.paura, forza);
  effetti.sussulto(forza);
}

export function aggiornaSpavento(dt) {
  /* passi corti: una molla così rigida non sopporta i fotogrammi lunghi */
  for (let resto = dt; resto > 0; resto -= 0.01) {
    const h = Math.min(0.01, resto);
    velocita += (-RIGIDITA * spavento.colpo - ATTRITO * velocita) * h;
    spavento.colpo += velocita * h;
  }
  spavento.paura *= Math.exp(-dt / DURATA_PAURA);
  if (spavento.paura < 0.01) spavento.paura = 0;
}

/** Sussulta una volta sola, appena `siVede()` resta vero il tempo di capire. */
export function sussultaQuando(stanza, siVede, forza = 0.5) {
  let visto = 0;
  let fatto = false;
  stanza.animazioni.push((dt) => {
    if (fatto) return;
    visto = siVede() ? visto + dt : 0;
    if (visto < TEMPO_PER_CAPIRE) return;
    fatto = true;
    sussulta(forza);
  });
}
