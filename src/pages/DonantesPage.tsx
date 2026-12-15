import { useMemo, useState } from 'react';
import { LiveRegion } from '../components/LiveRegion';
import { MaskedIdentifier } from '../components/MaskedIdentifier';
import { ResponsiveTable, type ColumnaTabla } from '../components/ResponsiveTable';
import { TextField } from '../components/TextField';
import { alternarVisibilidad } from '../lib/mask';
import { filtrarDonantes } from '../lib/search';
import { useAppState } from '../state/AppStateContext';
import type { Donante } from '../types';

function textoResultados(n: number): string {
  if (n === 0) return 'No hay resultados';
  return n === 1 ? '1 resultado' : `${n} resultados`;
}

export default function DonantesPage() {
  const { estado } = useAppState();
  const [consulta, setConsulta] = useState('');
  const [visibles, setVisibles] = useState<ReadonlySet<string>>(() => new Set<string>());

  const resultados = useMemo(() => filtrarDonantes(estado.donantes, consulta), [estado.donantes, consulta]);

  const columnas: readonly ColumnaTabla<Donante>[] = [
    { clave: 'nombre', encabezado: 'Nombre o razón social', celda: (d) => d.nombre },
    {
      clave: 'nif',
      encabezado: 'NIF',
      celda: (d) => (
        <MaskedIdentifier
          nombre={d.nombre}
          nif={d.nif}
          visible={visibles.has(d.id)}
          onAlternar={() => setVisibles((actual) => alternarVisibilidad(actual, d.id))}
        />
      ),
    },
    { clave: 'localidad', encabezado: 'Localidad', celda: (d) => d.domicilio.localidad },
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Donantes</h1>
        <a
          href="#/donantes/nuevo"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]"
        >
          Nuevo donante
        </a>
      </div>

      <TextField
        id="busqueda-donantes"
        etiqueta="Buscar donante por nombre o NIF"
        type="search"
        valor={consulta}
        onChange={(e) => setConsulta(e.target.value)}
        autoComplete="off"
      />

      <LiveRegion mensaje={textoResultados(resultados.length)} />

      {resultados.length === 0 ? (
        <p>No hay donantes que coincidan con la búsqueda.</p>
      ) : (
        <ResponsiveTable
          nombre="Listado de donantes"
          columnas={columnas}
          filas={resultados}
          clavePorFila={(d) => d.id}
        />
      )}
    </>
  );
}
