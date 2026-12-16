// Dibuja el tablero en un canvas y lo copia al portapapeles como imagen PNG.

const COLORS = {
  bg: '#14161c',
  text: '#f3f1ec',
  muted: '#9ca3af',
  accent: '#e8614a',
  correct: '#2f9e6e',
  present: '#e0a526',
  absent: '#343842',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// rows: [{ letters: 'gatos', states: ['correct', ...] }]
export function drawBoard({ title, score, rows, showLetters, footer }) {
  const scale = 2;
  const tile = 64;
  const gap = 8;
  const pad = 36;
  const header = 104;
  const footerH = footer ? 48 : 16;
  const width = pad * 2 + tile * 5 + gap * 4;
  const height = header + rows.length * (tile + gap) - gap + footerH + pad;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, height);

  const font = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `800 30px ${font}`;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(title, width / 2, 46);
  ctx.font = `700 20px ${font}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(score, width / 2, 80);

  rows.forEach((row, r) => {
    row.states.forEach((state, c) => {
      const x = pad + c * (tile + gap);
      const y = header + r * (tile + gap);
      ctx.fillStyle = COLORS[state];
      roundRect(ctx, x, y, tile, tile, 10);
      ctx.fill();
      if (showLetters) {
        ctx.fillStyle = '#fff';
        ctx.font = `800 32px ${font}`;
        ctx.fillText(row.letters[c].toUpperCase(), x + tile / 2, y + tile / 2 + 2);
      }
    });
  });

  if (footer) {
    ctx.font = `600 14px ${font}`;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(footer, width / 2, height - pad / 2 - 14);
  }
  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob falló'))), 'image/png'),
  );
}

// Debe llamarse directamente desde un clic: Safari exige que el ClipboardItem
// se cree dentro del gesto del usuario, por eso recibe la promesa del blob.
export async function copyImage(blobPromise) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    throw new Error('sin-soporte');
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
}

export function canShareFiles() {
  try {
    const f = new File([new Blob()], 'palabrle.png', { type: 'image/png' });
    return !!navigator.canShare?.({ files: [f] });
  } catch {
    return false;
  }
}

export async function shareImage(blob, text) {
  const file = new File([blob], 'palabrle.png', { type: 'image/png' });
  await navigator.share({ files: [file], text });
}

export function downloadImage(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'palabrle.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
