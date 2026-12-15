import { CLAUSULA_INFORMATIVA } from '../data/legalTexts';

interface DataProtectionNoticeProps {
  /** Nivel del encabezado, para no saltarse niveles dentro de la vista. */
  nivel?: 'h2' | 'h3';
}

/** Cláusula Informativa de primera capa (RGPD), previa al botón de envío. */
export function DataProtectionNotice({ nivel = 'h2' }: DataProtectionNoticeProps) {
  const Encabezado = nivel;
  const c = CLAUSULA_INFORMATIVA;
  const filas: Array<[string, string]> = [
    ['Responsable', c.responsable],
    ['Finalidad', c.finalidad],
    ['Base jurídica', c.baseJuridica],
    ['Destinatarios', c.destinatarios],
    ['Derechos', c.derechos],
  ];
  return (
    <section
      aria-labelledby="clausula-titulo"
      className="mb-4 rounded border-2 border-[color:var(--color-borde)] bg-[color:var(--color-fondo-suave)] p-4"
    >
      <Encabezado id="clausula-titulo" className="mb-2 text-lg font-bold">
        Información básica sobre protección de datos
      </Encabezado>
      <dl className="space-y-1 text-sm">
        {filas.map(([termino, descripcion]) => (
          <div key={termino}>
            <dt className="inline font-semibold">{termino}: </dt>
            <dd className="inline">{descripcion}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm">
        Información adicional en la <a href="#/privacidad">Política de Privacidad</a>.
      </p>
    </section>
  );
}
