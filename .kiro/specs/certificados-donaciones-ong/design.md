# Design Document

## Overview

Aplicación SPA con React, TypeScript, Vite y Tailwind CSS para que una ONG gestione donantes y donaciones en dinero y emita certificados fiscales conforme al artículo 24 de la Ley 49/2002. No hay backend: todo el estado se guarda en `localStorage` y se precarga con datos sintéticos.

### Decisiones clave

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| Importes como **céntimos enteros** (`number`) | `number` decimal | Evita errores de coma flotante y facilita convertir a letra y formatear. |
| Enrutado propio por hash (`#/ruta`), unas 40 líneas | `react-router-dom` | Cumple "cero dependencias innecesarias" y funciona en GitHub Pages sin reescrituras. |
| Un único estado en un contexto React con `useReducer`, persistido en una clave | Librería de estado | Tres colecciones pequeñas; no justifica una dependencia. |
| Núcleo de dominio en funciones puras (`src/lib`) sin React | Lógica dentro de componentes | Permite pruebas unitarias y de propiedades sin DOM. |
| Código Verificador determinista derivado de los datos y del id de la donación (hash sincrónico propio de 53 bits, formato `CV-XXXX-XXXX-XXXX`) | Aleatorio al emitir, o SHA-256 asíncrono | Estable en cada visualización, sin almacenar nada extra y comprobable con pruebas de propiedades. |
| Textos legales como páginas (`#/aviso-legal`, `#/privacidad`) | Modales | Más sencillas de hacer accesibles e imprimibles. |
| Dominio del certificado: destino fijo derivado de la Entidad ("fines de interés general recogidos en los estatutos de {denominación}") | Campo extra en la Ficha | La Ficha pedida solo tiene cuatro campos; se evita ampliar el modelo. |

### Limitación conocida

El "sello digital" del certificado es un bloque visual con el Código Verificador. No es una firma electrónica cualificada. La Política de Privacidad y el Aviso Legal lo indican como texto orientativo.

## Architecture

```mermaid
flowchart TD
  UI[Páginas y componentes React] --> Ctx[AppStateContext + reducer]
  Ctx --> Store[services/storage.ts]
  Store --> LS[(localStorage)]
  Store --> Demo[data/demo.ts]
  UI --> Lib[lib: validación, formato, importe en letra, código verificador]
  Ctx --> Lib
  UI --> Router[lib/hashRouter]
  UI --> Print[CSS @media print]
```

### Estructura de carpetas

```
src/
  main.tsx, App.tsx
  components/   Layout, Footer, TextField, CheckboxField, SelectField, ConfirmDialog, LiveRegion, ResponsiveTable, ...
  pages/        EntidadPage, DonantesPage, DonanteNuevoPage, DonacionesPage, DonacionNuevaPage,
                CertificadoPage, AvisoLegalPage, PrivacidadPage
  lib/          identifiers.ts, money.ts, moneyWords.ts, dates.ts, mask.ts, search.ts,
                validation.ts, verifier.ts, ids.ts, hashRouter.ts
  services/     storage.ts
  state/        AppStateContext.tsx, reducer.ts
  data/         demo.ts, legalTexts.ts
  types/        index.ts
  styles/       index.css (Tailwind + @media print)
```

### Rutas

| Ruta | Página |
| --- | --- |
| `#/` | Redirige a `#/donantes` |
| `#/entidad` | Ficha de la Entidad (vista y edición) |
| `#/donantes` | Listado, búsqueda y enmascarado de NIF |
| `#/donantes/nuevo` | Alta de Donante (acepta `?volverA=donacion`) |
| `#/donaciones` | Listado de Donaciones |
| `#/donaciones/nueva` | Registro de Donación |
| `#/certificados/:donacionId` | Certificado imprimible |
| `#/aviso-legal`, `#/privacidad` | Textos Legales |

## Components and Interfaces

### Dominio (funciones puras)

