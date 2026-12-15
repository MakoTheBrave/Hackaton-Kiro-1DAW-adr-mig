import type { ChangeEventHandler, HTMLInputAutoCompleteAttribute, HTMLInputTypeAttribute, Ref } from 'react';
import { MensajeAyuda, MensajeError } from './fieldParts';
import { CLASES_CONTROL, claseBorde, describirPor } from './fieldUtils';

export interface TextFieldProps {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  name?: string;
  type?: HTMLInputTypeAttribute;
  obligatorio?: boolean;
  error?: string;
  ayuda?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  inputMode?: 'text' | 'numeric' | 'decimal';
  maxLength?: number;
  /** Valor máximo para campos de tipo fecha o número (p. ej. max de un input date). */
  max?: string;
  /** Permite a los formularios mover el foco al primer campo con error. */
  inputRef?: Ref<HTMLInputElement>;
}

export function TextField({
  id,
  etiqueta,
  valor,
  onChange,
  name,
  type = 'text',
  obligatorio = false,
  error,
  ayuda,
  autoComplete,
  inputMode,
  maxLength,
  max,
  inputRef,
}: TextFieldProps) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block font-semibold">
        {etiqueta}
        {obligatorio ? <span aria-hidden="true"> *</span> : null}
      </label>
      <input
        ref={inputRef}
        id={id}
        name={name ?? id}
        type={type}
        value={valor}
        onChange={onChange}
        aria-required={obligatorio ? 'true' : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describirPor(id, ayuda, error)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        max={max}
        className={`${CLASES_CONTROL} ${claseBorde(error)}`}
      />
      <MensajeAyuda id={id} texto={ayuda} />
      <MensajeError id={id} texto={error} />
    </div>
  );
}
