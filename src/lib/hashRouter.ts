// Enrutado por hash propio, sin dependencias. Funciona en alojamiento estático
// (GitHub Pages) porque nunca requiere reescrituras del servidor.

import { useMemo, useSyncExternalStore } from 'react';

export interface UbicacionHash {
  /** Ruta normalizada, siempre con "/" inicial y sin barra final (salvo la raíz). */
  ruta: string;
  /** Parámetros de consulta, por ejemplo `?volverA=donacion`. */
  consulta: Record<string, string>;
}

function decodificar(texto: string): string {
  try {
    return decodeURIComponent(texto);
  } catch {
    // Un porcentaje mal formado en la URL no debe romper la aplicación.
    return texto;
  }
}

/** Interpreta un valor de `location.hash` (con o sin "#"). */
export function parsearHash(hash: string): UbicacionHash {
  const sinAlmohadilla = hash.startsWith('#') ? hash.slice(1) : hash;
  const posicion = sinAlmohadilla.indexOf('?');
  const rutaCruda = posicion === -1 ? sinAlmohadilla : sinAlmohadilla.slice(0, posicion);
  const textoConsulta = posicion === -1 ? '' : sinAlmohadilla.slice(posicion + 1);

  let ruta = rutaCruda.startsWith('/') ? rutaCruda : `/${rutaCruda}`;
  if (ruta.length > 1 && ruta.endsWith('/')) {
    ruta = ruta.replace(/\/+$/, '') || '/';
  }

  const consulta: Record<string, string> = {};
  new URLSearchParams(textoConsulta).forEach((valor, clave) => {
    consulta[clave] = valor;
  });
  return { ruta, consulta };
}

/**
 * Compara una ruta con un patrón como `/certificados/:donacionId`.
 * Devuelve los parámetros extraídos o null si no coinciden.
 */
export function coincidirRuta(patron: string, ruta: string): Record<string, string> | null {
  const segmentosPatron = patron.split('/').filter(Boolean);
  const segmentosRuta = ruta.split('/').filter(Boolean);
  if (segmentosPatron.length !== segmentosRuta.length) return null;

  const parametros: Record<string, string> = {};
  for (let i = 0; i < segmentosPatron.length; i += 1) {
    const segmentoPatron = segmentosPatron[i] ?? '';
    const segmentoRuta = segmentosRuta[i] ?? '';
    if (segmentoPatron.startsWith(':')) {
      parametros[segmentoPatron.slice(1)] = decodificar(segmentoRuta);
    } else if (segmentoPatron !== segmentoRuta) {
      return null;
    }
  }
  return parametros;
}

/** Cambia de vista. Con `reemplazar` no se añade una entrada al historial. */
export function navegar(destino: string, opciones: { reemplazar?: boolean } = {}): void {
  const hash = destino.startsWith('#') ? destino : `#${destino.startsWith('/') ? '' : '/'}${destino}`;
  if (opciones.reemplazar) {
    window.location.replace(hash);
  } else {
    window.location.hash = hash;
  }
}

function suscribir(avisar: () => void): () => void {
  window.addEventListener('hashchange', avisar);
  return () => window.removeEventListener('hashchange', avisar);
}

function obtenerHash(): string {
  return window.location.hash;
}

function obtenerHashServidor(): string {
  return '';
}

/** Devuelve la ubicación actual y se vuelve a renderizar al cambiar el hash. */
export function useHashRoute(): UbicacionHash {
  const hash = useSyncExternalStore(suscribir, obtenerHash, obtenerHashServidor);
  return useMemo(() => parsearHash(hash), [hash]);
}
