/* Soffitto, cornice e lampadario. */

import { aggiungi, cilindro, gruppo, lastra, scatola, sfera } from '../grafica/forme.js';
import { colore, conTexture, luminoso, materiale, NERO, OTTONE } from '../grafica/materiali.js';
import { dipingi, grana } from '../grafica/texture.js';
import { THREE } from '../grafica/three.js';
import { PI } from '../nucleo/matematica.js';
import { ALTEZZA, MEZZA_LARGHEZZA, MEZZA_PROFONDITA } from './misure.js';

const INTONACO = conTexture(
  dipingi(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#b8b09c';
      g.fillRect(0, 0, w, h);
      grana(g, w, h, 2500, 0.05);
    },
    true,
  ),
  1,
);

export function montaSoffitto(stanza) {
  const c = (stanza.soffitto = gruppo(stanza.gruppo, 0, ALTEZZA, 0));
  const cp = lastra(c, 2 * MEZZA_LARGHEZZA, 2 * MEZZA_PROFONDITA, 0, 0, 0, INTONACO);
  cp.rotation.x = PI / 2;
  for (const [w, d, x, z] of [
    [2 * MEZZA_LARGHEZZA, 0.09, 0, -MEZZA_PROFONDITA + 0.045],
    [2 * MEZZA_LARGHEZZA, 0.09, 0, MEZZA_PROFONDITA - 0.045],
    [0.09, 2 * MEZZA_PROFONDITA, -MEZZA_LARGHEZZA + 0.045, 0],
    [0.09, 2 * MEZZA_PROFONDITA, MEZZA_LARGHEZZA - 0.045, 0],
  ])
    scatola(c, w, 0.09, d, x, -0.045, z, materiale(0xc9c0aa, 0.9), false);
  const lp = (stanza.lampadario = gruppo(c));
  cilindro(lp, 0.07, 0.07, 0.03, 0, -0.015, 0, OTTONE).castShadow = false;
  const cd = cilindro(lp, 0.008, 0.008, 0.26, 0, -0.15, 0, NERO, 6);
  cd.castShadow = false;
  const sh = aggiungi(
    lp,
    new THREE.CylinderGeometry(0.09, 0.27, 0.2, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: colore(0xe9c98f),
      emissive: colore(0xd98f3c),
      emissiveIntensity: 0.75,
      side: 2,
      roughness: 0.9,
    }),
    0,
    -0.36,
    0,
    false,
  );
  stanza.paralume = sh;
  const bl = sfera(lp, 0.06, 0, -0.42, 0, luminoso(0xfff0cc));
  bl.castShadow = false;
  stanza.lampadina = bl;
}
