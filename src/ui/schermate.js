/* Menu, schermata iniziale e finali. Reagiscono ai cambi di fase. */

import { catalogo } from '../anomalie/catalogo.js';
import { effetti } from '../audio/effetti.js';
import {
  impostaMuto,
  impostaVolumeEffetti,
  impostaVolumeMusica,
  muto,
  riprendiAudio,
  sospendiAudio,
} from '../audio/motore.js';
import { mettiInPausa, nuovaPartita, riprendi } from '../gioco/comandi-di-gioco.js';
import { usa } from '../gioco/interazione.js';
import { macchina } from '../gioco/macchina.js';
import { partita } from '../gioco/partita.js';
import { ricordaTutto } from '../gioco/ricordi.js';
import { archivio } from '../nucleo/archivio.js';
import { $ } from '../nucleo/dom.js';
import { eventi } from '../nucleo/eventi.js';
import { comandi } from './comandi.js';
import { bloccaPuntatore, conMouse, rilasciaPuntatore } from './puntatore.js';
import { apriRegistro, chiudiRegistro } from './registro.js';
import { schermoIntero } from './schermo-intero.js';

const FINALI = {
  esce: {
    titolo: 'Sei uscito',
    bottone: 'Gioca ancora',
    poi: 'Era già così',
    seRicordi: 'Te ne sei andato di nuovo',
    bottonePoi: 'Torna a casa',
    sussurro: 'torna a casa',
  },
  resta: {
    titolo: 'Sei rimasto',
    bottone: 'Alzati',
    poi: 'Ci sei sempre stato',
    seRicordi: 'Sei tornato',
    bottonePoi: 'Alzati, se riesci',
    sussurro: 'resta seduto',
  },
};
const RIPENSAMENTO = 7000;

function riassunto() {
  const { errori } = partita;
  const secondi = Math.round(partita.secondi);
  const minuti = (secondi / 60) | 0;
  const tempo = `Tempo: ${minuti ? minuti + ' min e ' : ''}${secondi % 60} s.`;
  if (!errori) return `${tempo} Nessun errore.`;
  return `${tempo} ${errori === 1 ? 'Un errore' : errori + ' errori'} lungo la strada.`;
}

function mostraFinale(id) {
  const finale = FINALI[id];
  const trovate = archivio.trovate.length;
  $('stats').textContent = riassunto();
  $('left').textContent =
    trovate < catalogo.totale
      ? `Anomalie riconosciute: ${trovate} su ${catalogo.totale}. Le altre sono ancora lì dentro.`
      : 'Hai visto tutte le anomalie della stanza.';
  $('fin').textContent =
    archivio.finali.length === 2
      ? 'Hai visto entrambi i finali.'
      : id === 'esce'
        ? 'Finali visti: 1 su 2. C’era un posto libero, a tavola.'
        : 'Finali visti: 1 su 2. La porta era ancora aperta.';
  $('endT').textContent = finale.titolo;
  $('again').textContent = finale.bottone;
  $('end').hidden = false;
  setTimeout(() => {
    if (!macchina.in('fine') || $('endT').textContent !== finale.titolo) return;
    $('endT').textContent = ricordaTutto() ? finale.seRicordi : finale.poi;
    $('again').textContent = finale.bottonePoi;
    effetti.sussurro(finale.sussurro);
  }, RIPENSAMENTO);
}

function alCambioDiFase({ da, a, dati }) {
  document.body.classList.toggle('gioca', ['esplora', 'uscita', 'tavola'].includes(a));
  $('menu').hidden = a !== 'pausa';
  $('end').hidden = a !== 'fine';
  $('menuB').hidden = !['esplora', 'uscita'].includes(a);
  if (a === 'pausa') {
    $('res').focus();
    rilasciaPuntatore();
  }
  if (a === 'fine') {
    mostraFinale(dati.finale);
    rilasciaPuntatore();
  }
  if (a === 'esplora' && ['titolo', 'fine', 'pausa'].includes(da)) {
    for (const id of ['home', 'reg', 'ask']) $(id).hidden = true;
    document.activeElement?.blur();
    bloccaPuntatore();
  }
}

function preparaVolume(id, imposta) {
  const cursore = $(id);
  cursore.value = archivio.leggiVolume(id, cursore.value);
  imposta(cursore.value / 100);
  cursore.oninput = () => {
    imposta(cursore.value / 100);
    archivio.scriviVolume(id, Number(cursore.value));
  };
}

export function preparaSchermate() {
  eventi.su('fase', alCambioDiFase);
  for (const id of ['start', 'again', 'rest']) $(id).onclick = nuovaPartita;
  for (const id of ['regB', 'reg2', 'reg3']) $(id).onclick = apriRegistro;
  $('regX').onclick = chiudiRegistro;
  $('menuB').onclick = mettiInPausa;
  $('res').onclick = riprendi;
  $('act').onclick = () => usa();

  $('full').hidden = !document.fullscreenEnabled;
  $('full').onclick = schermoIntero;
  document.addEventListener('fullscreenchange', () => {
    $('full').textContent = document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero';
  });

  $('snd').onclick = () => {
    impostaMuto(!muto);
    $('snd').textContent = 'Audio: ' + (muto ? 'spento' : 'acceso');
  };
  preparaVolume('vm', impostaVolumeMusica);
  preparaVolume('vf', impostaVolumeEffetti);
  $('sens').oninput = (e) => comandi.impostaSensibilita(e.target.value / 10);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      mettiInPausa();
      sospendiAudio();
    } else riprendiAudio();
  });
}

export function invitaAEntrare() {
  $('start').disabled = false;
  $('start').textContent = 'Entra';
  if (conMouse) $('start').focus({ preventScroll: true });
}