```ts
// identifiers.ts
export type TipoIdentificador = 'NIF' | 'NIE' | 'CIF';
export function normalizarIdentificador(valor: string): string;      // trim, mayúsculas, quita espacios y guiones
export function validarIdentificador(valor: string):
  | { valido: true; tipo: TipoIdentificador; normalizado: string }
  | { valido: false; motivo: 'vacio' | 'formato' | 'control' };

// money.ts
export function parsearImporte(texto: string): { ok: true; centimos: number } | { ok: false; motivo: 'vacio' | 'no_numerico' | 'no_positivo' | 'decimales' };
export function formatearEuros(centimos: number): string;            // "1.234,56 €"
export function parsearEuros(texto: string): number | null;          // inversa de formatearEuros

// moneyWords.ts
export function importeEnLetra(centimos: number): string;            // "MIL DOSCIENTOS TREINTA Y CUATRO EUROS CON CINCUENTA Y SEIS CÉNTIMOS"

// dates.ts
export function validarFechaDonacion(iso: string, hoy: Date): boolean;   // fecha real y no futura
export function formatearFechaLarga(iso: string): string;                // "5 de marzo de 2026"

// mask.ts
export function enmascararIdentificador(normalizado: string): string;    // "***4567**"

// search.ts
export function normalizarBusqueda(texto: string): string;               // minúsculas, sin acentos
export function filtrarDonantes(donantes: Donante[], consulta: string): Donante[];

// validation.ts
export type Errores<T> = Partial<Record<keyof T, string>>;                // mensajes en español
export function validarEntidad(f: EntidadForm): Errores<EntidadForm>;
export function validarDonante(f: DonanteForm, existentes: Donante[]): Errores<DonanteForm>;
export function validarDonacion(f: DonacionForm, donantes: Donante[], hoy: Date): Errores<DonacionForm>;

// verifier.ts
export function codigoVerificador(entrada: { donacionId: string; entidadNif: string; donanteNif: string; fecha: string; centimos: number }): string;

// certificate.ts
export function construirCertificado(estado: AppState, donacionId: string, hoy: Date):
  | { ok: true; certificado: CertificadoModelo }
  | { ok: false; motivo: 'donacion_inexistente' | 'donante_inexistente' | 'entidad_sin_regimen' };
```

El modelo `CertificadoModelo` contiene todos los textos y datos que el componente solo debe pintar: donante, entidad, mención del artículo 16, fecha, importe en cifra y letra, "en dinero", destino, irrevocabilidad, mención de periodicidad (si aplica), lugar y fecha de emisión y Código Verificador.

### Servicios y estado

```ts
// storage.ts
export const CLAVE_ALMACEN = 'ong-donaciones:v1';
export function cargarEstado(almacen: Storage | null): { estado: AppState; aviso?: 'datos_invalidos' | 'almacen_no_disponible' };
export function guardarEstado(almacen: Storage | null, estado: AppState): { ok: true } | { ok: false; motivo: 'no_disponible' | 'cuota' };
export function esAppState(valor: unknown): valor is AppState;           // validación estructural manual

// reducer.ts
export type Accion =
  | { tipo: 'entidad/guardar'; entidad: Entidad }
  | { tipo: 'donante/crear'; donante: Donante }
  | { tipo: 'donacion/crear'; donacion: Donacion }
  | { tipo: 'demo/restaurar' };
export function reducer(estado: AppState, accion: Accion): AppState;
```

Si `localStorage` falla, el contexto mantiene el estado en memoria y muestra un aviso con `role="alert"`.

### Componentes de interfaz

- `Layout`: `<header>` con nombre de la app, `<nav aria-label="Principal">`, `<main id="contenido">` con un `<h1>` por vista y enlace "Saltar al contenido". El `<footer>` (`Footer`) está siempre presente y se oculta al imprimir.
- `TextField`, `SelectField`, `CheckboxField`: `<label for>`, `aria-required`, `aria-invalid` y mensaje con `id` enlazado por `aria-describedby`.
- `ConfirmDialog`: `<dialog>` modal o `role="dialog" aria-modal="true"`, foco atrapado, cierre con `Esc` y devolución del foco al disparador.
- `LiveRegion`: región `aria-live="polite"` para el número de resultados y las altas.
- `ResponsiveTable`: tabla dentro de contenedor con `overflow-x: auto`, `tabindex="0"` y nombre accesible. En menos de 640 px cada fila se muestra como tarjeta.
- `MaskedIdentifier`: muestra el NIF enmascarado y un botón con `aria-pressed` y nombre accesible "Mostrar NIF de {nombre}".
- `DataProtectionNotice`: Cláusula Informativa de primera capa (responsable, finalidad, base jurídica, destinatarios, derechos, enlace a `#/privacidad`).
- `CertificadoDocumento`: pinta `CertificadoModelo`; los controles se marcan con `print:hidden`.

