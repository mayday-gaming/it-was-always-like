/* Il giocatore visto nello specchio: l'uomo che è uscito quella sera, in giacca e senza cappotto.
   Esiste solo nel riflesso. */

import { andatura } from '../gioco/andatura.js';
import { nelloSpecchio } from '../gioco/davanti-allo-specchio.js';
import { giocatore } from '../gioco/giocatore.js';
import { macchina } from '../gioco/macchina.js';
import { spavento } from '../gioco/spavento.js';
import { SOLO_SPECCHIO } from '../grafica/specchio.js';
import { deltaAngolo, limita, PI } from '../nucleo/matematica.js';
import { muoviIlPasso } from './cammino.js';
import { figura } from './figura.js';
import { gesticola } from './gesti.js';
import { ossoLaterale } from './scheletro.js';
import { daiVita, Molla } from './vita.js';

const ALTEZZA_RELATIVA = 0.96;
const TORSIONE_COLLO = 0.7;

export function montaRiflesso(stanza) {
  const riflesso = (stanza.riflesso = figura(stanza.gruppo, 0, 0, 0, ALTEZZA_RELATIVA));
  riflesso.visible = false;
  riflesso.traverse((o) => {
    o.layers.set(SOLO_SPECCHIO);
    o.castShadow = false;
  });
  const gesti = gesticola(riflesso);
  muoviComeIlGiocatore(stanza, riflesso, (dt) => {
    const fermo = andatura.ampiezza < 0.12 && spavento.paura < 0.3;
    gesti(dt, fermo && macchina.in('esplora') && nelloSpecchio(giocatore));
  });
}

/** Cammina quando cammini, e quando ti giri la testa parte prima dei piedi. */
export function muoviComeIlGiocatore(stanza, sosia, poi = null) {
  const corpo = new Molla(giocatore.yaw);
  daiVita(stanza, sosia, {
    inPiedi: true,
    poi(dt) {
      muoviIlPasso(sosia.ossa, andatura);
      siSpaventa(sosia);
      poi?.(dt);
    },
  });
  sosia.prontezza = 16;
  sosia.segui = (dt) => {
    const prontezza = 5 + andatura.ampiezza * 9;
    let yaw = corpo.verso(corpo.valore + deltaAngolo(corpo.valore, giocatore.yaw), prontezza, dt);
    const torsione = deltaAngolo(yaw, giocatore.yaw);
    if (Math.abs(torsione) > TORSIONE_COLLO) {
      yaw = giocatore.yaw - Math.sign(torsione) * TORSIONE_COLLO;
      corpo.valore = yaw;
    }
    sosia.position.set(giocatore.x, 0, giocatore.z);
    sosia.rotation.y = yaw + PI;
    sosia.mira.yaw = deltaAngolo(yaw, giocatore.yaw);
    sosia.mira.pitch = -giocatore.pitch * 0.8;
  };
}

/** Spalle su, busto indietro, mani che si alzano, occhi spalancati. */
function siSpaventa({ ossa, testa, occhi }) {
  const { colpo, paura } = spavento;
  if (!paura) return;
  const teso = limita(colpo, -0.3, 1.4) + 0.35 * paura;
  ossa.busto.rotation.x -= 0.16 * teso;
  ossa.petto.rotation.x += 0.05 * teso;
  testa.rotation.x += 0.08 * teso;
  for (const s of [-1, 1]) {
    ossa[ossoLaterale('spalla', s)].position.y += 0.024 * teso;
    ossa[ossoLaterale('spalla', s)].rotation.z += s * 0.16 * teso;
    ossa[ossoLaterale('spalla', s)].rotation.x -= 0.22 * teso;
    ossa[ossoLaterale('gomito', s)].rotation.x -= 0.75 * teso;
  }
  for (const o of occhi) o.up.rotation.x -= 0.24 * Math.min(1, paura * 1.4);
}

export function aggiornaRiflesso({ riflesso }, visibile, dt) {
  riflesso.visible = visibile;
  if (visibile) riflesso.segui(dt);
}
