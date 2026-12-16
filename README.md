# Palabrle

Juego de adivinar la palabra del día en 6 intentos, con palabras de 5 letras en **español latino**.

*Guess the daily 5-letter Spanish word in 6 tries. The interface is available in English (tap **EN**).*

- La interfaz está en **español o inglés** (botón ES/EN); las palabras siempre son en español. El idioma se elige solo según el navegador y se puede cambiar.
- Una palabra nueva cada día, la misma para todos (el día 1 fue el 16 de diciembre de 2026).
- No hace falta escribir acentos (ARBOL vale por ÁRBOL), pero la **Ñ** cuenta como letra propia.
- **Compartir:** al terminar, el botón *Copiar imagen* copia una imagen del tablero al portapapeles para pegarla en WhatsApp u otro chat. Por defecto la imagen solo muestra los colores, para no revelar la palabra. Hay una casilla para incluir las letras.
- La primera vez se pide el **nombre del jugador** (para los rankings). Se puede cambiar con el botón de perfil.
- Estadísticas y racha guardadas en el teléfono de cada jugador.
- Se puede instalar como app (PWA) y funciona sin internet.

## Publicarlo gratis con GitHub Pages

1. Une esta rama a `main`.
2. En GitHub ve a **Settings → Pages**.
3. En *Source* elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Guarda.
4. En un par de minutos el juego queda en `https://<tu-usuario>.github.io/Palabrle-The-Game/`.

Para copiar imágenes al portapapeles la página tiene que servirse por HTTPS. GitHub Pages ya lo hace.

## Cómo lo instalan tus amigos

Les mandas el enlace y:

- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal* / *Instalar app*.
- **iPhone (Safari):** botón Compartir → *Agregar a inicio*.

## Desarrollo

No necesita compilación: son archivos HTML, CSS y JavaScript.

```bash
npm install          # solo hace falta para regenerar la lista de palabras
npm test             # pruebas de la lógica del juego
npm start            # servidor local en http://localhost:8080
```

### Cambiar las palabras

- `data/answers.txt`: las respuestas posibles, una por línea y con acentos. Están elegidas a mano: palabras comunes en Latinoamérica, sin groserías ni nombres propios.
- Después de editarla, corre `npm run build:words` para regenerar `js/words.js`.
- Si cambias archivos del juego, sube el número de `CACHE` en `sw.js` para que los teléfonos descarguen la versión nueva.

Ojo: el orden de las palabras diarias depende de la lista completa. Si agregas o quitas respuestas, cambian las palabras de los días que vienen, pero el juego sigue funcionando.

## Créditos

La lista de palabras válidas para intentar sale de [an-array-of-spanish-words](https://github.com/words/an-array-of-spanish-words) (licencia MIT).
