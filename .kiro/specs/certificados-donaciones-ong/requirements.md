# Requirements Document

## Introduction

Aplicación web SPA para que una ONG gestione donaciones económicas y emita certificados fiscales conforme al artículo 24 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo. Este documento cubre el **Núcleo Obligatorio**: ficha de la entidad, gestión de donantes, registro de donaciones en dinero, certificado fiscal individual imprimible y datos sintéticos de demostración.

La aplicación no tiene backend, persiste en `localStorage` y se rige por las reglas transversales de `standards.md` (español de España, WCAG 2.1 AA, mobile-first, RGPD/LOPDGDD/LSSI, datos sintéticos) y de `tech-stack.md` (React, TypeScript, Vite, Tailwind CSS, impresión A4, validación de NIF/NIE/CIF).

## Glossary

- **Aplicación**: la SPA web de gestión de donaciones y emisión de certificados.
- **Entidad**: la ONG beneficiaria de las donaciones y emisora de los certificados.
- **Ficha de la Entidad**: el formulario y la vista de detalle con los datos de la Entidad.
- **Donante**: persona física o jurídica que realiza donaciones a la Entidad.
- **Gestor de Donantes**: el módulo de la Aplicación que lista, filtra y da de alta Donantes.
- **Gestor de Donaciones**: el módulo de la Aplicación que registra Donaciones.
- **Donación**: aportación económica en dinero de un Donante a la Entidad.
- **Certificado**: documento fiscal individual de una Donación conforme al artículo 24 de la Ley 49/2002.
- **Generador de Certificados**: el módulo de la Aplicación que compone, muestra e imprime el Certificado.
- **Validador de Identificadores**: la función de la Aplicación que valida el formato y el carácter de control de un NIF, NIE o CIF español.
- **Almacén Local**: el módulo de la Aplicación que persiste y lee datos en `localStorage`.
- **Datos de Demo**: conjunto de datos sintéticos y ficticios formado por 1 Entidad, 4 Donantes y 6 Donaciones.
- **Código Verificador**: identificador único alfanumérico asignado a cada Certificado.
- **Cláusula Informativa**: información básica de protección de datos de primera capa (responsable, finalidad, base jurídica, destinatarios, derechos y enlace a información adicional).
- **Pie Legal**: el elemento `<footer>` persistente con enlaces a Aviso Legal y Política de Privacidad.
- **Textos Legales**: el Aviso Legal y la Política de Privacidad, ambos orientativos.
- **Forma de Pago**: uno de los valores Transferencia bancaria, Tarjeta, Bizum o Domiciliación bancaria.

## Requirements

### Requirement 1: Ficha de la Entidad

**User Story:** Como gestor de la ONG, quiero consultar y editar los datos de mi entidad, para que los certificados incluyan su identificación fiscal correcta.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar en la Ficha de la Entidad la denominación social, el NIF, el domicilio fiscal y el estado de la declaración de acogimiento al régimen fiscal especial de la Ley 49/2002.
2. THE Ficha de la Entidad SHALL ofrecer un formulario de edición con los campos denominación social, NIF, domicilio fiscal y una casilla de declaración expresa de estar acogida al régimen fiscal especial de la Ley 49/2002, de 23 de diciembre.
3. WHEN el usuario guarda la Ficha de la Entidad con datos válidos, THE Almacén Local SHALL persistir los datos de la Entidad.
4. IF el usuario guarda la Ficha de la Entidad con un campo obligatorio vacío, THEN THE Aplicación SHALL mostrar un mensaje de error en español vinculado al campo mediante `aria-describedby` y no persistir los cambios.
5. IF el usuario guarda la Ficha de la Entidad con un NIF que el Validador de Identificadores rechaza, THEN THE Aplicación SHALL mostrar un mensaje de error en español y no persistir los cambios.
6. IF el usuario guarda la Ficha de la Entidad con la declaración de acogimiento sin marcar, THEN THE Aplicación SHALL mostrar un mensaje de error en español y no persistir los cambios.
7. WHEN la Aplicación se inicia por primera vez, THE Aplicación SHALL cargar la Entidad ficticia "Fundación Horizonte Verde" con NIF ficticio G00000000.
8. THE Aplicación SHALL permitir editar todos los campos de la Entidad preconfigurada.