### Accesibilidad y diseño responsive

- Estilos mobile-first con Tailwind (`sm:`, `md:`), `clamp()` para tipografía y sin `overflow-x: hidden` global.
- `:focus-visible` con anillo de 3 px de color de alto contraste y desplazamiento de 2 px.
- Paleta con contraste mínimo 4.5:1 (texto normal) y 3:1 (componentes), definida como constantes y comprobada por prueba.
- `@media (prefers-reduced-motion: reduce)` anula transiciones y animaciones.
- Botones y controles con `min-height: 44px` y `min-width: 44px`.
- Al fallar la validación, el foco se mueve al primer campo con error.

### Impresión

```css
@page { size: A4; margin: 20mm; }
@media print {
  body { background: #fff; color: #000; }
  header, nav, footer, .no-print, button { display: none !important; }
  .certificado { box-shadow: none; border: 0; max-width: none; overflow: visible; }
  .certificado section { break-inside: avoid; }
}
```

El botón "Imprimir / Guardar PDF" llama a `window.print()`.

## Data Models

```ts
export interface Direccion {
  tipoVia: string;       // "Calle", "Avenida", ...
  nombreVia: string;
  numero: string;
  codigoPostal: string;  // 5 dígitos
  localidad: string;
  provincia: string;
}

export interface Entidad {
  denominacion: string;
  nif: string;                   // normalizado
  domicilio: Direccion;
  acogidaLey49: boolean;         // declaración expresa de acogimiento
}

export interface Donante {
  id: string;                    // UUID interno
  nombre: string;                // nombre y apellidos o razón social
  nif: string;                   // normalizado
  domicilio: Direccion;
  consentimientoRgpd: true;
  creadoEn: string;              // ISO
}

export type FormaPago = 'transferencia' | 'tarjeta' | 'bizum' | 'domiciliacion';

export interface Donacion {
  id: string;                    // UUID interno
  donanteId: string;
  fecha: string;                 // "AAAA-MM-DD"
  centimos: number;              // entero > 0
  formaPago: FormaPago;
  recurrente: boolean;
}

export interface AppState {
  version: 1;
  entidad: Entidad;
  donantes: Donante[];
  donaciones: Donacion[];
}
```

### Minimización de datos

El Donante solo guarda lo necesario para el certificado: nombre o razón social, identificador y domicilio fiscal completo. No se recoge correo ni teléfono.

### Datos de demo

- Entidad: "Fundación Horizonte Verde", NIF `G00000000` (CIF con control válido), domicilio ficticio, `acogidaLey49: true`.
- 4 Donantes: 3 personas físicas (una de ellas con NIE) y 1 persona jurídica, con NIF/NIE/CIF de formato válido o marcados como ficticios, y domicilios inventados.
- 6 Donaciones que cubren las cuatro Formas de Pago, al menos una recurrente y fechas pasadas fijas.
- Los datos se identifican como "datos de demostración" en la interfaz.

## Error Handling

| Situación | Tratamiento |
| --- | --- |
| Campo obligatorio vacío, identificador inválido, importe o fecha inválidos, donante no seleccionado, identificador duplicado, consentimiento sin marcar | `validar*` devuelve `Errores<T>` con mensajes en español. El formulario no despacha la acción, enlaza cada mensaje con `aria-describedby`, marca `aria-invalid` y mueve el foco al primer error. |
| Entidad sin declaración de acogimiento al emitir certificado | `construirCertificado` devuelve `entidad_sin_regimen`. La página muestra un mensaje con enlace a `#/entidad`. |
| Donación o donante inexistente en el certificado | Mensaje de error y enlace a `#/donaciones`. |
| `localStorage` con datos ilegibles o estructura inválida | `cargarEstado` carga la demo y devuelve `aviso: 'datos_invalidos'`, que se muestra al usuario. |
| `localStorage` no disponible o lleno | La aplicación sigue en memoria y muestra un aviso con `role="alert"`. |
| Ruta desconocida | Página "No encontrada" con enlace al inicio. |
| Texto de usuario con HTML | React lo escapa. No se usa `dangerouslySetInnerHTML`. |

## Testing Strategy

