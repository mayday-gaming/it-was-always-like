/* Riscrive in index.html l'elenco dei moduli da precaricare: senza, il browser li scoprirebbe uno dopo l'altro.
   Da lanciare con `npm run precarica` dopo aver aggiunto, tolto o spostato un modulo. Con --controlla non scrive: fallisce se l'elenco è vecchio. */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const radice = new URL('../', import.meta.url);
const pagina = new URL('index.html', radice);
const INIZIO = '<!-- moduli: npm run precarica -->';
const FINE = '<!-- fine moduli -->';

const moduli = readdirSync(new URL('src/', radice), { recursive: true })
  .map((nome) => nome.replaceAll('\\', '/'))
  .filter((nome) => nome.endsWith('.js'))
  .sort();
const righe = moduli.map((nome) => `<link rel="modulepreload" href="src/${nome}">`).join('\n');

const html = readFileSync(pagina, 'utf8');
const da = html.indexOf(INIZIO);
const a = html.indexOf(FINE);
if (da < 0 || a < 0) throw new Error('Segnaposto dei moduli mancanti in index.html');
const nuovo = `${html.slice(0, da)}${INIZIO}\n${righe}\n${html.slice(a)}`;

if (process.argv.includes('--controlla')) {
  if (nuovo !== html) {
    console.error('Elenco dei moduli non aggiornato: lancia `npm run precarica`');
    process.exit(1);
  }
} else writeFileSync(pagina, nuovo);
console.log(`${moduli.length} moduli da precaricare`);
