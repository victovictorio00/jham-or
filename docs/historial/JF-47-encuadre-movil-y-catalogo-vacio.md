# JF-47 — Encuadre móvil y estados vacíos del catálogo

- **Fecha del cambio:** 2026-12-06
- **Tipo:** corrección de interfaz en `dev`.

## Necesidad y resultado

- El marco panorámico dejaba visible solo el 58 % del ancho disponible para la primera foto en el carrusel móvil. Hasta 600 px el marco pasa a 4:3 y las flechas quedan fuera de la imagen. Se conserva la foto completa por defecto, también para subidas que no se han revisado; solo se ajusta la imagen conocida del comedor, cuyo juego de mesa y sillas queda centrado. En escritorio se mantiene el marco 16:7 con el encuadre anterior. La pausa, el teclado, el arrastre y el ajuste de movimiento reducido no cambian.
- `/productos` distingue un catálogo aún no publicado de una búsqueda o categoría sin coincidencias. El primer estado enlaza a contacto; el segundo permite quitar los filtros y regresar al listado. Una página fuera de rango conserva los criterios al volver a la primera página.

## Alcance y validación

Cambios en `home-carousel.tsx`, `storefront-refresh.css` y `catalog.tsx`; sin cambios en datos, esquema ni infraestructura. Se reprodujeron el encuadre y los estados vacíos con pruebas que fallaron antes de la corrección. Validación con Prettier, TypeScript, build de Next.js, Vitest y Playwright en anchos de 320, 390 y 1440 px. La recuperación de productos se prueba con una publicación local sintética, sin escribir en la base de datos de dev.

Antecedentes: [formato panorámico](JF-39-formato-panoramico-y-animaciones-al-desplazarse.md) y [pausa accesible](JF-45-pausa-accesible-y-paleta-de-portada.md).
