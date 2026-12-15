// Utilidades de fechas de donación.
// Se trabaja con cadenas "AAAA-MM-DD" y aritmética entera, sin `Date` ni `Intl`
// para interpretar o formatear, de modo que la zona horaria no pueda provocar
// desfases de un día.

const PATRON_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

interface PartesFecha {
  anio: number;
  mes: number;
  dia: number;
}

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

function diasDelMes(anio: number, mes: number): number {
  if (mes === 2) {
    return esBisiesto(anio) ? 29 : 28;
  }
  return mes === 4 || mes === 6 || mes === 9 || mes === 11 ? 30 : 31;
}

/** Descompone una fecha ISO estricta; devuelve null si no es una fecha real. */
function parsearIso(iso: string): PartesFecha | null {
  const coincidencia = PATRON_ISO.exec(iso);
  if (!coincidencia) {
    return null;
  }
  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);
  if (anio < 1 || mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes(anio, mes)) {
    return null;
  }
  return { anio, mes, dia };
}

/**
 * Indica si la cadena es una fecha de donación válida: formato estricto
 * AAAA-MM-DD, fecha real del calendario (con años bisiestos) y no posterior
 * al día de hoy. Solo se compara el día local de `hoy`, sin la hora.
 */
export function validarFechaDonacion(iso: string, hoy: Date): boolean {
  const partes = parsearIso(iso);
  if (!partes) {
    return false;
  }
  const valorFecha = (partes.anio * 100 + partes.mes) * 100 + partes.dia;
  const valorHoy = (hoy.getFullYear() * 100 + (hoy.getMonth() + 1)) * 100 + hoy.getDate();
  return valorFecha <= valorHoy;
}

/**
 * Convierte "AAAA-MM-DD" en "5 de marzo de 2026" (español de España).
 * Si la cadena no es una fecha real, la devuelve sin cambios.
 */
export function formatearFechaLarga(iso: string): string {
  const partes = parsearIso(iso);
  if (!partes) {
    return iso;
  }
  return `${partes.dia} de ${MESES[partes.mes - 1]} de ${partes.anio}`;
}
