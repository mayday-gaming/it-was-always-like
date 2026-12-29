/* Il quadro di lei sopra il divano. */

import { gruppo, lastra, scatola } from '../grafica/forme.js';
import { conTexture, materiale, OTTONE } from '../grafica/materiali.js';
import { condiviso } from '../grafica/texture.js';
import { ritratto } from '../personaggi/ritratto.js';

export function montaCornice(stanza) {
  const po = (stanza.cornice = gruppo(stanza.pareteDestra, 0.15, 1.83, 0.03));
  scatola(po, 0.8, 1.04, 0.03, 0, 0, -0.012, materiale(0x3a2412, 0.6));
  for (const [w, h, x, y] of [
    [0.88, 0.07, 0, 0.52],
    [0.88, 0.07, 0, -0.52],
    [0.07, 1.1, -0.405, 0],
    [0.07, 1.1, 0.405, 0],
  ]) {
    scatola(po, w, h, 0.05, x, y, 0.005, OTTONE);
    scatola(
      po,
      w > 0.5 ? w - 0.1 : 0.02,
      w > 0.5 ? 0.02 : h - 0.1,
      0.02,
      x * 0.93,
      y * 0.95,
      0.03,
      materiale(0x7d5a26, 0.4, { metalness: 0.5 }),
      false,
    );
  }
  stanza.ritratto = lastra(
    po,
    0.72,
    0.96,
    0,
    0,
    0.025,
    conTexture(
      condiviso('por', () => ritratto()),
      0.55,
    ),
  );
}
