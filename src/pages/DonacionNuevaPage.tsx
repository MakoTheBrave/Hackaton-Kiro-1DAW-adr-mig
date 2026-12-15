import { useRef, useState, type FormEvent } from 'react';
import { CheckboxField } from '../components/CheckboxField';
import { SelectField, type OpcionSelect } from '../components/SelectField';
import { TextField } from '../components/TextField';
import { anunciar } from '../lib/announcer';
import { navegar, useHashRoute } from '../lib/hashRouter';
import { generarId } from '../lib/ids';
import { formatearEuros, parsearImporte } from '../lib/money';
import {
  ORDEN_CAMPOS_DONACION,
  ordenCampos,
  validarDonacion,
  type CampoDonacion,
  type DonacionForm,
  type ErroresDonacion,
} from '../lib/validation';
import { useAppState } from '../state/AppStateContext';
import type { FormaPago } from '../types';

const BOTON_PRIMARIO =
  'min-h-11 min-w-11 rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]';
const BOTON_SECUNDARIO =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded border-2 border-[color:var(--color-borde)] bg-white px-4 py-2 font-semibold';

const FORMAS_PAGO: readonly OpcionSelect[] = [
  { valor: 'transferencia', etiqueta: 'Transferencia bancaria' },
  { valor: 'tarjeta', etiqueta: 'Tarjeta' },
  { valor: 'bizum', etiqueta: 'Bizum' },
  { valor: 'domiciliacion', etiqueta: 'Domiciliación bancaria' },
];

const ETIQUETAS: Record<CampoDonacion, string> = {
  donanteId: 'Donante',
  fecha: 'Fecha de la donación',
  importe: 'Importe en euros',
  formaPago: 'Forma de pago',
  recurrente: 'Donación periódica / recurrente',
};

function idCampo(campo: CampoDonacion): string {
  return `donacion-${campo}`;
}

/** Fecha local de hoy como "AAAA-MM-DD" (sin pasar por UTC). */
function fechaDeHoy(hoy: Date): string {
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

type ElementoCampo = HTMLInputElement | HTMLSelectElement;

export default function DonacionNuevaPage() {
  const { estado, despachar } = useAppState();
  const { consulta } = useHashRoute();

  const [form, setForm] = useState<DonacionForm>(() => ({
    // Solo se preselecciona un donante que exista (p. ej. recién creado desde el acceso rápido).
    donanteId: estado.donantes.some((d) => d.id === consulta.donanteId) ? (consulta.donanteId ?? '') : '',
    fecha: '',
    importe: '',
    formaPago: '',
    recurrente: false,
  }));
  const [errores, setErrores] = useState<ErroresDonacion>({});
  const refs = useRef<Partial<Record<CampoDonacion, ElementoCampo | null>>>({});

  const opcionesDonante: OpcionSelect[] = estado.donantes.map((d) => ({ valor: d.id, etiqueta: d.nombre }));

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const hoy = new Date();
    const nuevos = validarDonacion(form, estado.donantes, hoy);
    const primero = ordenCampos(nuevos, ORDEN_CAMPOS_DONACION);
    setErrores(nuevos);
    if (primero) {
      refs.current[primero]?.focus();
      return;
    }
    const importe = parsearImporte(form.importe);
    if (!importe.ok) return; // Ya cubierto por la validación; se mantiene por el estrechamiento de tipos.
    despachar({
      tipo: 'donacion/crear',
      donacion: {
        id: generarId(),
        donanteId: form.donanteId,
        fecha: form.fecha.trim(),
        centimos: importe.centimos,
        formaPago: form.formaPago as FormaPago,
        recurrente: form.recurrente,
      },
    });
    anunciar(`La donación de ${formatearEuros(importe.centimos)} se ha registrado correctamente.`);
    navegar('/donaciones');
  }

  const camposConError = ORDEN_CAMPOS_DONACION.filter((c) => errores[c] !== undefined);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Registro de Donación</h1>

      <form noValidate onSubmit={enviar} aria-label="Registro de donación">
        <p className="mb-4">Los campos marcados con * son obligatorios.</p>

        {camposConError.length > 0 ? (
          <div
            role="alert"
            className="mb-4 rounded border-2 border-[color:var(--color-error)] p-3 text-[color:var(--color-error)]"
          >
            <p className="font-semibold">
              {camposConError.length === 1
                ? 'Hay 1 campo que corregir:'
                : `Hay ${camposConError.length} campos que corregir:`}
            </p>
            <ul className="list-disc pl-5">
              {camposConError.map((c) => (
                <li key={c}>
                  <a
                    href={`#${idCampo(c)}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      refs.current[c]?.focus();
                    }}
                  >
                    {ETIQUETAS[c]}: {errores[c]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <SelectField
          id={idCampo('donanteId')}
          etiqueta={ETIQUETAS.donanteId}
          valor={form.donanteId}
          onChange={(ev) => setForm((f) => ({ ...f, donanteId: ev.target.value }))}
          opciones={opcionesDonante}
          textoVacio="Seleccione un donante"
          obligatorio
          error={errores.donanteId}
          selectRef={(el) => {
            refs.current.donanteId = el;
          }}
        />
        <p className="mb-4 -mt-2">
          <a href="#/donantes/nuevo?volverA=donacion" className={BOTON_SECUNDARIO}>
            Crear donante nuevo
          </a>
        </p>

        <TextField
          id={idCampo('fecha')}
          etiqueta={ETIQUETAS.fecha}
          type="date"
          valor={form.fecha}
          onChange={(ev) => setForm((f) => ({ ...f, fecha: ev.target.value }))}
          obligatorio
          error={errores.fecha}
          max={fechaDeHoy(new Date())}
          inputRef={(el) => {
            refs.current.fecha = el;
          }}
        />

        <TextField
          id={idCampo('importe')}
          etiqueta={ETIQUETAS.importe}
          valor={form.importe}
          onChange={(ev) => setForm((f) => ({ ...f, importe: ev.target.value }))}
          inputMode="decimal"
          autoComplete="off"
          ayuda="Por ejemplo: 50,00. Máximo dos decimales."
          obligatorio
          error={errores.importe}
          inputRef={(el) => {
            refs.current.importe = el;
          }}
        />

        <SelectField
          id={idCampo('formaPago')}
          etiqueta={ETIQUETAS.formaPago}
          valor={form.formaPago}
          onChange={(ev) => setForm((f) => ({ ...f, formaPago: ev.target.value }))}
          opciones={FORMAS_PAGO}
          textoVacio="Seleccione una forma de pago"
          obligatorio
          error={errores.formaPago}
          selectRef={(el) => {
            refs.current.formaPago = el;
          }}
        />

        <CheckboxField
          id={idCampo('recurrente')}
          etiqueta={ETIQUETAS.recurrente}
          marcada={form.recurrente}
          onChange={(ev) => setForm((f) => ({ ...f, recurrente: ev.target.checked }))}
          error={errores.recurrente}
          checkboxRef={(el) => {
            refs.current.recurrente = el;
          }}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className={BOTON_PRIMARIO}>
            Registrar donación
          </button>
          <a href="#/donaciones" className={BOTON_SECUNDARIO}>
            Cancelar
          </a>
        </div>
      </form>
    </>
  );
}
