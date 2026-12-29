/* La pendola e i battiti: il tempo che passa nella stanza. */

import { colonnaSonora } from '../audio/colonna-sonora.js';
import { effetti } from '../audio/effetti.js';
import { PI } from '../nucleo/matematica.js';
import { stanza } from '../stanza/corrente.js';
import { vicinoAUnaPorta } from './interazione.js';
import { ULTIMA_REALTA } from './regole.js';
import { spavento } from './spavento.js';

const PARTENZA = 8 * 3600 + 17 * 60;

let trascorso = 0;
let ticchettio = 0;
let alto = 0;
let attesaBattito = 0;

export function azzeraOrologio() {
  trascorso = 0;
}

export function muoviLancette(dt) {
  if (!stanza.tempoFermo) {
    trascorso += dt * stanza.versoOrologio;
    stanza.pendolo.rotation.z = Math.sin(trascorso * PI) * 0.085;
  }
  const secondi = PARTENZA + trascorso;
  const normale = stanza.versoOrologio === 1;
  stanza.lancettaSecondi.rotation.z = (-(normale ? Math.floor(secondi) : secondi) * PI) / 30;
  stanza.lancettaMinuti.rotation.z = ((-secondi * PI) / 1800) * (normale ? 1 : 20);
  stanza.lancettaOre.rotation.z = (-secondi * PI) / 21600;
}

export function ticchetta(dt) {
  ticchettio += dt;
  if (ticchettio <= 1) return;
  ticchettio = 0;
  alto ^= 1;
  if (!colonnaSonora.muta) effetti.ticchettio(alto);
}

/** Il cuore: più veloce con le realtà, più forte davanti alle porte. */
export function batti(dt, livello) {
  const allaPorta = vicinoAUnaPorta();
  if (livello >= ULTIMA_REALTA || !(livello >= 4 || (allaPorta && livello >= 1))) return;
  attesaBattito -= dt;
  if (attesaBattito >= 0) return;
  attesaBattito = (1.15 - livello * 0.055 - (allaPorta ? 0.12 : 0)) * (1 - 0.35 * spavento.paura);
  effetti.battito(allaPorta ? 0.95 : 0.3 + livello * 0.05);
}
