/* Soffitto e cornice. */

import { gruppo, lastra, scatola } from '../grafica/forme.js';
import { conTexture, materiale } from '../grafica/materiali.js';
import { dipingi, grana } from '../grafica/texture.js';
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
}
