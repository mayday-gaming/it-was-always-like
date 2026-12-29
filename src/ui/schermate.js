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
import { cambiaLingua, testi } from '../lingue/lingua.js';
import { archivio } from '../nucleo/archivio.js';
import { $ } from '../nucleo/dom.js';
import { eventi } from '../nucleo/eventi.js';
import { VERSIONE } from '../versione.js';
import { comandi } from './comandi.js';
import { bloccaPuntatore, conMouse, rilasciaPuntatore } from './puntatore.js';
import { apriRegistro, chiudiRegistro } from './registro.js';
import { schermoIntero } from './schermo-intero.js';

const RIPENSAMENTO = 7000;

function mostraFinale(id) {
  const finale = testi.finali[id];
  const secondi = Math.round(partita.secondi);
  $('stats').textContent = testi.finali.riassunto((secondi / 60) | 0, secondi % 60, partita.errori);
  $('left').textContent = testi.finali.anomalie(archivio.trovate.length, catalogo.totale);
  $('fin').textContent = archivio.finali.length === 2 ? testi.finali.entrambi : finale.indizio;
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
  cursore.value = archivio.leggiPreferenza(id, cursore.value);
  imposta(cursore.value / 100);
  cursore.oninput = () => {
    imposta(cursore.value / 100);
    archivio.scriviPreferenza(id, Number(cursore.value));
  };
}

let entrabile = false;

/** Le scritte che dipendono da uno stato, e non solo dalla lingua. */
function scriviEtichette() {
  $('start').textContent = entrabile ? testi.pagina.entra : testi.pagina.carico;
  $('snd').textContent = testi.pagina.audio(muto);
  $('full').textContent = testi.pagina.schermoIntero(Boolean(document.fullscreenElement));
}

export function preparaSchermate() {
  for (const riga of document.querySelectorAll('.versione')) riga.textContent = `v${VERSIONE}`;
  scriviEtichette();
  eventi.su('lingua', scriviEtichette);
  $('lang').onclick = cambiaLingua;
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
    scriviEtichette();
  });

  $('snd').onclick = () => {
    impostaMuto(!muto);
    scriviEtichette();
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
  entrabile = true;
  scriviEtichette();
  if (conMouse) $('start').focus({ preventScroll: true });
}
