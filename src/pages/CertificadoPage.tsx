import { useMemo } from 'react';
import { CertificadoDocumento } from '../components/CertificadoDocumento';
import { construirCertificado } from '../lib/certificate';
import { coincidirRuta, useHashRoute } from '../lib/hashRouter';
import { useAppState } from '../state/AppStateContext';

const CLASE_ENLACE =
  'inline-flex min-h-11 min-w-11 items-center justify-center px-2 underline';
const CLASE_BOTON =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded bg-[color:var(--color-primario)] px-4 py-2 font-semibold text-[color:var(--color-sobre-primario)]';

export default function CertificadoPage() {
  const { ruta } = useHashRoute();
  const { estado } = useAppState();
  const donacionId = coincidirRuta('/certificados/:donacionId', ruta)?.donacionId ?? '';

  const resultado = useMemo(
    () => construirCertificado(estado, donacionId, new Date()),
    [estado, donacionId],
  );

  if (!resultado.ok) {
    return (
      <>
        <h1 className="mb-4 text-2xl font-bold">Certificado de donación</h1>
        {resultado.motivo === 'entidad_sin_regimen' ? (
          <p role="alert" className="mb-4">
            No se puede emitir el certificado porque la entidad no está acogida al régimen fiscal
            especial de la Ley 49/2002. Revise la declaración de acogimiento en la{' '}
            <a href="#/entidad">ficha de la entidad</a>.
          </p>
        ) : (
          <p role="alert" className="mb-4">
            {resultado.motivo === 'donacion_inexistente'
              ? 'La donación solicitada no existe.'
              : 'El donante de esta donación no existe.'}{' '}
            <a href="#/donaciones">Volver a donaciones</a>.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <button type="button" className={CLASE_BOTON} onClick={() => window.print()}>
          Imprimir / Guardar PDF
        </button>
        <a href="#/donaciones" className={CLASE_ENLACE}>
          Volver a donaciones
        </a>
      </div>
      <CertificadoDocumento certificado={resultado.certificado} />
    </>
  );
}
