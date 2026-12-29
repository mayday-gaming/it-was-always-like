/* La valigia, preparata e mai portata via. */

import { aggiungi, cordone, gruppo, morbida, scatola } from '../grafica/forme.js';
import { materiale, OTTONE } from '../grafica/materiali.js';
import { daPrefabbricato, fondi } from '../grafica/prefabbricati.js';

function valigia(va) {
  const cu = materiale(0x4a2b1a, 0.55);
  aggiungi(va, morbida(0.56, 0.17, 0.36, 0.02, 0, [4, 3, 4]), cu, 0, 0.086, 0);
  for (const x of [-0.17, 0.17])
    aggiungi(va, morbida(0.032, 0.178, 0.368, 0.006, 0, [1, 3, 4]), materiale(0x2a170d, 0.5), x, 0.086, 0);
  for (const x of [-0.17, 0.17]) scatola(va, 0.03, 0.034, 0.008, x, 0.1, 0.187, OTTONE);
  cordone(
    va,
    [
      [-0.06, 0.1, 0.18],
      [-0.05, 0.1, 0.215],
      [0.05, 0.1, 0.215],
      [0.06, 0.1, 0.18],
    ],
    0.008,
    materiale(0x2a170d, 0.5),
    false,
  );
  for (const x of [-0.27, 0.27])
    for (const y of [0.012, 0.16])
      aggiungi(va, morbida(0.05, 0.04, 0.372, 0.01, 0, [2, 2, 3]), materiale(0x2a170d, 0.5), x * 0.955, y, 0);
  fondi(va);
}

export function montaValigia(stanza) {
  stanza.valigia = gruppo(stanza.armadio, -0.3, 2.325, -0.02, 0.13);
  daPrefabbricato(stanza.valigia, 'valigia', valigia);
}
