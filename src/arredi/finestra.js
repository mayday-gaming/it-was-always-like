/* Finestra con infissi, tende e termosifone. */

import { gruppo, scatola } from '../grafica/forme.js';
import { materiale } from '../grafica/materiali.js';
import { daPrefabbricato } from '../grafica/prefabbricati.js';
import { cavedio } from './cavedio.js';
import { tende } from './tende.js';
import { termosifone } from './termosifone.js';

export function montaFinestra(stanza) {
  const w = (stanza.finestra = gruppo(stanza.pareteSinistra, 0.6, 0, 0));
  stanza.cavedio = cavedio(w);
  for (const [a, b, x, y] of [
    [1.36, 0.08, 0, 2.38],
    [1.44, 0.08, 0, 0.99],
    [0.08, 1.4, -0.65, 1.68],
    [0.08, 1.4, 0.65, 1.68],
    [0.05, 1.36, 0, 1.68],
    [1.24, 0.035, 0, 1.95],
  ])
    scatola(w, a, b, 0.07, x, y, 0.035, materiale(0xcfc6ae, 0.7), false);
  daPrefabbricato(w, 'tende', tende);
  daPrefabbricato(w, 'ghisa', termosifone);
}
