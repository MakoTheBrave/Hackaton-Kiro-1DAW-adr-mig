# Implementation Plan: Certificados de donaciones ONG

## Overview

Plan en TypeScript con React, Vite y Tailwind CSS. Se implementa primero el dominio puro (validación, importes, búsqueda, código verificador), después el estado y la persistencia, y por último las páginas y la impresión. Las tareas marcadas con `*` son opcionales (pruebas).

## Tasks

- [ ] 1. Preparar el proyecto
  - [-] 1.1 Crear el proyecto Vite con React y TypeScript estricto, Tailwind CSS, ESLint y Vitest con `fast-check`, React Testing Library, jsdom y `vitest-axe`
    - Configurar `base` de Vite para GitHub Pages, scripts `dev`, `build`, `preview` y `test`, `lang="es"` en `index.html` y `.gitignore`
    - Crear las carpetas `components`, `pages`, `lib`, `services`, `state`, `data` y `types`, y los tipos del modelo de datos en `src/types/index.ts`
    - _Requirements: 10.1, 11.1, 11.3, 11.6, 11.7_
  - [~] 1.2 Crear los estilos base en `src/styles/index.css`
    - Definir la paleta con contraste mínimo, `:focus-visible` de alto contraste, tamaños mínimos de 44x44 px, `prefers-reduced-motion` y las reglas `@page` y `@media print` para A4
    - _Requirements: 7.3, 7.4, 7.5, 7.6, 10.3, 10.4, 10.5, 10.6, 10.8_

- [ ] 2. Implementar el dominio puro en `src/lib`
  - [~] 2.1 Implementar `identifiers.ts` con `normalizarIdentificador` y `validarIdentificador` para NIF, NIE y CIF
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [ ]* 2.2 Escribir la prueba de propiedades de validez de identificadores
    - **Property 1: Validez de identificadores fiscales**
    - **Validates: Requirements 1.5, 2.1, 2.2, 2.3, 2.4, 4.7**
  - [ ]* 2.3 Escribir la prueba de propiedades de normalización de identificadores
    - **Property 2: Normalización de identificadores**
    - **Validates: Requirements 2.5**
  - [~] 2.4 Implementar `money.ts` con `parsearImporte`, `formatearEuros` y `parsearEuros`
    - _Requirements: 5.5, 5.6, 5.11, 6.4_
  - [ ]* 2.5 Escribir la prueba de propiedades de validación del importe
    - **Property 10: Validación del importe**
    - **Validates: Requirements 5.5, 5.6**
  - [ ]* 2.6 Escribir la prueba de propiedades de ida y vuelta del formato de euros
    - **Property 12: Ida y vuelta del formato de euros**
    - **Validates: Requirements 5.11, 6.4**
  - [~] 2.7 Implementar `dates.ts` con `validarFechaDonacion` y `formatearFechaLarga`
    - _Requirements: 5.7, 6.4_
  - [ ]* 2.8 Escribir la prueba de propiedades de validación de la fecha de la Donación
    - **Property 11: Validación de la fecha de la Donación**
    - **Validates: Requirements 5.7**
  - [~] 2.9 Implementar `moneyWords.ts` con `importeEnLetra` en español de España
    - Cubrir apócopes ("un", "veintiún"), "mil", "millón" y "céntimos"
    - _Requirements: 6.5_
  - [ ]* 2.10 Escribir la prueba de propiedades del importe en letra con un intérprete de referencia en las pruebas
    - **Property 13: El importe en letra es coherente con la cifra**
    - **Validates: Requirements 6.5**
  - [~] 2.11 Implementar `mask.ts` (`enmascararIdentificador` y la función pura de alternar visibilidad) y `search.ts` (`normalizarBusqueda` y `filtrarDonantes`)
    - _Requirements: 3.2, 3.6, 3.7_
  - [ ]* 2.12 Escribir la prueba de propiedades del filtro frente al modelo de referencia
    - **Property 7: El filtro de Donantes coincide con el modelo de referencia**
    - **Validates: Requirements 3.2**
  - [ ]* 2.13 Escribir las pruebas de propiedades del enmascarado y de la reversibilidad de mostrar y ocultar
    - **Property 8: El enmascarado oculta el identificador**
    - **Property 9: Mostrar y ocultar es reversible**
    - **Validates: Requirements 3.6, 3.7**
  - [~] 2.14 Implementar `verifier.ts` con `codigoVerificador` determinista (formato `CV-XXXX-XXXX-XXXX`) y `ids.ts` para identificadores internos únicos
    - _Requirements: 4.10, 5.10, 6.9, 6.10_
  - [ ]* 2.15 Escribir la prueba de propiedades del Código Verificador
    - **Property 15: El Código Verificador es estable y único**
    - **Validates: Requirements 6.9, 6.10**

