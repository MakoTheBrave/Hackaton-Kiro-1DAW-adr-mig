// Validación de los formularios de Entidad, Donante y Donación.
// Son funciones puras: devuelven un objeto con un mensaje por campo con error
// (vacío si todo es correcto). Los mensajes dicen qué falla y cómo corregirlo.

import { validarFechaDonacion } from './dates';
import { normalizarIdentificador, validarIdentificador } from './identifiers';
import { parsearImporte } from './money';
import type { Direccion, Donante, FormaPago } from '../types';

/** Mensajes de error por campo; solo aparecen las claves con error. */
export type Errores<T> = Partial<Record<keyof T, string>>;

// ---------------------------------------------------------------------------
// Tipos de formulario. Todos los campos de texto se reciben tal cual los
// escribe la persona usuaria (sin normalizar).
// El domicilio va anidado, igual que en `Direccion`. Las claves de error del
// domicilio usan notación con punto ("domicilio.codigoPostal") para poder
// enlazar cada mensaje con su input.
// ---------------------------------------------------------------------------

export interface EntidadForm {
  denominacion: string;
  nif: string;
  domicilio: Direccion;
  acogidaLey49: boolean;
}

export interface DonanteForm {
  nombre: string;
  nif: string;
  domicilio: Direccion;
  consentimiento: boolean;
}

export interface DonacionForm {
  donanteId: string;
  fecha: string; // "AAAA-MM-DD"
  importe: string; // texto tal cual se escribe, p. ej. "1.234,56" o "50"
  formaPago: string; // se comprueba contra FormaPago
  recurrente: boolean;
}

/** Claves de error de los campos del domicilio, con prefijo "domicilio.". */
export type CampoDomicilio = `domicilio.${keyof Direccion}`;

export type CampoEntidad = 'denominacion' | 'nif' | CampoDomicilio | 'acogidaLey49';
export type CampoDonante = 'nombre' | 'nif' | CampoDomicilio | 'consentimiento';
export type CampoDonacion = keyof DonacionForm;

export type ErroresEntidad = Errores<Record<CampoEntidad, unknown>>;
export type ErroresDonante = Errores<Record<CampoDonante, unknown>>;
export type ErroresDonacion = Errores<Record<CampoDonacion, unknown>>;

// ---------------------------------------------------------------------------
// Orden de los campos en cada formulario (sirve para mover el foco).
// ---------------------------------------------------------------------------

const CAMPOS_DOMICILIO: readonly CampoDomicilio[] = [
  'domicilio.tipoVia',
  'domicilio.nombreVia',
  'domicilio.numero',
  'domicilio.codigoPostal',
  'domicilio.localidad',
  'domicilio.provincia',
];

export const ORDEN_CAMPOS_ENTIDAD: readonly CampoEntidad[] = [
  'denominacion',
  'nif',
  ...CAMPOS_DOMICILIO,
  'acogidaLey49',
];

export const ORDEN_CAMPOS_DONANTE: readonly CampoDonante[] = [
  'nombre',
  'nif',
  ...CAMPOS_DOMICILIO,
  'consentimiento',
];

export const ORDEN_CAMPOS_DONACION: readonly CampoDonacion[] = [
  'donanteId',
  'fecha',
  'importe',
  'formaPago',
  'recurrente',
];

/**
 * Devuelve el primer campo con error según el orden del formulario, o
 * `undefined` si no hay errores. Úsese para mover el foco tras validar.
 */
export function ordenCampos<C extends string>(
  errores: Partial<Record<C, string>>,
  orden: readonly C[],
): C | undefined {
  return orden.find((campo) => errores[campo] !== undefined);
}

// ---------------------------------------------------------------------------
// Utilidades internas
// ---------------------------------------------------------------------------

const FORMAS_PAGO: readonly FormaPago[] = ['transferencia', 'tarjeta', 'bizum', 'domiciliacion'];

const PATRON_CODIGO_POSTAL = /^\d{5}$/;

function vacio(texto: string): boolean {
  return texto.trim() === '';
}

function validarIdentificadorCampo(valor: string, etiqueta: string): string | undefined {
  const resultado = validarIdentificador(valor);
  if (resultado.valido) return undefined;
  switch (resultado.motivo) {
    case 'vacio':
      return `Indica el ${etiqueta}.`;
    case 'formato':
      return `El ${etiqueta} no tiene un formato válido. Escribe 8 números y una letra (NIF), X, Y o Z con 7 números y una letra (NIE), o una letra con 7 números y un carácter de control (CIF).`;
    case 'control':
      return `El carácter de control del ${etiqueta} no es correcto. Revisa los números y la letra final.`;
  }
}

