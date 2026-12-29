/* Composizione della stanza: ogni arredo sa montarsi da solo. L'ordine conta solo dove uno poggia su un altro. */

import { montaArmadio } from '../arredi/armadio.js';
import { montaAttaccapanni } from '../arredi/attaccapanni.js';
import { montaAvviso } from '../arredi/avviso.js';
import { montaCalendario } from '../arredi/calendario.js';
import { montaCornice } from '../arredi/cornice.js';
import { montaDivano } from '../arredi/divano.js';
import { montaFinestra } from '../arredi/finestra.js';
import { montaLampadario } from '../arredi/lampadario.js';
import { montaLibreria } from '../arredi/libreria.js';
import { montaPareti } from '../arredi/pareti.js';
import { montaPavimento } from '../arredi/pavimento.js';
import { montaPendola } from '../arredi/pendola.js';
import { montaPorte } from '../arredi/porta.js';
import { montaQuadretti } from '../arredi/quadretti.js';
import { montaSedie } from '../arredi/sedia.js';
import { montaSoffitto } from '../arredi/soffitto.js';
import { montaTappeto } from '../arredi/tappeto.js';
import { montaTavolo } from '../arredi/tavolo.js';
import { montaTelefono } from '../arredi/telefono.js';
import { montaTelevisore } from '../arredi/televisore.js';
import { montaValigia } from '../arredi/valigia.js';
import { montaRiflesso } from '../personaggi/riflesso.js';

const ARREDI = [
  montaPavimento,
  montaSoffitto,
  montaLampadario,
  montaPareti,
  montaPorte,
  montaQuadretti,
  montaPendola,
  montaCalendario,
  montaAvviso,
  montaAttaccapanni,
  montaFinestra,
  montaTelevisore,
  montaLibreria,
  montaDivano,
  montaCornice,
  montaArmadio,
  montaValigia,
  montaTelefono,
  montaTappeto,
  montaTavolo,
  montaSedie,
  montaRiflesso,
];

export function arreda(stanza) {
  for (const monta of ARREDI) monta(stanza);
}
