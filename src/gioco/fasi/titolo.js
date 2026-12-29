/* Schermata iniziale: la stanza gira piano dietro al titolo. */

import { camera } from '../../grafica/renderer.js';
import { motoRidotto } from '../../nucleo/dom.js';

export const titolo = {
  aggiorna(_dt, adesso) {
    const angolo = motoRidotto ? 0 : (adesso / 1000) * 0.16;
    camera.position.set(0.5 + Math.sin(angolo) * 0.35, 1.5, 3.6);
    camera.rotation.set(-0.2, 0.1 + Math.sin(angolo) * 0.22, 0);
  },
};
