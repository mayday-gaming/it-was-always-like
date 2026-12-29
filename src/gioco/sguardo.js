/* Osserva cosa guardi davvero, quante volte e da quanto sei fermo: su questo la voce non mente. */

import { camera } from '../grafica/renderer.js';
import { THREE } from '../grafica/three.js';
import { testi } from '../lingue/lingua.js';
import { caso } from '../nucleo/matematica.js';
import { giocatore } from './giocatore.js';

/* cosa guardi davvero, e quante volte: queste frasi sono vere */
const BERSAGLI = [
  ['orologio', -1.65, 1.8, -4.45],
  ['calendario', 1.6, 1.75, -4.47],
  ['avviso', -1.5, 1.62, 4.47],
  ['quadro', 2.97, 1.83, 0.15],
  ['finestra', -2.97, 1.7, -0.6],
  ['armadio', 2.4, 1.3, -3.1],
  ['cappotto', 1.9, 1.2, 4.2],
  ['televisore', -2.6, 0.87, -3.1],
  ['valigia', 2.7, 2.42, -3.4],
  ['telefono', 2.76, 0.85, 2.6],
  ['tavolo', -0.93, 0.76, -0.3],
  ['sposi', 2.97, 1.72, -1.02],
  ['specchio', 2.42, 1.5, -2.735],
].map(([id, x, y, z]) => ({ id, p: new THREE.Vector3(x, y, z) }));

export let secondiFermo = 0,
  voltate = 0,
  eraVoltato = false,
  ultimaX = 0,
  ultimaZ = 0,
  ultimoYaw = 0,
  secondiNellaStanza = 0;

const direzione = new THREE.Vector3(),
  versoOggetto = new THREE.Vector3();

export function azzeraSguardo() {
  BERSAGLI.forEach((g) => {
    g.t = 0;
    g.v = 0;
    g.off = 9;
    g.fisso = 0;
  });
  secondiFermo = voltate = secondiNellaStanza = 0;
  eraVoltato = false;
}

export function osserva(dt) {
  secondiNellaStanza += dt;
  camera.getWorldDirection(direzione);
  for (const g of BERSAGLI) {
    versoOggetto.copy(g.p).sub(camera.position).normalize();
    if (versoOggetto.dot(direzione) > 0.93) {
      g.t += dt;
      if (g.off > 1.6 && g.t > 0.4) {
        g.v++;
        g.off = 0;
      } else if (g.off <= 1.6) g.off = 0;
    } else g.off += dt;
  }
  misuraFissita(dt);
  const b = Math.cos(giocatore.yaw) < -0.4;
  if (b && !eraVoltato) voltate++;
  eraVoltato = b;
  if (Math.hypot(giocatore.x - ultimaX, giocatore.z - ultimaZ) + Math.abs(giocatore.yaw - ultimoYaw) > 0.01)
    secondiFermo = 0;
  else secondiFermo += dt;
  ultimaX = giocatore.x;
  ultimaZ = giocatore.z;
  ultimoYaw = giocatore.yaw;
}

/** Conta solo l'oggetto più vicino al centro dello sguardo, e solo se è a portata d'occhio. */
function misuraFissita(dt) {
  let scelto = null;
  let migliore = 0.965;
  for (const g of BERSAGLI) {
    versoOggetto.copy(g.p).sub(camera.position);
    if (versoOggetto.length() > 3.6) continue;
    const quanto = versoOggetto.normalize().dot(direzione);
    if (quanto > migliore) [scelto, migliore] = [g, quanto];
  }
  for (const g of BERSAGLI) g.fisso = g === scelto ? g.fisso + dt : 0;
}

/** L'oggetto che stai fissando da almeno `secondi`. */
export const oggettoFissato = (secondi) => BERSAGLI.find((g) => g.fisso >= secondi)?.id;

export function osservazioneVera() {
  const { osservazioni: frasi, oggetti } = testi;
  const quante = (n) => frasi.numeri[Math.min(n, 10)];
  if (secondiFermo > 7) return frasi.fermo(Math.round(secondiFermo));
  const rivisto = BERSAGLI.slice().sort((a, b) => b.v - a.v)[0];
  if (rivisto.v >= 3) return frasi.guardato(oggetti[rivisto.id], quante(rivisto.v));
  if (voltate >= 3) return frasi.voltato(quante(voltate));
  const fissato = BERSAGLI.slice().sort((a, b) => b.t - a.t)[0];
  if (fissato.t > 6) return frasi.fissi(oggetti[fissato.id]);
  if (secondiNellaStanza > 45) return frasi.lento;
  return '';
}

export function cosaHaiSaltato() {
  const saltati = BERSAGLI.filter((g) => g.t < 0.25);
  if (!saltati.length) return testi.osservazioni.tutto;
  return testi.osservazioni.saltato(testi.oggetti[saltati[(caso() * saltati.length) | 0].id]);
}