/** Valida el domicilio y añade los errores con clave "domicilio.xxx". */
function validarDomicilio(
  domicilio: Direccion,
  errores: Partial<Record<CampoDomicilio, string>>,
): void {
  if (vacio(domicilio.tipoVia)) {
    errores['domicilio.tipoVia'] = 'Indica el tipo de vía, por ejemplo: Calle, Avenida o Plaza.';
  }
  if (vacio(domicilio.nombreVia)) {
    errores['domicilio.nombreVia'] = 'Indica el nombre de la vía.';
  }
  if (vacio(domicilio.numero)) {
    errores['domicilio.numero'] = 'Indica el número del domicilio. Si no tiene, escribe "s/n".';
  }
  if (vacio(domicilio.codigoPostal)) {
    errores['domicilio.codigoPostal'] = 'Indica el código postal.';
  } else if (!PATRON_CODIGO_POSTAL.test(domicilio.codigoPostal.trim())) {
    errores['domicilio.codigoPostal'] =
      'El código postal debe tener exactamente 5 números, por ejemplo: 28001.';
  }
  if (vacio(domicilio.localidad)) {
    errores['domicilio.localidad'] = 'Indica la localidad.';
  }
  if (vacio(domicilio.provincia)) {
    errores['domicilio.provincia'] = 'Indica la provincia.';
  }
}

// ---------------------------------------------------------------------------
// Validadores públicos
// ---------------------------------------------------------------------------

/** Valida la Ficha de la Entidad (requisitos 1.4, 1.5 y 1.6). */
export function validarEntidad(f: EntidadForm): ErroresEntidad {
  const errores: ErroresEntidad = {};

  if (vacio(f.denominacion)) {
    errores.denominacion = 'Indica la denominación social de la entidad.';
  }

  const errorNif = validarIdentificadorCampo(f.nif, 'NIF de la entidad');
  if (errorNif) errores.nif = errorNif;

  validarDomicilio(f.domicilio, errores);

  if (!f.acogidaLey49) {
    errores.acogidaLey49 =
      'Marca la declaración de acogimiento al régimen fiscal especial de la Ley 49/2002 para poder emitir certificados.';
  }

  return errores;
}

/** Valida el alta de un Donante (requisitos 4.6 a 4.9). */
export function validarDonante(f: DonanteForm, existentes: readonly Donante[]): ErroresDonante {
  const errores: ErroresDonante = {};

  if (vacio(f.nombre)) {
    errores.nombre = 'Indica el nombre y apellidos o la razón social del donante.';
  }

  const errorNif = validarIdentificadorCampo(f.nif, 'NIF, NIE o CIF del donante');
  if (errorNif) {
    errores.nif = errorNif;
  } else {
    // Identificador válido: se comprueba que no esté ya dado de alta.
    const normalizado = normalizarIdentificador(f.nif);
    if (existentes.some((d) => normalizarIdentificador(d.nif) === normalizado)) {
      errores.nif =
        'Ya existe un donante con este identificador. Búscalo en el listado de donantes o revisa el dato.';
    }
  }

  validarDomicilio(f.domicilio, errores);

  if (!f.consentimiento) {
    errores.consentimiento =
      'Marca la casilla de consentimiento para poder guardar los datos del donante.';
  }

  return errores;
}

/** Valida el registro de una Donación (requisitos 5.5 a 5.8). */
export function validarDonacion(
  f: DonacionForm,
  donantes: readonly Donante[],
  hoy: Date,
): ErroresDonacion {
  const errores: ErroresDonacion = {};

  if (vacio(f.donanteId)) {
    errores.donanteId = 'Selecciona un donante de la lista o da de alta uno nuevo.';
  } else if (!donantes.some((d) => d.id === f.donanteId)) {
    errores.donanteId = 'El donante seleccionado ya no existe. Elige otro de la lista.';
  }

  if (vacio(f.fecha)) {
    errores.fecha = 'Indica la fecha de la donación.';
  } else {
    // Una fecha lejana en el futuro sirve para comprobar solo que sea real.
    const esReal = validarFechaDonacion(f.fecha.trim(), new Date(9999, 11, 31));
    if (!esReal) {
      errores.fecha = 'La fecha no es válida. Escríbela con el formato día/mes/año o usa el selector.';
    } else if (!validarFechaDonacion(f.fecha.trim(), hoy)) {
      errores.fecha = 'La fecha no puede ser posterior a hoy. Indica el día en que se recibió la donación.';
    }
  }

  const importe = parsearImporte(f.importe);
  if (!importe.ok) {
    switch (importe.motivo) {
      case 'vacio':
        errores.importe = 'Indica el importe de la donación en euros, por ejemplo: 50,00.';
        break;
      case 'no_numerico':
        errores.importe =
          'El importe no es un número válido. Usa solo cifras y una coma o un punto decimal, por ejemplo: 50,00.';
        break;
      case 'no_positivo':
        errores.importe = 'El importe debe ser mayor que cero.';
        break;
      case 'decimales':
        errores.importe = 'El importe admite como máximo dos decimales, por ejemplo: 50,25.';
        break;
    }
  }

  if (!FORMAS_PAGO.includes(f.formaPago as FormaPago)) {
    errores.formaPago =
      'Selecciona una forma de pago: transferencia bancaria, tarjeta, Bizum o domiciliación bancaria.';
  }

  return errores;
}
