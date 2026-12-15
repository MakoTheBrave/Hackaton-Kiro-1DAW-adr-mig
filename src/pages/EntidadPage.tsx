import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckboxField } from '../components/CheckboxField';
import { LiveRegion } from '../components/LiveRegion';
import { LogoEntidad } from '../components/LogoEntidad';
import { TextField } from '../components/TextField';
import { normalizarIdentificador } from '../lib/identifiers';
import {
  ORDEN_CAMPOS_ENTIDAD,
  ordenCampos,
  validarEntidad,
  type CampoEntidad,
  type EntidadForm,
  type ErroresEntidad,
} from '../lib/validation';
import { useAppState } from '../state/AppStateContext';
import type { Direccion, Entidad } from '../types';

const BOTON_PRIMARIO =
  'min-h-11 min-w-11 rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]';
const BOTON_SECUNDARIO =
  'min-h-11 min-w-11 rounded border-2 border-[color:var(--color-borde)] bg-white px-4 py-2 font-semibold';

const ETIQUETAS: Record<CampoEntidad, string> = {
  denominacion: 'Denominación social',
  nif: 'NIF de la entidad',
  'domicilio.tipoVia': 'Tipo de vía',
  'domicilio.nombreVia': 'Nombre de la vía',
  'domicilio.numero': 'Número',
  'domicilio.codigoPostal': 'Código postal',
  'domicilio.localidad': 'Localidad',
  'domicilio.provincia': 'Provincia',
  acogidaLey49: 'Declaración de acogimiento a la Ley 49/2002',
};

function aFormulario(entidad: Entidad): EntidadForm {
  return {
    denominacion: entidad.denominacion,
    nif: entidad.nif,
    domicilio: { ...entidad.domicilio },
    acogidaLey49: entidad.acogidaLey49,
  };
}

function formatearDomicilio(d: Direccion): string {
  return `${d.tipoVia} ${d.nombreVia}, ${d.numero}, ${d.codigoPostal} ${d.localidad} (${d.provincia})`;
}

function idCampo(campo: CampoEntidad): string {
  return `entidad-${campo.replace('.', '-')}`;
}

