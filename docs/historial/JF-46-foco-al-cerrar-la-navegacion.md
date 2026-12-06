# JF-46 — Foco al cerrar la navegación con Escape

**Fecha del cambio:** 2026-12-06.

**Tipo:** corrección de accesibilidad en la tienda.

## Necesidad y comportamiento

Al cerrar el menú móvil con Escape, el foco podía quedarse en un enlace oculto o perderse al desaparecer la vista previa. Escape ahora devuelve el foco al botón del menú móvil cuando este es visible y estaba abierto. En escritorio se devuelve al botón de la vista previa activa, también si se amplió la ventana con el menú móvil abierto. Salir por puntero, seguir un enlace o cambiar de ruta conserva el cierre anterior y no devuelve el foco al encabezado.

## Archivos, datos y operación

El cambio está en `src/components/store-navigation.tsx`. `vitest.config.mts` resuelve el alias de código de la tienda para las pruebas de componentes. Las regresiones están en `tests/store-navigation.test.tsx` y `tests/home-e2e/store-navigation.spec.ts`. No hay cambios en datos, esquema, migraciones ni servicios de producción. Solo hace falta reconstruir y recrear el servicio `app` de `jhamor_dev`.

## Validación

La prueba de redimensionamiento reprodujo el foco perdido antes de corregirlo. Pasaron 34 pruebas Vitest, la compilación, la comprobación de tipos y 7 pruebas Chromium de portada con datos sintéticos, incluidas las de menú móvil, vista previa en escritorio, redimensionamiento, navegación y puntero. No se usó la base de staging en la suite local.

## Referencias

- [JF-40: diseño y hovers de la tienda](JF-40-diseno-mas-cercano-y-hovers-de-la-tienda.md).
- [JF-44: entorno dev aislado](JF-44-preparacion-entorno-dev-aislado.md).
