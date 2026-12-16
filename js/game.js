import { ANSWERS, VALID } from './words.js';
import {
  WORD_LENGTH, MAX_GUESSES, normalize, scoreGuess, dayNumber, dailyAnswer, betterState,
} from './logic.js';
import {
  drawBoard, canvasToBlob, copyImage, canShareFiles, shareImage, downloadImage,
} from './share.js';
import { t, setLang, getLang, detectLang } from './i18n.js';

const $ = (sel) => document.querySelector(sel);
const KEY_ROWS = ['qwertyuiop', 'asdfghjklñ', ['enter', ...'zxcvbnm', 'back']];
const STORE = {
  daily: 'palabrle:daily',
  player: 'palabrle:player',
  stats: 'palabrle:stats',
  seenHelp: 'palabrle:seenHelp',
};

const load = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
};
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let game; // { answer, guesses: [], status: 'playing'|'won'|'lost', day? }
let current = '';
let busy = false;
let keyStates = {};

// ---------- Estado ----------

function newDailyGame() {
  const day = dayNumber();
  const saved = load(STORE.daily, null);
  if (saved && saved.day === day) return saved;
  return { day, answer: dailyAnswer(ANSWERS, day), guesses: [], status: 'playing' };
}

function persist() {
  save(STORE.daily, game);
}

function loadStats() {
  return load(STORE.stats, { played: 0, wins: 0, streak: 0, maxStreak: 0, dist: [0, 0, 0, 0, 0, 0], lastDay: null });
}

function recordResult(won) {
  const s = loadStats();
  if (s.lastDay === game.day) return;
  s.played++;
  if (won) {
    s.wins++;
    s.streak = s.lastWinDay === game.day - 1 ? s.streak + 1 : 1;
    s.maxStreak = Math.max(s.maxStreak, s.streak);
    s.dist[game.guesses.length - 1]++;
    s.lastWinDay = game.day;
  } else {
    s.streak = 0;
  }
  s.lastDay = game.day;
  save(STORE.stats, s);
}

// ---------- Render ----------

function buildBoard() {
  const board = $('#board');
  board.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    for (let c = 0; c < WORD_LENGTH; c++) {
      const t = document.createElement('div');
      t.className = 'tile';
      row.appendChild(t);
    }
    board.appendChild(row);
  }
}

function buildKeyboard() {
  const kb = $('#keyboard');
  kb.innerHTML = '';
  for (const keys of KEY_ROWS) {
    const row = document.createElement('div');
    row.className = 'kb-row';
    for (const k of keys) {
      const b = document.createElement('button');
      b.className = 'key';
      b.dataset.key = k;
      if (k === 'enter') { b.dataset.i18n = 'enter'; b.textContent = t('enter'); b.classList.add('wide'); }
      else if (k === 'back') { b.textContent = '⌫'; b.classList.add('wide'); b.dataset.i18nLabel = 'backspace'; }
      else b.textContent = k;
      row.appendChild(b);
    }
    kb.appendChild(row);
  }
  kb.addEventListener('click', (e) => {
    const btn = e.target.closest('.key');
    if (!btn) return;
    btn.blur(); // si queda enfocada, Enter del teclado físico la volvería a pulsar
    handleKey(btn.dataset.key);
  });
}

function rowEl(i) { return $('#board').children[i]; }

function paintRow(i, word, states) {
  const tiles = rowEl(i).children;
  for (let c = 0; c < WORD_LENGTH; c++) {
    const t = tiles[c];
    t.textContent = word[c] ?? '';
    t.className = 'tile' + (word[c] ? ' filled' : '');
    if (states) t.classList.add('revealed', states[c]);
  }
}

function renderAll() {
  keyStates = {};
  for (let r = 0; r < MAX_GUESSES; r++) {
    const g = game.guesses[r];
    if (g) {
      const states = scoreGuess(g, game.answer);
      paintRow(r, g, states);
      [...g].forEach((ch, i) => { keyStates[ch] = betterState(keyStates[ch], states[i]); });
    } else if (r === game.guesses.length && game.status === 'playing') {
      paintRow(r, current);
    } else {
      paintRow(r, '');
    }
  }
  paintKeyboard();
  $('#subtitle').textContent = t('daily', game.day);
}

