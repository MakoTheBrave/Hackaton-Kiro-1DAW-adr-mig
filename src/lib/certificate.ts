// Modelo del certificado fiscal de donación (artículo 24 de la Ley 49/2002).
// Función pura: devuelve textos listos para pintar, sin lógica en el componente.

import type { AppState, Direccion } from '../types';
import { formatearFechaLarga } from './dates';
import { formatearEuros } from './money';
import { importeEnLetra } from './moneyWords';
import { codigoVerificador } from './verifier';

export interface ParteCertificado {
  nombre: string;
  nif: string;
  /** Domicilio completo en una sola línea de texto. */
  domicilio: string;
}

export interface CertificadoModelo {
  donante: ParteCertificado;
  entidad: ParteCertificado;
  /** Mención de inclusión de la entidad entre las reguladas en el artículo 16. */
  mencionArticulo16: string;
  /** Fecha de la donación en formato largo ("5 de marzo de 2026"). */
  fechaDonacion: string;
  /** Importe en cifra con formato español ("1.234,56 €"). */
  importeCifra: string;
  /** Importe en letra, en mayúsculas. */
  importeLetra: string;
  mencionDinero: string;
  destino: string;
  irrevocabilidad: string;
  /** Solo presente si la donación es periódica o recurrente. */
  mencionPeriodica?: string;
  lugarEmision: string;
  fechaEmision: string;
  /** Texto del sello digital (orientativo, no es firma cualificada). */
  sello: string;
  codigoVerificador: string;
  /** Referencia legal del documento. */
  referenciaLegal: string;
}

export type ResultadoCertificado =
  | { ok: true; certificado: CertificadoModelo }
  | { ok: false; motivo: 'donacion_inexistente' | 'donante_inexistente' | 'entidad_sin_regimen' };

/** Compone el domicilio completo: "Calle Mayor, 12, 28001 Madrid (Madrid)". */
function domicilioEnTexto(d: Direccion): string {
  const via = `${d.tipoVia} ${d.nombreVia}`.trim();
  const poblacion = `${d.codigoPostal} ${d.localidad}`.trim();
  const partes = [via, d.numero.trim(), poblacion].filter((p) => p !== '');
  const base = partes.join(', ');
  return d.provincia.trim() !== '' ? `${base} (${d.provincia.trim()})` : base;
}

/** Convierte una fecha en "AAAA-MM-DD" usando el día local. */
function aIsoLocal(fecha: Date): string {
  const anio = String(fecha.getFullYear()).padStart(4, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/**
 * Construye el modelo del certificado de una donación.
 * Si la entidad no está acogida al régimen especial, o faltan la donación o
 * el donante, devuelve el motivo en lugar del modelo.
 */
export function construirCertificado(
  estado: AppState,
  donacionId: string,
  hoy: Date,
): ResultadoCertificado {
  const donacion = estado.donaciones.find((d) => d.id === donacionId);
  if (!donacion) {
    return { ok: false, motivo: 'donacion_inexistente' };
  }
  const donante = estado.donantes.find((d) => d.id === donacion.donanteId);
  if (!donante) {
    return { ok: false, motivo: 'donante_inexistente' };
  }
  const { entidad } = estado;
  if (!entidad.acogidaLey49) {
    return { ok: false, motivo: 'entidad_sin_regimen' };
  }

  const codigo = codigoVerificador({
    donacionId: donacion.id,
    entidadNif: entidad.nif,
    donanteNif: donante.nif,
    fecha: donacion.fecha,
    centimos: donacion.centimos,
  });

  const certificado: CertificadoModelo = {
    donante: {
      nombre: donante.nombre,
      nif: donante.nif,
      domicilio: domicilioEnTexto(donante.domicilio),
    },
    entidad: {
      nombre: entidad.denominacion,
      nif: entidad.nif,
      domicilio: domicilioEnTexto(entidad.domicilio),
    },
    mencionArticulo16:
      `${entidad.denominacion} se encuentra incluida entre las entidades beneficiarias del mecenazgo ` +
      'reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las ' +
      'entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo.',
    fechaDonacion: formatearFechaLarga(donacion.fecha),
    importeCifra: formatearEuros(donacion.centimos),
    importeLetra: importeEnLetra(donacion.centimos),
    mencionDinero: 'La donación se ha realizado en dinero.',
    destino:
      `La donación se destinará a los fines de interés general recogidos en los estatutos de ${entidad.denominacion}, ` +
      'en cumplimiento de su finalidad específica.',
    irrevocabilidad:
      'Se hace constar el carácter irrevocable de la donación, sin perjuicio de lo establecido en las normas ' +
      'imperativas civiles que regulan la revocación de donaciones.',
    mencionPeriodica: donacion.recurrente
      ? 'Esta certificación corresponde a una donación de carácter periódico.'
      : undefined,
    lugarEmision: entidad.domicilio.localidad,
    fechaEmision: formatearFechaLarga(aIsoLocal(hoy)),
    sello: `Sello digital de ${entidad.denominacion} · Código Verificador ${codigo}`,
    codigoVerificador: codigo,
    referenciaLegal: 'Certificado emitido conforme al artículo 24 de la Ley 49/2002, de 23 de diciembre.',
  };

  return { ok: true, certificado };
}