- [~] 3. Checkpoint: dominio puro
  - Ejecutar las pruebas con `vitest --run` y comprobar que pasan. Preguntar al usuario si surgen dudas.

- [ ] 4. Implementar datos de demo, persistencia y estado
  - [~] 4.1 Crear `data/demo.ts` y `data/legalTexts.ts`
    - 1 Entidad "Fundación Horizonte Verde" con NIF `G00000000`, 4 Donantes (una persona jurídica y un NIE) y 6 Donaciones que cubren las cuatro Formas de Pago y al menos una recurrente, todo sintético
    - Redactar el Aviso Legal y la Política de Privacidad completos, indicando que son textos orientativos y que los datos se guardan solo en el navegador
    - _Requirements: 1.7, 2.6, 8.2, 8.3, 8.4, 8.5, 9.3, 9.4, 9.5, 9.6, 9.7_
  - [~] 4.2 Implementar `services/storage.ts` con `cargarEstado`, `guardarEstado` y `esAppState`
    - Validar la estructura al leer, cargar la demo si los datos son inválidos y tratar `localStorage` no disponible o lleno
    - _Requirements: 1.3, 8.1, 8.9, 8.10, 11.4_
  - [ ]* 4.3 Escribir la prueba de propiedades de ida y vuelta del estado guardado
    - **Property 3: Ida y vuelta del estado guardado**
    - **Validates: Requirements 1.3, 4.10, 5.10**
  - [ ]* 4.4 Escribir la prueba de propiedades de carga robusta del almacén
    - **Property 17: La carga del almacén nunca falla y siempre devuelve un estado válido**
    - **Validates: Requirements 8.1, 8.9, 11.4**
  - [~] 4.5 Implementar `state/reducer.ts` y `state/AppStateContext.tsx`
    - Acciones `entidad/guardar`, `donante/crear`, `donacion/crear` y `demo/restaurar`, persistencia en cada cambio y aviso si falla el almacén
    - _Requirements: 1.3, 4.10, 5.10, 8.1, 8.6, 8.10_
  - [ ]* 4.6 Escribir la prueba de propiedades de unicidad de identificadores internos
    - **Property 6: Unicidad de los identificadores internos**
    - **Validates: Requirements 4.10, 5.10**
  - [ ]* 4.7 Escribir la prueba de propiedades de idempotencia de la restauración de demo
    - **Property 18: La restauración de demo es idempotente**
    - **Validates: Requirements 8.6**

- [ ] 5. Implementar la validación de formularios
  - [~] 5.1 Implementar `lib/validation.ts` con `validarEntidad`, `validarDonante` y `validarDonacion`, con mensajes en español de España
    - Incluir declaración de acogimiento, consentimiento, identificador duplicado, importe, fecha y Donante seleccionado
    - _Requirements: 1.4, 1.5, 1.6, 4.6, 4.7, 4.8, 4.9, 5.5, 5.6, 5.7, 5.8_
  - [ ]* 5.2 Escribir la prueba de propiedades de campos obligatorios vacíos
    - **Property 4: Los campos obligatorios vacíos se rechazan**
    - **Validates: Requirements 1.4, 4.8**
  - [ ]* 5.3 Escribir la prueba de propiedades de identificador de Donante duplicado
    - **Property 5: Rechazo de identificador de Donante duplicado**
    - **Validates: Requirements 4.9**