function paintKeyboard() {
  document.querySelectorAll('.key').forEach((b) => {
    b.classList.remove('correct', 'present', 'absent');
    const s = keyStates[b.dataset.key];
    if (s) b.classList.add(s);
  });
}

function toast(msg, ms = 1600) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toasts').prepend(el);
  setTimeout(() => el.remove(), ms);
}

function shake() {
  const row = rowEl(game.guesses.length);
  row.classList.remove('shake');
  void row.offsetWidth;
  row.classList.add('shake');
}

// ---------- Juego ----------

function handleKey(k) {
  if (busy || game.status !== 'playing') return;
  if (k === 'enter') return submit();
  if (k === 'back') current = current.slice(0, -1);
  else if (current.length < WORD_LENGTH) current += k;
  paintRow(game.guesses.length, current);
}

async function submit() {
  if (current.length < WORD_LENGTH) { shake(); return toast(t('notEnough')); }
  if (!VALID.has(current)) { shake(); return toast(t('notInList')); }

  busy = true;
  const r = game.guesses.length;
  const guess = current;
  const states = scoreGuess(guess, game.answer);
  game.guesses.push(guess);
  current = '';

  const won = guess === normalize(game.answer);
  if (won) game.status = 'won';
  else if (game.guesses.length === MAX_GUESSES) game.status = 'lost';
  persist();
  if (game.status !== 'playing') recordResult(won);

  await revealRow(r, guess, states);
  [...guess].forEach((ch, i) => { keyStates[ch] = betterState(keyStates[ch], states[i]); });
  paintKeyboard();
  busy = false;

  if (won) {
    bounceRow(r);
    toast(t('win')[r]);
    setTimeout(openStats, 1600);
  } else if (game.status === 'lost') {
    toast(game.answer.toUpperCase(), 2500);
    setTimeout(openStats, 1800);
  }
}

function revealRow(r, word, states) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = reduce ? 0 : 280;
  const tiles = rowEl(r).children;
  return new Promise((resolve) => {
    for (let c = 0; c < WORD_LENGTH; c++) {
      setTimeout(() => {
        if (!reduce) tiles[c].classList.add('flip');
        setTimeout(() => tiles[c].classList.add('revealed', states[c]), reduce ? 0 : 250);
      }, c * step);
    }
    setTimeout(resolve, WORD_LENGTH * step + (reduce ? 0 : 250));
  });
}

function bounceRow(r) {
  [...rowEl(r).children].forEach((t, i) => {
    setTimeout(() => { t.classList.remove('flip'); t.classList.add('bounce'); }, i * 90);
  });
}

function startGame() {
  game = newDailyGame();
  current = '';
  persist();
  buildBoard();
  renderAll();
}

// ---------- Estadísticas y compartir ----------

function shareCanvas() {
  const rows = game.guesses.map((g) => ({ letters: g, states: scoreGuess(g, game.answer) }));
  const score = `${game.status === 'won' ? game.guesses.length : 'X'}/${MAX_GUESSES}`;
  return drawBoard({
    title: `Palabrle #${game.day}`,
    score,
    rows,
    showLetters: $('#share-letters').checked,
    footer: location.host ? (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '') : '',
  });
}

function updatePreview() {
  $('#share-preview').src = shareCanvas().toDataURL('image/png');
}

function openStats() {
  const s = loadStats();
  $('#st-played').textContent = s.played;
  $('#st-pct').textContent = s.played ? Math.round((s.wins / s.played) * 100) : 0;
  $('#st-streak').textContent = s.streak;
  $('#st-max').textContent = s.maxStreak;

  const max = Math.max(1, ...s.dist);
  const dist = $('#distribution');
  dist.innerHTML = '';
  s.dist.forEach((n, i) => {
    const row = document.createElement('div');
    row.className = 'dist-row';
    const hl = game.status === 'won' && game.guesses.length === i + 1;
    row.innerHTML = `<span>${i + 1}</span><div class="dist-bar${hl ? ' highlight' : ''}" style="width:${Math.max(8, (n / max) * 100)}%">${n}</div>`;
    dist.appendChild(row);
  });

  const done = game.status !== 'playing';
  const banner = $('#result-banner');
  banner.hidden = !done;
  if (done) {
    banner.innerHTML = t(game.status === 'won' ? 'wonBanner' : 'lostBanner')
      + `<span class="answer">${game.answer.toUpperCase()}</span>`;
  }
  $('#share-area').hidden = !done;
  $('#btn-share').hidden = !canShareFiles();
  if (done) updatePreview();

  const dlg = $('#dlg-stats');
  if (!dlg.open) dlg.showModal();
}

