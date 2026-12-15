import type { TextoLegal } from '../data/legalTexts';

interface TextoLegalViewProps {
  texto: TextoLegal;
}

/** Vista común de los textos legales: un único h1, secciones con h2, aviso orientativo y enlace de vuelta. */
export function TextoLegalView({ texto }: TextoLegalViewProps) {
  return (
    <article className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">{texto.titulo}</h1>
      <p
        role="note"
        className="mb-6 rounded border-2 border-[color:var(--color-borde)] bg-[color:var(--color-fondo-suave)] p-3 font-semibold"
      >
        Aviso: este texto es orientativo y no constituye asesoramiento jurídico.
      </p>
      {texto.secciones.map((seccion) => (
        <section key={seccion.encabezado} className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">{seccion.encabezado}</h2>
          {seccion.parrafos.map((parrafo) => (
            <p key={parrafo} className="mb-3 leading-relaxed">
              {parrafo}
            </p>
          ))}
        </section>
      ))}
      <p>
        <a href="#/donantes">Volver al inicio</a>
      </p>
    </article>
  );
}
