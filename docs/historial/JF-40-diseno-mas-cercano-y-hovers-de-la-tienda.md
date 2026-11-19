# JF-40 — Diseño más cercano y hovers de la tienda

- **Identificador:** JF-40
- **Fecha de documentación:** 2026-11-19
- **Tipo:** diseño público, navegación, legibilidad y respuesta de los controles.

## Solicitud y revisión visual

El usuario consideró que la tienda resultaba demasiado básica y pidió un diseño más elaborado, agradable y amistoso, con mejores hovers. Se inspeccionó la portada real con Playwright MCP en escritorio y móvil antes de modificarla.

La revisión mostró textos secundarios y acciones demasiado pequeños, poco contraste entre secciones, tarjetas con escasa diferenciación y poca orientación para comenzar a explorar. El trabajo modifica la presentación de la tienda y conserva las reglas de compra, variantes y administración.

## Dirección visual

Se conserva la marca JHAM-OR y la combinación tipográfica local de Cormorant Garamond y Manrope. La nueva dirección combina marfil, verde bosque, salvia y detalles cálidos, con superficies más definidas, esquinas suaves y sombras discretas. No se añade una franja de anuncios en la cabecera.

[storefront-refresh.css](../../src/app/storefront-refresh.css) concentra la nueva capa visual. Se carga después del estilo existente desde el [layout público](../../src/app/(store)/layout.tsx), y todos sus selectores se limitan a `.storefront`. La apariencia y permisos del panel administrativo no se sustituyen.

La tipografía aumenta en navegación, botones, precios, formularios y textos de lectura. Los metadatos secundarios mantienen una escala menor. Los enlaces del pie ganan tamaño y contraste sobre un fondo oscuro. Se comprueba el encaje de imágenes y columnas en tamaños de teléfono y tableta.

## Portada y orientación

[page.tsx](../../src/app/(store)/page.tsx) mantiene el carrusel de fotografías al inicio, sin columna lateral ni texto sobre las fotos. Debajo presenta una bienvenida, un acceso directo al catálogo y otro a Contacto.

Los espacios se presentan mediante tarjetas fotográficas con nombre, descripción y enlace explícito. Se retira la numeración decorativa. Las ventajas de servicio explican qué puede esperar el visitante, sin inventar valoraciones, ventas, premios ni condiciones de envío.

La selección de productos tiene su propia superficie y un enlace visible para continuar explorando. La sección de esencia incorpora un lenguaje más cercano. La guía final explica tres pasos reales: elegir una pieza, revisar variantes y coordinar la compra y entrega. No se recupera el bloque de invitación retirado por el usuario en JF-36.

La portada conserva hasta seis productos. El catálogo conserva veinticuatro por página y el mismo comportamiento de filtros y búsqueda. El carrusel conserva su marco 16:7, ajuste sin deformaciones, seis segundos de avance y arrastre; no se recuperan pausa ni contador.

## Tarjetas y precios

[shop.tsx](../../src/components/shop.tsx) añade una superficie de tarjeta, un área de información más legible, precio destacado, un enlace visible «Ver pieza» y un estado de disponibilidad calculado con el stock y la variante existentes.

El precio y el enlace se actualizan con la variante seleccionada como antes. Las miniaturas y sus eventos se mantienen; la página de detalle continúa recibiendo el UUID de variante. La tarjeta no añade consultas ni inventa existencias.

Se corrige un cero espurio que precedía al importe de los productos sin variantes: la condición JSX devolvía el número cero al utilizar la longitud del array directamente. Ahora se comprueba explícitamente `variants.length > 0`. No cambia el importe almacenado ni el cálculo del pedido.

## Hovers, teclado y móvil

Las tarjetas responden al hover con sombra y borde, y la fotografía se acerca suavemente. La indicación «Ver de cerca» se presenta dentro de la foto; el enlace de detalle permanece visible también sin hover. Las miniaturas de variantes resaltan la selección y conservan acceso por foco y toque.

Los botones cambian fondo, borde y sombra, con un desplazamiento breve en punteros compatibles y una respuesta al presionar. Los enlaces de categorías y navegación tienen estados más reconocibles. Los accesos rápidos del encabezado mantienen hasta seis piezas reales por grupo.

El contorno de foco se hace explícito para enlaces, botones y campos. La preferencia de movimiento reducido desactiva transiciones y desplazamientos. Los controles principales del encabezado móvil y el acceso a cada producto tienen objetivos táctiles de 44 píxeles.

[store-navigation.tsx](../../src/components/store-navigation.tsx) añade un acceso de búsqueda al formulario del catálogo, y etiquetas de cuenta y bolsa cuando hay espacio. [catalog.tsx](../../src/components/catalog.tsx) muestra el número real de resultados ya filtrados y un área de búsqueda mejor delimitada. El ancla del buscador tiene margen para no quedar debajo del encabezado.

## Rendimiento y datos

No se añaden bibliotecas de animación, imágenes externas ni peticiones por mover el puntero. Los hovers se resuelven con CSS. La entrada al desplazarse reutiliza [scroll-reveal.tsx](../../src/components/scroll-reveal.tsx), con una pequeña ampliación para la bienvenida.

Se conservan la publicación persistida, la caché del catálogo, la carga selectiva de imágenes y los permisos actuales. No hay cambios de esquema, migraciones ni datos comerciales introducidos por el rediseño.

## Pruebas y documentación

[verify-friendly-design.mjs](../../scripts/verify-friendly-design.mjs) comprueba hovers de tarjeta y botón, foco, acceso rápido del menú y búsqueda. Revisa siete rutas en cinco anchuras, encaje móvil, presencia de un único título principal y ausencia de errores JavaScript o peticiones API públicas durante la navegación.

La regresión de medios se actualiza para comprobar la vista previa panorámica optimizada introducida en JF-39, en lugar de exigir la miniatura recortada anterior. La confirmación de guardado se identifica por su texto para distinguirla de los avisos de proporción. Se mantienen las comprobaciones de llamadas API, conservación del borrador y eliminación segura de archivos.

Los resultados realmente ejecutados, capturas, copia previa y mediciones están en [VERIFICATION.md](../VERIFICATION.md). Los registros privados y artefactos locales quedan en `var/`, fuera de Git. Las pruebas de creación y compra utilizan exclusivamente la base aislada de QA.

Antecedentes: [JF-30](JF-30-diseno-editorial-e-identidad-visual.md), [JF-34](JF-34-carrusel-y-accesos-rapidos-del-catalogo.md) y [JF-39](JF-39-formato-panoramico-y-animaciones-al-desplazarse.md).
