// Modelo de datos de la aplicación (ver design.md, sección "Data Models").

export interface Direccion {
  tipoVia: string; // "Calle", "Avenida", ...
  nombreVia: string;
  numero: string;
  codigoPostal: string; // 5 dígitos
  localidad: string;
  provincia: string;
}

export interface Entidad {
  denominacion: string;
  nif: string; // normalizado
  domicilio: Direccion;
  acogidaLey49: boolean; // declaración expresa de acogimiento
}

export interface Donante {
  id: string; // UUID interno
  nombre: string; // nombre y apellidos o razón social
  nif: string; // normalizado
  domicilio: Direccion;
  consentimientoRgpd: true;
  creadoEn: string; // ISO
}

export type FormaPago = 'transferencia' | 'tarjeta' | 'bizum' | 'domiciliacion';

export interface Donacion {
  id: string; // UUID interno
  donanteId: string;
  fecha: string; // "AAAA-MM-DD"
  centimos: number; // entero > 0
  formaPago: FormaPago;
  recurrente: boolean;
}

export interface AppState {
  version: 1;
  entidad: Entidad;
  donantes: Donante[];
  donaciones: Donacion[];
}