/* Punto d'ingresso: sceglie la lingua, controlla che il 3D ci sia, poi carica il gioco. */

import { testi, traduciPagina } from './lingue/lingua.js';

const avviso = (testo) => (document.getElementById('start').textContent = testo);

traduciPagina();
if (!window.THREE) avviso(testi.pagina.senzaMotore);
else
  import('./app.js').catch((errore) => {
    avviso(webglDisponibile() ? testi.pagina.guasto : testi.pagina.senza3D);
    throw errore;
  });

function webglDisponibile() {
  const canvas = document.createElement('canvas');
  return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
}
