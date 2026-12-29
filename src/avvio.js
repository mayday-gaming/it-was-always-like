/* Punto d'ingresso: controlla che il 3D ci sia, poi carica il gioco. */

const avviso = (testo) => (document.getElementById('start').textContent = testo);

if (!window.THREE) avviso('Motore 3D non caricato: ricarica la pagina');
else
  import('./app.js').catch((errore) => {
    avviso(
      webglDisponibile()
        ? 'Qualcosa è andato storto: ricarica la pagina'
        : 'Il 3D non è disponibile su questo dispositivo',
    );
    throw errore;
  });

function webglDisponibile() {
  const canvas = document.createElement('canvas');
  return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
}
