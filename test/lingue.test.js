import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { en } from '../src/lingue/en.js';
import { it } from '../src/lingue/it.js';
import { scegliLingua } from '../src/lingue/lingua.js';

/** Percorso e tipo di ogni voce. Le frasi pescate a caso possono essere di numero diverso, tutto il resto no. */
const LIBERE = /^voce\.(bugie|dopoUnErrore|seRispondi\w+)$/;
function forma(valore, percorso = '') {
  if (LIBERE.test(percorso)) return [`${percorso}: elenco`];
  if (typeof valore !== 'object' || valore === null) return [`${percorso}: ${valore === null ? 'null' : typeof valore}`];
  return Object.entries(valore).flatMap(([chiave, figlio]) => forma(figlio, percorso ? `${percorso}.${chiave}` : chiave));
}

test('italiano e inglese hanno le stesse chiavi', () => {
  assert.deepEqual(forma(en).sort(), forma(it).sort());
});

test('nessuna frase vuota, tranne il primo arrivo', () => {
  for (const lingua of [it, en]) {
    const vuote = JSON.stringify({ ...lingua, voce: { ...lingua.voce, arrivi: lingua.voce.arrivi.slice(1) } }).match(/""/g);
    assert.equal(vuote, null, lingua.codice);
  }
});

test('la risposta giusta è la stessa nelle due lingue', () => {
  assert.deepEqual(
    en.voce.domande.map(({ giusta }) => giusta),
    it.voce.domande.map(({ giusta }) => giusta),
  );
});

test('ogni anomalia ha un nome, e ogni nome un’anomalia', () => {
  const cartella = new URL('../src/anomalie/', import.meta.url);
  const id = readdirSync(cartella)
    .flatMap((file) => [...readFileSync(new URL(file, cartella), 'utf8').matchAll(/numero: \d+,\s+id: '([^']+)'/g)])
    .map(([, trovato]) => trovato);
  assert.deepEqual(id.sort(), Object.keys(it.anomalie).sort());
});

test('ogni testo chiesto da index.html esiste', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [, percorso] of html.matchAll(/data-(?:testo|etichetta)="([^"]+)"/g))
    assert.equal(typeof percorso.split('.').reduce((dove, chiave) => dove?.[chiave], it), 'string', percorso);
});

test('la lingua: prima l’indirizzo, poi la scelta salvata, poi il browser', () => {
  assert.equal(scegliLingua({ indirizzo: '?lang=en', salvata: 'it', preferite: ['it-IT'] }), 'en');
  assert.equal(scegliLingua({ salvata: 'it', preferite: ['en-GB'] }), 'it');
  assert.equal(scegliLingua({ preferite: ['it-CH', 'en'] }), 'it');
  assert.equal(scegliLingua({ indirizzo: '?lang=xx', preferite: ['fr'] }), 'en');
});
