import type { ReactNode } from 'react';

export interface ColumnaTabla<T> {
  clave: string;
  encabezado: string;
  /** Contenido de la celda para una fila. */
  celda: (fila: T) => ReactNode;
}

interface ResponsiveTableProps<T> {
  /** Nombre accesible de la tabla (también del contenedor desplazable). */
  nombre: string;
  columnas: readonly ColumnaTabla<T>[];
  filas: readonly T[];
  clavePorFila: (fila: T) => string;
}

/**
 * Tabla dentro de un contenedor con `overflow-x: auto` (enfocable con teclado).
 * Por debajo de 640 px cada fila se muestra como tarjeta usando solo CSS, de modo
 * que el DOM no se duplica; los roles ARIA explícitos conservan la semántica de tabla.
 */
export function ResponsiveTable<T>({ nombre, columnas, filas, clavePorFila }: ResponsiveTableProps<T>) {
  return (
    <div
      role="region"
      aria-label={nombre}
      tabIndex={0}
      className="overflow-x-auto"
    >
      <table role="table" aria-label={nombre} className="block w-full border-collapse sm:table">
        <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
          <tr role="row" className="sm:table-row">
            {columnas.map((columna) => (
              <th
                key={columna.clave}
                role="columnheader"
                scope="col"
                className="border-b-2 border-[color:var(--color-borde)] px-3 py-2 text-left"
              >
                {columna.encabezado}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {filas.map((fila) => (
            <tr
              key={clavePorFila(fila)}
              role="row"
              className="mb-3 block rounded border-2 border-[color:var(--color-borde)] p-2 sm:mb-0 sm:table-row sm:rounded-none sm:border-0 sm:border-b sm:p-0"
            >
              {columnas.map((columna) => (
                <td
                  key={columna.clave}
                  role="cell"
                  data-label={columna.encabezado}
                  className="block px-3 py-1 before:block before:text-sm before:font-semibold before:content-[attr(data-label)] sm:table-cell sm:py-2 sm:before:hidden"
                >
                  {columna.celda(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
