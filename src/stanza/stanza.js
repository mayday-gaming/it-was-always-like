/* La stanza di una realtà: contiene i suoi oggetti, le collisioni e tutto ciò che va aggiornato o liberato. */

import { scena } from '../grafica/renderer.js';
import { THREE } from '../grafica/three.js';

/** Ingombri a terra: [x minima, x massima, z minima, z massima]. */
const ingombri = () => ({
  tavolo: [-1.5, -0.35, -0.9, 0.3],
  televisore: [-3, -2.4, -3.75, -2.45],
  libreria: [-3, -2.6, 1.7, 3.1],
  divano: [2.05, 3, -0.85, 1.15],
  armadio: [2.35, 3, -3.9, -2.3],
  telefono: [2.55, 3, 2.3, 2.9],
  cappotto: [1.6, 2.2, 4, 4.5],
  sediaDiLei: [-1.2, -0.7, 0.45, 0.95],
  sediaLibera: [-1.2, -0.7, -1.55, -1.05],
});

export class Stanza {
  constructor(livello) {
    this.livello = livello;
    this.gruppo = new THREE.Group();
    this.solidi = ingombri();
    /* funzioni (dt) => void eseguite a ogni fotogramma mentre si esplora */
    this.animazioni = [];
    /* chi respira: va avanti sempre, tranne in pausa */
    this.vivi = [];
    /* riprese in diretta: devono andare anche quando si è seduti a tavola */
    this.riprese = [];
    /* render target da liberare con la stanza */
    this.bersagli = [];
    this.versoOrologio = 1;
    this.tempoFermo = false;
    this.senzaUscita = false;
    scena.add(this.gruppo);
  }

  /** A ogni realtà la stanza si stringe di pochissimo. */
  stringi() {
    const quanto = Math.min(this.livello, 8);
    this.scalaLarghezza = 1 - 0.009 * quanto;
    this.gruppo.scale.x = this.scalaLarghezza;
    this.gruppo.scale.y = 1 - 0.004 * quanto;
  }

  anima(dt) {
    for (const passo of this.animazioni) passo(dt);
  }

  respira(dt) {
    for (const vivo of this.vivi) vivo(dt);
  }

  urta(x, z, raggio = 0.24) {
    return Object.values(this.solidi).some(
      ([x0, x1, z0, z1]) => x > x0 - raggio && x < x1 + raggio && z > z0 - raggio && z < z1 + raggio,
    );
  }

  smonta() {
    this.bersagli.forEach((bersaglio) => bersaglio.dispose());
    scena.remove(this.gruppo);
    this.gruppo.traverse((o) => {
      if (o.isSkinnedMesh) o.skeleton.dispose();
      if (o.geometry && !o.geometry.userData.fisso) o.geometry.dispose();
    });
  }
}
