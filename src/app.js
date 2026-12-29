/* Composizione: collega i moduli, prepara la prima stanza e avvia il ciclo. */

import { catalogo } from './anomalie/catalogo.js';
import { colonnaSonora } from './audio/colonna-sonora.js';
import { avviaCiclo } from './gioco/ciclo.js';
import { esplora } from './gioco/fasi/esplora.js';
import { fine } from './gioco/fasi/fine.js';
import { pausa } from './gioco/fasi/pausa.js';
import { tavola } from './gioco/fasi/tavola.js';
import { titolo } from './gioco/fasi/titolo.js';
import { uscita } from './gioco/fasi/uscita.js';
import { azzeraInterazione } from './gioco/interazione.js';
import { macchina } from './gioco/macchina.js';
import { azzeraOrologio } from './gioco/orologio.js';
import { entraNellaStanza } from './gioco/scelta.js';
import { azzeraSguardo } from './gioco/sguardo.js';
import { azzeraVoce } from './gioco/voce.js';
import { preparaRecupero } from './grafica/recupero.js';
import { archivio } from './nucleo/archivio.js';
import { eventi } from './nucleo/eventi.js';
import { quandoPronto, ripristina } from './ripristino.js';
import { stanza } from './stanza/corrente.js';
import { preparaComandi } from './ui/comandi.js';
import { stendiGrana, stringiVignetta } from './ui/hud.js';
import { preparaPuntatore } from './ui/puntatore.js';
import { invitaAEntrare, preparaSchermate } from './ui/schermate.js';

import './diagnostica.js';

const FONT = ["20px 'Special Elite'", "20px 'Homemade Apple'", '20px Oranienbaum'];
const ATTESA_MASSIMA_FONT = 2500;

macchina
  .registra('titolo', titolo)
  .registra('esplora', esplora)
  .registra('uscita', uscita)
  .registra('tavola', tavola)
  .registra('pausa', pausa)
  .registra('fine', fine);

eventi.su('stanza:aperta', (livello) => {
  azzeraOrologio();
  azzeraVoce();
  azzeraSguardo();
  azzeraInterazione(livello);
  colonnaSonora.rinfresca();
  stringiVignetta(livello);
});

archivio.tieniSolo(catalogo.esiste);
preparaPuntatore();
preparaComandi();
preparaSchermate();
stendiGrana();

/* i font finiscono dentro le texture: meglio aspettarli, ma non per sempre */
const fontPronti = Promise.all(FONT.map((font) => document.fonts.load(font, 'è'))).catch(() => {});
await Promise.race([fontPronti, new Promise((ok) => setTimeout(ok, ATTESA_MASSIMA_FONT))]);

/** La stanza che gira dietro al titolo. Chi ha già finito il gioco trova qualcuno a tavola. */
function stanzaDelTitolo() {
  entraNellaStanza(null);
  if (archivio.vittorie) catalogo.applica('lei-a-tavola', stanza);
}

preparaRecupero();

/* si cambia lingua solo dal titolo: le scritte sulle pareti vanno ridipinte */
eventi.su('lingua', stanzaDelTitolo);

quandoPronto((dati) => {
  macchina.vai('titolo');
  stanzaDelTitolo();
  invitaAEntrare();
  ripristina(dati);
  avviaCiclo();
});
