import assert from 'node:assert/strict';
import { test } from 'node:test';

import { eventi } from '../src/nucleo/eventi.js';
import { MacchinaAStati } from '../src/nucleo/macchina-a-stati.js';
import { deltaAngolo, gradino, limita, PI } from '../src/nucleo/matematica.js';

test('la macchina a stati esce dalla fase vecchia prima di entrare nella nuova', () => {
  const passi = [];
  const macchina = new MacchinaAStati(({ da, a }) => passi.push(`${da}>${a}`));
  macchina
    .registra('titolo', { esci: () => passi.push('esci titolo') })
    .registra('esplora', { entra: (dati, da) => passi.push(`entra da ${da} con ${dati.x}`) });
  macchina.vai('titolo');
  macchina.vai('esplora', { x: 1 });
  assert.deepEqual(passi, ['null>titolo', 'esci titolo', 'entra da titolo con 1', 'titolo>esplora']);
  assert.ok(macchina.in('pausa', 'esplora'));
});

test('solo la fase attuale viene aggiornata', () => {
  let conta = 0;
  const macchina = new MacchinaAStati().registra('ferma', {}).registra('viva', { aggiorna: (dt) => (conta += dt) });
  macchina.vai('ferma');
  macchina.aggiorna(1);
  macchina.vai('viva');
  macchina.aggiorna(2);
  assert.equal(conta, 2);
});

test('una fase sconosciuta è un errore, non un silenzio', () => {
  assert.throws(() => new MacchinaAStati().vai('altrove'), /sconosciuta/);
});

test('ci si può disiscrivere da un evento', () => {
  let conta = 0;
  const smetti = eventi.su('prova', (n) => (conta += n));
  eventi.emetti('prova', 2);
  smetti();
  eventi.emetti('prova', 2);
  assert.equal(conta, 2);
});

test('la rotazione sceglie sempre la strada più corta', () => {
  assert.ok(Math.abs(deltaAngolo(0.9 * PI, -0.9 * PI) - 0.2 * PI) < 1e-9);
  assert.ok(Math.abs(deltaAngolo(7 * PI, 0)) - PI < 1e-9);
});

test('limita e gradino restano nei bordi', () => {
  assert.equal(limita(5, 0, 1), 1);
  assert.equal(gradino(0, 1, -3), 0);
  assert.equal(gradino(0, 1, 3), 1);
});
