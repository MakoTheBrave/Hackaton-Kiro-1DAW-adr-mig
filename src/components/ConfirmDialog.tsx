import { useEffect, useId, useRef, type KeyboardEvent } from 'react';

const BOTON_PRIMARIO =
  'min-h-11 min-w-11 rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]';
const BOTON_SECUNDARIO =
  'min-h-11 min-w-11 rounded border-2 border-[color:var(--color-borde)] bg-white px-4 py-2 font-semibold';

export interface ConfirmDialogProps {
  titulo: string;
  descripcion: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/**
 * Diálogo modal de confirmación. Se monta solo mientras está abierto: al
 * montarse recuerda el elemento que tenía el foco, lo lleva al botón seguro
 * (Cancelar) y al desmontarse se lo devuelve.
 */
export function ConfirmDialog({
  titulo,
  descripcion,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  const idTitulo = useId();
  const idDescripcion = useId();
  const contenedor = useRef<HTMLDivElement>(null);
  const botonSeguro = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const disparador = document.activeElement as HTMLElement | null;
    botonSeguro.current?.focus();
    return () => {
      disparador?.focus();
    };
  }, []);

  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.stopPropagation();
      onCancelar();
      return;
    }
    if (evento.key !== 'Tab') return;
    const enfocables = contenedor.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
    if (!enfocables || enfocables.length === 0) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (!primero || !ultimo) return;
    const activo = document.activeElement;
    if (evento.shiftKey && (activo === primero || !contenedor.current?.contains(activo))) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && (activo === ultimo || !contenedor.current?.contains(activo))) {
      evento.preventDefault();
      primero.focus();
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        ref={contenedor}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idDescripcion}
        onKeyDown={alPulsarTecla}
        className="w-full max-w-md rounded bg-white p-6 text-[color:var(--color-texto)]"
      >
        <h2 id={idTitulo} className="mb-2 text-xl font-bold">
          {titulo}
        </h2>
        <p id={idDescripcion} className="mb-4">
          {descripcion}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" ref={botonSeguro} onClick={onCancelar} className={BOTON_SECUNDARIO}>
            {textoCancelar}
          </button>
          <button type="button" onClick={onConfirmar} className={BOTON_PRIMARIO}>
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
