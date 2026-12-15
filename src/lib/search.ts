// Búsqueda de donantes sin distinguir mayúsculas ni acentos.

import type { Donante } from '../types';

/** Pasa a minúsculas, elimina acentos (NFD) y recorta espacios en los extremos. */
export function normalizarBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Filtra donantes cuyo nombre o NIF normalizados contienen la consulta
 * normalizada. Conserva el orden y devuelve todos si la consulta está vacía.
 */
export function filtrarDonantes(donantes: Donante[], consulta: string): Donante[] {
  const buscada = normalizarBusqueda(consulta);
  if (buscada === '') {
    return donantes;
  }
  return donantes.filter(
    (d) =>
      normalizarBusqueda(d.nombre).includes(buscada) ||
      normalizarBusqueda(d.nif).includes(buscada),
  );
}
