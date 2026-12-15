import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckboxField } from '../components/CheckboxField';
import { DataProtectionNotice } from '../components/DataProtectionNotice';
import { TextField } from '../components/TextField';
import { anunciar } from '../lib/announcer';
import { navegar, useHashRoute } from '../lib/hashRouter';
import { generarId } from '../lib/ids';
import { normalizarIdentificador } from '../lib/identifiers';
import {
  ORDEN_CAMPOS_DONANTE,
  ordenCampos,
  validarDonante,
  type CampoDonante,
  type DonanteForm,
  type ErroresDonante,
} from '../lib/validation';
import { useAppState } from '../state/AppStateContext';
import type { Direccion } from '../types';

const BOTON_PRIMARIO =
  'min-h-11 min-w-11 rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]';
const BOTON_SECUNDARIO =
  'min-h-11 min-w-11 rounded border-2 border-[color:var(--color-borde)] bg-white px-4 py-2 font-semibold';

const ETIQUETAS: Record<CampoDonante, string> = {
  nombre: 'Nombre y apellidos o razón social',
  nif: 'NIF, NIE o CIF',
  'domicilio.tipoVia': 'Tipo de vía',
  'domicilio.nombreVia': 'Nombre de la vía',
  'domicilio.numero': 'Número',
  'domicilio.codigoPostal': 'Código postal',
  'domicilio.localidad': 'Localidad',
  'domicilio.provincia': 'Provincia',
  consentimiento: 'Consentimiento',
};

const FORMULARIO_VACIO: DonanteForm = {
  nombre: '',
  nif: '',
  domicilio: { tipoVia: '', nombreVia: '', numero: '', codigoPostal: '', localidad: '', provincia: '' },
  consentimiento: false,
};

function idCampo(campo: CampoDonante): string {
  return `donante-${campo.replace('.', '-')}`;
}

export default function DonanteNuevoPage() {
  const { estado, despachar } = useAppState();
  const { consulta } = useHashRoute();

  const [form, setForm] = useState<DonanteForm>(FORMULARIO_VACIO);
  const [errores, setErrores] = useState<ErroresDonante>({});

  const refs = useRef<Partial<Record<CampoDonante, HTMLInputElement | null>>>({});

  const volverADonacion = consulta.volverA === 'donacion';

  function cambiarTexto(campo: 'nombre' | 'nif') {
    return (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  }

  function cambiarDomicilio(campo: keyof Direccion) {
    return (e: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, domicilio: { ...f.domicilio, [campo]: e.target.value } }));
  }

  function cancelar() {
    navegar(volverADonacion ? '/donaciones/nueva' : '/donantes');
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevos = validarDonante(form, estado.donantes);
    const primero = ordenCampos(nuevos, ORDEN_CAMPOS_DONANTE);
    setErrores(nuevos);
    if (primero) {
      refs.current[primero]?.focus();
      return;
    }
    const d = form.domicilio;
    const id = generarId();
    despachar({
      tipo: 'donante/crear',
      donante: {
        id,
        nombre: form.nombre.trim(),
        nif: normalizarIdentificador(form.nif),
        domicilio: {
          tipoVia: d.tipoVia.trim(),
          nombreVia: d.nombreVia.trim(),
          numero: d.numero.trim(),
          codigoPostal: d.codigoPostal.trim(),
          localidad: d.localidad.trim(),
          provincia: d.provincia.trim(),
        },
        consentimientoRgpd: true,
        creadoEn: new Date().toISOString(),
      },
    });
    anunciar(`El donante ${form.nombre.trim()} se ha creado correctamente.`);
    navegar(volverADonacion ? `/donaciones/nueva?donanteId=${encodeURIComponent(id)}` : '/donantes');
  }

  function campoTexto(campo: CampoDonante, valor: string, onChange: ReturnType<typeof cambiarTexto>, extra = {}) {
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

  const camposConError = ORDEN_CAMPOS_DONANTE.filter((c) => errores[c] !== undefined);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Alta de Donante</h1>


      <form noValidate onSubmit={enviar} aria-label="Alta de donante">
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

        {campoTexto('nombre', form.nombre, cambiarTexto('nombre'), { autoComplete: 'off' })}
        {campoTexto('nif', form.nif, cambiarTexto('nif'), {
          ayuda: 'Por ejemplo: 00000000T.',
          autoComplete: 'off',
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

        <DataProtectionNotice />

        <CheckboxField
          id={idCampo('consentimiento')}
          etiqueta="He leído la información sobre protección de datos y consiento el tratamiento de mis datos para emitir certificados de donación"
          marcada={form.consentimiento}
          onChange={(ev) => setForm((f) => ({ ...f, consentimiento: ev.target.checked }))}
          obligatorio
          error={errores.consentimiento}
          checkboxRef={(el) => {
            refs.current.consentimiento = el;
          }}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className={BOTON_PRIMARIO}>
            Crear donante
          </button>
          <button type="button" onClick={cancelar} className={BOTON_SECUNDARIO}>
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
}
