// Enmascarado de identificadores fiscales y alternancia de visibilidad.
// Funciones puras, sin React ni acceso a almacenamiento.

const OCULTOS_INICIO = 3;
const OCULTOS_FINAL = 2;
const MAX_VISIBLES = 4;

/**
 * Enmascara un identificador normalizado conservando su longitud.
 * Oculta los 3 primeros y los 2 últimos caracteres y muestra como máximo 4
 * del centro ("12345678Z" → "***4567**"). Si es corto, oculta más; con 5
 * caracteres o menos no se muestra ninguno, así que nunca devuelve el original.
 */
export function enmascararIdentificador(normalizado: string): string {
  const longitud = normalizado.length;
  const visibles = Math.min(MAX_VISIBLES, Math.max(0, longitud - OCULTOS_INICIO - OCULTOS_FINAL));
  const inicioVisible = OCULTOS_INICIO;
  const finVisible = inicioVisible + visibles;
  return (
    '*'.repeat(Math.min(OCULTOS_INICIO, longitud)) +
    normalizado.slice(inicioVisible, finVisible) +
    '*'.repeat(Math.max(0, longitud - finVisible))
  );
}

/**
 * Devuelve un nuevo estado de visibilidad en el que solo cambia el donante
 * indicado. Conserva el tipo de entrada: conjunto de visibles o mapa de booleanos.
 */
export function alternarVisibilidad(
  visibles: ReadonlySet<string>,
  donanteId: string,
): Set<string>;
export function alternarVisibilidad(
  visibles: Readonly<Record<string, boolean>>,
  donanteId: string,
): Record<string, boolean>;
export function alternarVisibilidad(
  visibles: ReadonlySet<string> | Readonly<Record<string, boolean>>,
  donanteId: string,
): Set<string> | Record<string, boolean> {
  if (visibles instanceof Set) {
    const siguiente = new Set(visibles as ReadonlySet<string>);
    if (siguiente.has(donanteId)) {
      siguiente.delete(donanteId);
    } else {
      siguiente.add(donanteId);
    }
    return siguiente;
  }
  const mapa = visibles as Readonly<Record<string, boolean>>;
  return { ...mapa, [donanteId]: !mapa[donanteId] };
}
