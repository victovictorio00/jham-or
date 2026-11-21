# JF-43 — Panel administrativo con diseño y organización renovados

- **Identificador:** JF-43
- **Fecha de documentación:** 2026-11-22
- **Tipo:** diseño privado, navegación, resumen, formularios y biblioteca.

## Solicitud

El usuario pidió continuar el diseño y mejorar el panel administrativo, que consideraba demasiado simple. El trabajo se realiza junto con la corrección de fotografías de JF-42 y conserva el menú contraíble, los permisos y el comportamiento comercial existente.

## Identidad y tipografía

[admin-refresh.css](../../src/app/admin-refresh.css) define una capa visual limitada a `.admin-shell`. Utiliza verde bosque, superficies claras y salvia, bordes suaves, tarjetas y sombras discretas. El estilo público de la tienda no se sustituye.

El [layout administrativo](../../src/app/admin/layout.tsx) carga Manrope desde los archivos locales existentes. No se utiliza un servicio externo de fuentes ni se añade una dependencia de diseño.

Los títulos, textos de ayuda, campos, tablas y controles tienen una jerarquía más clara. Los estados de foco son visibles y las transiciones se desactivan con movimiento reducido. Los controles móviles mantienen alturas de uso táctil y los campos evitan un tamaño de texto demasiado pequeño.

## Navegación y contexto

[AdminShell](../../src/components/admin.tsx) conserva el menú lateral con todos sus iconos y enlaces, el botón de contraer, la preferencia guardada y la navegación móvil con fondo de cierre y Escape.

La barra funcional superior indica la sección actual, permite abrir la tienda y muestra las iniciales de la sesión. No recupera la franja decorativa «Tu negocio, en orden» ni el texto de moneda retirados previamente.

Se ajustan colores, separación, selección activa y respuesta de enlaces del menú. La versión compacta mantiene su anchura de 76 píxeles y oculta las etiquetas como antes.

## Resumen de la tienda

[admin/page.tsx](../../src/app/admin/page.tsx) organiza las métricas existentes en tarjetas con iconos: pendientes, ingresos, catálogo y clientes. Los valores siguen procediendo de la misma consulta en caché; no se añaden métricas inventadas, gráficas de muestra ni consultas para adornar las tarjetas.

Los pedidos recientes y avisos de inventario permanecen visibles. Los accesos a biblioteca, páginas y cupones explican qué puede hacerse en cada sección. La ayuda de configuración deja de asumir que todo el catálogo real sigue siendo de muestra.

## Listas y edición

Las listas incorporan filtros en una superficie separada, cabeceras de tabla más legibles y estados visuales consistentes. Las tablas anchas conservan su desplazamiento dentro del contenedor sin ensanchar toda la pantalla. En el resumen móvil, cada pedido reciente se organiza como una tarjeta con etiquetas para pedido, cliente, estado e importe, evitando cortar cifras o dividir el identificador.

Los editores tienen campos, biblioteca y acciones mejor delimitados. En muebles hay accesos a información, fotografías y precio/inventario que desplazan dentro del mismo formulario. No provocan consultas ni descartan el borrador.

La barra de guardar y cancelar utiliza una superficie propia y se mantiene accesible al desplazarse. Se conservan asteriscos, errores junto al campo, selectores con búsqueda, formularios completos y restricciones de rol.

## Fotografías

La biblioteca presenta imágenes en tarjetas, campos de metadatos y acciones distinguibles. La guía explica la diferencia entre quitar una selección y borrar el archivo.

La subida por grupos, arrastre, compresión y reintentos existentes se mantienen. Las galerías visuales, el botón de quitar imagen y el panel «Dónde se usa» se documentan en [JF-42](JF-42-galerias-visuales-y-eliminacion-de-referencias-antiguas.md).

## Rendimiento y privacidad

No se añaden consultas para la barra superior, iconos o indicadores. Se reutilizan el usuario autenticado y los datos ya cargados por cada sección. No hay sondeos periódicos ni consulta de referencias de todas las fotografías al abrir la biblioteca.

Los permisos continúan comprobándose antes de utilizar las cachés privadas. Las capturas documentales del panel se toman solo en QA, con datos sintéticos. La comprobación del dominio real no guarda capturas de clientes o pedidos reales ni modifica esos registros.

## Validación

El verificador de rendimiento público elige ahora una ficha y una página existentes del sitemap de la tienda, en lugar de depender del slug de un sofá de muestra. Esto permite comprobar el catálogo real después de retirar esos datos iniciales. No se añade una consulta a PostgreSQL para elegir las rutas.

[verify-admin-redesign.mjs](../../scripts/verify-admin-redesign.mjs) comprueba doce vistas del panel en cuatro anchuras, un único título principal, ausencia de desbordamiento, menú compacto, navegación móvil, galería visual y consulta de uso bajo demanda.

Los resultados ejecutados, mediciones y capturas están en [VERIFICATION.md](../VERIFICATION.md). Se conserva el formato Markdown numerado del historial y se actualiza su índice. No hay migraciones de datos por el rediseño.

Antecedentes: [JF-25](JF-25-menu-lateral-contraible-y-panel-sin-franja.md), [JF-29](JF-29-subida-multiple-y-optimizacion-de-imagenes.md) y [JF-40](JF-40-diseno-mas-cercano-y-hovers-de-la-tienda.md).
