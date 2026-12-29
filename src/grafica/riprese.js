/* Riprese in diretta della stanza su una superficie: televisore e quadro. */

import { giocatore } from '../gioco/giocatore.js';
import { limita, PI } from '../nucleo/matematica.js';
import { figura } from '../personaggi/figura.js';
import { muoviComeIlGiocatore } from '../personaggi/riflesso.js';
import { signora } from '../personaggi/signora.js';
import { daiVita } from '../personaggi/vita.js';
import { disegnaSu, scena } from './renderer.js';
import { THREE } from './three.js';

/** Livello visibile solo alle telecamere: le controfigure non si vedono nella stanza. */
const SOLO_RIPRESE = 1;
/** Pochi fotogrammi al secondo, come una telecamera di sorveglianza. */
const INTERVALLO = 0.16;

function soloPerLeTelecamere(personaggio) {
  personaggio.traverse((o) => {
    o.layers.set(SOLO_RIPRESE);
    o.castShadow = false;
  });
  return personaggio;
}

function creaControfigura(stanza, seduto) {
  const sosia = soloPerLeTelecamere(figura(stanza.gruppo, 0, 0, 0, 0.96, { seduto }));
  if (seduto) daiVita(stanza, sosia);
  else muoviComeIlGiocatore(stanza, sosia);
  return sosia;
}

function creaPresenza(stanza) {
  const presenza = signora(stanza.gruppo, 0, 0, 0);
  presenza.scale.setScalar(1.06);
  daiVita(stanza, presenza, { inPiedi: true });
  return soloPerLeTelecamere(presenza);
}

/** Alle tue spalle, ma solo nell'immagine. */
function mettiAlleSpalle(presenza) {
  const x = giocatore.x + Math.sin(giocatore.yaw) * 0.75 + 0.12;
  const z = giocatore.z + Math.cos(giocatore.yaw) * 0.75;
  presenza.position.set(limita(x, -2.7, 2.7), 0, limita(z, -4.2, 4.2));
  presenza.rotation.y = giocatore.yaw + PI;
}

/**
 * Mostra su `superficie` la stanza ripresa da una telecamera.
 * Chi chiama posiziona `camera`, e può sostituire `inquadra` e `metti` per muoverla o spostare la controfigura `tu`.
 */
export function diretta(stanza, superficie, larghezza, altezza, tinta, { inCompagnia = false, seduto = false } = {}) {
  const bersaglio = new THREE.WebGLRenderTarget(larghezza, altezza);
  bersaglio.texture.encoding = THREE.sRGBEncoding;
  stanza.bersagli.push(bersaglio);
  superficie.material = new THREE.MeshBasicMaterial({ map: bersaglio.texture, color: tinta, toneMapped: false });

  const telecamera = new THREE.PerspectiveCamera(66, larghezza / altezza, 0.1, 20);
  telecamera.layers.enable(SOLO_RIPRESE);
  const tu = creaControfigura(stanza, seduto);
  const presenza = inCompagnia ? creaPresenza(stanza) : null;
  const ripresa = { camera: telecamera, tu, inquadra: () => {}, metti: () => {} };

  let trascorso = Infinity;
  const riprendi = (dt) => {
    tu.segui?.(dt);
    trascorso += dt;
    if (trascorso < INTERVALLO) return;
    trascorso = 0;
    if (presenza) mettiAlleSpalle(presenza);
    ripresa.metti();
    ripresa.inquadra();
    /* lo schermo non deve riprendere se stesso */
    superficie.visible = false;
    disegnaSu(bersaglio, scena, telecamera);
    superficie.visible = true;
  };
  stanza.animazioni.push(riprendi);
  stanza.riprese.push(riprendi);
  return ripresa;
}
