/* Cosa c'è a portata di mano e cosa succede se lo si usa. */

import { MEZZA_PROFONDITA } from '../arredi/misure.js';
import { effetti } from '../audio/effetti.js';
import { soffio } from '../audio/sintesi.js';
import { testi } from '../lingue/lingua.js';
import { caso } from '../nucleo/matematica.js';
import { stanza } from '../stanza/corrente.js';
import { bottoneAzione, messaggi } from '../ui/hud.js';
import { giocatore } from './giocatore.js';
import { macchina } from './macchina.js';
import { partita } from './partita.js';
import { AVANTI, INDIETRO, ULTIMA_REALTA } from './regole.js';

const SEDIA = 2;
const NULLA = 0;

const DISTANZA_PORTA = 1.35;
const POSTO_LIBERO = { x: -0.93, z: -1.3 };

let vicino = NULLA;
/* 0: nessun dubbio; 1: alla prima pressione chiederà «Sei sicuro?»; 2: l'ha chiesto */
let dubbio = 0;

export const vicinoAUnaPorta = () => vicino === AVANTI || vicino === INDIETRO;
export const qualcosaDaUsare = () => vicino !== NULLA;

export function azzeraInterazione(livello) {
  dubbio = livello >= 3 && livello < ULTIMA_REALTA && caso() < 0.4 ? 1 : 0;
  bottoneAzione.scrivi(testi.azioni.apri);
}

export function dimenticaVicino() {
  vicino = NULLA;
  bottoneAzione.nascondi();
}

function cercaPorta() {
  const { x, z, yaw } = giocatore;
  if (Math.abs(x) >= 0.85) return NULLA;
  let porta = NULLA;
  if (z < -MEZZA_PROFONDITA + DISTANZA_PORTA && !stanza.senzaUscita) porta = AVANTI;
  else if (z > MEZZA_PROFONDITA - DISTANZA_PORTA) porta = INDIETRO;
  return Math.cos(yaw) * porta < 0.35 ? NULLA : porta;
}

function cercaSedia() {
  const dx = POSTO_LIBERO.x - giocatore.x;
  const dz = POSTO_LIBERO.z - giocatore.z;
  const distanza = Math.hypot(dx, dz);
  const laGuarda = (-Math.sin(giocatore.yaw) * dx - Math.cos(giocatore.yaw) * dz) / distanza > 0.25;
  return distanza < DISTANZA_PORTA && laGuarda ? SEDIA : NULLA;
}

export function cercaQualcosaDaUsare() {
  const ultima = partita.livello >= ULTIMA_REALTA;
  vicino = cercaPorta() || (ultima ? cercaSedia() : NULLA);
  if (ultima) bottoneAzione.scrivi(vicino === SEDIA ? testi.azioni.siediti : testi.azioni.apri);
  bottoneAzione.mostra(vicino !== NULLA);
  if (vicino === NULLA && dubbio === 2) {
    dubbio = 1;
    bottoneAzione.scrivi(testi.azioni.apri);
  }
}

export function usa(cosa = vicino) {
  if (cosa === NULLA || !macchina.in('esplora')) return;
  if (cosa === SEDIA) {
    macchina.vai('tavola');
    return;
  }
  if (dubbio === 1) {
    dubbio = 2;
    bottoneAzione.scrivi(testi.azioni.sicuro);
    effetti.sussurro(testi.azioni.sicuroSussurrato);
    return;
  }
  if (partita.livello >= ULTIMA_REALTA && cosa === INDIETRO) {
    soffio(300, 0.1, 0.5);
    messaggi.mostra(testi.azioni.chiusa);
    return;
  }
  macchina.vai('uscita', { verso: cosa });
}
