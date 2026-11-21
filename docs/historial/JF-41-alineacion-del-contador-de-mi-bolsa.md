# JF-41 — Alineación del contador de Mi bolsa

- **Identificador:** JF-41
- **Fecha de documentación:** 2026-11-21
- **Tipo:** corrección visual del encabezado público.

## Solicitud

El usuario observó que el número de productos de «Mi bolsa» aparecía descuadrado y pidió corregirlo.

## Causa

El contador se posicionaba respecto al enlace completo de la bolsa. Desde el rediseño de JF-40 ese enlace incluye también el texto «Mi bolsa» en escritorio. Por ello el número quedaba sobre el extremo del texto en vez de acompañar al icono. Su círculo y línea de texto también conservaban dimensiones pequeñas y fijas.

## Cambio realizado

[store-navigation.tsx](../../src/components/store-navigation.tsx) agrupa el icono y el contador en un contenedor `cart-symbol`, de tamaño constante y posición relativa. La etiqueta visible permanece fuera de ese contenedor.

[storefront-refresh.css](../../src/app/storefront-refresh.css) sitúa la insignia en la esquina superior derecha del icono, independientemente de que la etiqueta de escritorio se muestre o se oculte.

El contenido numérico se centra mediante grid. La insignia tiene un alto constante, ancho mínimo y relleno horizontal, por lo que se convierte en una píldora cuando aparecen dos o tres dígitos. No se fija un ancho que pueda recortar cantidades grandes.

Se reserva espacio entre el símbolo y la etiqueta para que no se superpongan. El borde utiliza el fondo de la tienda y ayuda a distinguir el contador del dibujo de la bolsa. Se conservan los tamaños táctiles del enlace.

## Cantidades y accesibilidad

El número sigue siendo la suma de unidades del carrito, no la cantidad de líneas. No se modifica la persistencia de la bolsa ni la lógica de compra.

Cuando no hay unidades la insignia permanece oculta. La cantidad completa continúa en el nombre accesible del enlace: «Bolsa, N productos». El contenedor decorativo del icono se oculta a tecnologías de asistencia para no duplicar esa información.

La corrección no utiliza consultas, peticiones ni dependencias nuevas. Solo cambian el marcado del encabezado y el estilo público.

## Comprobación

La verificación específica carga cantidades 0, 1, 12 y 600 en contextos temporales de navegador. Revisa cinco anchuras entre 360 y 1440 píxeles, centramiento del texto, anclaje al icono, ausencia de superposición con la etiqueta y encaje dentro del enlace.

Los datos simulados permanecen exclusivamente en el almacenamiento local de cada contexto de prueba. No se crean productos, cuentas ni pedidos en producción ni se altera una bolsa del usuario.

Los resultados ejecutados y las capturas están en [VERIFICATION.md](../VERIFICATION.md). Antecedente: [JF-40](JF-40-diseno-mas-cercano-y-hovers-de-la-tienda.md).