### Requirement 2: Validación de identificadores fiscales

**User Story:** Como gestor de la ONG, quiero que se validen los NIF, NIE y CIF, para evitar certificados con identificaciones erróneas.

#### Acceptance Criteria

1. WHEN el Validador de Identificadores recibe un NIF de persona física, THE Validador de Identificadores SHALL aceptarlo solo si consta de 8 dígitos y una letra de control correcta.
2. WHEN el Validador de Identificadores recibe un NIE, THE Validador de Identificadores SHALL aceptarlo solo si comienza por X, Y o Z, sigue con 7 dígitos y termina en una letra de control correcta.
3. WHEN el Validador de Identificadores recibe un CIF, THE Validador de Identificadores SHALL aceptarlo solo si comienza por una letra de tipo de entidad válida, sigue con 7 dígitos y termina en un carácter de control correcto.
4. IF el Validador de Identificadores recibe un valor con formato, longitud o carácter de control inválidos, THEN THE Validador de Identificadores SHALL rechazarlo.
5. WHEN el Validador de Identificadores recibe un identificador en minúsculas o con espacios o guiones en los extremos, THE Validador de Identificadores SHALL normalizarlo antes de validar.
6. WHERE un identificador figura en los Datos de Demo como NIF ficticio marcado, THE Validador de Identificadores SHALL aplicar la misma regla de validación que a cualquier otro identificador, y los Datos de Demo SHALL usar solo identificadores que la superen o que estén claramente marcados como ficticios.

### Requirement 3: Listado, búsqueda y filtrado de Donantes

**User Story:** Como gestor de la ONG, quiero listar y buscar donantes, para localizarlos rápidamente.

#### Acceptance Criteria

1. THE Gestor de Donantes SHALL mostrar un listado de Donantes con nombre o razón social, NIF y localidad.
2. WHEN el usuario escribe un texto en el campo de búsqueda, THE Gestor de Donantes SHALL filtrar el listado por coincidencia, sin distinguir mayúsculas ni acentos, con el nombre, razón social o NIF del Donante.
3. IF ningún Donante coincide con la búsqueda, THEN THE Gestor de Donantes SHALL mostrar un mensaje en español que indique que no hay resultados.
4. THE campo de búsqueda SHALL tener un `<label>` asociado explícito.
5. WHEN el número de resultados del filtro cambia, THE Gestor de Donantes SHALL anunciar el nuevo número a las tecnologías de apoyo mediante una región `aria-live`.
6. THE Gestor de Donantes SHALL mostrar por defecto el NIF de cada Donante enmascarado parcialmente (por ejemplo, `***4567**`).
7. WHEN el usuario activa el botón de mostrar u ocultar el NIF de un Donante, THE Gestor de Donantes SHALL alternar entre el NIF enmascarado y el NIF completo de ese Donante.
8. THE botón de mostrar u ocultar el NIF SHALL tener nombre accesible que identifique al Donante y expresar su estado mediante `aria-pressed`.
9. THE Gestor de Donantes SHALL presentar el listado en una tabla con contenedor responsive o como tarjetas en pantallas de 320 px de ancho, sin scroll horizontal de la página.

### Requirement 4: Alta de Donantes

**User Story:** Como gestor de la ONG, quiero dar de alta donantes con sus datos fiscales, para poder asociarles donaciones y certificados.

#### Acceptance Criteria

