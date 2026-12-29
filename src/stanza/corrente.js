/* La stanza in cui ci si trova adesso, e come si passa alla successiva. */

import { catalogo } from '../anomalie/catalogo.js';
import { ULTIMA_REALTA } from '../gioco/regole.js';
import { luciNormali, seguiLampadario } from '../grafica/luci.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { arreda } from './arreda.js';
import { Stanza } from './stanza.js';
import { preparaUltimaRealta } from './ultima-realta.js';

export let stanza = null;

/** Smonta la stanza attuale e ne apre una nuova; `anomalia` è il numero in catalogo, o null. */
export function apriStanza(livello, anomalia) {
  stanza?.smonta();
  stanza = new Stanza(livello);
  camera.updateMatrixWorld();
  luciNormali(livello);
  arreda(stanza);
  stanza.stringi();
  if (anomalia !== null) catalogo.applica(anomalia, stanza);
  if (livello >= ULTIMA_REALTA) preparaUltimaRealta(stanza);
  seguiLampadario(stanza);
  aggiornaOmbre();
  return stanza;
}
