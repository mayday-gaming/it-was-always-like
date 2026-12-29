/* Le azioni che cambiano fase: nuova partita, pausa, ripresa. */

import { avviaAudio } from '../audio/motore.js';
import { archivio } from '../nucleo/archivio.js';
import { dissolvenza, messaggi, voceNelBuio } from '../ui/hud.js';
import { macchina } from './macchina.js';
import { entraNellaStanza, ricomincia } from './scelta.js';

export function nuovaPartita() {
  avviaAudio();
  ricomincia();
  voceNelBuio.taci();
  dissolvenza.nero();
  dissolvenza.apri();
  entraNellaStanza(null);
  macchina.vai('esplora');
  messaggi.mostra(benvenuto(), 6);
}

function benvenuto() {
  if (archivio.finali.includes('resta')) return 'Bentornato. La tua sedia è ancora calda.';
  if (archivio.vittorie) return 'Bentornato. Qui è tutto al suo posto. Guarda bene.';
  return 'Realtà 0. Qui è tutto al suo posto. Guarda bene.';
}

export function mettiInPausa() {
  if (macchina.in('esplora')) macchina.vai('pausa');
}

export function riprendi() {
  if (macchina.in('pausa')) macchina.vai('esplora');
}
