// Contexto del estado de la aplicación: useReducer + persistencia en localStorage.

/* eslint-disable react-refresh/only-export-components -- el hook y el Provider conviven por diseño (design.md). */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
} from 'react';
import {
  cargarEstado,
  guardarEstado,
  type AvisoCarga,
  type MotivoFalloGuardado,
} from '../services/storage';
import type { AppState } from '../types';
import { reducer, type Accion } from './reducer';

export interface AppStateContextValue {
  estado: AppState;
  despachar: Dispatch<Accion>;
  /** Aviso de la carga inicial: datos inválidos o almacén no disponible. */
  avisoCarga: AvisoCarga | undefined;
  /** Motivo del último fallo al guardar, o undefined si el guardado fue correcto. */
  falloGuardado: MotivoFalloGuardado | undefined;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

/** Pequeño almacén externo para el resultado del guardado (evita setState dentro del efecto). */
function crearRegistroGuardado() {
  let valor: MotivoFalloGuardado | undefined;
  const oyentes = new Set<() => void>();
  return {
    obtener: () => valor,
    establecer(nuevo: MotivoFalloGuardado | undefined) {
      if (nuevo === valor) return;
      valor = nuevo;
      oyentes.forEach((oyente) => oyente());
    },
    suscribir(oyente: () => void) {
      oyentes.add(oyente);
      return () => {
        oyentes.delete(oyente);
      };
    },
  };
}

/** Obtiene el almacén del navegador; devuelve null si el acceso lanza una excepción. */
function obtenerAlmacenNavegador(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

interface AppStateProviderProps {
  children: ReactNode;
  /** Almacén inyectable para pruebas. Si se omite, se usa window.localStorage. */
  almacen?: Storage | null;
}

export function AppStateProvider({ children, almacen }: AppStateProviderProps) {
  // El almacén y la carga inicial se resuelven una sola vez.
  const [{ almacenActivo, carga }] = useState(() => {
    const activo = almacen === undefined ? obtenerAlmacenNavegador() : almacen;
    return { almacenActivo: activo, carga: cargarEstado(activo) };
  });

  const [estado, despachar] = useReducer(reducer, carga.estado);
  const [registro] = useState(crearRegistroGuardado);
  const falloGuardado = useSyncExternalStore(registro.suscribir, registro.obtener);

  // Persiste en cada cambio, incluida la carga inicial (por ejemplo, la demo).
  useEffect(() => {
    const resultado = guardarEstado(almacenActivo, estado);
    registro.establecer(resultado.ok ? undefined : resultado.motivo);
  }, [almacenActivo, estado, registro]);

  const valor = useMemo<AppStateContextValue>(
    () => ({ estado, despachar, avisoCarga: carga.aviso, falloGuardado }),
    [estado, despachar, carga.aviso, falloGuardado],
  );

  return <AppStateContext.Provider value={valor}>{children}</AppStateContext.Provider>;
}

/** Accede al estado y a las acciones. Debe usarse dentro de AppStateProvider. */
export function useAppState(): AppStateContextValue {
  const contexto = useContext(AppStateContext);
  if (contexto === null) {
    throw new Error('useAppState debe usarse dentro de AppStateProvider');
  }
  return contexto;
}

