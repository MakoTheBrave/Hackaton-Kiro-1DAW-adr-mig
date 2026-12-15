// Textos legales orientativos de la aplicación (español de España).
// Son textos orientativos y no constituyen asesoramiento jurídico.

export interface SeccionLegal {
  encabezado: string;
  parrafos: string[];
}

export interface TextoLegal {
  titulo: string;
  secciones: SeccionLegal[];
}

export interface ClausulaInformativa {
  responsable: string;
  finalidad: string;
  baseJuridica: string;
  destinatarios: string;
  derechos: string;
}

const AVISO_ORIENTATIVO =
  'Este texto es meramente orientativo y no constituye asesoramiento jurídico. Antes de utilizar esta aplicación en un entorno real, la entidad responsable debe revisarlo y adaptarlo con asesoramiento profesional.';

export const AVISO_LEGAL: TextoLegal = {
  titulo: 'Aviso Legal',
  secciones: [
    {
      encabezado: 'Carácter orientativo',
      parrafos: [AVISO_ORIENTATIVO],
    },
    {
      encabezado: 'Datos identificativos del titular',
      parrafos: [
        'En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico (LSSI), se informa de que el titular de esta aplicación es la entidad Fundación Horizonte Verde, con NIF G00000000 y domicilio en Calle del Ejemplo Ficticio, 1, 28000 Ciudad Ejemplo (Madrid).',
        'Todos los datos de la entidad que aparecen en la aplicación son ficticios y se ofrecen solo con fines de demostración. Correo de contacto: contacto@example.org.',
      ],
    },
    {
      encabezado: 'Condiciones de uso',
      parrafos: [
        'El acceso y uso de esta aplicación atribuye la condición de persona usuaria e implica la aceptación de estas condiciones. La persona usuaria se compromete a hacer un uso lícito, diligente y conforme a la buena fe de la aplicación.',
        'Los certificados generados por la aplicación deben ser revisados por la entidad antes de su entrega. La entidad es la única responsable de la exactitud de los datos que introduce y de la emisión de los certificados.',
        'El titular puede modificar, suspender o retirar la aplicación o sus contenidos en cualquier momento y sin previo aviso.',
      ],
    },
    {
      encabezado: 'Propiedad intelectual',
      parrafos: [
        'El código, el diseño, los textos y los demás elementos de la aplicación están protegidos por la normativa de propiedad intelectual e industrial. Queda prohibida su reproducción, distribución o transformación fuera de los límites que permita la ley o la licencia aplicable, salvo autorización expresa del titular.',
      ],
    },
    {
      encabezado: 'Legislación aplicable',
      parrafos: [
        'Este aviso legal se rige por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y tribunales que resulten competentes conforme a la normativa vigente.',
      ],
    },
  ],
};

export const POLITICA_PRIVACIDAD: TextoLegal = {
  titulo: 'Política de Privacidad',
  secciones: [
    {
      encabezado: 'Carácter orientativo',
      parrafos: [AVISO_ORIENTATIVO],
    },
    {
      encabezado: 'Responsable del tratamiento',
      parrafos: [
        'El responsable del tratamiento es Fundación Horizonte Verde, con NIF G00000000 y domicilio en Calle del Ejemplo Ficticio, 1, 28000 Ciudad Ejemplo (Madrid). Correo de contacto: contacto@example.org. Se trata de una entidad ficticia usada solo para demostración.',
      ],
    },
    {
      encabezado: 'Finalidad',
      parrafos: [
        'Los datos de las personas donantes se tratan para registrar sus donaciones y emitir los certificados fiscales a los que se refiere el artículo 24 de la Ley 49/2002, de 23 de diciembre. Solo se solicitan los datos necesarios para esa finalidad: nombre o razón social, identificador fiscal y domicilio fiscal.',
      ],
    },
    {
      encabezado: 'Base jurídica',
      parrafos: [
        'La base jurídica del tratamiento es el consentimiento de la persona interesada (artículo 6.1.a del RGPD), que se presta marcando la casilla correspondiente en el formulario de alta. El consentimiento puede retirarse en cualquier momento sin efectos retroactivos. Además, la emisión del certificado responde a una obligación legal (artículo 6.1.c del RGPD).',
      ],
    },
    {
      encabezado: 'Plazo de conservación',
      parrafos: [
        'Los datos se conservan mientras no se supriman y, en su caso, durante los plazos exigidos por la normativa tributaria y contable. En esta aplicación, los datos permanecen en el navegador hasta que la persona usuaria los elimine o restaure los datos de demostración.',
      ],
    },
    {
      encabezado: 'Destinatarios',
      parrafos: [
        'Los datos no se ceden a terceros ni se envían a ningún servidor, salvo obligación legal, como la comunicación a la Administración tributaria. La aplicación no utiliza servicios externos para almacenar los datos.',
      ],
    },
    {
      encabezado: 'Derechos de las personas interesadas',
      parrafos: [
        'De acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), puede ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad.',
        'Para ejercerlos, dirija una solicitud al responsable por correo electrónico a contacto@example.org o por escrito al domicilio indicado, adjuntando una copia de su documento identificativo. Si considera vulnerados sus derechos, puede presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).',
      ],
    },
    {
      encabezado: 'Almacenamiento de los datos en el navegador',
      parrafos: [
        'Los datos se almacenan solo en el navegador de la persona usuaria, mediante el almacenamiento local (localStorage). La aplicación no dispone de servidor ni envía los datos a ningún tercero. Borrar los datos del navegador elimina la información guardada.',
      ],
    },
  ],
};

/** Cláusula Informativa de primera capa para los formularios que recogen datos personales. */
export const CLAUSULA_INFORMATIVA: ClausulaInformativa = {
  responsable: 'Fundación Horizonte Verde (NIF G00000000).',
  finalidad:
    'Registrar sus donaciones y emitir el certificado fiscal conforme al artículo 24 de la Ley 49/2002.',
  baseJuridica: 'Su consentimiento (artículo 6.1.a del RGPD).',
  destinatarios:
    'No se prevén cesiones a terceros, salvo obligación legal. Los datos se guardan solo en su navegador.',
  derechos:
    'Acceso, rectificación, supresión, oposición, limitación y portabilidad, según se explica en la Política de Privacidad.',
};
