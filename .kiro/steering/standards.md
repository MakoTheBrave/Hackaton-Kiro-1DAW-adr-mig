---
inclusion: always
---

# Estándares del proyecto (cumplimiento obligatorio)

Estas reglas se aplican a todo el código, contenido y datos del proyecto. Cualquier cambio que las incumpla debe corregirse antes de darse por terminado.

## 1. Idioma y dominio

- Toda la interfaz, los comentarios de código, los textos legales y los mensajes de error deben estar en español de España.
- Dominio legal de referencia: Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo.
- Usar terminología propia de España (por ejemplo, "ordenador", "fecha de nacimiento", formato de fecha `dd/mm/aaaa`, moneda en euros `1.234,56 €`).

## 2. Accesibilidad WCAG 2.1 AA (obligatorio)

### Estructura semántica
- El elemento HTML raíz debe llevar `lang="es"`.
- Usar la jerarquía semántica `<header>`, `<nav>`, `<main>` y `<footer>` en todas las vistas.
- Debe haber un único `<h1>` por vista, y los niveles de encabezado no se saltan (`h1` > `h2` > `h3`).

### Formularios
- Todo `<input>`, `<select>` y `<textarea>` tiene un `<label>` explícito asociado mediante `for`/`id`.
- Los campos obligatorios llevan `aria-required="true"`.
- Los mensajes de error se vinculan al campo con `aria-describedby` y se anuncian a las tecnologías de apoyo (por ejemplo, `role="alert"` o `aria-live`).
- Los mensajes de error indican qué ha fallado y cómo corregirlo, no solo el color.

### Teclado y foco
- Toda la navegación y las funciones deben ser operables 100 % con teclado, sin trampas de foco. Los modales deben gestionar el foco, cerrarse con `Esc` y devolver el foco al elemento que los abrió.
- Definir estilos `:focus-visible` de alto contraste y nunca eliminar el contorno de foco sin sustituirlo.

### Contraste y tamaños
- Contraste mínimo del texto de 4.5:1 (3:1 para texto grande y componentes de interfaz).
- Botones, enlaces de acción y áreas táctiles de al menos 44x44 px.
- No transmitir información solo mediante el color.

### Movimiento y alternativas
- Respetar `prefers-reduced-motion: reduce` desactivando o reduciendo animaciones y transiciones.
- Toda imagen o icono con significado lleva texto alternativo `alt` descriptivo en español. Las imágenes decorativas usan `alt=""` (los iconos decorativos, `aria-hidden="true"`).

## 3. Diseño responsive (mobile-first)

- Escribir los estilos base para móvil y ampliarlos con `min-width` en las media queries.
- El diseño debe ser fluido desde 320 px hasta escritorio, sin scroll horizontal. No ocultar el desbordamiento con `overflow-x: hidden` global; solo se admite de forma controlada y justificada en contenedores concretos.
- Las tablas se envuelven en un contenedor responsive (`overflow-x: auto`, con `tabindex="0"` y nombre accesible) o se transforman en tarjetas en móvil.
- Usar unidades relativas (`rem`, `%`, `clamp()`) y permitir el zoom hasta el 200 % sin pérdida de contenido.

## 4. Protección de datos (RGPD / LOPDGDD / LSSI)

- Todas las vistas incluyen un `<footer>` persistente con enlaces funcionales (a páginas o modales) a "Aviso Legal" y "Política de Privacidad". Ambos textos deben indicar claramente que son textos orientativos y no constituyen asesoramiento jurídico.
- Todo formulario que recoja datos personales incluye información básica de protección de datos de primera capa: responsable, finalidad, base jurídica, destinatarios, derechos y enlace a la información adicional (Política de Privacidad).
- Todo formulario de recogida de datos incluye una casilla de consentimiento (`checkbox`) obligatoria (`required` y `aria-required="true"`) y **desmarcada por defecto**. Nunca usar `checked` por defecto.
- Minimización de datos: solicitar estrictamente los campos legalmente necesarios para la finalidad (por ejemplo, los exigidos por la Ley 49/2002 para certificar donaciones). No pedir datos superfluos.

## 5. Seguridad y datos sintéticos

- Prohibido incluir en el código, la configuración versionada o los registros contraseñas, tokens o claves de API. Usar variables de entorno o un gestor de secretos, y mantener los archivos de ejemplo (`.env.example`) sin valores reales.
- Validar y sanear toda entrada de usuario en los límites de confianza.
- Todos los datos precargados, de prueba o de demostración deben ser 100 % sintéticos y ficticios. Nunca usar personas, entidades o contactos reales.
- Los NIF/NIE/CIF de prueba deben tener formato válido o ser ficticios claramente marcados (por ejemplo, `00000000T` o un texto como "NIF DE PRUEBA"). Los correos usarán dominios reservados (`example.com`, `example.org`) y los teléfonos, rangos ficticios.
- Los datos de demostración deben identificarse como tales en la interfaz o en la documentación.
