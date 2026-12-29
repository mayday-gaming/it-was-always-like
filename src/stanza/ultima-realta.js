/* La realtà 8: è mattina, la porta è socchiusa e la tavola è pronta per due. */

import { catalogo } from '../anomalie/catalogo.js';
import { lastra } from '../grafica/forme.js';
import { luceAmbiente, luceFinestra } from '../grafica/luci.js';
import { luminoso } from '../grafica/materiali.js';
import { eventi } from '../nucleo/eventi.js';

const INVITI = [
  [5, 'Siediti. Si raffredda.'],
  [11, 'Abbiamo ricontrollato tutto, ogni volta.'],
  [17, 'In questa stanza è cambiata una cosa sola.'],
  [23, 'Tu.'],
];

export function preparaUltimaRealta(stanza) {
  /* luce del giorno sullo stesso muro di fronte */
  [2.6, 1.9, 1.7].forEach((k, i) => stanza.cavedio.muri[i].color.setRGB(k * 0.92, k, k * 1.06));
  luceAmbiente.intensity = 1;
  luceFinestra.color.set(0xffe2b0);
  luceFinestra.intensity = 1.3;
  lastra(stanza.pareteFondo, 1.4, 2.6, 0, 1.2, -0.5, luminoso(0xfff3d6));
  stanza.portaFondo.anta.rotation.y = 0.35;

  catalogo.applica('lei-a-tavola', stanza);
  catalogo.applica('tavola-per-due', stanza);
  /* il vaso si sposta: deve vedersi il suo viso */
  for (const oggetto of [stanza.vaso, stanza.fiori]) {
    oggetto.position.x += 0.36;
    oggetto.position.z += 0.02;
  }

  let secondi = 0;
  let prossimo = 0;
  stanza.animazioni.push((dt) => {
    secondi += dt;
    if (prossimo < INVITI.length && secondi > INVITI[prossimo][0])
      eventi.emetti('voce:sussurro', { testo: INVITI[prossimo++][1], secondi: 5 });
  });
}
