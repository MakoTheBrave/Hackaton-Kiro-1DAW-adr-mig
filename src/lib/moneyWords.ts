// Importe en letra, en mayúsculas y en español de España.
// Se trabaja con céntimos enteros y sin aritmética de coma flotante.

/** Máximo soportado: 999.999.999,99 € expresado en céntimos. */
const MAXIMO_CENTIMOS = 99_999_999_999;

// Del 0 al 29. Se usa siempre la forma apocopada ("UN", "VEINTIÚN") porque
// el número va siempre delante de un sustantivo masculino (euros, céntimos,
// mil, millón).
const UNIDADES = [
  'CERO', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE',
  'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE',
  'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIÚN', 'VEINTIDÓS', 'VEINTITRÉS',
  'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE',
] as const;

const DECENAS = [
  '', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA',
] as const;

const CENTENAS = [
  '', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS',
  'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS',
] as const;

/** Convierte un entero de 1 a 999 en palabras. */
function menorDeMil(n: number): string {
  const partes: string[] = [];
  const centenas = Math.floor(n / 100);
  const resto = n % 100;

  if (centenas > 0) {
    // "CIEN" exacto, "CIENTO" si hay más cifras.
    partes.push(centenas === 1 && resto === 0 ? 'CIEN' : CENTENAS[centenas] ?? '');
  }

  if (resto > 0) {
    if (resto < 30) {
      partes.push(UNIDADES[resto] ?? '');
    } else {
      const decena = DECENAS[Math.floor(resto / 10)] ?? '';
      const unidad = resto % 10;
      partes.push(unidad === 0 ? decena : `${decena} Y ${UNIDADES[unidad] ?? ''}`);
    }
  }

  return partes.join(' ');
}

/** Convierte un entero de 1 a 999.999.999 en palabras, sin el sustantivo final. */
function enteroEnLetra(n: number): string {
  const millones = Math.floor(n / 1_000_000);
  const miles = Math.floor((n % 1_000_000) / 1000);
  const unidades = n % 1000;
  const partes: string[] = [];

  if (millones > 0) {
    partes.push(millones === 1 ? 'UN MILLÓN' : `${menorDeMil(millones)} MILLONES`);
  }
  if (miles > 0) {
    // "MIL", nunca "UN MIL".
    partes.push(miles === 1 ? 'MIL' : `${menorDeMil(miles)} MIL`);
  }
  if (unidades > 0) {
    partes.push(menorDeMil(unidades));
  }

  return partes.join(' ');
}

/**
 * Devuelve el importe en letra a partir de céntimos enteros positivos.
 * Ejemplo: 123456 → "MIL DOSCIENTOS TREINTA Y CUATRO EUROS CON CINCUENTA Y SEIS CÉNTIMOS".
 * Lanza `RangeError` si no es un entero positivo o supera 999.999.999,99 €.
 */
export function importeEnLetra(centimos: number): string {
  if (!Number.isInteger(centimos) || centimos < 1 || centimos > MAXIMO_CENTIMOS) {
    throw new RangeError(
      'El importe debe ser un número entero positivo de céntimos, hasta 99999999999.',
    );
  }

  const euros = Math.floor(centimos / 100);
  const cents = centimos % 100;

  let texto: string;
  if (euros === 0) {
    texto = 'CERO EUROS';
  } else {
    const letras = enteroEnLetra(euros);
    if (euros === 1) {
      texto = 'UN EURO';
    } else if (euros % 1_000_000 === 0) {
      // Millones exactos: "UN MILLÓN DE EUROS".
      texto = `${letras} DE EUROS`;
    } else {
      texto = `${letras} EUROS`;
    }
  }

  if (cents > 0) {
    texto += ` CON ${menorDeMil(cents)} ${cents === 1 ? 'CÉNTIMO' : 'CÉNTIMOS'}`;
  }

  return texto;
}
