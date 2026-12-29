/* Mouse agganciato alla scena, e riconoscimento di come si sta giocando. */

import { macchina } from '../gioco/macchina.js';
import { tela } from '../grafica/renderer.js';
import { $, schermoTattile } from '../nucleo/dom.js';
import { messaggi } from './hud.js';

const COMANDI_MOUSE =
  '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> o frecce: cammina</span><span><kbd>Mouse</kbd> guardati intorno</span><span><kbd>E</kbd><kbd>Spazio</kbd> o clic: apri la porta</span><span><kbd>Maiusc</kbd> passo svelto</span><span><kbd>P</kbd> pausa</span><span>Usa le cuffie.</span>';
const COMANDI_TOCCO =
  '<span>Pollice sinistro per camminare, destro per guardarti intorno. Usa le cuffie e togli la modalità silenziosa.</span>';

export let conMouse = null;

function usaMouse(mouse) {
  if (mouse === conMouse) return;
  conMouse = mouse;
  document.body.classList.toggle('mouse', mouse);
  $('menuB').textContent = mouse ? 'P  Menu' : 'Menu';
  $('how').innerHTML = mouse ? COMANDI_MOUSE : COMANDI_TOCCO;
}

export const puntatoreBloccato = () => document.pointerLockElement === tela;

/** Può essere rifiutato dal browser: in quel caso ci si guarda intorno trascinando. */
export function bloccaPuntatore() {
  if (!conMouse) return;
  try {
    tela.requestPointerLock?.()?.catch?.(() => {});
  } catch {
    /* si trascina */
  }
}

export const rilasciaPuntatore = () => document.exitPointerLock?.();

export function preparaPuntatore() {
  usaMouse(!schermoTattile);
  addEventListener('pointerdown', (e) => usaMouse(e.pointerType === 'mouse'), true);
  document.addEventListener('pointerlockchange', () => {
    document.body.classList.toggle('lock', puntatoreBloccato());
    if (!puntatoreBloccato() && macchina.in('esplora'))
      messaggi.mostra('Clicca per tornare a guardarti intorno. P per la pausa.', 4);
  });
}
