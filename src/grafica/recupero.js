/* Il telefono può togliere la scheda grafica al gioco, di solito quando si cambia app. Three.js al ritorno ricarica
   geometrie e texture dai canvas, ma non sa rifare ciò che il gioco disegna una volta sola: ritratti e ombre. */

import { rifaiIRitratti } from '../personaggi/ritratto.js';
import { aggiornaOmbre, tela } from './renderer.js';
import { ridipingiVuote } from './texture.js';

export function preparaRecupero() {
  tela.addEventListener('webglcontextrestored', () => {
    ridipingiVuote();
    rifaiIRitratti();
    aggiornaOmbre();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ridipingiVuote();
  });
}
