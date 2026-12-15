---
inclusion: always
---

# Arquitectura y stack tecnológico

Estas reglas complementan `standards.md`. En caso de conflicto, prevalecen las de accesibilidad, protección de datos y seguridad de `standards.md`.

## 1. Stack

- Aplicación web SPA con React, TypeScript, Vite y Tailwind CSS.
- Sin backend externo. No se realizan llamadas a APIs de terceros para datos de la aplicación.
- TypeScript en modo estricto (`"strict": true`). Prohibido `any` salvo justificación comentada.
- Persistencia únicamente en `localStorage`:
  - Usar claves con prefijo del proyecto y un módulo único de acceso (por ejemplo, `src/services/storage.ts`) que serialice, valide y gestione errores de lectura y escritura.
  - Tratar el contenido leído como no confiable: validar su estructura antes de usarlo y recurrir a los datos de demo si está corrupto.
  - No almacenar contraseñas, tokens ni claves.
- La interfaz incluye un botón "Restaurar datos de demo sintéticos" que reemplaza los datos guardados por el conjunto de demo, previa confirmación accesible del usuario.
- Los datos de demo viven en un módulo propio (por ejemplo, `src/data/demo.ts`) y cumplen las reglas de datos sintéticos de `standards.md`.

## 2. Ejecución y despliegue

- Desarrollo local con `npm run dev`.
- Compilación estática con `vite build`, desplegable en GitHub Pages.
- Configurar `base` en `vite.config.ts` según el nombre del repositorio, para que las rutas de los recursos funcionen en un subdirectorio.
- Como GitHub Pages no soporta reescrituras de servidor, usar enrutado por hash (`HashRouter`) o un enfoque sin rutas de servidor. No depender de rutas que requieran un servidor.
- No incluir secretos en el código ni en variables `VITE_*`, porque se publican en el paquete final.
- Mantener en `package.json` los scripts `dev`, `build` y `preview`.

## 3. Impresión y PDF

- Los certificados fiscales deben imprimirse o guardarse como PDF en formato A4 limpio mediante CSS `@media print`.
- En impresión:
  - Ocultar menús, navegación, botones, controles de la interfaz y el footer web.
  - Usar `@page { size: A4; margin: 20mm; }`, fondo blanco y texto negro con buen contraste.
  - Evitar cortes dentro de bloques importantes con `break-inside: avoid` y controlar saltos de página con `break-before`/`break-after`.
  - Mostrar el contenido completo del certificado sin recortes ni barras de desplazamiento.
- Aplicar las utilidades de Tailwind `print:` o una hoja `@media print` dedicada, de forma coherente en todo el proyecto.
- Incluir un botón accesible "Imprimir / Guardar como PDF" que llame a `window.print()`.
- Comprobar la vista de impresión antes de dar por terminado un cambio que afecte a certificados.

## 4. Calidad de código

- Componentes pequeños, modulares y de una sola responsabilidad, con tipado explícito de sus props.
- Separar la lógica de la presentación: utilidades puras y validaciones en `src/utils` o `src/lib`, componentes en `src/components`, páginas en `src/pages`, tipos en `src/types`.
- Validaciones estrictas de identificadores fiscales españoles, en funciones puras y probadas:
  - NIF (DNI): 8 dígitos y letra de control (resto del número entre 23 sobre la tabla `TRWAGMYFPDXBNJZSQVHLCKE`).
  - NIE: prefijo `X`, `Y` o `Z` (sustituidos por 0, 1 y 2) con el mismo cálculo de letra.
  - CIF: letra inicial de tipo de entidad válida, 7 dígitos y carácter de control (dígito o letra según el tipo de entidad), con el algoritmo oficial de suma de posiciones pares e impares.
  - Rechazar formato incorrecto, longitud errónea y control inválido, con mensajes de error en español de España y accesibles.
  - Cubrir casos válidos e inválidos con pruebas unitarias.
- Cero dependencias innecesarias: antes de añadir un paquete, comprobar si basta con la plataforma, React o una utilidad corta propia. Justificar cada dependencia nueva.
- Cumplir ESLint y el compilador de TypeScript sin errores ni advertencias antes de dar por terminado un cambio.
- Comentarios de código en español de España, explicando el porqué y no lo evidente.
