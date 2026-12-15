// Utilidades comunes de los campos de formulario (ids y clases).

export function idAyuda(id: string): string {
  return `${id}-ayuda`;
}

export function idError(id: string): string {
  return `${id}-error`;
}

/** Une los ids de ayuda y error que existan para `aria-describedby`. */
export function describirPor(id: string, ayuda?: string, error?: string): string | undefined {
  const ids = [ayuda ? idAyuda(id) : null, error ? idError(id) : null].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

export const CLASES_CONTROL =
  'block w-full rounded border-2 bg-white px-3 py-2 text-base text-[color:var(--color-texto)]';

export function claseBorde(error?: string): string {
  return error ? 'border-[color:var(--color-error)]' : 'border-[color:var(--color-borde)]';
}