- [ ] 6. Implementar el modelo del certificado
  - [~] 6.1 Implementar `lib/certificate.ts` con `construirCertificado` y `CertificadoModelo`
    - Incluir datos de Donante y Entidad, mención del artículo 16, fecha, importe en cifra y letra, "en dinero", destino, irrevocabilidad, mención de periodicidad, lugar y fecha de emisión, sello y Código Verificador
    - Devolver `entidad_sin_regimen`, `donacion_inexistente` o `donante_inexistente` cuando corresponda
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11, 6.12, 6.13_
  - [ ]* 6.2 Escribir la prueba de propiedades del contenido obligatorio del certificado
    - **Property 14: El certificado contiene todos los datos obligatorios**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9**
  - [ ]* 6.3 Escribir la prueba de propiedades de la mención de periodicidad
    - **Property 16: La mención de periodicidad refleja la Donación**
    - **Validates: Requirements 6.11**

- [~] 7. Checkpoint: estado, persistencia y certificado
  - Ejecutar las pruebas con `vitest --run` y comprobar que pasan. Preguntar al usuario si surgen dudas.

- [ ] 8. Implementar la estructura de la interfaz y los textos legales
  - [~] 8.1 Implementar `lib/hashRouter.ts`, `Layout`, `Footer`, `LiveRegion`, `TextField`, `SelectField`, `CheckboxField`, `ResponsiveTable` y `DataProtectionNotice`
    - `<header>`, `<nav>`, `<main>`, `<footer>` persistente, un `<h1>` por vista, enlace "Saltar al contenido", página "No encontrada" y `App.tsx` con las rutas
    - _Requirements: 4.2, 4.4, 9.1, 9.2, 10.2, 10.7, 10.9, 11.2, 11.5_
  - [~] 8.2 Implementar `AvisoLegalPage` y `PrivacidadPage`
    - _Requirements: 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_
  - [ ]* 8.3 Escribir pruebas de componente y de accesibilidad de la estructura
    - Comprobar landmarks, `lang="es"`, un solo `<h1>` por vista, Pie Legal en todas las vistas, enlaces legales, escape de HTML y `vitest-axe`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 10.1, 10.2, 11.5_

- [ ] 9. Implementar la Ficha de la Entidad
  - [~] 9.1 Implementar `EntidadPage` con vista de detalle y formulario de edición
    - Mostrar errores enlazados con `aria-describedby` y mover el foco al primer error
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_
  - [ ]* 9.2 Escribir pruebas de componente de la Ficha de la Entidad
    - Campos y etiquetas, errores, edición de la Entidad preconfigurada y persistencia
    - _Requirements: 1.1, 1.2, 1.4, 1.6, 1.7, 1.8_

- [ ] 10. Implementar la gestión de Donantes
  - [~] 10.1 Implementar `DonantesPage` con listado, búsqueda y `MaskedIdentifier`
    - Búsqueda con etiqueta, anuncio `aria-live` del número de resultados, mensaje sin resultados, NIF enmascarado por defecto y botón con `aria-pressed`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_
  - [~] 10.2 Implementar `DonanteNuevoPage` con formulario de alta, Cláusula Informativa y consentimiento desmarcado por defecto
    - Soportar `?volverA=donacion`, anunciar la creación y mover el foco al primer error
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12_
  - [ ]* 10.3 Escribir pruebas de componente del listado y del alta de Donantes
    - Búsqueda, enmascarado y alternancia, consentimiento desmarcado, errores, foco y anuncio de creación
    - _Requirements: 3.3, 3.5, 3.7, 3.8, 4.2, 4.5, 4.6, 4.11, 4.12_

