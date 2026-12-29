/* Registro delle anomalie: quelle non ancora viste restano censurate, si intuisce solo quanto è lunga la frase. */

import { catalogo, GRUPPI } from '../anomalie/catalogo.js';
import { partita } from '../gioco/partita.js';
import { ricordaTutto, ricordiTotali } from '../gioco/ricordi.js';
import { testi } from '../lingue/lingua.js';
import { archivio } from '../nucleo/archivio.js';
import { $ } from '../nucleo/dom.js';

const nomeDi = ({ id }) => testi.anomalie[id];
const quanti = (viste, totale) => `<span>${testi.registro.quanti(viste, totale)}</span>`;
const coperta = (etichetta, larghezza) =>
  `<li><i role="img" aria-label="${etichetta}" style="width:${larghezza}%"></i></li>`;

const vista = (anomalia, nuove) =>
  `<li>${nomeDi(anomalia)}${nuove.has(anomalia.numero) ? `<b>${testi.registro.nuova}</b>` : ''}</li>`;

const censurata = (anomalia) => coperta(testi.registro.nonVista, Math.min(88, 26 + nomeDi(anomalia).length * 1.25));

function sezione({ id, voci }, nuove) {
  const viste = voci.filter(({ numero }) => archivio.haTrovato(numero));
  const mancanti = voci.filter(({ numero }) => !archivio.haTrovato(numero));
  const righe = [...viste.map((a) => vista(a, nuove)), ...mancanti.map(censurata)].join('');
  return `<section><h3>${testi.gruppi[id]}${quanti(viste.length, voci.length)}</h3><ul>${righe}</ul></section>`;
}

function fraseSviste() {
  const { sviste, trovate } = archivio;
  if (sviste) return testi.registro.sviste(sviste);
  return trovate.length ? '' : testi.registro.vuoto;
}

function sezioneRicordi() {
  const { ricordi } = archivio;
  const righe = Object.entries(testi.voce.ricordi).map(([id, frase]) =>
    ricordi.includes(id) ? `<li>${frase}</li>` : coperta(testi.registro.nonRicordato, 72),
  );
  if (ricordaTutto()) righe.push(`<li>${testi.voce.ultimoRicordo}</li>`);
  const conto = quanti(ricordi.length, ricordiTotali);
  return `<section><h3>${testi.registro.ricordi}${conto}</h3><ul>${righe.join('')}</ul></section>`;
}

export const registroAperto = () => !$('reg').hidden;

export const chiudiRegistro = () => ($('reg').hidden = true);

export function apriRegistro() {
  const { trovate } = archivio;
  const { totale } = catalogo;
  const nuove = new Set(partita.nuove ? trovate.slice(-partita.nuove) : []);
  $('cnt').textContent = testi.registro.riconosciute(trovate.length, totale);
  $('bar').firstChild.style.width = (trovate.length / totale) * 100 + '%';
  $('miss').textContent = fraseSviste();
  $('list').innerHTML = sezioneRicordi() + GRUPPI.map((gruppo) => sezione(gruppo, nuove)).join('');
  $('reg').hidden = false;
  $('reg').scrollTop = 0;
  $('regX').focus({ preventScroll: true });
}
