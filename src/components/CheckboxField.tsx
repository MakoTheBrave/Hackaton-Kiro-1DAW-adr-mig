import type { ChangeEventHandler, ReactNode, Ref } from 'react';
import { MensajeAyuda, MensajeError } from './fieldParts';
import { describirPor } from './fieldUtils';

export interface CheckboxFieldProps {
  id: string;
  /** Texto de la etiqueta; admite enlaces (por ejemplo, a la Política de Privacidad). */
  etiqueta: ReactNode;
  marcada: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  name?: string;
  obligatorio?: boolean;
  error?: string;
  ayuda?: string;
  checkboxRef?: Ref<HTMLInputElement>;
}

/** La casilla nunca se marca por defecto: el estado `marcada` lo decide el formulario. */
export function CheckboxField({
  id,
  etiqueta,
  marcada,
  onChange,
  name,
  obligatorio = false,
  error,
  ayuda,
  checkboxRef,
}: CheckboxFieldProps) {
  return (
    <div className="mb-4">
      <div className="flex items-start gap-3">
        <input
          ref={checkboxRef}
          id={id}
          name={name ?? id}
          type="checkbox"
          checked={marcada}
          onChange={onChange}
          required={obligatorio}
          aria-required={obligatorio ? 'true' : undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describirPor(id, ayuda, error)}
          className="mt-1"
        />
        <label htmlFor={id} className="font-semibold">
          {etiqueta}
        </label>
      </div>
      <MensajeAyuda id={id} texto={ayuda} />
      <MensajeError id={id} texto={error} />
    </div>
  );
}