1. THE Gestor de Donantes SHALL ofrecer un formulario de alta con los campos nombre y apellidos o razón social, NIF/NIE/CIF y domicilio fiscal completo (tipo y nombre de vía, número, código postal, localidad y provincia).
2. THE formulario de alta de Donantes SHALL asociar cada campo a un `<label>` explícito mediante `for`/`id` y marcar los campos obligatorios con `aria-required="true"`.
3. THE formulario de alta de Donantes SHALL solicitar únicamente los datos necesarios para emitir el Certificado.
4. THE formulario de alta de Donantes SHALL mostrar la Cláusula Informativa antes del botón de envío, con enlace a la Política de Privacidad.
5. THE formulario de alta de Donantes SHALL incluir una casilla de consentimiento obligatoria y desmarcada por defecto.
6. IF el usuario envía el formulario con la casilla de consentimiento sin marcar, THEN THE Gestor de Donantes SHALL mostrar un mensaje de error en español vinculado mediante `aria-describedby` y no crear el Donante.
7. IF el usuario envía el formulario con un identificador que el Validador de Identificadores rechaza, THEN THE Gestor de Donantes SHALL mostrar un mensaje de error en español vinculado al campo y no crear el Donante.
8. IF el usuario envía el formulario con un campo obligatorio vacío, THEN THE Gestor de Donantes SHALL mostrar un mensaje de error en español vinculado al campo y no crear el Donante.
9. IF el identificador del nuevo Donante ya existe entre los Donantes guardados, THEN THE Gestor de Donantes SHALL mostrar un mensaje de error en español y no crear el Donante.
10. WHEN el usuario envía el formulario con datos válidos y consentimiento marcado, THE Gestor de Donantes SHALL crear el Donante con un identificador interno único y persistirlo en el Almacén Local.
11. WHEN el Gestor de Donantes crea un Donante, THE Gestor de Donantes SHALL anunciar la creación a las tecnologías de apoyo y mostrar al Donante en el listado.
12. WHEN el formulario de alta tiene errores, THE Gestor de Donantes SHALL mover el foco al primer campo con error.

### Requirement 5: Registro de Donaciones en dinero

**User Story:** Como gestor de la ONG, quiero registrar donaciones asociadas a un donante, para disponer de la base de los certificados.

#### Acceptance Criteria

1. THE Gestor de Donaciones SHALL ofrecer un formulario con los campos Donante (selección entre los existentes), fecha de la donación, importe en euros, Forma de Pago y una casilla "Donación periódica / recurrente".
2. THE campo Forma de Pago SHALL ofrecer únicamente las opciones Transferencia bancaria, Tarjeta, Bizum y Domiciliación bancaria.
3. THE formulario de registro de Donaciones SHALL ofrecer un acceso rápido a la creación de un Donante nuevo.
4. WHEN el usuario crea un Donante desde el acceso rápido, THE Gestor de Donaciones SHALL volver al formulario de Donación con ese Donante seleccionado.
5. IF el importe es menor o igual que cero, está vacío o no es numérico, THEN THE Gestor de Donaciones SHALL mostrar un mensaje de error en español vinculado al campo y no registrar la Donación.
6. IF el importe tiene más de dos decimales, THEN THE Gestor de Donaciones SHALL mostrar un mensaje de error en español vinculado al campo y no registrar la Donación.
7. IF la fecha está vacía, no es válida o es posterior a la fecha actual, THEN THE Gestor de Donaciones SHALL mostrar un mensaje de error en español vinculado al campo y no registrar la Donación.
8. IF no se ha seleccionado ningún Donante, THEN THE Gestor de Donaciones SHALL mostrar un mensaje de error en español vinculado al campo y no registrar la Donación.
9. THE casilla "Donación periódica / recurrente" SHALL estar desmarcada por defecto.
10. WHEN el usuario envía el formulario con datos válidos, THE Gestor de Donaciones SHALL registrar la Donación con un identificador interno único y persistirla en el Almacén Local.
11. THE Gestor de Donaciones SHALL mostrar un listado de Donaciones con Donante, fecha, importe (formato `1.234,56 €`), Forma de Pago e indicador de periodicidad.
12. THE Gestor de Donaciones SHALL ofrecer en cada Donación un acceso a su Certificado.

### Requirement 6: Contenido del Certificado fiscal (artículo 24 Ley 49/2002)

**User Story:** Como donante, quiero recibir un certificado con todos los requisitos legales, para poder acreditar mi donación ante la Administración tributaria.

#### Acceptance Criteria

