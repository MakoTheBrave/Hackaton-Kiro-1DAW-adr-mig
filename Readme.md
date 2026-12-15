# Certificados de donaciones para ONG

Aplicación web para que una ONG registre las donaciones económicas que recibe y emita certificados fiscales conforme al **artículo 24 de la Ley 49/2002**, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo.

Proyecto del Hackathon Kiro AWS × Campus Digital FP. El enunciado original del reto está en [`docs/briefing-reto.md`](docs/briefing-reto.md).

> **Aviso:** todos los datos de la demo son sintéticos y ficticios, y los textos legales son orientativos. No constituyen asesoramiento jurídico ni fiscal.

## Índice

1. [Descripción](#1-descripción)
2. [Instalación y uso](#2-instalación-y-uso)
3. [Desarrollo guiado por especificaciones con Kiro](#3-desarrollo-guiado-por-especificaciones-con-kiro)
4. [Checklists de accesibilidad y diseño responsive](#4-checklists-de-accesibilidad-y-diseño-responsive)
5. [Protección de datos y datos sintéticos](#5-protección-de-datos-y-datos-sintéticos)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Limitaciones conocidas](#7-limitaciones-conocidas)

## 1. Descripción

### Problema que resuelve

Las ONG y entidades sociales trabajan con recursos muy ajustados y dedican mucho tiempo a tareas administrativas. Una de ellas es emitir, donación a donación, los certificados que cada persona donante necesita para deducirse la aportación en el IRPF. Un certificado con datos incompletos (por ejemplo, sin la mención de irrevocabilidad o con un NIF erróneo) puede ser rechazado por la Administración tributaria.

### Impacto social

Cada hora que una ONG ahorra en burocracia es una hora que puede dedicar a su misión. Un certificado correcto a la primera facilita que las personas donantes se deduzcan la aportación, y eso fomenta que sigan donando. La aplicación reduce errores de formato, evita rehacer certificados y no requiere servidor ni licencias, algo relevante para entidades pequeñas con poco presupuesto.

Esta aplicación permite a una entidad:

- Mantener la **ficha de la entidad** (denominación social, NIF, domicilio fiscal y declaración de acogimiento a la Ley 49/2002).
- Dar de alta **donantes** con validación del NIF, NIE o CIF (formato y carácter de control).
- Registrar **donaciones en dinero**: fecha, importe, forma de pago (transferencia, tarjeta, Bizum o domiciliación) e indicador de donación periódica.
- Emitir un **certificado individual** listo para imprimir o guardar como PDF en A4, con los requisitos del artículo 24: identificación de donante y entidad, mención del artículo 16, fecha e importe en cifra y letra, carácter dinerario, destino, irrevocabilidad, lugar y fecha de emisión, sello y código verificador.
- Presentar el certificado con **aspecto de documento oficial**: doble marco, cabecera con el logotipo y los datos de la entidad, bloque destacado con los requisitos del artículo 24, sello oficial vectorial (SVG) con el texto "SELLO OFICIAL · ENTIDAD BENEFICIARIA DEL MECENAZGO · LEY 49/2002" y pie de verificación. Está optimizado para imprimir en A4 (`@media print`).
- Mostrar el **logotipo local** de la entidad (`src/assets/logo-entidad.svg`, componente `LogoEntidad`) en la cabecera de la aplicación, en la Ficha de la Entidad y en el certificado.

### Stack

| Tecnología | Uso |
| --- | --- |
| React 19 + TypeScript (modo estricto) | Interfaz de usuario y tipado |
| Vite 6 | Servidor de desarrollo y compilación estática |
| Tailwind CSS 3.4 | Estilos mobile-first |
| `localStorage` | Persistencia, sin backend |
| Vitest, React Testing Library, `fast-check`, `vitest-axe` | Herramientas de prueba instaladas (ver [limitaciones](#7-limitaciones-conocidas)) |
| ESLint 9 | Análisis estático |

Decisiones de arquitectura: enrutado propio por hash (`#/ruta`) para funcionar en GitHub Pages sin reescrituras de servidor, importes como céntimos enteros para evitar errores de coma flotante, y lógica de dominio en funciones puras (`src/lib`). Solo hay dos dependencias de ejecución: `react` y `react-dom`.

## 2. Instalación y uso

### Requisitos

- Node.js 20 o superior y npm.

### Pasos

1. Clona el repositorio y entra en la carpeta:

   ```bash
   git clone https://github.com/MakoTheBrave/Hackaton-Kiro-1DAW-adr-mig.git
   cd Hackaton-Kiro-1DAW-adr-mig
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Arranca en local:

   ```bash
   npm run dev
   ```

   Abre la dirección que muestra la terminal (por defecto `http://localhost:5173`). La primera vez, la aplicación carga automáticamente los datos de demo sintéticos.

4. Construye para producción:

   ```bash
   npm run build
   ```

   Genera el sitio estático en `dist/`. Para probarlo localmente:

   ```bash
   npm run preview
   ```

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprueba tipos con `tsc --noEmit` y compila con Vite |
| `npm run preview` | Sirve la compilación de `dist/` |
| `npm run lint` | Ejecuta ESLint |
| `npm test` | Ejecuta Vitest (no hay pruebas escritas todavía) |

### Despliegue en GitHub Pages

La compilación usa como `base` el nombre del repositorio (`/Hackaton-Kiro-1DAW-adr-mig/`), definido en `vite.config.ts`. Si renombras el repositorio, actualiza la constante `REPOSITORIO`. Publica el contenido de `dist/` en GitHub Pages. Al usar rutas por hash, no hace falta configuración de servidor.

### Uso de la demo

- **Datos de demo:** 1 entidad ("Fundación Horizonte Verde", NIF `G00000000`), 4 donantes y 6 donaciones.
- **Restaurar datos:** el botón "Restaurar datos de demo sintéticos" (encima del pie de página) sustituye los datos guardados por los de demo, previa confirmación.
- **Rutas:** `#/donantes`, `#/donantes/nuevo`, `#/donaciones`, `#/donaciones/nueva`, `#/entidad`, `#/certificados/:id`, `#/aviso-legal` y `#/privacidad`.
- **Imprimir un certificado:** en `#/donaciones`, abre el certificado de una donación y pulsa "Imprimir / Guardar PDF". En el diálogo del navegador, elige "Guardar como PDF" y papel A4.

## 3. Desarrollo guiado por especificaciones con Kiro

El proyecto se construyó con el método *spec-driven* de Kiro: primero requisitos, después diseño, luego tareas, y solo entonces código.

### Carpetas de Kiro

```
.kiro/
├── specs/
│   └── certificados-donaciones-ong/
│       ├── requirements.md   Requisitos en formato EARS
│       ├── design.md         Arquitectura, modelos y propiedades de corrección
│       └── tasks.md          Plan de implementación con grafo de dependencias
└── steering/
    ├── standards.md          Reglas de proyecto: idioma, WCAG, responsive, RGPD, seguridad
    └── tech-stack.md         Stack, despliegue, impresión y calidad de código
```

| Carpeta | Contenido | Cómo se aplica |
| --- | --- | --- |
| `.kiro/specs/` | Una especificación por funcionalidad, con tres documentos enlazados | Cada tarea de `tasks.md` cita los requisitos que cubre. Cada criterio de aceptación se traza hasta el código. |
| `.kiro/steering/` | Reglas permanentes (`inclusion: always`) que Kiro lee en cada sesión | Fijan idioma, accesibilidad y protección de datos una sola vez, para que se cumplan en cada pantalla generada. |
| `.kiro/hooks/` | Automatizaciones disparadas por eventos del editor | **No se han definido hooks en este proyecto.** La carpeta no existe. |

### Cómo se aplicó

1. **Steering primero.** Se escribieron `standards.md` y `tech-stack.md` antes que nada. Las reglas de accesibilidad (WCAG 2.1 AA), responsive, RGPD/LOPDGDD/LSSI y datos sintéticos quedaron como criterio de cumplimiento obligatorio.
2. **Requisitos.** `requirements.md` recoge 11 requisitos con criterios EARS: ficha de entidad, validación de identificadores, listado y alta de donantes, registro de donaciones, contenido del certificado, impresión, datos de demo, textos legales, accesibilidad y seguridad.
3. **Diseño.** `design.md` define la arquitectura, los modelos de datos, el tratamiento de errores y 18 propiedades de corrección pensadas para pruebas basadas en propiedades.
4. **Tareas.** `tasks.md` descompone el trabajo en 15 bloques con un grafo de dependencias por oleadas. Las pruebas están marcadas como opcionales (`*`).
5. **Ejecución.** Las tareas se ejecutaron una a una mediante subagentes de Kiro. Tras cada tarea se comprobaron `tsc`, ESLint y la compilación.

## 4. Checklists de accesibilidad y diseño responsive

Estado de cada punto:

- **Implementado:** el código cumple el criterio, comprobado por revisión estática del código y por la compilación.
- **Pendiente de prueba manual:** requiere navegador, teclado real o lector de pantalla, y **no se ha comprobado todavía**.

### Checklist de accesibilidad (WCAG 2.1 AA)

| Criterio | Cómo se cumple | Estado |
| --- | --- | --- |
| Idioma de la página (3.1.1) | `lang="es"` en `index.html` | Implementado |
| Estructura semántica (1.3.1) | `<header>`, `<nav>`, `<main>`, `<footer>` y un único `<h1>` por vista, sin saltar niveles | Implementado |
| Saltar bloques (2.4.1) | Enlace "Saltar al contenido" y foco al `<main>` al cambiar de vista | Implementado |
| Etiquetas en formularios (1.3.1, 3.3.2) | `<label for>` explícito en todos los campos y `aria-required` en los obligatorios | Implementado |
| Identificación de errores (3.3.1, 3.3.3) | `aria-invalid`, mensaje enlazado con `aria-describedby`, `role="alert"`, texto "Error:" e icono (no solo color) | Implementado |
| Resumen de errores y foco (3.3.1) | Resumen con enlaces a cada campo y foco al primer campo con error | Implementado |
| Operable con teclado (2.1.1, 2.1.2) | Todos los controles son nativos o con manejo de teclado. El diálogo de confirmación atrapa el foco, se cierra con `Esc` y devuelve el foco | Pendiente de prueba manual |
| Foco visible (2.4.7) | `:focus-visible` con anillo de 3 px de alto contraste | Implementado |
| Contraste (1.4.3, 1.4.11) | Paleta con contraste mínimo de 4,5:1 en texto y 3:1 en componentes, calculado a mano y documentado en `src/styles/index.css` | Pendiente de prueba manual |
| Tamaño de áreas táctiles | Botones, campos y enlaces de acción de al menos 44×44 px | Implementado |
| Reducción de movimiento | Regla `prefers-reduced-motion: reduce` | Implementado |
| Texto alternativo (1.1.1) | El logotipo SVG local (`LogoEntidad`) es una `<img>` con `alt="Logotipo oficial de Fundación Horizonte Verde"` y dimensiones explícitas, en la cabecera, la Ficha de la Entidad y el certificado. Los iconos y el sello oficial SVG son decorativos con `aria-hidden="true"`: el texto del sello ya se lee en la sección "Firma y sello" | Implementado (lectura por lector de pantalla pendiente de prueba manual) |
| Estructura del certificado (1.3.1) | Un `<h1>` ("Certificado de donación"), secciones con `aria-labelledby` y listas de definición (`dl`) para los datos | Implementado |
| Información sin depender del color (1.4.1) | Estados como "Periódica / recurrente" y los errores se expresan con texto | Implementado |
| Anuncios a tecnologías de apoyo (4.1.3) | Región `aria-live` global y anuncio del número de resultados de la búsqueda | Pendiente de prueba manual |
| Botón de mostrar/ocultar NIF | `aria-pressed` y nombre accesible "Mostrar NIF de {nombre}" | Implementado |
| Ampliación al 200 % (1.4.4) | Unidades relativas y `clamp()` | Pendiente de prueba manual |
| Lector de pantalla | No se ha probado con NVDA, JAWS ni VoiceOver | Pendiente de prueba manual |

### Checklist de diseño responsive

| Criterio | Cómo se cumple | Estado |
| --- | --- | --- |
| Enfoque mobile-first | Estilos base para móvil y ampliación con `sm:` y `md:` de Tailwind | Implementado |
| Móvil, 320 px | Una columna, formularios apilados, sin `overflow-x: hidden` global | Pendiente de prueba manual |
| Tableta, 768 px | Rejillas de dos columnas en la ficha de la entidad y los formularios | Pendiente de prueba manual |
| Escritorio | Contenido con ancho máximo y tablas completas | Pendiente de prueba manual |
| Tablas en pantallas pequeñas | Por debajo de 640 px cada fila se muestra como tarjeta. Si no, la tabla va en un contenedor con desplazamiento, `tabindex="0"` y nombre accesible | Implementado |
| Sin desplazamiento horizontal de la página | Texto con `overflow-wrap` y contenedores responsive | Pendiente de prueba manual |
| Botones cómodos de pulsar | Mínimo 44×44 px | Implementado |
| Certificado en pantalla pequeña | Marco doble con relleno reducido, cabecera apilada (logotipo sobre los datos) por debajo de 640 px y datos en columna | Pendiente de prueba manual |
| Impresión A4 del certificado | `@page { size: A4; margin: 20mm }`. Con `@media print` se ocultan la cabecera y navegación de la aplicación, el pie, los botones y los avisos. Se conservan el logotipo y el sello (la cabecera del documento es un `div`, no un `<header>`), el doble marco, el bloque del artículo 24 con borde lateral grueso y fondo gris claro, tamaños compactos y `print-color-adjust: exact` en el sello y el bloque. Se evitan saltos de página dentro de las secciones | Pendiente de prueba manual (vista previa de impresión) |

Para completar las comprobaciones pendientes, abre las herramientas de desarrollo del navegador, activa la vista de dispositivo (320, 768 y 1280 px de ancho) y la vista previa de impresión. Recorre las pantallas solo con teclado (`Tab`, `Mayús+Tab`, `Intro`, `Esc`).

## 5. Protección de datos y datos sintéticos

Cumplimiento del RGPD, la LOPDGDD y la LSSI en esta aplicación:

- **Aviso Legal y Política de Privacidad** enlazados desde un pie de página presente en todas las vistas (`#/aviso-legal` y `#/privacidad`). Ambos textos indican que son **orientativos y no constituyen asesoramiento jurídico**.
- **Información de primera capa** (responsable, finalidad, base jurídica, destinatarios y derechos, con enlace a la información adicional) antes del botón de envío del formulario de alta de donantes.
- **Casilla de consentimiento obligatoria y desmarcada por defecto** en el alta de donantes.
- **Minimización de datos:** solo se piden nombre o razón social, identificador fiscal y domicilio fiscal, que son los datos necesarios para el certificado. No se recogen correos ni teléfonos.
- **Enmascarado parcial del NIF** en el listado (por ejemplo, `***4567**`), con botón accesible para mostrarlo u ocultarlo.
- **Almacenamiento local:** los datos se guardan únicamente en el navegador (`localStorage`). No se envían a ningún servidor.
- **Seguridad:** no hay contraseñas, tokens ni claves de API en el repositorio, y el contenido introducido por el usuario se muestra siempre como texto.

### Datos sintéticos

Todos los datos precargados son **100 % ficticios**. Los nombres, domicilios y la entidad ("Fundación Horizonte Verde") son inventados, y los correos usan dominios reservados (`example.org`). Los identificadores fiscales tienen formato y carácter de control válidos para poder probar la validación, pero no pertenecen a personas reales. Nunca introduzcas datos personales reales en la demo: se guardan en el navegador sin cifrar.

Antes de usar la aplicación con datos reales, un profesional jurídico debe revisar los textos legales.

## 6. Estructura del proyecto

```
src/
├── components/   Layout, Footer, campos de formulario, tabla responsive, diálogo, certificado...
├── pages/        Una página por ruta (entidad, donantes, donaciones, certificado, textos legales)
├── lib/          Dominio puro: identificadores, importes, fechas, importe en letra, búsqueda,
│                 enmascarado, validación, código verificador y modelo del certificado
├── services/     Persistencia en localStorage
├── state/        Reducer y contexto de estado
├── assets/       Logotipo SVG local de la entidad (logo-entidad.svg)
├── data/         Datos de demo y textos legales
├── types/        Modelo de datos
└── styles/       Tailwind, accesibilidad y reglas de impresión
```

## 7. Limitaciones conocidas

- **Sin pruebas automáticas.** Las herramientas de prueba están instaladas, pero las tareas de prueba de la especificación eran opcionales y no se han escrito. `npm test` termina sin ejecutar ninguna. Las 18 propiedades de corrección de `design.md` no están verificadas automáticamente.
- **Sin comprobación en navegador.** Las comprobaciones marcadas como "Pendiente de prueba manual" no se han hecho.
- **El sello oficial del certificado no es una firma electrónica cualificada.** Es un gráfico SVG decorativo junto a un código verificador calculado a partir de los datos de la donación. No tiene validez jurídica como firma.
- **Vista previa de impresión A4 sin comprobar visualmente.** Que el certificado quepa en una página y que el logotipo y el sello se impriman bien no se ha verificado en un navegador.
- **Texto en arco del sello sin comprobar visualmente.** Se dibuja con `textPath` y `textLength` fijo; su ajuste y legibilidad no se han visto en pantalla ni en papel, y con denominaciones muy largas podría no encajar en el círculo central.
- **El logotipo es un recurso ficticio** de la entidad de demo, no un distintivo real.
- **El destino de la donación es un texto fijo** derivado de la entidad ("fines de interés general recogidos en los estatutos"). La ficha de la entidad no tiene un campo para personalizarlo.
- **Alcance:** solo se ha implementado el núcleo obligatorio del reto. No incluye certificado anual, modelo 182 ni simulador del IRPF.
- **Dependencias:** `npm audit` informa de vulnerabilidades en dependencias de desarrollo que no se han revisado.
- **Sin hooks de Kiro** definidos.
