// Reducer puro e inmutable del estado de la aplicación (ver design.md, "reducer.ts").

import { obtenerDatosDemo } from '../data/demo';
import { normalizarIdentificador } from '../lib/identifiers';
import type { AppState, Donacion, Donante, Entidad } from '../types';

export type Accion =
  | { tipo: 'entidad/guardar'; entidad: Entidad }
  | { tipo: 'donante/crear'; donante: Donante }
  | { tipo: 'donacion/crear'; donacion: Donacion }
  | { tipo: 'demo/restaurar' };

/**
 * Aplica una acción al estado y devuelve el nuevo estado sin modificar el original.
 * Las acciones rechazadas devuelven el mismo estado (misma referencia).
 */
export function reducer(estado: AppState, accion: Accion): AppState {
  switch (accion.tipo) {
    case 'entidad/guardar':
      return { ...estado, entidad: accion.entidad };

    case 'donante/crear': {
      // Se rechaza si el identificador normalizado ya pertenece a otro Donante.
      const nuevoNif = normalizarIdentificador(accion.donante.nif);
      const duplicado = estado.donantes.some((d) => normalizarIdentificador(d.nif) === nuevoNif);
      if (duplicado) return estado;
      return { ...estado, donantes: [...estado.donantes, accion.donante] };
    }

    case 'donacion/crear': {
      // Se rechaza si el Donante asociado no existe.
      const existeDonante = estado.donantes.some((d) => d.id === accion.donacion.donanteId);
      if (!existeDonante) return estado;
      return { ...estado, donaciones: [...estado.donaciones, accion.donacion] };
    }

    case 'demo/restaurar':
      return obtenerDatosDemo();
  }
}