1. THE Generador de Certificados SHALL mostrar el NIF y los datos completos de identificación del Donante (nombre y apellidos o razón social y domicilio fiscal completo).
2. THE Generador de Certificados SHALL mostrar el NIF y los datos completos de identificación de la Entidad (denominación social y domicilio fiscal).
3. THE Generador de Certificados SHALL incluir la mención expresa de que la Entidad se encuentra incluida entre las entidades reguladas en el artículo 16 de la Ley 49/2002.
4. THE Generador de Certificados SHALL mostrar la fecha de la Donación y el importe exacto en cifra, con dos decimales y formato español.
5. THE Generador de Certificados SHALL mostrar el importe en letra, en español de España, coherente con el importe en cifra.
6. THE Generador de Certificados SHALL indicar expresamente que la Donación se ha realizado en dinero.
7. THE Generador de Certificados SHALL incluir el destino que la Entidad dará a la Donación en cumplimiento de su finalidad específica.
8. THE Generador de Certificados SHALL incluir la mención expresa del carácter irrevocable de la Donación, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.
9. THE Generador de Certificados SHALL mostrar el lugar de emisión, la fecha de emisión, la firma o sello digital de la Entidad y el Código Verificador.
10. WHEN el Generador de Certificados genera el Código Verificador de una Donación, THE Generador de Certificados SHALL producir un código único respecto de los demás Certificados y estable en cada visualización posterior del mismo Certificado.
11. WHILE la Donación sea periódica o recurrente, THE Generador de Certificados SHALL indicar en el Certificado que corresponde a una donación de carácter periódico.
12. IF la Entidad no tiene marcada la declaración de acogimiento al régimen fiscal especial, THEN THE Generador de Certificados SHALL impedir la emisión y mostrar un mensaje en español que indique cómo corregirlo.
13. IF la Donación o el Donante asociados al Certificado no existen, THEN THE Generador de Certificados SHALL mostrar un mensaje de error en español y un enlace para volver al listado de Donaciones.

### Requirement 7: Impresión y exportación a PDF del Certificado

**User Story:** Como gestor de la ONG, quiero imprimir o guardar el certificado en PDF, para entregarlo al donante.

#### Acceptance Criteria

1. THE Generador de Certificados SHALL ofrecer una vista dedicada del Certificado con un botón "Imprimir / Guardar PDF".
2. WHEN el usuario activa el botón "Imprimir / Guardar PDF", THE Generador de Certificados SHALL abrir el diálogo de impresión del navegador.
3. WHILE se imprime el Certificado, THE Aplicación SHALL aplicar formato A4 con márgenes de 20 mm, fondo blanco y texto negro.
4. WHILE se imprime el Certificado, THE Aplicación SHALL ocultar menús, navegación, botones, controles y el Pie Legal.
5. WHILE se imprime el Certificado, THE Aplicación SHALL mostrar el contenido completo sin recortes ni barras de desplazamiento.
6. WHILE se imprime el Certificado, THE Aplicación SHALL evitar saltos de página dentro de los bloques de datos de identificación, importe y firma.
7. THE botón "Imprimir / Guardar PDF" SHALL tener un área táctil mínima de 44x44 px y un nombre accesible en español.

### Requirement 8: Datos sintéticos de demostración

**User Story:** Como usuario de la demo, quiero que la aplicación contenga datos desde el primer momento, para poder probarla sin preparación.

#### Acceptance Criteria

1. WHEN la Aplicación se inicia y el Almacén Local no contiene datos, THE Aplicación SHALL cargar automáticamente los Datos de Demo.
2. THE Datos de Demo SHALL incluir 1 Entidad, 4 Donantes y 6 Donaciones.
3. THE Datos de Demo SHALL ser 100 % sintéticos y ficticios, con identificadores de formato válido o claramente marcados como ficticios, correos en dominios reservados y sin personas reales.
4. THE Datos de Demo SHALL incluir al menos un Donante persona física y al menos un Donante persona jurídica.
5. THE Datos de Demo SHALL incluir al menos una Donación periódica y las cuatro Formas de Pago.
6. WHEN el usuario activa el botón "Restaurar datos de demo sintéticos" y confirma la acción, THE Aplicación SHALL reemplazar los datos guardados por los Datos de Demo.
7. WHEN el usuario cancela la confirmación de restauración, THE Aplicación SHALL conservar los datos guardados.
8. THE diálogo de confirmación de restauración SHALL ser accesible por teclado, devolver el foco al botón que lo abrió y cerrarse con la tecla `Esc`.
9. IF el Almacén Local contiene datos ilegibles o con estructura inválida, THEN THE Aplicación SHALL cargar los Datos de Demo y mostrar un aviso en español.
10. IF `localStorage` no está disponible o falla al escribir, THEN THE Aplicación SHALL mostrar un mensaje de error en español y seguir funcionando con los datos en memoria.

