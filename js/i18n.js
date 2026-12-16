// Textos de la interfaz en español e inglés. Las palabras del juego siempre son en español.

const STRINGS = {
  es: {
    htmlLang: 'es-419',
    daily: (n) => `Palabra del día #${n}`,
    help: 'Cómo jugar',
    stats: 'Estadísticas',
    player: 'Jugador',
    langBtn: 'EN',
    langLabel: 'Switch to English',
    close: 'Cerrar',
    enter: 'Enviar',
    backspace: 'Borrar',
    notEnough: 'Faltan letras',
    notInList: 'No está en la lista de palabras',
    win: ['¡Genial!', '¡Increíble!', '¡Muy bien!', '¡Bien hecho!', '¡Uf, casi!', '¡Por poco!'],
    copied: '¡Imagen copiada! Pégala en tu chat',
    downloaded: 'Tu navegador no deja copiar imágenes: se descargó',
    wonBanner: '¡Lo lograste! La palabra era',
    lostBanner: 'La palabra era',
    played: 'Jugadas',
    winPct: '% Ganadas',
    streak: 'Racha',
    maxStreak: 'Mejor racha',
    distribution: 'Distribución de intentos',
    showLetters: 'Mostrar letras en la imagen (spoiler)',
    copy: 'Copiar imagen',
    share: 'Compartir…',
    playerTitle: 'Tu nombre',
    playerHint: 'Así aparecerás en los rankings con tus amigos.',
    playerError: 'Escribe un nombre de 2 a 20 caracteres.',
    save: 'Guardar',
    playerSaved: (n) => `¡Hola, ${n}!`,
    playingAs: (n) => `Jugando como ${n}`,
    nextWord: (t) => `Siguiente palabra en ${t}`,
    previewAlt: 'Vista previa de la imagen para compartir',
    helpHtml: `
      <p>Adivina la palabra secreta de <strong>5 letras</strong> en <strong>6 intentos</strong>.</p>
      <p>Después de cada intento, los colores te dan pistas:</p>
      <div class="example">
        <div class="mini-row"><span class="mini correct">G</span><span class="mini">A</span><span class="mini">T</span><span class="mini">O</span><span class="mini">S</span></div>
        <p><strong>G</strong> está en la palabra y en el lugar correcto.</p>
        <div class="mini-row"><span class="mini">P</span><span class="mini present">L</span><span class="mini">A</span><span class="mini">Y</span><span class="mini">A</span></div>
        <p><strong>L</strong> está en la palabra pero en otro lugar.</p>
        <div class="mini-row"><span class="mini">M</span><span class="mini">U</span><span class="mini">N</span><span class="mini absent">D</span><span class="mini">O</span></div>
        <p><strong>D</strong> no está en la palabra.</p>
      </div>
      <p class="note">No hace falta escribir acentos: <strong>ARBOL</strong> vale por <strong>ÁRBOL</strong>. La <strong>Ñ</strong> sí cuenta como letra distinta.</p>
      <p class="note">Hay una palabra nueva cada día, la misma para todos.</p>`,
  },
  en: {
    htmlLang: 'en',
    daily: (n) => `Daily word #${n}`,
    help: 'How to play',
    stats: 'Statistics',
    player: 'Player',
    langBtn: 'ES',
    langLabel: 'Cambiar a español',
    close: 'Close',
    enter: 'Enter',
    backspace: 'Delete',
    notEnough: 'Not enough letters',
    notInList: 'Not in the word list',
    win: ['Genius!', 'Amazing!', 'Great!', 'Well done!', 'Phew, close!', 'Just made it!'],
    copied: 'Image copied! Paste it in your chat',
    downloaded: "Your browser can't copy images, so it was downloaded",
    wonBanner: 'You got it! The word was',
    lostBanner: 'The word was',
    played: 'Played',
    winPct: 'Win %',
    streak: 'Streak',
    maxStreak: 'Max streak',
    distribution: 'Guess distribution',
    showLetters: 'Show letters in the image (spoiler)',
    copy: 'Copy image',
    share: 'Share…',
    playerTitle: 'Your name',
    playerHint: "This is how you'll show up in the rankings with your friends.",
    playerError: 'Enter a name between 2 and 20 characters.',
    save: 'Save',
    playerSaved: (n) => `Hi, ${n}!`,
    playingAs: (n) => `Playing as ${n}`,
    nextWord: (t) => `Next word in ${t}`,
    previewAlt: 'Preview of the image to share',
    helpHtml: `
      <p>Guess the secret <strong>5-letter Spanish word</strong> in <strong>6 tries</strong>.</p>
      <p>After each guess, the colors give you hints:</p>
      <div class="example">
        <div class="mini-row"><span class="mini correct">G</span><span class="mini">A</span><span class="mini">T</span><span class="mini">O</span><span class="mini">S</span></div>
        <p><strong>G</strong> is in the word and in the right spot.</p>
        <div class="mini-row"><span class="mini">P</span><span class="mini present">L</span><span class="mini">A</span><span class="mini">Y</span><span class="mini">A</span></div>
        <p><strong>L</strong> is in the word but in a different spot.</p>
        <div class="mini-row"><span class="mini">M</span><span class="mini">U</span><span class="mini">N</span><span class="mini absent">D</span><span class="mini">O</span></div>
        <p><strong>D</strong> is not in the word.</p>
      </div>
      <p class="note">All words are in <strong>Latin American Spanish</strong>, and every guess must be a real Spanish word.</p>
      <p class="note">You don't need to type accents: <strong>ARBOL</strong> counts as <strong>ÁRBOL</strong>. But <strong>Ñ</strong> is its own letter, different from N.</p>
      <p class="note">There's a new word every day, the same for everyone.</p>`,
  },
};

const KEY = 'palabrle:lang';

export function detectLang() {
  const saved = localStorage.getItem(KEY);
  if (saved === 'es' || saved === 'en') return saved;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'es'];
  return langs[0]?.toLowerCase().startsWith('es') ? 'es' : langs.some((l) => /^en/i.test(l)) ? 'en' : 'es';
}

let lang = 'es';
export const t = (key, ...args) => {
  const v = STRINGS[lang][key];
  return typeof v === 'function' ? v(...args) : v;
};
export const getLang = () => lang;

export function setLang(next, persist = false) {
  lang = next;
  if (persist) localStorage.setItem(KEY, next);
  document.documentElement.lang = t('htmlLang');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel));
    el.title = t(el.dataset.i18nLabel);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
}
