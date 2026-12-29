/* Si attraversa una porta: apertura, buio, commento della voce, stanza successiva. */

import { MEZZA_PROFONDITA } from '../../arredi/misure.js';
import { effetti } from '../../audio/effetti.js';
import { aggiornaOmbre } from '../../grafica/renderer.js';
import { deltaAngolo, limita, morbido, PI } from '../../nucleo/matematica.js';
import { stanza } from '../../stanza/corrente.js';
import { chiedi } from '../../ui/domanda.js';
import { bottoneAzione, dissolvenza, voceNelBuio } from '../../ui/hud.js';
import { giocatore } from '../giocatore.js';
import { macchina } from '../macchina.js';
import { partita } from '../partita.js';
import { AVANTI, ULTIMA_REALTA } from '../regole.js';
import { risolviScelta, sceltaGiusta } from '../scelta.js';
import { sussulta } from '../spavento.js';
import { commentaScelta, parlaNelBuio } from '../voce.js';

const ANTA_APERTA = 1.75;
const INIZIO_BUIO = 0.75;
const INIZIO_COMMENTO = 1.55;
const DURATA_FRASE = 3.6;

let uscita_ = null;

export const uscita = {
  entra({ verso }) {
    const porta = verso === AVANTI ? stanza.portaFondo : stanza.portaIngresso;
    uscita_ = {
      verso,
      porta,
      tempo: 0,
      fine: null,
      partenza: { ...giocatore },
      antaDaPrima: porta.anta.rotation.y,
    };
    /* torna indietro sapendo cos'ha visto */
    if (verso !== AVANTI && sceltaGiusta(verso)) sussulta(0.32);
    effetti.apriPorta();
    bottoneAzione.nascondi();
  },

  aggiorna(dt) {
    uscita_.tempo += dt;
    attraversa(dt);
    if (uscita_.tempo > INIZIO_BUIO) dissolvenza.chiudi();
    aggiornaOmbre();
    if (uscita_.tempo > INIZIO_COMMENTO && uscita_.fine === null) commenta();
    if (uscita_.fine === null) return;
    if (uscita_.tempo > uscita_.fine - 0.7) voceNelBuio.taci();
    if (uscita_.tempo >= uscita_.fine) concludi();
  },
};

function attraversa(dt) {
  const { tempo, verso, porta, partenza, antaDaPrima } = uscita_;
  const apertura = morbido(limita(tempo / 0.7, 0, 1));
  const cammino = morbido(limita((tempo - 0.35) / 1, 0, 1));
  const direzione = verso === AVANTI ? 0 : PI;
  porta.anta.rotation.y = antaDaPrima + (ANTA_APERTA - antaDaPrima) * apertura;
  giocatore.yaw = partenza.yaw + deltaAngolo(partenza.yaw, direzione) * apertura;
  giocatore.pitch *= 1 - dt * 4;
  giocatore.x = partenza.x * (1 - Math.min(1, cammino * 1.6));
  giocatore.z = partenza.z + (-verso * (MEZZA_PROFONDITA + 0.35) - partenza.z) * cammino;
}

function commenta() {
  const { frase, domanda } = commentaScelta(sceltaGiusta(uscita_.verso), partita.livello);
  if (domanda) {
    uscita_.fine = Infinity;
    chiedi(domanda, () => {
      uscita_.fine = uscita_.tempo + DURATA_FRASE - 0.2;
    });
    return;
  }
  uscita_.fine = uscita_.tempo + (frase ? DURATA_FRASE : 0);
  if (frase) parlaNelBuio(frase);
}

function concludi() {
  effetti.chiudiPorta();
  if (partita.livello >= ULTIMA_REALTA) {
    macchina.vai('fine', { finale: 'esce' });
    return;
  }
  macchina.vai('esplora', { messaggio: risolviScelta(uscita_.verso) });
}
