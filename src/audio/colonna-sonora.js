/* Musica adattiva: cresce con il livello, trattiene il fiato davanti alle porte, ogni tanto tace. */

import { eventi } from '../nucleo/eventi.js';
import { caso } from '../nucleo/matematica.js';
import { rumoreDiCasa } from './casa.js';
import { contesto, instrada, ronzio } from './motore.js';
import { daMidi, pianoforte, rigonfia } from './sintesi.js';
import { TEMA } from './tema.js';

const ACCORDI = [
  [38, 45, 50, 53, 57],
  [38, 45, 50, 51, 57],
  [37, 44, 49, 53, 56],
  [36, 43, 51, 54, 59],
  [38, 44, 50, 56, 57],
  [34, 46, 50, 53, 58],
];
const ULTIMO_LIVELLO = 8;

class ColonnaSonora {
  #archi = [];
  #violini = [];
  #volumeArchi;
  #filtroArchi;
  #volumeTremolo;
  #accordo = 0;
  #silenzio = 0;
  #assetto = '';
  /* secondi che mancano al prossimo evento di ogni strato */
  #attesa = { accordo: 0, pianoforte: 4, metallo: 12, casa: 9, silenzio: 55 };

  get muta() {
    return this.#silenzio > 0;
  }

  prepara() {
    this.#volumeArchi = contesto.createGain();
    this.#volumeArchi.gain.value = 0;
    this.#filtroArchi = contesto.createBiquadFilter();
    this.#filtroArchi.type = 'lowpass';
    this.#filtroArchi.frequency.value = 260;
    this.#filtroArchi.Q.value = 0.8;
    this.#filtroArchi.connect(this.#volumeArchi);
    instrada(this.#volumeArchi, { mus: 1, rev: 0.35 });
    this.#archi = ACCORDI[0].map((nota, i) => [-1, 1].map((lato) => this.#arco(nota, lato * (5 + i * 2))));

    /* due violini a un semitono, in tremolo */
    this.#volumeTremolo = contesto.createGain();
    this.#volumeTremolo.gain.value = 0;
    const tremolo = contesto.createGain();
    const onda = contesto.createOscillator();
    const ampiezza = contesto.createGain();
    tremolo.gain.value = 0.5;
    onda.frequency.value = 7.3;
    ampiezza.gain.value = 0.45;
    onda.connect(ampiezza).connect(tremolo.gain);
    onda.start();
    this.#violini = [74, 75].map((nota) => {
      const o = contesto.createOscillator();
      o.type = 'triangle';
      o.frequency.value = daMidi(nota);
      o.connect(tremolo);
      o.start();
      return o;
    });
    tremolo.connect(this.#volumeTremolo);
    instrada(this.#volumeTremolo, { mus: 1, rev: 0.7 });
  }

  /** Da chiamare quando si cambia stanza: l'assetto va ricalcolato. */
  rinfresca() {
    this.#assetto = '';
  }

  abbassa(livello) {
    if (this.#volumeArchi) this.#applicaAssetto(false, livello, false);
  }

  aggiorna(dt, livello, vicinoAPorta) {
    if (!contesto || !this.#volumeArchi) return;
    if (this.#silenzio > 0) this.#silenzio -= dt;
    this.#applicaAssetto(true, livello, vicinoAPorta);
    const allaFine = livello >= ULTIMO_LIVELLO;
    if (this.#scatta('accordo', dt, 13 + caso() * 8 - livello * 0.7)) this.#cambiaAccordo(allaFine);
    if (this.muta) return;
    if (this.#scatta('pianoforte', dt, allaFine ? 7 : 5 + caso() * 8 - livello * 0.35)) this.#suonaPianoforte(livello);
    if (livello >= 1 && !allaFine && this.#scatta('metallo', dt, 17 + caso() * 20 - livello)) this.#metallo(livello);
    if (this.#scatta('casa', dt, 11 + caso() * 17 - livello * 0.8)) rumoreDiCasa();
    /* ogni tanto tutto tace, senza motivo */
    if (livello >= 2 && !allaFine && this.#scatta('silenzio', dt, 48 + caso() * 45)) this.#silenzio = 5 + caso() * 2;
  }

  #arco(nota, scordatura) {
    const o = contesto.createOscillator();
    const g = contesto.createGain();
    o.type = 'sawtooth';
    o.frequency.value = daMidi(nota);
    o.detune.value = scordatura;
    g.gain.value = 0.16;
    o.connect(g).connect(this.#filtroArchi);
    o.start();
    return o;
  }

  #scatta(strato, dt, prossima) {
    this.#attesa[strato] -= dt;
    if (this.#attesa[strato] >= 0) return false;
    this.#attesa[strato] = prossima;
    return true;
  }

  #applicaAssetto(attiva, livello, vicinoAPorta) {
    const assetto = [attiva, livello, vicinoAPorta, this.muta].join();
    if (assetto === this.#assetto) return;
    this.#assetto = assetto;
    const versoSu = (parametro, valore, lentezza) => parametro.setTargetAtTime(valore, contesto.currentTime, lentezza);
    const presenza = attiva ? (vicinoAPorta ? 0.35 : 1) : 0.25;
    const conTremolo = !this.muta && livello >= 4 && livello < ULTIMO_LIVELLO;
    versoSu(this.#volumeArchi.gain, this.muta ? 0 : (0.075 + livello * 0.026) * presenza, vicinoAPorta ? 0.35 : 1.6);
    versoSu(this.#filtroArchi.frequency, (420 + livello * 150) * (vicinoAPorta ? 0.55 : 1), 1.2);
    versoSu(this.#volumeTremolo.gain, conTremolo ? (livello - 3) * 0.011 * presenza : 0, vicinoAPorta ? 0.35 : 3);
    versoSu(ronzio.gain, this.muta ? 0 : 1, 0.12);
  }

  #cambiaAccordo(allaFine) {
    const salto = 1 + ((caso() * (ACCORDI.length - 1)) | 0);
    this.#accordo = allaFine ? 0 : (this.#accordo + salto) % ACCORDI.length;
    const note = ACCORDI[this.#accordo];
    const adesso = contesto.currentTime;
    this.#archi.forEach((coppia, i) =>
      coppia.forEach((o) => o.frequency.setTargetAtTime(daMidi(note[i]), adesso, 2.2)),
    );
    this.#violini.forEach((o, i) => o.frequency.setTargetAtTime(daMidi(note[4] + 17 + i), adesso, 1.5));
  }

  #suonaPianoforte(livello) {
    if (livello >= ULTIMO_LIVELLO) {
      TEMA.forEach((nota, i) => pianoforte(nota / 2, 0.085, i * 0.62));
      return;
    }
    if (caso() < 0.45) {
      const ottava = livello < 2 ? 0.5 : 0.25;
      const i = (caso() * 5) | 0;
      pianoforte(TEMA[i] * ottava, 0.1);
      pianoforte(TEMA[i + 1] * ottava, 0.08, 0.9 + caso() * 0.5);
      return;
    }
    const f = daMidi(ACCORDI[this.#accordo][(caso() * 5) | 0] + (caso() < 0.5 ? 0 : 12));
    pianoforte(f, 0.13);
    if (livello >= 3 && caso() < 0.6) pianoforte(f * 1.0595, 0.07, 0.05 + caso() * 0.35);
  }

  #metallo(livello) {
    const base = 180 + caso() * 260;
    const armonici = [1, 1.41, 2.09, 2.83, 3.87].map((k) => base * k);
    rigonfia(armonici, 2 + caso() * 2.5, 3.5, 0.045 + livello * 0.008, 'sine', {
      mus: 1,
      rev: 1,
      pan: caso() * 1.4 - 0.7,
    });
  }
}

export const colonnaSonora = new ColonnaSonora();
eventi.su('audio:pronto', () => colonnaSonora.prepara());
