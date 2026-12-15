/**
 * Código Verificador de los certificados.
 * Función pura, determinista y sincrónica, sin dependencias.
 */

export interface EntradaVerificador {
  donacionId: string;
  entidadNif: string;
  donanteNif: string;
  fecha: string;
  centimos: number;
}

/**
 * Hash propio de 53 bits tipo cyrb53.
 * Devuelve los 32 bits bajos (h1) y los 21 bits altos (h2) por separado.
 */
function cyrb53(texto: string, semilla = 0): { alto: number; bajo: number } {
  let h1 = 0xdeadbeef ^ semilla;
  let h2 = 0x41c6ce57 ^ semilla;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return { alto: h2 & 0x1fffff, bajo: h1 >>> 0 };
}

/**
 * Cadena canónica: cada campo va precedido de su longitud y de ":", de modo que
 * ningún contenido de un campo puede confundirse con el separador.
 */
function cadenaCanonica(e: EntradaVerificador): string {
  const campos = [e.donacionId, e.entidadNif, e.donanteNif, e.fecha, String(e.centimos)];
  return campos.map((c) => `${c.length}:${c}`).join('|');
}

/** Devuelve un código con formato `CV-XXXX-XXXX-XXXX` (hex en mayúsculas). */
export function codigoVerificador(entrada: EntradaVerificador): string {
  const { alto, bajo } = cyrb53(cadenaCanonica(entrada));
  // 53 bits ampliados a 12 dígitos hexadecimales (48 bits): 16 bits altos + 32 bajos.
  const hex =
    (alto & 0xffff).toString(16).padStart(4, '0') + bajo.toString(16).padStart(8, '0');
  const h = hex.toUpperCase();
  return `CV-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
}
