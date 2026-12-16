// Genera js/words.js a partir de:
//  - data/answers.txt: respuestas curadas a mano (con acentos), una por línea.
//  - an-array-of-spanish-words (MIT): diccionario para validar intentos.
// Uso: npm install && npm run build:words
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { normalize } from '../js/logic.js';

const require = createRequire(import.meta.url);
const dictionary = require('an-array-of-spanish-words');

const answers = readFileSync(new URL('../data/answers.txt', import.meta.url), 'utf8')
  .split('\n').map((w) => w.trim().toLowerCase()).filter(Boolean);

const valid = new Set();
for (const w of dictionary) {
  const n = normalize(w);
  if (/^[a-zñ]{5}$/.test(n)) valid.add(n);
}
const seen = new Set();
for (const a of answers) {
  const n = normalize(a);
  if (!/^[a-zñ]{5}$/.test(n)) throw new Error(`Respuesta inválida: ${a}`);
  if (seen.has(n)) throw new Error(`Respuesta repetida: ${a}`);
  seen.add(n);
  valid.add(n);
}

const out = `// Archivo generado por scripts/build-words.mjs. No editar a mano.
// Respuestas: data/answers.txt. Diccionario: an-array-of-spanish-words (licencia MIT).
export const ANSWERS = ${JSON.stringify(answers)};
export const VALID = new Set(${JSON.stringify([...valid].sort().join(' '))}.split(' '));
`;
writeFileSync(new URL('../js/words.js', import.meta.url), out);
console.log(`${answers.length} respuestas, ${valid.size} palabras válidas`);
