/** Formatea un número como pesos chilenos: 12900 -> "$12.900" */
export function formatoCLP(valor) {
  const numero = Number(valor) || 0;
  return '$' + Math.round(numero).toLocaleString('es-CL');
}

/** Formatea una fecha ISO a "03-12-2026 09:56". */
export function formatoFecha(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const dos = (n) => String(n).padStart(2, '0');
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)}-${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

/** Imagen de reemplazo (SVG) cuando un producto no tiene foto o la foto no existe. */
export function imagenReemplazo(texto = 'Azucarloco') {
  const limpio = String(texto).replace(/[<>&"']/g, '').slice(0, 26);
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 600 450'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffd6e5'/><stop offset='1' stop-color='#ffe9b8'/></linearGradient></defs>` +
    `<rect width='600' height='450' fill='url(#g)'/>` +
    `<text x='300' y='230' font-size='120' text-anchor='middle'>🍬</text>` +
    `<text x='300' y='330' font-size='26' text-anchor='middle' fill='#6b3a3a' font-family='sans-serif'>${limpio}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
