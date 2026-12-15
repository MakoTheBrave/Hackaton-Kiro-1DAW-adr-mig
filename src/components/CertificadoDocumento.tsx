import type { CertificadoModelo } from '../lib/certificate';
import { LogoEntidad } from './LogoEntidad';
import { SelloOficial } from './SelloOficial';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:gap-2">
      <dt className="font-semibold">{etiqueta}:</dt>
      <dd>{valor}</dd>
    </div>
  );
}

/**
 * Documento del certificado. Su título es el único h1 de la vista.
 * Doble marco: el contenedor exterior y el interior llevan un borde fino cada uno.
 * La cabecera del documento es un div (no un <header>) porque el <header>
 * de la aplicación se oculta al imprimir y el logotipo debe conservarse.
 */
export function CertificadoDocumento({ certificado: c }: { certificado: CertificadoModelo }) {
  return (
    <article className="certificado mx-auto w-full max-w-3xl border border-black bg-white p-1.5 text-black">
      <div className="certificado-marco border border-black p-4 sm:p-6">
        <div className="certificado-cabecera mb-4 flex flex-col gap-3 border-b-2 border-black pb-3 sm:flex-row sm:items-center">
          <LogoEntidad tamano={88} className="shrink-0" />
          <div>
            <h1 className="text-2xl font-bold">Certificado de donación</h1>
            <p className="font-semibold">{c.entidad.nombre}</p>
            <p>
              NIF {c.entidad.nif} · Domicilio fiscal: {c.entidad.domicilio}
            </p>
            <p>Entidad acogida al régimen fiscal especial de la Ley 49/2002, de 23 de diciembre.</p>
            <p className="mt-1 text-sm">{c.referenciaLegal}</p>
          </div>
        </div>

        <section aria-labelledby="cert-art24" className="certificado-art24 mb-4 border-l-8 border-black bg-[color:var(--color-fondo-suave)] p-3">
          <h2 id="cert-art24" className="mb-2 text-lg font-bold">
            Requisitos del artículo 24 de la Ley 49/2002
          </h2>

          <h3 className="font-bold">Donante</h3>
          <dl className="mb-2">
            <Dato etiqueta="Nombre" valor={c.donante.nombre} />
            <Dato etiqueta="NIF" valor={c.donante.nif} />
            <Dato etiqueta="Domicilio" valor={c.donante.domicilio} />
          </dl>

          <h3 className="font-bold">Entidad beneficiaria</h3>
          <dl className="mb-1">
            <Dato etiqueta="Denominación" valor={c.entidad.nombre} />
            <Dato etiqueta="NIF" valor={c.entidad.nif} />
            <Dato etiqueta="Domicilio" valor={c.entidad.domicilio} />
          </dl>
          <p className="mb-2">{c.mencionArticulo16}</p>

          <h3 className="font-bold">Donación</h3>
          <dl>
            <Dato etiqueta="Fecha" valor={c.fechaDonacion} />
            <Dato etiqueta="Importe en cifra" valor={c.importeCifra} />
            <Dato etiqueta="Importe en letra" valor={c.importeLetra} />
          </dl>
          <p className="mt-1">{c.mencionDinero}</p>
          {c.mencionPeriodica ? <p className="mt-1">{c.mencionPeriodica}</p> : null}

          <h3 className="mt-2 font-bold">Destino de la donación</h3>
          <p>{c.destino}</p>

          <h3 className="mt-2 font-bold">Irrevocabilidad</h3>
          <p>{c.irrevocabilidad}</p>
        </section>

        <section aria-labelledby="cert-firma" className="certificado-firma flex items-center gap-4 border-t-2 border-black pt-3">
          <SelloOficial denominacion={c.entidad.nombre} />
          <div>
            <h2 id="cert-firma" className="mb-1 text-lg font-bold">
              Firma y sello
            </h2>
            <p>{c.sello}</p>
          </div>
        </section>

        <section aria-labelledby="cert-verificacion" className="certificado-verificacion mt-4 border-t border-black pt-2">
          <h2 id="cert-verificacion" className="mb-1 text-base font-bold">
            Verificación y emisión
          </h2>
          <p>
            <span className="font-semibold">Código verificador: </span>
            <span className="font-mono">{c.codigoVerificador}</span>
          </p>
          <p>
            <span className="font-semibold">Lugar y fecha de emisión: </span>
            {c.lugarEmision}, {c.fechaEmision}
          </p>
        </section>
      </div>
    </article>
  );
}
