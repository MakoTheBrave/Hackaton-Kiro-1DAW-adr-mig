// Canal global de anuncios para tecnologías de apoyo.
// La región aria-live vive de forma persistente en el Layout, de modo que un
// anuncio emitido justo antes de navegar no se pierde al desmontarse la página.
import { useSyncExternalStore } from 'react';

const TIEMPO_LIMPIEZA_MS = 6000;

let mensajeActual = '';
let temporizador: ReturnType<typeof setTimeout> | undefined;
const oyentes = new Set<() => void>();

function avisar(): void {
  oyentes.forEach((oyente) => oyente());
}

/** Publica un mensaje para que lo lea la región aria-live del Layout. */
export function anunciar(mensaje: string): void {
  if (temporizador !== undefined) clearTimeout(temporizador);
  mensajeActual = mensaje;
  avisar();
  // Se vacía pasado un tiempo para que un mismo mensaje pueda repetirse.
  temporizador = setTimeout(() => {
    mensajeActual = '';
    temporizador = undefined;
    avisar();
  }, TIEMPO_LIMPIEZA_MS);
}

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

function obtenerMensaje(): string {
  return mensajeActual;
}

/** Devuelve el anuncio vigente y se vuelve a renderizar cuando cambia. */
export function useAnuncio(): string {
  return useSyncExternalStore(suscribir, obtenerMensaje, () => '');
}