- **Herramientas**: Vitest, jsdom, React Testing Library y `fast-check` para propiedades (mínimo 100 iteraciones por propiedad). Son dependencias de desarrollo; no se añaden a la aplicación final.
- **Pruebas de propiedades** sobre el dominio puro (sección siguiente). Cada propiedad lleva el comentario `// Feature: certificados-donaciones-ong, Property N: ...`.
- **Pruebas de ejemplo** (componentes): campos y etiquetas de formularios, casilla de consentimiento desmarcada, `aria-pressed` del botón de enmascarado, foco al primer error, diálogo de confirmación (foco y `Esc`), `window.print` simulado, carga de demo, contenido de textos legales, un `<h1>` y marcas semánticas por vista, escape de HTML.
- **Pruebas de integración**: flujo alta de donante, registro de donación y apertura del certificado; restauración de demo; acceso rápido de alta de donante desde la donación.
- **Accesibilidad**: comprobación automática con `vitest-axe` y revisión manual de teclado y lector de pantalla.
- **Impresión, responsive y contraste visual**: comprobación manual con la vista previa de impresión (A4) y anchos de 320 px, 768 px y escritorio. El contraste de la paleta se comprueba por prueba de cálculo.
- **Humo**: `npm run build` sin errores, `lang="es"` en `index.html`, TypeScript estricto, ESLint limpio y análisis del repositorio para detectar secretos.

### Cobertura de requisitos

| Requisito | Cobertura principal |
| --- | --- |
| 1 Ficha de la Entidad | Ejemplos de componente; propiedades 3, 4 y 1 |
| 2 Validación de identificadores | Propiedades 1 y 2; ejemplo de demo |
| 3 Listado y búsqueda | Propiedades 7, 8 y 9; ejemplos de UI; revisión manual de responsive |
| 4 Alta de Donantes | Propiedades 4, 5 y 6; ejemplos de UI |
| 5 Registro de Donaciones | Propiedades 6, 10, 11 y 12; ejemplos de UI |
| 6 Contenido del Certificado | Propiedades 13 a 16; ejemplos de textos fijos |
| 7 Impresión | Ejemplo con `window.print`; revisión manual de A4 |
| 8 Datos de demo | Propiedades 17 y 18; ejemplos de conjunto de datos |
| 9 Textos Legales | Ejemplos de contenido y enlaces |
| 10 Accesibilidad y responsive | `vitest-axe`, ejemplos y revisión manual |
| 11 Seguridad y calidad | Propiedad 17; humo de build y ESLint |

## Correctness Properties

*Una propiedad es una característica que debe cumplirse en todas las ejecuciones válidas del sistema. Es una afirmación universal que sirve de puente entre la especificación legible y la verificación automática.*

### Property 1: Validez de identificadores fiscales

*Para cualquier* NIF, NIE o CIF generado con el algoritmo oficial de control, `validarIdentificador` lo acepta y devuelve el tipo correcto. *Para cualquier* identificador al que se cambie el carácter de control por otro incorrecto, o al que se altere la longitud o el formato, `validarIdentificador` lo rechaza.

**Validates: Requirements 1.5, 2.1, 2.2, 2.3, 2.4, 4.7**

### Property 2: Normalización de identificadores

*Para cualquier* identificador válido, cualquier variante con mayúsculas o minúsculas mezcladas y espacios o guiones en los extremos produce el mismo resultado de validación y el mismo valor normalizado que el original, y `normalizarIdentificador` es idempotente.

**Validates: Requirements 2.5**

### Property 3: Ida y vuelta del estado guardado

*Para cualquier* `AppState` válido, `guardarEstado` seguido de `cargarEstado` en un almacén operativo devuelve un estado igual al original y sin aviso.

**Validates: Requirements 1.3, 4.10, 5.10**

### Property 4: Los campos obligatorios vacíos se rechazan

*Para cualquier* formulario de Entidad o de Donante en el que uno o más campos obligatorios estén vacíos o formados solo por espacios, `validarEntidad` y `validarDonante` devuelven un error para cada uno de esos campos y el formulario no despacha ninguna acción.

**Validates: Requirements 1.4, 4.8**

### Property 5: Rechazo de identificador de Donante duplicado

*Para cualquier* lista de Donantes y cualquier formulario cuyo identificador normalizado ya exista en la lista, `validarDonante` devuelve un error en el campo identificador, y el reducer no crea el Donante.

**Validates: Requirements 4.9**

### Property 6: Unicidad de los identificadores internos

