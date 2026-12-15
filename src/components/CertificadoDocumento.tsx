import type { CertificadoModelo } from '../lib/certificate';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:gap-2">
      <dt className="font-semibold">{etiqueta}:</dt>
      <dd>{valor}</dd>
    </div>
  );
}

/** Documento del certificado. Su título es el único h1 de la vista. */
export function CertificadoDocumento({ certificado: c }: { certificado: CertificadoModelo }) {
  return (
    <article className="certificado mx-auto w-full max-w-3xl border-2 border-[color:var(--color-borde)] bg-white p-6 text-black">
      <div className="mb-4 border-b border-black pb-3">
        <h1 className="text-2xl font-bold">Certificado de donación</h1>
        <p className="mt-1">{c.referenciaLegal}</p>
      </div>

      <section aria-labelledby="cert-entidad" className="mb-4">
        <h2 id="cert-entidad" className="mb-1 text-lg font-bold">
          Entidad beneficiaria
        </h2>
        <dl>
          <Dato etiqueta="Denominación" valor={c.entidad.nombre} />
          <Dato etiqueta="NIF" valor={c.entidad.nif} />
          <Dato etiqueta="Domicilio" valor={c.entidad.domicilio} />
        </dl>
        <p className="mt-2">{c.mencionArticulo16}</p>
      </section>

      <section aria-labelledby="cert-donante" className="mb-4">
        <h2 id="cert-donante" className="mb-1 text-lg font-bold">
          Donante
        </h2>
        <dl>
          <Dato etiqueta="Nombre" valor={c.donante.nombre} />
          <Dato etiqueta="NIF" valor={c.donante.nif} />
          <Dato etiqueta="Domicilio" valor={c.donante.domicilio} />
        </dl>
      </section>

      <section aria-labelledby="cert-donacion" className="mb-4">
        <h2 id="cert-donacion" className="mb-1 text-lg font-bold">
          Donación
        </h2>
        <dl>
          <Dato etiqueta="Fecha" valor={c.fechaDonacion} />
          <Dato etiqueta="Importe en cifra" valor={c.importeCifra} />
          <Dato etiqueta="Importe en letra" valor={c.importeLetra} />
        </dl>
        <p className="mt-2">{c.mencionDinero}</p>
        {c.mencionPeriodica ? <p className="mt-1">{c.mencionPeriodica}</p> : null}
      </section>

      <section aria-labelledby="cert-destino" className="mb-4">
        <h2 id="cert-destino" className="mb-1 text-lg font-bold">
          Destino de la donación
        </h2>
        <p>{c.destino}</p>
      </section>

      <section aria-labelledby="cert-irrevocabilidad" className="mb-4">
        <h2 id="cert-irrevocabilidad" className="mb-1 text-lg font-bold">
          Irrevocabilidad
        </h2>
        <p>{c.irrevocabilidad}</p>
      </section>

      <section aria-labelledby="cert-emision" className="mb-4">
        <h2 id="cert-emision" className="mb-1 text-lg font-bold">
          Lugar y fecha de emisión
        </h2>
        <p>
          {c.lugarEmision}, {c.fechaEmision}
        </p>
      </section>

      <section aria-labelledby="cert-firma">
        <h2 id="cert-firma" className="mb-1 text-lg font-bold">
          Firma y sello
        </h2>
        <p>{c.sello}</p>
        <p className="mt-2">
          <span className="font-semibold">Código verificador: </span>
          <span className="font-mono">{c.codigoVerificador}</span>
        </p>
      </section>
    </article>
  );
}