export default function EntidadPage() {
  const { estado, despachar } = useAppState();
  const { entidad } = estado;

  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState<EntidadForm>(() => aFormulario(entidad));
  const [errores, setErrores] = useState<ErroresEntidad>({});
  const [anuncio, setAnuncio] = useState('');

  const refs = useRef<Partial<Record<CampoEntidad, HTMLInputElement | null>>>({});
  const botonEditar = useRef<HTMLButtonElement>(null);
  const resumen = useRef<HTMLDivElement>(null);
  const devolverFoco = useRef(false);

  // Al abrir el formulario el foco va al primer campo; al cerrarlo, al botón "Editar".
  useEffect(() => {
    if (editando) {
      refs.current.denominacion?.focus();
    } else if (devolverFoco.current) {
      devolverFoco.current = false;
      botonEditar.current?.focus();
    }
  }, [editando]);

  function empezarEdicion() {
    setForm(aFormulario(entidad));
    setErrores({});
    setAnuncio('');
    setEditando(true);
  }

  function cancelar() {
    setErrores({});
    devolverFoco.current = true;
    setEditando(false);
  }

  function cambiarTexto(campo: 'denominacion' | 'nif') {
    return (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  }

  function cambiarDomicilio(campo: keyof Direccion) {
    return (e: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, domicilio: { ...f.domicilio, [campo]: e.target.value } }));
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevos = validarEntidad(form);
    const primero = ordenCampos(nuevos, ORDEN_CAMPOS_ENTIDAD);
    setErrores(nuevos);
    if (primero) {
      refs.current[primero]?.focus();
      return;
    }
    const d = form.domicilio;
    despachar({
      tipo: 'entidad/guardar',
      entidad: {
        denominacion: form.denominacion.trim(),
        nif: normalizarIdentificador(form.nif),
        domicilio: {
          tipoVia: d.tipoVia.trim(),
          nombreVia: d.nombreVia.trim(),
          numero: d.numero.trim(),
          codigoPostal: d.codigoPostal.trim(),
          localidad: d.localidad.trim(),
          provincia: d.provincia.trim(),
        },
        acogidaLey49: form.acogidaLey49,
      },
    });
    setAnuncio('Los datos de la entidad se han guardado correctamente.');
    devolverFoco.current = true;
    setEditando(false);
  }

  function campoTexto(campo: CampoEntidad, valor: string, onChange: ReturnType<typeof cambiarTexto>, extra = {}) {
    return (
      <TextField
        id={idCampo(campo)}
        etiqueta={ETIQUETAS[campo]}
        valor={valor}
        onChange={onChange}
        obligatorio
        error={errores[campo]}
        inputRef={(el) => {
          refs.current[campo] = el;
        }}
        {...extra}
      />
    );
  }

  const camposConError = ORDEN_CAMPOS_ENTIDAD.filter((c) => errores[c] !== undefined);

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <LogoEntidad tamano={72} className="shrink-0" />
        <h1 className="text-2xl font-bold">Ficha de la Entidad</h1>
      </div>
      <LiveRegion mensaje={anuncio} />

      {editando ? (
        <form noValidate onSubmit={enviar} aria-labelledby="entidad-titulo-edicion">
          <h2 id="entidad-titulo-edicion" className="mb-2 text-xl font-semibold">
            Editar datos de la entidad
          </h2>
          <p className="mb-4">Los campos marcados con * son obligatorios.</p>

          {camposConError.length > 0 ? (
            <div
              ref={resumen}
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

          {campoTexto('denominacion', form.denominacion, cambiarTexto('denominacion'), {
            autoComplete: 'organization',
          })}
          {campoTexto('nif', form.nif, cambiarTexto('nif'), {
            ayuda: 'Por ejemplo: G00000000.',
          })}

          <fieldset className="mb-4">
            <legend className="mb-2 text-lg font-semibold">Domicilio fiscal</legend>
            {campoTexto('domicilio.tipoVia', form.domicilio.tipoVia, cambiarDomicilio('tipoVia'), {
              ayuda: 'Por ejemplo: Calle, Avenida o Plaza.',
            })}
            {campoTexto('domicilio.nombreVia', form.domicilio.nombreVia, cambiarDomicilio('nombreVia'), {
              autoComplete: 'address-line1',
            })}
            {campoTexto('domicilio.numero', form.domicilio.numero, cambiarDomicilio('numero'))}
            {campoTexto('domicilio.codigoPostal', form.domicilio.codigoPostal, cambiarDomicilio('codigoPostal'), {
              inputMode: 'numeric',
              maxLength: 5,
              autoComplete: 'postal-code',
            })}
            {campoTexto('domicilio.localidad', form.domicilio.localidad, cambiarDomicilio('localidad'), {
              autoComplete: 'address-level2',
            })}
            {campoTexto('domicilio.provincia', form.domicilio.provincia, cambiarDomicilio('provincia'), {
              autoComplete: 'address-level1',
            })}
          </fieldset>

          <CheckboxField
            id={idCampo('acogidaLey49')}
            etiqueta="Declaro expresamente que la entidad está acogida al régimen fiscal especial de la Ley 49/2002, de 23 de diciembre"
            marcada={form.acogidaLey49}
            onChange={(ev) => setForm((f) => ({ ...f, acogidaLey49: ev.target.checked }))}
            obligatorio
            error={errores.acogidaLey49}
            checkboxRef={(el) => {
              refs.current.acogidaLey49 = el;
            }}
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className={BOTON_PRIMARIO}>
              Guardar
            </button>
            <button type="button" onClick={cancelar} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <section aria-labelledby="entidad-titulo-detalle">
          <h2 id="entidad-titulo-detalle" className="mb-2 text-xl font-semibold">
            Datos de la entidad
          </h2>
          <dl className="mb-6 grid gap-3 sm:grid-cols-[max-content_1fr] sm:gap-x-6">
            <dt className="font-semibold">Denominación social</dt>
            <dd>{entidad.denominacion}</dd>
            <dt className="font-semibold">NIF</dt>
            <dd>{entidad.nif}</dd>
            <dt className="font-semibold">Domicilio fiscal</dt>
            <dd>{formatearDomicilio(entidad.domicilio)}</dd>
            <dt className="font-semibold">Régimen fiscal Ley 49/2002</dt>
            <dd>
              {entidad.acogidaLey49
                ? 'Declaración expresa de acogimiento al régimen fiscal especial de la Ley 49/2002, de 23 de diciembre: sí.'
                : 'Sin declaración de acogimiento al régimen fiscal especial de la Ley 49/2002. No se podrán emitir certificados.'}
            </dd>
          </dl>
          <button type="button" ref={botonEditar} onClick={empezarEdicion} className={BOTON_PRIMARIO}>
            Editar datos
          </button>
        </section>
      )}
    </>
  );
}