- [ ] 11. Implementar el registro de Donaciones
  - [~] 11.1 Implementar `DonacionNuevaPage` con formulario, acceso rápido para crear Donante y regreso con el Donante seleccionado
    - Casilla "Donación periódica / recurrente" desmarcada por defecto y las cuatro Formas de Pago
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10_
  - [~] 11.2 Implementar `DonacionesPage` con listado, importe en formato español, indicador de periodicidad y enlace al Certificado
    - _Requirements: 5.11, 5.12_
  - [ ]* 11.3 Escribir pruebas de componente del registro de Donaciones
    - Campos, opciones, recurrente desmarcado, errores, acceso rápido y listado
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.8, 5.9, 5.11, 5.12_

- [ ] 12. Implementar la vista del Certificado imprimible
  - [~] 12.1 Implementar `CertificadoPage` y `CertificadoDocumento` con botón "Imprimir / Guardar PDF" que llama a `window.print()`
    - Mensajes de error para Entidad sin acogimiento y para Donación o Donante inexistentes, y ocultación de controles al imprimir
    - _Requirements: 6.12, 6.13, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_
  - [ ]* 12.2 Escribir pruebas de componente del Certificado
    - Textos fijos del artículo 16, dinero, destino e irrevocabilidad, llamada a `window.print`, mensajes de error y nombre accesible del botón
    - _Requirements: 6.3, 6.6, 6.7, 6.8, 6.12, 6.13, 7.2, 7.7_

- [ ] 13. Implementar la restauración de datos de demo
  - [~] 13.1 Implementar `ConfirmDialog` accesible y el botón "Restaurar datos de demo sintéticos", con aviso de datos de demostración y de fallo del almacén
    - Foco atrapado, cierre con `Esc` y devolución del foco al botón que lo abrió
    - _Requirements: 8.6, 8.7, 8.8, 8.9, 8.10_
  - [ ]* 13.2 Escribir pruebas de componente del diálogo y de la restauración
    - Confirmar, cancelar, `Esc`, foco devuelto y aviso de datos inválidos
    - _Requirements: 8.6, 8.7, 8.8, 8.9_

- [ ] 14. Integrar y verificar
  - [ ]* 14.1 Escribir la prueba de integración del flujo completo
    - Alta de Donante, registro de Donación, apertura del Certificado, acceso rápido desde la Donación y carga inicial de demo con 1 Entidad, 4 Donantes y 6 Donaciones
    - _Requirements: 4.10, 5.4, 5.10, 6.1, 6.2, 8.1, 8.2_
  - [~] 14.2 Ejecutar `vitest --run`, ESLint y `vite build`, buscar secretos en el repositorio y revisar manualmente teclado, 320 px y la vista previa de impresión en A4
    - _Requirements: 7.3, 7.4, 7.5, 7.6, 10.3, 10.8, 11.1, 11.3, 11.6_

- [~] 15. Checkpoint final
  - Comprobar que pruebas, ESLint y build pasan. Preguntar al usuario si surgen dudas.

## Notes

- Las tareas con `*` son opcionales y pueden omitirse para un MVP más rápido.
- Cada prueba de propiedades usa `fast-check` con al menos 100 iteraciones y referencia su propiedad del diseño.
- Todos los datos de prueba y de demo deben ser sintéticos, según `standards.md`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1", "2.4", "2.7", "2.9", "2.11", "2.14"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.5", "2.6", "2.8", "2.10", "2.12", "2.13", "2.15", "4.1", "5.1"] },
    { "id": 3, "tasks": ["3", "4.2", "4.5", "5.2", "5.3", "6.1"] },
    { "id": 4, "tasks": ["4.3", "4.4", "4.6", "4.7", "6.2", "6.3", "8.1"] },
    { "id": 5, "tasks": ["7", "8.2", "8.3", "9.1", "10.1", "10.2", "11.2", "13.1"] },
    { "id": 6, "tasks": ["9.2", "10.3", "11.1", "12.1", "13.2"] },
    { "id": 7, "tasks": ["11.3", "12.2"] },
    { "id": 8, "tasks": ["14.1", "14.2"] },
    { "id": 9, "tasks": ["15"] }
  ]
}
```
