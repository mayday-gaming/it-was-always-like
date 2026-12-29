/* Accesso alla pagina e preferenze del dispositivo. */

import { caso } from './matematica.js';

export const $ = (id) => document.getElementById(id);

export const motoRidotto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const schermoTattile = matchMedia('(pointer:coarse)').matches;

/** Scrive un testo lettera per lettera, con la mano che trema. */
export function scriviAMano(elemento, testo) {
  elemento.textContent = '';
  elemento.setAttribute('aria-label', testo);
  let ritardo = 0;
  for (const parola of testo.split(' ')) {
    const gruppoLettere = document.createElement('span');
    gruppoLettere.className = 'w';
    gruppoLettere.setAttribute('aria-hidden', 'true');
    for (const carattere of parola) {
      const lettera = document.createElement('i');
      lettera.textContent = carattere;
      const storta = (caso() - 0.5) * 9;
      const alta = (caso() - 0.5) * 4;
      const grande = 0.94 + caso() * 0.14;
      lettera.style.cssText = `transform:rotate(${storta}deg) translateY(${alta}px) scale(${grande});animation-delay:${ritardo++ * 32}ms`;
      gruppoLettere.append(lettera);
    }
    elemento.append(gruppoLettere, ' ');
  }
}
