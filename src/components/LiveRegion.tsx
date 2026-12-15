// Región viva para anunciar a las tecnologías de apoyo resultados y altas.
// Debe estar siempre en el DOM para que los cambios de texto se anuncien.

export function LiveRegion({ mensaje }: { mensaje: string }) {
  return (
    <div aria-live="polite" aria-atomic="true" role="status" className="sr-only no-print">
      {mensaje}
    </div>
  );
}
