// Lógica pura del juego (sin DOM), para poder probarla con `npm test`.

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

// Quita acentos y diéresis pero conserva la ñ como letra propia.
export function normalize(word) {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/n\u0303/g, 'ñ')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

// Devuelve un arreglo con 'correct' | 'present' | 'absent' por letra.
// Maneja letras repetidas igual que el juego clásico: primero se marcan las
// correctas y luego las presentes, sin contar dos veces la misma letra.
export function scoreGuess(guess, answer) {
  const g = [...normalize(guess)];
  const a = [...normalize(answer)];
  const result = Array(g.length).fill('absent');
  const remaining = {};

  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) result[i] = 'correct';
    else remaining[a[i]] = (remaining[a[i]] || 0) + 1;
  }
  for (let i = 0; i < g.length; i++) {
    if (result[i] === 'correct') continue;
    if (remaining[g[i]] > 0) {
      result[i] = 'present';
      remaining[g[i]]--;
    }
  }
  return result;
}

// Día 1 = 16 de diciembre de 2026. Usa la fecha local del jugador.
const EPOCH = Date.UTC(2026, 11, 16);
export function dayNumber(date = new Date()) {
  const local = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((local - EPOCH) / 86400000) + 1;
}

// Barajado determinista para que el orden de las palabras no sea alfabético
// y sea el mismo para todos los jugadores.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, seed = 20261217) {
  const rand = mulberry32(seed);
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function dailyAnswer(answers, day) {
  const order = shuffled(answers);
  const i = (((day - 1) % order.length) + order.length) % order.length;
  return order[i];
}

// Combina estados para el teclado: correct > present > absent.
const RANK = { absent: 1, present: 2, correct: 3 };
export function betterState(current, next) {
  if (!current) return next;
  return RANK[next] > RANK[current] ? next : current;
}
