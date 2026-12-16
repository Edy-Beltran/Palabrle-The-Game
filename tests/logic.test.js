import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, scoreGuess, dayNumber, dailyAnswer, shuffled } from '../js/logic.js';
import { ANSWERS, VALID } from '../js/words.js';

const s = (g, a) => scoreGuess(g, a).map((x) => x[0]).join('');

test('normalize quita acentos y conserva la ñ', () => {
  assert.equal(normalize('ÁRBOL'), 'arbol');
  assert.equal(normalize('pingüino'), 'pinguino');
  assert.equal(normalize('Niñez'), 'niñez');
});

test('scoreGuess: aciertos, presentes y ausentes', () => {
  assert.equal(s('gatos', 'gatos'), 'ccccc');
  assert.equal(s('arbol', 'árbol'), 'ccccc');
  assert.equal(s('perro', 'carta'), 'aacaa');
});

test('scoreGuess: letras repetidas no se cuentan de más', () => {
  assert.equal(s('papas', 'plato'), 'cpaaa');
  assert.equal(s('llama', 'pelea'), 'paaac');
  assert.equal(s('aaaaa', 'casas'), 'acaca');
});

test('la ñ es distinta de la n', () => {
  assert.equal(s('nieve', 'ñoños'), 'aaaaa');
});

test('cada respuesta es válida y de 5 letras', () => {
  for (const a of ANSWERS) {
    const n = normalize(a);
    assert.match(n, /^[a-zñ]{5}$/, a);
    assert.ok(VALID.has(n), a);
  }
});

test('palabra diaria: estable, distinta día a día, recorre toda la lista', () => {
  assert.equal(dayNumber(new Date(2026, 11, 16, 0, 1)), 1);
  assert.equal(dayNumber(new Date(2026, 11, 16, 23, 59)), 1);
  assert.equal(dayNumber(new Date(2026, 11, 17)), 2);
  assert.equal(dailyAnswer(ANSWERS, 5), dailyAnswer(ANSWERS, 5));
  const seen = new Set(Array.from({ length: ANSWERS.length }, (_, i) => dailyAnswer(ANSWERS, i + 1)));
  assert.equal(seen.size, ANSWERS.length);
  assert.equal(new Set(shuffled(ANSWERS)).size, ANSWERS.length);
});