// ---------- Jugador ----------

const MAX_NAME = 20;
const getPlayer = () => localStorage.getItem(STORE.player) || '';

function cleanName(raw) {
  return raw.normalize('NFC').replace(/\s+/g, ' ').trim();
}

function openPlayer() {
  const dlg = $('#dlg-player');
  const required = !getPlayer();
  dlg.classList.toggle('locked', required);
  dlg.querySelector('[data-close]').hidden = required;
  $('#player-name').value = getPlayer();
  $('#player-error').hidden = true;
  dlg.showModal();
  $('#player-name').focus();
}

function savePlayer(e) {
  e.preventDefault();
  const name = cleanName($('#player-name').value);
  if (name.length < 2 || name.length > MAX_NAME) {
    $('#player-error').hidden = false;
    return;
  }
  const first = !getPlayer();
  localStorage.setItem(STORE.player, name);
  $('#dlg-player').close();
  renderPlayer();
  toast(t('playerSaved', name));
  if (first && !localStorage.getItem(STORE.seenHelp)) {
    localStorage.setItem(STORE.seenHelp, '1');
    $('#dlg-help').showModal();
  }
}

function renderPlayer() {
  $('#stats-player').textContent = getPlayer() ? t('playingAs', getPlayer()) : '';
}

async function onCopy() {
  const blobPromise = canvasToBlob(shareCanvas());
  try {
    await copyImage(blobPromise);
    toast(t('copied'));
  } catch {
    const blob = await blobPromise;
    if (canShareFiles()) {
      try { await shareImage(blob); return; } catch { /* cancelado */ }
    } else {
      downloadImage(blob);
      toast(t('downloaded'));
    }
  }
}

async function onShare() {
  const blob = await canvasToBlob(shareCanvas());
  try { await shareImage(blob); } catch { /* cancelado por el usuario */ }
}

function tickCountdown() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.max(0, Math.floor((next - now) / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  $('#countdown').textContent = t('nextWord', `${hh}:${mm}:${ss}`);
  if (game.day !== dayNumber() && !$('#dlg-stats').open) startGame();
}

// ---------- Inicio ----------

function applyLang(lang, persist) {
  setLang(lang, persist);
  if (game) renderAll();
  renderPlayer();
  if ($('#dlg-stats').open) openStats();
  tickCountdown();
}

function init() {
  buildKeyboard();
  setLang(detectLang());
  startGame();

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Enter') { e.preventDefault(); handleKey('enter'); }
    else if (e.key === 'Backspace') handleKey('back');
    else {
      const k = normalize(e.key);
      if (/^[a-zñ]$/.test(k)) handleKey(k);
    }
  });

  $('#btn-lang').onclick = () => applyLang(getLang() === 'es' ? 'en' : 'es', true);
  $('#btn-help').onclick = () => $('#dlg-help').showModal();
  $('#btn-stats').onclick = openStats;
  $('#btn-player').onclick = openPlayer;
  $('#player-form').onsubmit = savePlayer;
  $('#player-name').oninput = () => { $('#player-error').hidden = true; };
  $('#btn-copy').onclick = onCopy;
  $('#btn-share').onclick = onShare;
  $('#share-letters').onchange = updatePreview;

  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (d.classList.contains('locked')) return;
      if ((e.target === d && outside) || e.target.closest('[data-close]')) d.close();
    });
  });

  // Sin nombre no se puede cerrar la ventana del jugador.
  $('#dlg-player').addEventListener('cancel', (e) => {
    if ($('#dlg-player').classList.contains('locked')) e.preventDefault();
  });

  renderPlayer();
  if (!getPlayer()) openPlayer();
  else if (!localStorage.getItem(STORE.seenHelp)) {
    localStorage.setItem(STORE.seenHelp, '1');
    $('#dlg-help').showModal();
  }

  tickCountdown();
  setInterval(tickCountdown, 1000);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js');
  }
}

init();
