/* Dov'è il vetro dell'armadio e cosa ci si vede da dove sei. */

import { giocatore } from './giocatore.js';

export const SPECCHIO = { x: 2.42, z: -2.735, mezzaLarghezza: 0.2 };

/** Vero se, da dove sei, il riflesso di quel punto cade dentro il vetro e nella tua inquadratura. */
export function nelloSpecchio({ x, z }) {
  const davanti = SPECCHIO.x - giocatore.x;
  const totale = davanti + (SPECCHIO.x - x);
  const sulVetro = giocatore.z + ((z - giocatore.z) * davanti) / totale;
  if (Math.abs(sulVetro - SPECCHIO.z) > SPECCHIO.mezzaLarghezza) return false;
  const angolo = Math.atan2(-davanti, -(sulVetro - giocatore.z));
  return Math.cos(angolo - giocatore.yaw) > 0.9;
}