*Para cualquier* secuencia de altas de Donantes y Donaciones, todos los `id` de Donantes son distintos entre sí y todos los `id` de Donaciones son distintos entre sí, y cada elemento creado puede recuperarse del estado.

**Validates: Requirements 4.10, 5.10**

### Property 7: El filtro de Donantes coincide con el modelo de referencia

*Para cualquier* lista de Donantes y cualquier consulta, `filtrarDonantes` devuelve exactamente los Donantes cuyo nombre o identificador normalizados (minúsculas y sin acentos) contienen la consulta normalizada, conserva el orden original y devuelve la lista completa si la consulta está vacía.

**Validates: Requirements 3.2**

### Property 8: El enmascarado oculta el identificador

*Para cualquier* identificador normalizado válido, `enmascararIdentificador` devuelve una cadena de la misma longitud, distinta del original, que muestra como máximo 4 caracteres reales consecutivos y cuyos demás caracteres son `*`.

**Validates: Requirements 3.6**

### Property 9: Mostrar y ocultar es reversible

*Para cualquier* estado de visibilidad de identificadores y cualquier Donante, alternar dos veces la visibilidad devuelve el estado original, y alternar uno solo cambia únicamente el estado de ese Donante.

**Validates: Requirements 3.7**

### Property 10: Validación del importe

*Para cualquier* texto, `parsearImporte` lo acepta si y solo si representa un número positivo con como máximo dos decimales, y entonces devuelve los céntimos exactos. *Para cualquier* texto vacío, no numérico, cero, negativo o con más de dos decimales, lo rechaza con el motivo correspondiente.

**Validates: Requirements 5.5, 5.6**

### Property 11: Validación de la fecha de la Donación

*Para cualquier* cadena y fecha actual, `validarFechaDonacion` devuelve verdadero si y solo si la cadena es una fecha de calendario real con formato `AAAA-MM-DD` y no es posterior a la fecha actual.

**Validates: Requirements 5.7**

### Property 12: Ida y vuelta del formato de euros

*Para cualquier* cantidad entera de céntimos positiva, `parsearEuros(formatearEuros(c))` es igual a `c`, y el texto formateado usa punto como separador de miles, coma decimal con dos decimales y el símbolo `€`.

**Validates: Requirements 5.11, 6.4**

### Property 13: El importe en letra es coherente con la cifra

*Para cualquier* cantidad entera de céntimos positiva dentro del rango soportado, interpretar el texto devuelto por `importeEnLetra` con un intérprete de referencia (escrito en las pruebas) recupera la cantidad original, y el texto está en mayúsculas y en español de España.

**Validates: Requirements 6.5**

### Property 14: El certificado contiene todos los datos obligatorios

*Para cualquier* estado válido con la Entidad acogida al régimen y cualquier Donación existente, `construirCertificado` devuelve un modelo que incluye el nombre, identificador y domicilio completo del Donante y de la Entidad, la fecha de la Donación, el importe en cifra y en letra, la indicación de que se realizó en dinero, la mención del artículo 16, el destino, la mención de irrevocabilidad, el lugar y la fecha de emisión, el sello y el Código Verificador.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9**

### Property 15: El Código Verificador es estable y único

*Para cualquier* entrada, `codigoVerificador` devuelve siempre el mismo valor con el mismo formato `CV-XXXX-XXXX-XXXX`. *Para cualquier* conjunto de Donaciones con `id` distintos, los códigos obtenidos son distintos entre sí.

**Validates: Requirements 6.9, 6.10**

### Property 16: La mención de periodicidad refleja la Donación

*Para cualquier* Donación, el modelo del certificado incluye la mención de donación periódica si y solo si `recurrente` es verdadero.

**Validates: Requirements 6.11**

### Property 17: La carga del almacén nunca falla y siempre devuelve un estado válido

*Para cualquier* valor almacenado (JSON arbitrario, JSON con estructura parcial, texto no JSON o ausencia de valor), `cargarEstado` no lanza excepciones y devuelve un `AppState` que cumple `esAppState`. Si el valor no es válido, devuelve los Datos de Demo y el aviso correspondiente.

**Validates: Requirements 8.1, 8.9, 11.4**

### Property 18: La restauración de demo es idempotente

*Para cualquier* `AppState` inicial, aplicar `demo/restaurar` deja el estado igual a los Datos de Demo, y aplicarla dos veces produce el mismo resultado que aplicarla una.

**Validates: Requirements 8.6**
