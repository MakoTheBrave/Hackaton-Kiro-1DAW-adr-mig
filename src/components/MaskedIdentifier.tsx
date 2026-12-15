import { enmascararIdentificador } from '../lib/mask';

interface MaskedIdentifierProps {
  /** Nombre o razón social del donante, usado en el nombre accesible del botón. */
  nombre: string;
  /** Identificador normalizado. */
  nif: string;
  visible: boolean;
  onAlternar: () => void;
}

/** Muestra el NIF enmascarado por defecto y un botón para mostrarlo u ocultarlo. */
export function MaskedIdentifier({ nombre, nif, visible, onAlternar }: MaskedIdentifierProps) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="font-mono break-all">{visible ? nif : enmascararIdentificador(nif)}</span>
      <button
        type="button"
        aria-pressed={visible}
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} NIF de ${nombre}`}
        onClick={onAlternar}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border-2 border-[color:var(--color-borde)] bg-white px-3 py-2 text-sm font-semibold"
      >
        <span aria-hidden="true">{visible ? 'Ocultar' : 'Mostrar'}</span>
      </button>
    </span>
  );
}
