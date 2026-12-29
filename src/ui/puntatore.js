/* Mouse agganciato alla scena, e riconoscimento di come si sta giocando. */

import { macchina } from '../gioco/macchina.js';
import { tela } from '../grafica/renderer.js';
import { testi } from '../lingue/lingua.js';
import { $, schermoTattile } from '../nucleo/dom.js';
import { eventi } from '../nucleo/eventi.js';
import { messaggi } from './hud.js';

const riga = ([tasti, testo]) => `<span>${tasti.map((tasto) => `<kbd>${tasto}</kbd>`).join('')} ${testo}</span>`;

export let conMouse = null;

function usaMouse(mouse) {
  if (mouse === conMouse) return;
  conMouse = mouse;
  mostraComandi();
}

function mostraComandi() {
  const { menu, comandiMouse, comandiTocco } = testi.pagina;
  document.body.classList.toggle('mouse', conMouse);
  $('menuB').textContent = conMouse ? `P  ${menu}` : menu;
  $('how').innerHTML = (conMouse ? comandiMouse : comandiTocco).map(riga).join('');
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
  eventi.su('lingua', mostraComandi);
  addEventListener('pointerdown', (e) => usaMouse(e.pointerType === 'mouse'), true);
  document.addEventListener('pointerlockchange', () => {
    document.body.classList.toggle('lock', puntatoreBloccato());
    if (!puntatoreBloccato() && macchina.in('esplora')) messaggi.mostra(testi.azioni.riaggancia, 4);
  });
}
