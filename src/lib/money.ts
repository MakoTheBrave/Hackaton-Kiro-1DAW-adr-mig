// Utilidades de importes en euros.
// Todo el cálculo se hace con céntimos enteros y manipulación de cadenas,
// sin aritmética de coma flotante, para evitar errores de redondeo.

export type ResultadoImporte =
  | { ok: true; centimos: number }
  | { ok: false; motivo: 'vacio' | 'no_numerico' | 'no_positivo' | 'decimales' };

// Número con signo opcional y, como mucho, un separador decimal (coma o punto).
const PATRON_NUMERO = /^(-?)(\d*)(?:[.,](\d*))?$/;

/**
 * Interpreta el texto de un importe escrito por el usuario y devuelve los
 * céntimos exactos. Acepta coma o punto como separador decimal, exige que sea
 * positivo y admite un máximo de dos decimales.
 */
export function parsearImporte(texto: string): ResultadoImporte {
  const limpio = texto.trim();
  if (limpio === '') {
    return { ok: false, motivo: 'vacio' };
  }

  const coincidencia = PATRON_NUMERO.exec(limpio);
  if (!coincidencia) {
    return { ok: false, motivo: 'no_numerico' };
  }

  const negativo = coincidencia[1] === '-';
  const parteEntera = coincidencia[2];
  const parteDecimal = coincidencia[3] ?? '';

  // Debe haber al menos un dígito (descarta "-", ".", ",", "-,").
  if (parteEntera === '' && parteDecimal === '') {
    return { ok: false, motivo: 'no_numerico' };
  }

  const todoCeros = /^0*$/.test(parteEntera + parteDecimal);
  if (negativo || todoCeros) {
    return { ok: false, motivo: 'no_positivo' };
  }

  if (parteDecimal.length > 2) {
    return { ok: false, motivo: 'decimales' };
  }

  const centimos = Number(parteEntera + parteDecimal.padEnd(2, '0'));
  if (!Number.isSafeInteger(centimos)) {
    // Cantidad demasiado grande para representarse con exactitud.
    return { ok: false, motivo: 'no_numerico' };
  }

  return { ok: true, centimos };
}

/**
 * Da formato español a una cantidad en céntimos: "1.234,56 €".
 * Punto como separador de miles, coma decimal y un espacio normal antes de "€".
 */
export function formatearEuros(centimos: number): string {
  const cadena = String(Math.trunc(Math.abs(centimos))).padStart(3, '0');
  const euros = cadena.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const resto = cadena.slice(-2);
  const signo = centimos < 0 ? '-' : '';
  return `${signo}${euros},${resto} €`;
}

/**
 * Inversa exacta de `formatearEuros`: devuelve los céntimos o `null` si el
 * texto no tiene el formato "1.234,56 €" (se admite también espacio no separable).
 */
export function parsearEuros(texto: string): number | null {
  const coincidencia = /^(-?)(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})[ \u00A0]€$/.exec(texto.trim());
  if (!coincidencia) {
    return null;
  }
  const signo = coincidencia[1] ?? '';
  const euros = coincidencia[2] ?? '';
  const decimales = coincidencia[3] ?? '';
  const centimos = Number(euros.replace(/\./g, '') + decimales);
  if (!Number.isSafeInteger(centimos)) {
    return null;
  }
  return signo === '-' && centimos !== 0 ? -centimos : centimos;
}