### Requirement 9: Textos Legales y Pie Legal

**User Story:** Como usuario, quiero acceder siempre a los textos legales, para conocer cómo se tratan mis datos.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar el Pie Legal en todas las vistas.
2. THE Pie Legal SHALL contener enlaces funcionales a "Aviso Legal" y "Política de Privacidad".
3. THE Aviso Legal SHALL contener los datos identificativos del titular conforme a la LSSI, las condiciones de uso, la propiedad intelectual y la legislación aplicable.
4. THE Política de Privacidad SHALL contener responsable, finalidad, base jurídica, plazo de conservación, destinatarios, derechos de las personas interesadas y forma de ejercerlos conforme al RGPD y la LOPDGDD.
5. THE Aviso Legal y la Política de Privacidad SHALL indicar claramente que son textos orientativos y no constituyen asesoramiento jurídico.
6. THE Política de Privacidad SHALL indicar que los datos se almacenan solo en el navegador del usuario.
7. THE Textos Legales SHALL estar redactados en español de España.

### Requirement 10: Accesibilidad, diseño responsive y estructura

**User Story:** Como persona usuaria con cualquier capacidad o dispositivo, quiero usar la aplicación con teclado, lector de pantalla o móvil, para acceder a todas sus funciones.

#### Acceptance Criteria

1. THE Aplicación SHALL declarar `lang="es"` en el elemento HTML raíz.
2. THE Aplicación SHALL estructurar cada vista con `<header>`, `<nav>`, `<main>` y `<footer>` y un único `<h1>`, sin saltos en los niveles de encabezado.
3. THE Aplicación SHALL ser operable al 100 % con teclado y mostrar un estilo `:focus-visible` de alto contraste en todos los elementos interactivos.
4. THE Aplicación SHALL usar un contraste mínimo de 4.5:1 en el texto normal y de 3:1 en texto grande y componentes de interfaz.
5. THE Aplicación SHALL garantizar áreas táctiles de al menos 44x44 px en botones y controles interactivos.
6. WHERE el usuario tiene activada la preferencia `prefers-reduced-motion: reduce`, THE Aplicación SHALL desactivar o reducir animaciones y transiciones.
7. THE Aplicación SHALL proporcionar texto alternativo `alt` en español en las imágenes con significado y `alt=""` o `aria-hidden="true"` en las decorativas.
8. THE Aplicación SHALL mostrar todo el contenido sin scroll horizontal de la página desde 320 px de ancho hasta escritorio.
9. THE Aplicación SHALL envolver las tablas en contenedores responsive o transformarlas en tarjetas en pantallas estrechas.
10. THE Aplicación SHALL redactar todos los textos de interfaz, comentarios de código y mensajes de error en español de España.

### Requirement 11: Seguridad y calidad técnica

**User Story:** Como responsable del proyecto, quiero que la aplicación cumpla las normas de seguridad y arquitectura definidas, para mantenerla segura y sostenible.

#### Acceptance Criteria

1. THE Aplicación SHALL funcionar sin backend externo, ejecutarse en local con `npm run dev` y compilarse como sitio estático con `vite build` para GitHub Pages.
2. THE Aplicación SHALL usar enrutado compatible con alojamiento estático sin reescrituras de servidor.
3. THE Aplicación SHALL excluir del código y de la configuración versionada contraseñas, tokens y claves de API.
4. WHEN el Almacén Local lee datos, THE Almacén Local SHALL validar su estructura antes de usarlos.
5. THE Aplicación SHALL renderizar los datos introducidos por el usuario como texto, sin interpretarlos como HTML.
6. THE Aplicación SHALL compilar con TypeScript en modo estricto y sin errores de ESLint.
7. THE Aplicación SHALL limitar las dependencias a las estrictamente necesarias.
