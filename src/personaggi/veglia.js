/* Lei si muove solo quando non la guardi, e non lascia mai il suo posto. */

import { giocatore } from '../gioco/giocatore.js';
import { aggiornaOmbre, camera } from '../grafica/renderer.js';
import { THREE } from '../grafica/three.js';

const SGUARDO_DISTOLTO = 0.7;

const proiezione = new THREE.Vector3();

function inVista(personaggio) {
  personaggio.testa.getWorldPosition(proiezione);
  proiezione.project(camera);
  return proiezione.z < 1 && Math.abs(proiezione.x) < 1.15 && Math.abs(proiezione.y) < 1.25;
}

/** Chiama `reagisci(volte)` ogni volta che, dopo averla guardata, distogli lo sguardo abbastanza a lungo. */
export function quandoDistogli(stanza, personaggio, reagisci) {
  let nonVista = 0;
  let volte = 0;
  let guardata = false;
  stanza.animazioni.push((dt) => {
    if (!personaggio.visible) return;
    if (inVista(personaggio)) {
      guardata = true;
      nonVista = 0;
      return;
    }
    nonVista += dt;
    if (!guardata || nonVista <= SGUARDO_DISTOLTO) return;
    guardata = false;
    reagisci(++volte);
  });
}

/** Ti segue con gli occhi; se distogli lo sguardo gira la testa, e dalla seconda volta cambia faccia. */
export function veglia(stanza, lei, { gira = false, calma = false } = {}) {
  quandoDistogli(stanza, lei, (volte) => {
    const terribile = volte >= 2 && !calma;
    if (gira) lei.rotation.y = Math.atan2(giocatore.x - lei.position.x, giocatore.z - lei.position.z);
    if (terribile) lei.volto('urlo');
    lei.gira(camera.position, terribile ? 0.38 : 0.1);
    aggiornaOmbre();
  });
  stanza.animazioni.push(() => {
    if (lei.visible) lei.guarda(camera.position);
  });
}
