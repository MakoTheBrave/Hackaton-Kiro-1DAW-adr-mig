import { useMemo } from 'react';
import { ResponsiveTable, type ColumnaTabla } from '../components/ResponsiveTable';
import { formatearFechaLarga } from '../lib/dates';
import { formatearEuros } from '../lib/money';
import { useAppState } from '../state/AppStateContext';
import type { Donacion, FormaPago } from '../types';

const ETIQUETAS_FORMA_PAGO: Record<FormaPago, string> = {
  transferencia: 'Transferencia bancaria',
  tarjeta: 'Tarjeta',
  bizum: 'Bizum',
  domiciliacion: 'Domiciliación bancaria',
};

export default function DonacionesPage() {
  const { estado } = useAppState();

  const nombresDonantes = useMemo(
    () => new Map(estado.donantes.map((d) => [d.id, d.nombre])),
    [estado.donantes],
  );

  // Fecha descendente; a igualdad de fecha, orden estable por id.
  const ordenadas = useMemo(
    () =>
      [...estado.donaciones].sort((a, b) =>
        a.fecha === b.fecha ? a.id.localeCompare(b.id) : a.fecha < b.fecha ? 1 : -1,
      ),
    [estado.donaciones],
  );

  const nombreDe = (d: Donacion) => nombresDonantes.get(d.donanteId) ?? 'Donante desconocido';

  const columnas: readonly ColumnaTabla<Donacion>[] = [
    { clave: 'donante', encabezado: 'Donante', celda: nombreDe },
    { clave: 'fecha', encabezado: 'Fecha', celda: (d) => formatearFechaLarga(d.fecha) },
    { clave: 'importe', encabezado: 'Importe', celda: (d) => formatearEuros(d.centimos) },
    { clave: 'formaPago', encabezado: 'Forma de pago', celda: (d) => ETIQUETAS_FORMA_PAGO[d.formaPago] },
    {
      clave: 'periodicidad',
      encabezado: 'Periodicidad',
      celda: (d) => (d.recurrente ? 'Periódica / recurrente' : 'Puntual'),
    },
    {
      clave: 'certificado',
      encabezado: 'Certificado',
      celda: (d) => (
        <a
          href={`#/certificados/${encodeURIComponent(d.id)}`}
          aria-label={`Ver certificado de ${nombreDe(d)}, ${formatearFechaLarga(d.fecha)}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 underline"
        >
          Certificado
        </a>
      ),
    },
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Donaciones</h1>
        <a
          href="#/donaciones/nueva"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]"
        >
          Registrar donación
        </a>
      </div>

      {ordenadas.length === 0 ? (
        <p>Todavía no hay donaciones registradas.</p>
      ) : (
        <ResponsiveTable
          nombre="Listado de donaciones"
          columnas={columnas}
          filas={ordenadas}
          clavePorFila={(d) => d.id}
        />
      )}
    </>
  );
}
