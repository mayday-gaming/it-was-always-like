/* Passi, collisioni e camera all'altezza degli occhi. */

import { MEZZA_LARGHEZZA, MEZZA_PROFONDITA } from '../arredi/misure.js';
import { camera, campoVisivo } from '../grafica/renderer.js';
import { motoRidotto } from '../nucleo/dom.js';
import { limita } from '../nucleo/matematica.js';
import { stanza } from '../stanza/corrente.js';
import { andatura, azzeraAndatura } from './andatura.js';
import { ALTEZZA_OCCHI, giocatore } from './giocatore.js';
import { secondiFermo } from './sguardo.js';
import { azzeraSpavento, spavento } from './spavento.js';

const VELOCITA = 2.15;
const VELOCITA_SVELTA = 3.1;
/* quanto in fretta si prende velocità e quanto in fretta ci si ferma */
const SPINTA = 9;
const FRENATA = 12;
/* la vista insegue lo sguardo di pochi centesimi: toglie gli scatti del dito e del mouse */
const INSEGUIMENTO = 38;

const velocita = { x: 0, z: 0 };
const vista = { yaw: 0, pitch: 0 };
let respiro = 0;

export function tornaAllIngresso() {
  Object.assign(giocatore, { x: 0, z: 3.75, yaw: 0, pitch: 0, altezza: ALTEZZA_OCCHI });
  Object.assign(vista, { yaw: 0, pitch: 0 });
  velocita.x = velocita.z = 0;
  azzeraAndatura();
  azzeraSpavento();
}

/** `x` e `y` vanno da -1 a 1; y negativa è in avanti. */
export function cammina(dt, { x, y, svelto }) {
  const lunghezza = Math.hypot(x, y);
  if (lunghezza > 1) {
    x /= lunghezza;
    y /= lunghezza;
  }
  const massima = svelto ? VELOCITA_SVELTA : VELOCITA;
  const seno = Math.sin(giocatore.yaw);
  const coseno = Math.cos(giocatore.yaw);
  const segui = 1 - Math.exp(-(lunghezza > 0.05 ? SPINTA : FRENATA) * dt);
  velocita.x += ((x * coseno + y * seno) * massima - velocita.x) * segui;
  velocita.z += ((y * coseno - x * seno) * massima - velocita.z) * segui;
  if (Math.hypot(velocita.x, velocita.z) < 0.01) velocita.x = velocita.z = 0;

  const nuovaX = limita(giocatore.x + velocita.x * dt, -MEZZA_LARGHEZZA + 0.32, MEZZA_LARGHEZZA - 0.32);
  const nuovaZ = limita(giocatore.z + velocita.z * dt, -MEZZA_PROFONDITA + 0.4, MEZZA_PROFONDITA - 0.4);
  /* un asse alla volta: così si scivola lungo i mobili invece di bloccarsi */
  if (stanza.urta(nuovaX, giocatore.z)) velocita.x = 0;
  else giocatore.x = nuovaX;
  if (stanza.urta(giocatore.x, nuovaZ)) velocita.z = 0;
  else giocatore.z = nuovaZ;
}

/** La testa segue il passo: scende a ogni appoggio, va appena di lato, e da fermi respira. */
export function mettiCameraNegliOcchi(dt) {
  const segui = 1 - Math.exp(-INSEGUIMENTO * dt);
  vista.yaw += (giocatore.yaw - vista.yaw) * segui;
  vista.pitch += (giocatore.pitch - vista.pitch) * segui;
  /* con la paura il fiato si fa corto e la mano trema */
  const { colpo, paura } = spavento;
  respiro += dt * (1.5 + 2.6 * paura);
  const { fase, ampiezza } = andatura;
  const passo = motoRidotto ? 0 : ampiezza;
  const su =
    -Math.cos(fase * 2) * 0.017 * passo +
    (motoRidotto ? 0 : Math.sin(respiro) * (0.0035 + 0.007 * paura) + colpo * 0.012);
  const lato = Math.sin(fase) * 0.012 * passo;
  const indietro = motoRidotto ? 0 : colpo * 0.075;
  const tremito = motoRidotto ? 0 : paura * 0.0016;
  camera.position.set(
    giocatore.x + Math.cos(vista.yaw) * lato + Math.sin(vista.yaw) * indietro,
    giocatore.altezza + su,
    giocatore.z - Math.sin(vista.yaw) * lato + Math.cos(vista.yaw) * indietro,
  );
  camera.rotation.set(
    vista.pitch - Math.cos(fase * 2) * 0.0016 * passo + indietro * 0.62 + Math.sin(respiro * 9.1) * tremito,
    vista.yaw + Math.sin(respiro * 7.3) * tremito,
    -Math.sin(fase) * 0.0035 * passo + indietro * 0.3,
  );
}

/** Se resti fermo la vista si stringe piano, e si riapre appena ti muovi. */
export function stringiLaVista(dt) {
  if (motoRidotto) return;
  const voluto = campoVisivo - Math.min(9, Math.max(0, secondiFermo - 2) * 0.9);
  if (Math.abs(voluto - camera.fov) <= 0.02) return;
  camera.fov += (voluto - camera.fov) * Math.min(1, dt * (voluto > camera.fov ? 5 : 1.2));
  camera.updateProjectionMatrix();
}
