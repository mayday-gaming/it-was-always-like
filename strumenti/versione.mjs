/* Lo chiama `npm version` dopo aver alzato il numero in package.json: porta la stessa versione nel gioco, nel
   README e nel changelog. Le novità vanno scritte prima, nel changelog, sotto «## [Unreleased]». */

import { readFileSync, writeFileSync } from 'node:fs';

const file = (nome) => new URL(`../${nome}`, import.meta.url);
const leggi = (nome) => readFileSync(file(nome), 'utf8');
const { version } = JSON.parse(leggi('package.json'));

function sostituisci(nome, cerca, nuovo) {
  const prima = leggi(nome);
  if (!cerca.test(prima)) {
    console.error(`${nome}: non trovo ${cerca}`);
    process.exit(1);
  }
  return [nome, prima.replace(cerca, nuovo)];
}

const oggi = new Date().toISOString().slice(0, 10);
const repo = 'https://github.com/mayday-gaming/it-was-always-like/releases/tag/';

/* prima si controlla tutto, poi si scrive: o cambiano tutti i file o nessuno */
const cambi = [
  sostituisci('src/versione.js', /VERSIONE = '[^']+'/, `VERSIONE = '${version}'`),
  sostituisci('README.md', /Version [^\]]+\]\(https:\/\/img\.shields\.io\/badge\/version-[^)]+-b9a67c\)/, () => {
    const etichetta = version.replaceAll('-', '--');
    return `Version ${version}](https://img.shields.io/badge/version-${etichetta}-b9a67c)`;
  }),
  sostituisci('CHANGELOG.md', /^## \[Unreleased\]\n/m, `## [Unreleased]\n\n## [${version}] - ${oggi}\n`),
];
const changelog = cambi[2];
changelog[1] = `${changelog[1].trimEnd()}\n[${version}]: ${repo}${version}\n`;
for (const [nome, testo] of cambi) writeFileSync(file(nome), testo);
console.log(`Versione ${version}`);
