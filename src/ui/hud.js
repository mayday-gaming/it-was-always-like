/* Ciò che sta sopra la scena mentre si gioca. */

import { macchina } from '../gioco/macchina.js';
import { $, scriviAMano } from '../nucleo/dom.js';
import { caso } from '../nucleo/matematica.js';

let dissolto = 1;
let meta = 0;

/** Velo nero tra una stanza e l'altra. */
export const dissolvenza = {
  apri: () => (meta = 0),
  chiudi: () => (meta = 1),
  nero: () => (dissolto = 1),
  subitoChiara: () => (dissolto = 0),
  aggiorna(dt) {
    dissolto += (meta - dissolto) * Math.min(1, dt * (meta ? 7 : 3.2));
    $('fade').style.opacity = macchina.in('titolo') ? 0 : dissolto.toFixed(3);
  },
};

let secondiMessaggio = 0;

/** Messaggi del gioco e sussurri della voce, in alto. */
export const messaggi = {
  mostra(testo, secondi = 3.5) {
    $('msg').className = '';
    $('msg').removeAttribute('aria-label');
    $('msg').textContent = testo;
    this.accendi(secondi);
  },
  sussurra(testo, secondi) {
    $('msg').className = 'v';
    scriviAMano($('msg'), testo);
    this.accendi(secondi);
  },
  accendi(secondi) {
    $('msg').style.opacity = 1;
    secondiMessaggio = secondi;
  },
  nascondi() {
    $('msg').style.opacity = 0;
  },
  aggiorna(dt) {
    if (secondiMessaggio <= 0) return;
    secondiMessaggio -= dt;
    if (secondiMessaggio <= 0) this.nascondi();
  },
};

export const voceNelBuio = {
  scrivi(testo) {
    scriviAMano($('voice'), testo);
    $('voice').style.opacity = 1;
  },
  taci() {
    $('voice').style.opacity = 0;
  },
};

export const bottoneAzione = {
  scrivi: (testo) => ($('act').textContent = testo),
  mostra: (visibile) => ($('act').hidden = !visibile),
  nascondi: () => ($('act').hidden = true),
};

/** A ogni realtà i bordi dello schermo si chiudono un po'. */
export function stringiVignetta(livello) {
  $('vig').style.background =
    `radial-gradient(ellipse at center,transparent ${46 - livello * 3}%,#000c ${116 - livello * 3}%)`;
}

/** Grana della pellicola, disegnata una volta e poi solo spostata. */
export function stendiGrana() {
  const lato = 160;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = lato;
  const g = canvas.getContext('2d');
  const immagine = g.createImageData(lato, lato);
  for (let i = 0; i < immagine.data.length; i += 4) {
    const grigio = caso() * 255;
    immagine.data.set([grigio, grigio, grigio, caso() * 150], i);
  }
  g.putImageData(immagine, 0, 0);
  $('grain').style.backgroundImage = `url(${canvas.toDataURL()})`;
}
