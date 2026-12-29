/* La macchina a stati del gioco. Le fasi si registrano in app.js; chiunque può chiedere in che fase siamo.

   titolo → esplora ⇄ pausa
            esplora → uscita → esplora | fine
            esplora → tavola → fine → esplora */

import { eventi } from '../nucleo/eventi.js';
import { MacchinaAStati } from '../nucleo/macchina-a-stati.js';

export const macchina = new MacchinaAStati((cambio) => eventi.emetti('fase', cambio));
