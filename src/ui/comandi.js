/* Tastiera, mouse e tocco tradotti in un'unica direzione e in poche azioni. */

import { mettiInPausa, riprendi } from '../gioco/comandi-di-gioco.js';
import { giraLoSguardo } from '../gioco/giocatore.js';
import { usa } from '../gioco/interazione.js';
import { macchina } from '../gioco/macchina.js';
import { tela } from '../grafica/renderer.js';
import { $ } from '../nucleo/dom.js';
import { bloccaPuntatore, puntatoreBloccato } from './puntatore.js';
import { chiudiRegistro, registroAperto } from './registro.js';
import { schermoIntero } from './schermo-intero.js';

const SENSIBILITA_BLOCCATO = 0.0022;
const SENSIBILITA_TRASCINA = 0.004;
const SENSIBILITA_DITO = 0.0062;
const RAGGIO_LEVETTA = 46;

const tasti = {};
const levetta = { x: 0, y: 0, dito: null };
let trascina = null;
let sensibilita = 1;

const premuto = (...codici) => codici.some((codice) => tasti[codice]);
const asse = (meno, piu) => (premuto(...piu) ? 1 : 0) - (premuto(...meno) ? 1 : 0);

function lasciaLevetta() {
  levetta.dito = null;
  levetta.x = levetta.y = 0;
  $('stick').hidden = true;
}

export const comandi = {
  direzione: () => ({
    x: levetta.x + asse(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']),
    y: levetta.y + asse(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']),
    svelto: premuto('ShiftLeft', 'ShiftRight'),
  }),
  rilascia() {
    lasciaLevetta();
    trascina = null;
    for (const codice in tasti) tasti[codice] = false;
  },
  impostaSensibilita: (valore) => (sensibilita = valore),
};

const siPuoGuardare = () => macchina.in('esplora', 'tavola');

function gira(dx, dy, quanto) {
  if (siPuoGuardare()) giraLoSguardo(dx * quanto * sensibilita, dy * quanto * sensibilita);
}

function premi(e) {
  if (!siPuoGuardare()) return;
  const punto = { id: e.pointerId, x: e.clientX, y: e.clientY };
  if (e.pointerType === 'mouse') {
    if (puntatoreBloccato()) {
      if (e.button === 0) usa();
      return;
    }
    bloccaPuntatore();
    trascina = { ...punto, sensibilita: SENSIBILITA_TRASCINA };
    return;
  }
  try {
    tela.setPointerCapture(e.pointerId);
  } catch {
    /* il dito si è già alzato */
  }
  if (!levetta.dito && macchina.in('esplora') && e.clientX < innerWidth * 0.45) {
    levetta.dito = punto;
    const stick = $('stick');
    stick.style.left = e.clientX + 'px';
    stick.style.top = e.clientY + 'px';
    stick.firstChild.style.transform = '';
    stick.hidden = false;
  } else if (!trascina) trascina = { ...punto, sensibilita: SENSIBILITA_DITO };
}

function muovi(e) {
  if (puntatoreBloccato()) {
    gira(e.movementX, e.movementY, SENSIBILITA_BLOCCATO);
  } else if (e.pointerId === levetta.dito?.id) {
    const dx = (e.clientX - levetta.dito.x) / RAGGIO_LEVETTA;
    const dy = (e.clientY - levetta.dito.y) / RAGGIO_LEVETTA;
    const lunghezza = Math.max(1, Math.hypot(dx, dy));
    levetta.x = dx / lunghezza;
    levetta.y = dy / lunghezza;
    $('stick').firstChild.style.transform = `translate(${levetta.x * 36}px,${levetta.y * 36}px)`;
  } else if (e.pointerId === trascina?.id) {
    gira(e.clientX - trascina.x, e.clientY - trascina.y, trascina.sensibilita);
    trascina.x = e.clientX;
    trascina.y = e.clientY;
  }
}

function alza(e) {
  if (e.pointerId === levetta.dito?.id) lasciaLevetta();
  if (e.pointerId === trascina?.id) trascina = null;
}

function tastoGiu(e) {
  tasti[e.code] = true;
  if (/^Arrow|Space/.test(e.code) && macchina.in('esplora')) e.preventDefault();
  if (e.repeat) return;
  if (/^(KeyE|Space|Enter|NumpadEnter)$/.test(e.code) && document.activeElement !== $('act')) usa();
  const risposta = /^(?:Digit|Numpad)([123])$/.exec(e.code);
  if (risposta && !$('ask').hidden) $('a' + (risposta[1] - 1)).click();
  if (e.code === 'KeyF' && macchina.in('esplora', 'pausa')) schermoIntero();
  if (e.code === 'Escape' && registroAperto()) chiudiRegistro();
  if (e.code === 'KeyP') {
    if (registroAperto()) chiudiRegistro();
    else if (macchina.in('pausa')) riprendi();
    else mettiInPausa();
  }
}

export function preparaComandi() {
  tela.addEventListener('pointerdown', premi);
  tela.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('pointermove', muovi);
  addEventListener('pointerup', alza);
  addEventListener('pointercancel', alza);
  addEventListener('blur', comandi.rilascia);
  addEventListener('keydown', tastoGiu);
  addEventListener('keyup', (e) => (tasti[e.code] = false));
}
