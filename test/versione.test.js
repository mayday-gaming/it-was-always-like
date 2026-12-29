import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { VERSIONE } from '../src/versione.js';

const leggi = (nome) => readFileSync(new URL(`../${nome}`, import.meta.url), 'utf8');

test('gioco, package.json, README e changelog hanno la stessa versione', () => {
  assert.equal(JSON.parse(leggi('package.json')).version, VERSIONE);
  assert.ok(leggi('README.md').includes(`![Version ${VERSIONE}]`), 'README.md');
  assert.equal(leggi('CHANGELOG.md').match(/^## \[(\d[^\]]*)\]/m)?.[1], VERSIONE);
});
