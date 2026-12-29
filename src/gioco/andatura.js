/* Il passo del giocatore: una sola fase, condivisa da camera, suono e figura nello specchio. */

import { effetti } from '../audio/effetti.js';
import { deltaAngolo, limita, PI } from '../nucleo/matematica.js';
import { giocatore } from './giocatore.js';

export const LUNGHEZZA_PASSO = 0.72;
const VELOCITA_PIENA = 2.15;
const SALTO = 0.5;

/** `fase` avanza di π a ogni passo; `ampiezza` va da 0 (fermo) a poco più di 1; `avanti` e `lato` dicono la direzione. */
export const andatura = { fase: 0, ampiezza: 0, avanti: 1, lato: 0, giro: 0 };

const prima = { x: 0, z: 0, yaw: 0 };

export function azzeraAndatura() {
  Object.assign(andatura, { fase: 0, ampiezza: 0, avanti: 1, lato: 0, giro: 0 });
  Object.assign(prima, { x: giocatore.x, z: giocatore.z, yaw: giocatore.yaw });
}

export function aggiornaAndatura(dt) {
  if (dt <= 0) return;
  const dx = giocatore.x - prima.x;
  const dz = giocatore.z - prima.z;
  const giro = deltaAngolo(prima.yaw, giocatore.yaw) / dt;
  Object.assign(prima, { x: giocatore.x, z: giocatore.z, yaw: giocatore.yaw });
  const strada = Math.hypot(dx, dz);
  /* spostato di peso in un'altra stanza: non è un passo */
  if (strada > SALTO) return;

  const segui = (k) => 1 - Math.exp(-k * dt);
  andatura.giro += (limita(giro, -4, 4) - andatura.giro) * segui(8);
  const suPosto = Math.min(0.28, Math.abs(andatura.giro) * 0.14);
  const velocita = strada / dt;
  const voluta = Math.max(suPosto, Math.min(1.25, velocita / VELOCITA_PIENA));
  andatura.ampiezza += (voluta - andatura.ampiezza) * segui(voluta > andatura.ampiezza ? 9 : 6);

  if (velocita > 0.15) {
    const seno = Math.sin(giocatore.yaw);
    const coseno = Math.cos(giocatore.yaw);
    andatura.avanti += ((-dx * seno - dz * coseno) / strada - andatura.avanti) * segui(10);
    andatura.lato += ((dx * coseno - dz * seno) / strada - andatura.lato) * segui(10);
  }
  const passi = Math.floor(andatura.fase / PI);
  andatura.fase += (strada / LUNGHEZZA_PASSO) * PI + (velocita < 0.15 ? suPosto * dt * 14 : 0);
  if (Math.floor(andatura.fase / PI) !== passi && velocita > 0.15) effetti.passo();
}
