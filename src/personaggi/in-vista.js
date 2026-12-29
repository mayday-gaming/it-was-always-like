/* Dice se la testa di un personaggio è dentro l'inquadratura del giocatore. */

import { camera } from '../grafica/renderer.js';
import { THREE } from '../grafica/three.js';

const proiezione = new THREE.Vector3();

export function inVista(personaggio) {
  personaggio.testa.getWorldPosition(proiezione);
  proiezione.project(camera);
  return proiezione.z < 1 && Math.abs(proiezione.x) < 1.15 && Math.abs(proiezione.y) < 1.25;
}
