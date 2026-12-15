// Persistencia del estado en localStorage (ver design.md, "storage.ts").
// Ninguna función de este módulo lanza excepciones.

import { obtenerDatosDemo } from '../data/demo';
import type { AppState, Direccion, Donacion, Donante, Entidad, FormaPago } from '../types';

export const CLAVE_ALMACEN = 'ong-donaciones:v1';

export type AvisoCarga = 'datos_invalidos' | 'almacen_no_disponible';
export type MotivoFalloGuardado = 'no_disponible' | 'cuota';

const FORMAS_PAGO: readonly FormaPago[] = ['transferencia', 'tarjeta', 'bizum', 'domiciliacion'];

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esTexto(valor: unknown): valor is string {
  return typeof valor === 'string';
}

function esDireccion(valor: unknown): valor is Direccion {
  return (
    esObjeto(valor) &&
    esTexto(valor.tipoVia) &&
    esTexto(valor.nombreVia) &&
    esTexto(valor.numero) &&
    esTexto(valor.codigoPostal) &&
    esTexto(valor.localidad) &&
    esTexto(valor.provincia)
  );
}

function esEntidad(valor: unknown): valor is Entidad {
  return (
    esObjeto(valor) &&
    esTexto(valor.denominacion) &&
    esTexto(valor.nif) &&
    esDireccion(valor.domicilio) &&
    typeof valor.acogidaLey49 === 'boolean'
  );
}

function esDonante(valor: unknown): valor is Donante {
  return (
    esObjeto(valor) &&
    esTexto(valor.id) &&
    esTexto(valor.nombre) &&
    esTexto(valor.nif) &&
    esDireccion(valor.domicilio) &&
    valor.consentimientoRgpd === true &&
    esTexto(valor.creadoEn)
  );
}

/** Comprueba el formato AAAA-MM-DD y que la fecha exista en el calendario. */
function esFechaIso(valor: unknown): valor is string {
  if (!esTexto(valor) || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const anio = Number(valor.slice(0, 4));
  const mes = Number(valor.slice(5, 7));
  const dia = Number(valor.slice(8, 10));
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  );
}

function esDonacion(valor: unknown): valor is Donacion {
  return (
    esObjeto(valor) &&
    esTexto(valor.id) &&
    esTexto(valor.donanteId) &&
    esFechaIso(valor.fecha) &&
    typeof valor.centimos === 'number' &&
    Number.isSafeInteger(valor.centimos) &&
    valor.centimos > 0 &&
    FORMAS_PAGO.includes(valor.formaPago as FormaPago) &&
    typeof valor.recurrente === 'boolean'
  );
}

/** Validación estructural manual del estado completo, incluida la integridad referencial. */
export function esAppState(valor: unknown): valor is AppState {
  if (!esObjeto(valor) || valor.version !== 1 || !esEntidad(valor.entidad)) return false;
  const { donantes, donaciones } = valor;
  if (!Array.isArray(donantes) || !Array.isArray(donaciones)) return false;
  if (!donantes.every(esDonante) || !donaciones.every(esDonacion)) return false;
  const idsDonantes = new Set((donantes as Donante[]).map((d) => d.id));
  return (donaciones as Donacion[]).every((d) => idsDonantes.has(d.donanteId));
}

/**
 * Carga el estado guardado. Si no hay nada guardado, devuelve la demo sin aviso
 * (primera carga). Si los datos son ilegibles o inválidos, devuelve la demo con
 * el aviso 'datos_invalidos'. Si el almacén no está disponible, devuelve la demo
 * con 'almacen_no_disponible'.
 */
export function cargarEstado(almacen: Storage | null): { estado: AppState; aviso?: AvisoCarga } {
  if (almacen === null) {
    return { estado: obtenerDatosDemo(), aviso: 'almacen_no_disponible' };
  }

  let bruto: string | null;
  try {
    bruto = almacen.getItem(CLAVE_ALMACEN);
  } catch {
    return { estado: obtenerDatosDemo(), aviso: 'almacen_no_disponible' };
  }

  if (bruto === null) {
    return { estado: obtenerDatosDemo() };
  }

  try {
    const analizado: unknown = JSON.parse(bruto);
    if (esAppState(analizado)) {
      return { estado: analizado };
    }
  } catch {
    // JSON ilegible: se trata igual que una estructura inválida.
  }
  return { estado: obtenerDatosDemo(), aviso: 'datos_invalidos' };
}

/** Indica si la excepción corresponde a una cuota de almacenamiento agotada. */
function esErrorDeCuota(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const { name, code } = error as { name?: unknown; code?: unknown };
  return (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    code === 22 ||
    code === 1014
  );
}

/** Guarda el estado serializado. Captura cualquier excepción del almacén. */
export function guardarEstado(
  almacen: Storage | null,
  estado: AppState,
): { ok: true } | { ok: false; motivo: MotivoFalloGuardado } {
  if (almacen === null) return { ok: false, motivo: 'no_disponible' };
  try {
    almacen.setItem(CLAVE_ALMACEN, JSON.stringify(estado));
    return { ok: true };
  } catch (error) {
    return { ok: false, motivo: esErrorDeCuota(error) ? 'cuota' : 'no_disponible' };
  }
}
