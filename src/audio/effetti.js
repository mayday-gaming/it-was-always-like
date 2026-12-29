/* Effetti sonori legati a ciò che succede nel gioco. */

import { caso } from '../nucleo/matematica.js';
import { contesto } from './motore.js';
import { daMidi, pianoforte, rigonfia, scricchiolio, sillaba, soffio, tono, ventata } from './sintesi.js';
import { TEMA } from './tema.js';

export const effetti = {
  sussurro: (s) => {
    if (!contesto) return;
    const side = caso() < 0.5 ? -0.85 : 0.85;
    let t = 0;
    for (let i = 0; i < Math.min(16, s.length / 2.6); i++) {
      sillaba(t, side);
      t += 0.12 + caso() * 0.09 + (caso() < 0.15 ? 0.2 : 0);
    }
  },
  respiro: (o) => {
    if (contesto) ventata(o ? 700 : 420, o ? 300 : 800, 1.9, 0.3, 0);
  },
  /** Si sente appena da lontano, vicino diventa insopportabile. */
  respiroAlTelefono: (dentro, distanza) => {
    if (!contesto) return;
    const volume = 0.6 / (0.6 + distanza);
    ventata(dentro ? 900 : 1500, dentro ? 1700 : 600, 1.7, 0.34 * volume, 0.4);
  },
  battito: (v) => {
    tono(52, 0.2, 0.42 * v, 'sine', 38);
    tono(47, 0.24, 0.3 * v, 'sine', 34, 0.23);
    soffio(110, 0.09, 0.25 * v);
    soffio(290, 0.05, 0.3 * v);
    soffio(260, 0.05, 0.2 * v, 'lowpass', 1, 0.23);
  },
  passo: () => {
    const f = 150 + caso() * 70;
    soffio(f, 0.13, 0.42);
    tono(78, 0.09, 0.13, 'sine', 55);
    if (caso() < 0.3) soffio(1500, 0.03, 0.035, 'bandpass', 4, 0.03);
    if (caso() < 0.07) scricchiolio(0.03, 0.28, 190 + caso() * 60);
  },
  ticchettio: (h) => soffio(h ? 2600 : 2100, 0.03, 0.1, 'bandpass', 6),
  apriPorta: () => {
    soffio(1200, 0.05, 0.4, 'bandpass', 4);
    soffio(700, 0.06, 0.4, 'bandpass', 4, 0.11);
    scricchiolio(0.075, 0.95, 105, { rev: 0.6 });
    if (contesto) {
      const o = { mus: 1, rev: 0.5 };
      ventata(260, 2400, 2.1, 0.13, 0);
      rigonfia([daMidi(62), daMidi(63), daMidi(68), daMidi(74.4)], 1.15, 0.18, 0.06, 'sawtooth', o);
    }
  },
  chiudiPorta: () => {
    soffio(170, 0.45, 0.9, 'lowpass', 1, 0, { rev: 0.9 });
    tono(66, 0.6, 0.5, 'sine', 30, 0, { rev: 0.7 });
    soffio(1500, 0.04, 0.22, 'bandpass', 4, 0.05);
  },
  squillo: () => {
    for (let i = 0; i < 14; i++) tono(i % 2 ? 1180 : 980, 0.09, 0.09, 'triangle', 0, i * 0.06, { rev: 0.35, pan: 0.4 });
  },
  colpi: () => {
    for (let i = 0; i < 3; i++) {
      soffio(230, 0.12, 0.9, 'lowpass', 1, i * 0.23, { rev: 0.4 });
      tono(95, 0.1, 0.3, 'sine', 0, i * 0.23);
    }
  },
  /** Il colpo che accompagna una faccia che cambia: botta, archi stonati e un grido che si spezza. */
  spavento: () => {
    if (!contesto) return;
    tono(74, 1.5, 0.5, 'sine', 24, 0, { rev: 0.7 });
    soffio(3200, 0.5, 0.34, 'bandpass', 0.7, 0, { rev: 0.5 }, 500);
    soffio(180, 0.3, 0.45);
    [1245, 1319, 1405, 1489, 1760].forEach((f, i) =>
      tono(f, 1.1 + i * 0.12, 0.1, 'sawtooth', f * (i % 2 ? 1.06 : 0.93), i * 0.008, { rev: 0.8, pan: (i - 2) * 0.35 }),
    );
    for (const [f, volume] of [
      [620, 0.16],
      [655, 0.13],
    ])
      tono(f, 0.75, volume, 'sawtooth', f * 0.55, 0.05, { rev: 0.9 });
    rigonfia([daMidi(37), daMidi(38), daMidi(43.5)], 0.02, 3.4, 0.09, 'sawtooth', { rev: 0.9 });
  },
  /** Il fiato che si ferma in gola. */
  sussulto: (forza) => {
    if (contesto) ventata(700, 2600, 0.34, 0.12 + 0.3 * forza, 0);
  },
  errore: () => {
    [36, 37, 42, 43].forEach((m, i) => pianoforte(daMidi(m), 0.17, i * 0.012));
    tono(41, 2.8, 0.4, 'sine', 27, 0, { rev: 0.6 });
    rigonfia([740, 785, 1108], 0.04, 3, 0.022, 'triangle', { mus: 1, rev: 1 });
  },
  finale: () => {
    TEMA.forEach((f, i) => pianoforte(f / 2, 0.11, i * 0.7));
    pianoforte(daMidi(50), 0.13, 5.1);
    pianoforte(daMidi(57), 0.1, 5.15);
    pianoforte(daMidi(62), 0.1, 5.2);
  },
};
