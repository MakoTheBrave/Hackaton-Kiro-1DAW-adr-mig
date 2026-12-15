import type { ChangeEventHandler, Ref } from 'react';
import { MensajeAyuda, MensajeError } from './fieldParts';
import { CLASES_CONTROL, claseBorde, describirPor } from './fieldUtils';

export interface OpcionSelect {
  valor: string;
  etiqueta: string;
}

export interface SelectFieldProps {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: ChangeEventHandler<HTMLSelectElement>;
  opciones: readonly OpcionSelect[];
  name?: string;
  obligatorio?: boolean;
  error?: string;
  ayuda?: string;
  /** Texto de la opción vacía inicial. */
  textoVacio?: string;
  selectRef?: Ref<HTMLSelectElement>;
}

export function SelectField({
  id,
  etiqueta,
  valor,
  onChange,
  opciones,
  name,
  obligatorio = false,
  error,
  ayuda,
  textoVacio = 'Seleccione una opción',
  selectRef,
}: SelectFieldProps) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block font-semibold">
        {etiqueta}
        {obligatorio ? <span aria-hidden="true"> *</span> : null}
      </label>
      <select
        ref={selectRef}
        id={id}
        name={name ?? id}
        value={valor}
        onChange={onChange}
        aria-required={obligatorio ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describirPor(id, ayuda, error)}
        className={`${CLASES_CONTROL} ${claseBorde(error)}`}
      >
        <option value="">{textoVacio}</option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      <MensajeAyuda id={id} texto={ayuda} />
      <MensajeError id={id} texto={error} />
    </div>
  );
}
