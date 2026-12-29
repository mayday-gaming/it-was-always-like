/* La camminata, calcolata: il piede d'appoggio resta a terra e il resto del corpo gli va dietro. */

import { PI } from '../nucleo/matematica.js';
import { ossoLaterale } from './scheletro.js';

const COSCIA = 0.41;
const POLPACCIO = 0.41;
const APERTURA = 0.44;

/** Aggiunge alla posa di riposo il passo descritto da `andatura`. */
export function muoviIlPasso(ossa, { fase, ampiezza, avanti, lato }) {
  if (ampiezza < 0.004) return;
  const forza = Math.min(1, ampiezza);
  let appoggio = -Infinity;
  for (const s of [-1, 1]) {
    const f = fase + (s < 0 ? PI : 0);
    const oscilla = Math.sin(f) * forza;
    /* in volo il ginocchio si piega, in appoggio cede appena */
    const inVolo = Math.max(0, Math.cos(f) * Math.sign(avanti || 1));
    const coscia = -APERTURA * oscilla * avanti - 0.12 * forza * inVolo;
    const ginocchio = forza * (0.09 + 0.95 * Math.pow(inVolo, 1.4));
    const stacco = 0.32 * forza * Math.max(0, -Math.sin(f) * avanti) ** 2;

    ossa[ossoLaterale('coscia', s)].rotation.x += coscia;
    ossa[ossoLaterale('coscia', s)].rotation.z += 0.24 * oscilla * lato;
    ossa[ossoLaterale('ginocchio', s)].rotation.x += ginocchio;
    ossa[ossoLaterale('caviglia', s)].rotation.x += -(coscia + ginocchio) * 0.85 + stacco;
    appoggio = Math.max(appoggio, COSCIA * Math.cos(coscia) + POLPACCIO * Math.cos(coscia + ginocchio));

    /* le braccia vanno al contrario delle gambe, il gomito si chiude quando il braccio è avanti */
    const braccio = 0.36 * oscilla * avanti;
    ossa[ossoLaterale('spalla', s)].rotation.x += braccio;
    ossa[ossoLaterale('gomito', s)].rotation.x += -forza * 0.2 - Math.max(0, -braccio) * 0.9;
  }
  const { bacino, busto, petto } = ossa;
  const onda = Math.sin(fase) * forza;
  bacino.position.y += appoggio - COSCIA - POLPACCIO;
  bacino.position.x += 0.014 * Math.cos(fase) * forza;
  bacino.rotation.y += -0.09 * onda * avanti;
  bacino.rotation.z += 0.025 * Math.cos(fase) * forza;
  busto.rotation.y += 0.08 * onda * avanti;
  busto.rotation.z += -0.03 * Math.cos(fase) * forza;
  busto.rotation.x += 0.045 * forza * avanti;
  petto.rotation.y += 0.09 * onda * avanti;
}
