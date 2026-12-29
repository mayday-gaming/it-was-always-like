/* La sua melodia: carillon, pianoforte e finale suonano la stessa. */

import { caso } from '../nucleo/matematica.js';
import { contesto } from './motore.js';
import { tono } from './sintesi.js';

export const TEMA = [659, 784, 622, 659, 494, 523, 466];

/** Il tema a frammenti, stonato, da un lato della stanza. */
export function carillon() {
  if (!contesto) return;
  const lato = caso() < 0.5 ? -0.7 : 0.7;
  let quando = 0;
  for (const nota of TEMA.slice(0, (4 + caso() * 4) | 0)) {
    const f = nota * 2 * (1 + (caso() - 0.5) * 0.03);
    const opzioni = { mus: 1, rev: 0.9, pan: lato };
    tono(f, 1.8, 0.06, 'sine', 0, quando, opzioni);
    tono(f * 2.76, 0.5, 0.02, 'sine', 0, quando, opzioni);
    quando += 0.42 + caso() * 0.35 + quando * 0.05;
  }
}
