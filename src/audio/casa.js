/* Rumori lontani della casa. Non dipendono mai dalle anomalie: non devono suggerire nulla. */

import { caso } from '../nucleo/matematica.js';
import { scricchiolio, soffio, tono, ventata } from './sintesi.js';

/* la casa: rumori lontani, mai legati alle anomalie */
export function rumoreDiCasa() {
  const p = caso() * 1.7 - 0.85,
    o = { pan: p, rev: 0.95 },
    k = (caso() * 6) | 0;
  if (k === 0) scricchiolio(0.045, 0.7 + caso() * 0.5, 130 + caso() * 60, o);
  else if (k === 1) {
    let t = 0;
    for (let i = 0; i < 4 + caso() * 3; i++) {
      soffio(120, 0.17, 0.34, 'lowpass', 1, t, { pan: p - i * 0.14 * Math.sign(p), rev: 0.8 });
      tono(62, 0.13, 0.13, 'sine', 44, t, { pan: p, rev: 0.6 });
      t += 0.58 + caso() * 0.09;
    }
  } else if (k === 2) {
    const f = 210 + caso() * 90;
    for (let i = 0; i < 3; i++) tono(f * [1, 2.7, 4.2][i], 0.9 - 0.2 * i, 0.05 / (1 + i), 'sine', 0, caso() * 0.02, o);
  } else if (k === 3) {
    soffio(140, 0.5, 0.42, 'lowpass', 1, 0, o);
    tono(50, 0.5, 0.22, 'sine', 33, 0, o);
  } else if (k === 4) {
    const t = 3.6;
    ventata(320, 520, t, 0.085, p);
  } else
    for (let i = 0, t = 0; i < 9; i++) {
      soffio(1900 + caso() * 900, 0.02, 0.05, 'bandpass', 5, t, o);
      t += 0.05 + caso() * 0.13;
    }
}
