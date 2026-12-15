// Datos de demostración de la aplicación.
// AVISO: todos los datos de este archivo son SINTÉTICOS y FICTICIOS. Los nombres,
// domicilios e identificadores fiscales están inventados y no corresponden a
// personas, entidades ni direcciones reales. Los identificadores tienen formato
// y carácter de control válidos solo para poder probar la aplicación.

import type { AppState } from '../types';

// Los identificadores son fijos (no aleatorios) para que la demo sea determinista.
export const DATOS_DEMO: AppState = {
  version: 1,
  entidad: {
    denominacion: 'Fundación Horizonte Verde',
    nif: 'G00000000',
    domicilio: {
      tipoVia: 'Calle',
      nombreVia: 'del Ejemplo Ficticio',
      numero: '1',
      codigoPostal: '28000',
      localidad: 'Ciudad Ejemplo',
      provincia: 'Madrid',
    },
    acogidaLey49: true,
  },
  donantes: [
    {
      id: 'demo-donante-1',
      nombre: 'Lucía Marín Ficticia',
      nif: '12345678Z',
      domicilio: {
        tipoVia: 'Calle',
        nombreVia: 'de la Muestra',
        numero: '12',
        codigoPostal: '28001',
        localidad: 'Villa Demostración',
        provincia: 'Madrid',
      },
      consentimientoRgpd: true,
      creadoEn: '2024-01-15T10:00:00.000Z',
    },
    {
      id: 'demo-donante-2',
      nombre: 'Íñigo Sanz Inventado',
      nif: '87654321X',
      domicilio: {
        tipoVia: 'Avenida',
        nombreVia: 'de Prueba',
        numero: '45',
        codigoPostal: '46001',
        localidad: 'Puerto Imaginario',
        provincia: 'Valencia',
      },
      consentimientoRgpd: true,
      creadoEn: '2024-02-10T11:30:00.000Z',
    },
    {
      id: 'demo-donante-3',
      nombre: 'Amara Okafor Simulada',
      nif: 'X1234567L',
      domicilio: {
        tipoVia: 'Plaza',
        nombreVia: 'del Ensayo',
        numero: '3',
        codigoPostal: '08001',
        localidad: 'Valle de Pruebas',
        provincia: 'Barcelona',
      },
      consentimientoRgpd: true,
      creadoEn: '2024-03-05T09:15:00.000Z',
    },
    {
      id: 'demo-donante-4',
      nombre: 'Soluciones Imaginarias S.L.',
      nif: 'B12345674',
      domicilio: {
        tipoVia: 'Paseo',
        nombreVia: 'de la Fantasía',
        numero: '27',
        codigoPostal: '41001',
        localidad: 'Villanueva de Mentira',
        provincia: 'Sevilla',
      },
      consentimientoRgpd: true,
      creadoEn: '2024-04-20T16:45:00.000Z',
    },
  ],
  donaciones: [
    {
      id: 'demo-donacion-1',
      donanteId: 'demo-donante-1',
      fecha: '2024-05-10',
      centimos: 5000,
      formaPago: 'transferencia',
      recurrente: false,
    },
    {
      id: 'demo-donacion-2',
      donanteId: 'demo-donante-1',
      fecha: '2024-06-15',
      centimos: 1500,
      formaPago: 'domiciliacion',
      recurrente: true,
    },
    {
      id: 'demo-donacion-3',
      donanteId: 'demo-donante-2',
      fecha: '2024-07-01',
      centimos: 12050,
      formaPago: 'tarjeta',
      recurrente: false,
    },
    {
      id: 'demo-donacion-4',
      donanteId: 'demo-donante-3',
      fecha: '2024-09-12',
      centimos: 2500,
      formaPago: 'bizum',
      recurrente: false,
    },
    {
      id: 'demo-donacion-5',
      donanteId: 'demo-donante-4',
      fecha: '2024-10-30',
      centimos: 123456,
      formaPago: 'transferencia',
      recurrente: false,
    },
    {
      id: 'demo-donacion-6',
      donanteId: 'demo-donante-2',
      fecha: '2024-11-20',
      centimos: 3000,
      formaPago: 'domiciliacion',
      recurrente: true,
    },
  ],
};

/** Devuelve una copia profunda de los datos de demo, segura de modificar. */
export function obtenerDatosDemo(): AppState {
  return structuredClone(DATOS_DEMO);
}
