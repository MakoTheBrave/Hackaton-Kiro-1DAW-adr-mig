// Validación de identificadores fiscales españoles (NIF, NIE y CIF).
// Son funciones puras, sin dependencias de React ni del navegador.

export type TipoIdentificador = 'NIF' | 'NIE' | 'CIF';

export type ResultadoIdentificador =
  | { valido: true; tipo: TipoIdentificador; normalizado: string }
  | { valido: false; motivo: 'vacio' | 'formato' | 'control' };

// Tabla oficial de letras de control de NIF y NIE (resto del número entre 23).
const LETRAS_NIF = 'TRWAGMYFPDXBNJZSQVHLCKE';
// Letras de control del CIF: índice 0 = dígito 0 -> 'J', 1 -> 'A', etc.
const LETRAS_CIF = 'JABCDEFGHI';
// Tipos de entidad en los que el control del CIF debe ser una letra.
const CIF_SOLO_LETRA = 'PQRSNW';
// Tipos de entidad en los que el control del CIF debe ser un dígito.
const CIF_SOLO_DIGITO = 'ABEH';

const REGEX_NIF = /^\d{8}[A-Z]$/;
const REGEX_NIE = /^[XYZ]\d{7}[A-Z]$/;
const REGEX_CIF = /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-Z]$/;

/** Recorta, pasa a mayúsculas y elimina todos los espacios y guiones. */
export function normalizarIdentificador(valor: string): string {
  return valor.trim().toUpperCase().replace(/[\s-]/g, '');
}

function letraNif(numero: number): string {
  return LETRAS_NIF.charAt(numero % 23);
}

function controlCifValido(normalizado: string): boolean {
  const tipo = normalizado.charAt(0);
  const digitos = normalizado.slice(1, 8);
  const control = normalizado.charAt(8);

  let sumaPares = 0;
  let sumaImpares = 0;
  for (let i = 0; i < digitos.length; i++) {
    const d = Number(digitos.charAt(i));
    if (i % 2 === 0) {
      // Posiciones impares (1.ª, 3.ª...): se duplica y se suman las cifras del resultado.
      const doble = d * 2;
      sumaImpares += Math.floor(doble / 10) + (doble % 10);
    } else {
      sumaPares += d;
    }
  }

  const digitoControl = (10 - ((sumaPares + sumaImpares) % 10)) % 10;
  const letraControl = LETRAS_CIF.charAt(digitoControl);

  if (CIF_SOLO_LETRA.includes(tipo)) return control === letraControl;
  if (CIF_SOLO_DIGITO.includes(tipo)) return control === String(digitoControl);
  // Resto de tipos: se admite cualquiera de las dos formas.
  return control === String(digitoControl) || control === letraControl;
}

/** Valida un NIF, NIE o CIF tras normalizarlo. */
export function validarIdentificador(valor: string): ResultadoIdentificador {
  const normalizado = normalizarIdentificador(valor);

  if (normalizado === '') return { valido: false, motivo: 'vacio' };

  if (REGEX_NIF.test(normalizado)) {
    const ok = letraNif(Number(normalizado.slice(0, 8))) === normalizado.charAt(8);
    return ok
      ? { valido: true, tipo: 'NIF', normalizado }
      : { valido: false, motivo: 'control' };
  }

  if (REGEX_NIE.test(normalizado)) {
    // X, Y y Z equivalen a 0, 1 y 2 antes de calcular la letra.
    const prefijo = 'XYZ'.indexOf(normalizado.charAt(0));
    const numero = Number(`${prefijo}${normalizado.slice(1, 8)}`);
    const ok = letraNif(numero) === normalizado.charAt(8);
    return ok
      ? { valido: true, tipo: 'NIE', normalizado }
      : { valido: false, motivo: 'control' };
  }

  if (REGEX_CIF.test(normalizado)) {
    return controlCifValido(normalizado)
      ? { valido: true, tipo: 'CIF', normalizado }
      : { valido: false, motivo: 'control' };
  }

  return { valido: false, motivo: 'formato' };
}
