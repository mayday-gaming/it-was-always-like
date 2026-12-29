/* Il giocatore: dove si trova e dove guarda. */

import { limita } from '../nucleo/matematica.js';

export const ALTEZZA_OCCHI = 1.62;
const INCLINAZIONE_MASSIMA = 1.35;

export const giocatore = { x: 0, z: 3.75, yaw: 0, pitch: 0, altezza: ALTEZZA_OCCHI };

export function giraLoSguardo(dx, dy) {
  giocatore.yaw -= dx;
  giocatore.pitch = limita(giocatore.pitch - dy, -INCLINAZIONE_MASSIMA, INCLINAZIONE_MASSIMA);
}
