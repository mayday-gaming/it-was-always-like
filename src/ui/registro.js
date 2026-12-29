/* Registro delle anomalie: quelle non ancora viste restano censurate, si intuisce solo quanto è lunga la frase. */

import { catalogo, GRUPPI } from '../anomalie/catalogo.js';
import { partita } from '../gioco/partita.js';
import { ricordaTutto, ricordiTotali } from '../gioco/ricordi.js';
import { RICORDI, ULTIMO_RICORDO } from '../gioco/testi.js';
import { archivio } from '../nucleo/archivio.js';
import { $ } from '../nucleo/dom.js';

const vista = (anomalia, nuove) => `<li>${anomalia.nome}${nuove.has(anomalia.numero) ? '<b>Nuova</b>' : ''}</li>`;

const censurata = ({ nome }) =>
  `<li><i role="img" aria-label="Non ancora vista" style="width:${Math.min(88, 26 + nome.length * 1.25)}%"></i></li>`;

function sezione({ titolo, voci }, nuove) {
  const viste = voci.filter(({ numero }) => archivio.haTrovato(numero));
  const mancanti = voci.filter(({ numero }) => !archivio.haTrovato(numero));
  const righe = [...viste.map((a) => vista(a, nuove)), ...mancanti.map(censurata)].join('');
  return `<section><h3>${titolo}<span>${viste.length} di ${voci.length}</span></h3><ul>${righe}</ul></section>`;
}

function fraseSviste() {
  const { sviste, trovate } = archivio;
  if (sviste === 1) return 'Una volta c’era qualcosa e sei andato avanti lo stesso.';
  if (sviste) return `${sviste} volte c’era qualcosa e sei andato avanti lo stesso.`;
  return trovate.length ? '' : 'Compaiono qui quando le riconosci e torni indietro.';
}

function sezioneRicordi() {
  const { ricordi } = archivio;
  const nascosto = '<li><i role="img" aria-label="Non ancora ricordato" style="width:72%"></i></li>';
  const righe = Object.entries(RICORDI).map(([id, testo]) => (ricordi.includes(id) ? `<li>${testo}</li>` : nascosto));
  if (ricordaTutto()) righe.push(`<li>${ULTIMO_RICORDO}</li>`);
  const conto = `<span>${ricordi.length} di ${ricordiTotali}</span>`;
  return `<section><h3>Quello che ti è tornato in mente${conto}</h3><ul>${righe.join('')}</ul></section>`;
}

export const registroAperto = () => !$('reg').hidden;

export const chiudiRegistro = () => ($('reg').hidden = true);

export function apriRegistro() {
  const { trovate } = archivio;
  const { totale } = catalogo;
  const nuove = new Set(partita.nuove ? trovate.slice(-partita.nuove) : []);
  $('cnt').textContent =
    trovate.length === totale ? 'Le hai riconosciute tutte.' : `${trovate.length} riconosciute su ${totale}`;
  $('bar').firstChild.style.width = (trovate.length / totale) * 100 + '%';
  $('miss').textContent = fraseSviste();
  $('list').innerHTML = sezioneRicordi() + GRUPPI.map((gruppo) => sezione(gruppo, nuove)).join('');
  $('reg').hidden = false;
  $('reg').scrollTop = 0;
  $('regX').focus({ preventScroll: true });
}
