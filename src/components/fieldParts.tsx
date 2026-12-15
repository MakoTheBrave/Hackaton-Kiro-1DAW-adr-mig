// Mensajes de ayuda y error comunes a los campos de formulario.

import { idAyuda, idError } from './fieldUtils';

export function MensajeAyuda({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={idAyuda(id)} className="mt-1 text-sm text-[color:var(--color-texto-suave)]">
      {texto}
    </p>
  );
}

/** El error no depende solo del color: lleva icono, prefijo "Error:" y role="alert". */
export function MensajeError({ id, texto }: { id: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={idError(id)} role="alert" className="mt-1 text-sm font-semibold text-[color:var(--color-error)]">
      <span aria-hidden="true">⚠ </span>
      Error: {texto}
    </p>
  );
}
