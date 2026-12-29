/* Lo spavento: qualcosa cambia di colpo mentre lo stai guardando, e il suono arriva nello stesso istante. */

import { effetti } from '../audio/effetti.js';
import { sussulta } from '../gioco/spavento.js';
import { camera } from '../grafica/renderer.js';
import { motoRidotto } from '../nucleo/dom.js';
import { caso } from '../nucleo/matematica.js';
import { inVista } from './in-vista.js';

const ATTESA = 0.45;
const DURATA = 0.55;
const AFFONDO = 0.05;

/**
 * Prepara uno scatto. Non succede niente finché non lo si arma; poi basta che la testa resti in vista per `attesa`
 * secondi. `cambia` fa la metamorfosi, `siVede` dice se il giocatore la sta vedendo davvero.
 */
export function preparaScatto(
  stanza,
  personaggio,
  { cambia = () => personaggio.volto('urlo'), siVede = () => inVista(personaggio), attesa = ATTESA } = {},
) {
  const { testa } = personaggio;
  const riposo = testa.position.clone();
  let armato = false;
  let vista = 0;
  let tempo = -1;

  stanza.animazioni.push((dt) => {
    if (tempo >= 0) {
      if (tempo >= DURATA) return;
      tempo += dt;
      trema(testa, riposo, Math.min(1, tempo / DURATA));
      return;
    }
    if (!armato) return;
    vista = siVede() ? vista + dt : 0;
    if (vista <= attesa) return;
    tempo = 0;
    cambia();
    effetti.spavento();
    sobbalza();
    sussulta(1);
  });

  return () => {
    armato = true;
  };
}

/** La testa affonda in avanti e trema, poi resta un poco più vicina. */
function trema(testa, riposo, k) {
  const forza = motoRidotto ? 0 : 1 - k;
  testa.position.set(
    riposo.x + (caso() - 0.5) * 0.022 * forza,
    riposo.y + (caso() - 0.5) * 0.016 * forza,
    riposo.z + AFFONDO * (0.35 + 0.65 * (1 - k)),
  );
}

/** La vista si stringe di colpo: `stringiLaVista` la riapre da sola. */
function sobbalza() {
  if (motoRidotto) return;
  camera.fov -= 10;
  camera.updateProjectionMatrix();
}
