# JF-48 — Legibilidad de fichas y orden del catálogo

**Fecha del cambio:** 2026-12-08

**Tipo:** corrección visual de la tienda.

## Necesidad y cambio

En Estantería Nido, la regla `.detail-copy > p:not(.eyebrow)` ganaba por especificidad a la regla general posterior: la descripción quedaba a 11 px en móvil y 12 px en escritorio. El aviso de disponibilidad quedaba a 12 px. Se eliminaron los tamaños en conflicto de `storefront.css` y se aplicó la tipografía en `storefront-refresh.css` a la descripción y al aviso: 15 px en móvil y 16 px en escritorio. Los tres avisos de entrega y atención quedan a 15 px. Se mantienen la marca, el precio, la paleta y los textos.

En `/productos`, la columna móvil de 120 px recortaba el valor seleccionado. Hasta 600 px, el campo de búsqueda ocupa ahora la fila completa; el selector se sitúa debajo junto a «Buscar». Se conservan las cuatro opciones, el envío del formulario y su tratamiento del parámetro `orden`. El escritorio conserva su composición.

## Validación y operación

Las regresiones Playwright reprodujeron el tamaño de 11 px y el recorte del texto a 320 px antes de las respectivas correcciones. Las pruebas usan la publicación sintética del proyecto y no escriben datos comerciales. El despliegue corresponde solo a `jhamor_dev-app`, con la configuración privada existente, sin seeds ni migraciones.

## Antecedentes

- [JF-30: Diseño editorial e identidad visual](JF-30-diseno-editorial-e-identidad-visual.md).
- [JF-33: Selectores con búsqueda y vistas previas](JF-33-selectores-con-busqueda-y-vistas-previas.md).
- [JF-47: Encuadre móvil y estados vacíos del catálogo](JF-47-encuadre-movil-y-catalogo-vacio.md).
