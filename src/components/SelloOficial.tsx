import { useId } from 'react';

/** Reparte las palabras de la denominación en un máximo de tres líneas equilibradas. */
function repartirEnLineas(texto: string): string[] {
  const palabras = texto.trim().split(/\s+/).filter((p) => p !== '');
  if (palabras.length <= 1) return palabras;
  const numLineas = Math.min(3, palabras.length);
  const objetivo = texto.length / numLineas;
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of palabras) {
    const candidata = actual === '' ? palabra : `${actual} ${palabra}`;
    if (actual !== '' && candidata.length > objetivo && lineas.length < numLineas - 1) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = candidata;
    }
  }
  if (actual !== '') lineas.push(actual);
  return lineas;
}

const TEXTO_ARCO = 'SELLO OFICIAL · ENTIDAD BENEFICIARIA DEL MECENAZGO · LEY 49/2002';

/**
 * Sello circular vectorial. Es decorativo (aria-hidden): el mismo contenido
 * ya se lee en el texto del sello del certificado, así se evita duplicar anuncios.
 */
export function SelloOficial({ denominacion, tamano = 132 }: { denominacion: string; tamano?: number }) {
  const idArco = useId();
  const lineas = repartirEnLineas(denominacion);
  const inicio = 100 - ((lineas.length - 1) * 13) / 2;

  return (
    <svg
      viewBox="0 0 200 200"
      width={tamano}
      height={tamano}
      aria-hidden="true"
      focusable="false"
      className="sello-oficial shrink-0"
    >
      <circle cx="100" cy="100" r="96" fill="#ffffff" stroke="#14532d" strokeWidth="3" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="#0b4f6c" strokeWidth="1" />
      <circle cx="100" cy="100" r="56" fill="none" stroke="#0b4f6c" strokeWidth="1.5" />
      <defs>
        <path id={idArco} d="M 24,100 A 76,76 0 1,1 176,100 A 76,76 0 1,1 24,100" />
      </defs>
      <text fontSize="9.5" fontWeight="700" fill="#0b4f6c" letterSpacing="0.5">
        <textPath href={`#${idArco}`} textLength="452" lengthAdjust="spacing">
          {TEXTO_ARCO}
        </textPath>
      </text>
      <text textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">
        {lineas.map((linea, i) => (
          <tspan key={linea + String(i)} x="100" y={inicio + i * 13 + 4}>
            {linea}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
