/* Il ciclo principale: un fotogramma dall'inizio alla fine. */

import { colonnaSonora } from '../audio/colonna-sonora.js';
import { seguiLampadario } from '../grafica/luci.js';
import { camera, renderer, scena } from '../grafica/renderer.js';
import { specchio } from '../grafica/specchio.js';
import { aggiornaRiflesso } from '../personaggi/riflesso.js';
import { stanza } from '../stanza/corrente.js';
import { dissolvenza, messaggi } from '../ui/hud.js';
import { aggiornaAndatura } from './andatura.js';
import { vicinoAUnaPorta } from './interazione.js';
import { macchina } from './macchina.js';
import { mettiCameraNegliOcchi, stringiLaVista } from './movimento.js';
import { batti, muoviLancette, ticchetta } from './orologio.js';
import { partita } from './partita.js';
import { aggiornaSpavento } from './spavento.js';

const PASSO_MASSIMO = 0.05;

let ultimo = 0;

function fotogramma(adesso) {
  requestAnimationFrame(fotogramma);
  const dt = Math.min(PASSO_MASSIMO, (adesso - ultimo) / 1000 || 0);
  ultimo = adesso;

  macchina.aggiorna(dt, adesso);
  if (!macchina.in('titolo', 'pausa')) {
    aggiornaAndatura(dt);
    aggiornaSpavento(dt);
  }
  if (!macchina.in('titolo')) mettiCameraNegliOcchi(dt);
  if (!macchina.in('pausa')) animaLaStanza(dt);

  dissolvenza.aggiorna(dt);
  messaggi.aggiorna(dt);
  if (macchina.in('esplora')) stringiLaVista(dt);

  camera.updateMatrixWorld();
  specchio(stanza);
  renderer.render(scena, camera);
}

function animaLaStanza(dt) {
  camera.updateMatrixWorld();
  muoviLancette(dt);
  if (macchina.in('esplora', 'tavola')) colonnaSonora.aggiorna(dt, partita.livello, vicinoAUnaPorta());
  if (macchina.in('esplora')) {
    ticchetta(dt);
    batti(dt, partita.livello);
    stanza.anima(dt);
  }
  aggiornaRiflesso(stanza, macchina.in('esplora', 'uscita'), dt);
  stanza.respira(dt);
  seguiLampadario(stanza);
}

export const avviaCiclo = () => requestAnimationFrame(fotogramma);
