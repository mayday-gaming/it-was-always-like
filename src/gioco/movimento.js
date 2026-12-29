/* Passi, collisioni e camera all'altezza degli occhi. */

import { MEZZA_LARGHEZZA, MEZZA_PROFONDITA } from '../arredi/misure.js';
import { effetti } from '../audio/effetti.js';
import { camera, campoVisivo } from '../grafica/renderer.js';
import { motoRidotto } from '../nucleo/dom.js';
import { limita } from '../nucleo/matematica.js';
import { stanza } from '../stanza/corrente.js';
import { ALTEZZA_OCCHI, giocatore } from './giocatore.js';
import { secondiFermo } from './sguardo.js';

const VELOCITA = 2.15;
const VELOCITA_SVELTA = 3.1;
const LUNGHEZZA_PASSO = 0.72;

let dondolio = 0;
let stradaDalPasso = 0;

export function tornaAllIngresso() {
  Object.assign(giocatore, { x: 0, z: 3.75, yaw: 0, pitch: 0, altezza: ALTEZZA_OCCHI });
  dondolio = 0;
}

/** `x` e `y` vanno da -1 a 1; y negativa è in avanti. */
export function cammina(dt, { x, y, svelto }) {
  const lunghezza = Math.hypot(x, y);
  if (lunghezza > 1) {
    x /= lunghezza;
    y /= lunghezza;
  }
  const passo = (svelto ? VELOCITA_SVELTA : VELOCITA) * dt;
  const seno = Math.sin(giocatore.yaw);
  const coseno = Math.cos(giocatore.yaw);
  const primaX = giocatore.x;
  const primaZ = giocatore.z;
  const nuovaX = limita(primaX + (x * coseno + y * seno) * passo, -MEZZA_LARGHEZZA + 0.32, MEZZA_LARGHEZZA - 0.32);
  const nuovaZ = limita(primaZ + (y * coseno - x * seno) * passo, -MEZZA_PROFONDITA + 0.4, MEZZA_PROFONDITA - 0.4);
  /* un asse alla volta: così si scivola lungo i mobili invece di bloccarsi */
  if (!stanza.urta(nuovaX, giocatore.z)) giocatore.x = nuovaX;
  if (!stanza.urta(giocatore.x, nuovaZ)) giocatore.z = nuovaZ;

  const strada = Math.hypot(giocatore.x - primaX, giocatore.z - primaZ);
  dondolio += strada * 4.6;
  stradaDalPasso += strada;
  if (stradaDalPasso > LUNGHEZZA_PASSO) {
    stradaDalPasso = 0;
    effetti.passo();
  }
}

export function mettiCameraNegliOcchi() {
  const oscillazione = motoRidotto ? 0 : Math.sin(dondolio) * 0.022;
  camera.position.set(giocatore.x, giocatore.altezza + oscillazione, giocatore.z);
  camera.rotation.set(giocatore.pitch, giocatore.yaw, 0);
}

/** Se resti fermo la vista si stringe piano, e si riapre appena ti muovi. */
export function stringiLaVista(dt) {
  if (motoRidotto) return;
  const voluto = campoVisivo - Math.min(9, Math.max(0, secondiFermo - 2) * 0.9);
  if (Math.abs(voluto - camera.fov) <= 0.02) return;
  camera.fov += (voluto - camera.fov) * Math.min(1, dt * (voluto > camera.fov ? 5 : 1.2));
  camera.updateProjectionMatrix();
}
