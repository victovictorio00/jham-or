# JF-45 — Pausa accesible y paleta coherente en portada

- **Identificador:** JF-45
- **Fecha del cambio:** 2026-12-04
- **Tipo:** frontend y pruebas, sin despliegue
- **Base:** `11817cd`, rama `staging/isolated-dev-20261203`
- **Rama de trabajo:** `feat/home-carousel-palette-20261204`

## Necesidad y antecedentes

El carrusel de [JF-37](JF-37-carrusel-automatico-y-arrastre-con-el-mouse.md) avanzaba cada seis segundos sin un control explícito de pausa. Las protecciones de movimiento reducido, foco, arrastre y pestaña oculta no sustituían una elección persistente de la persona. Se autorizó incorporar ese control y ajustar de manera acotada la paleta de la portada, manteniendo la marca y el marco panorámico de [JF-39](JF-39-formato-panoramico-y-animaciones-al-desplazarse.md) y el diseño de [JF-40](JF-40-diseno-mas-cercano-y-hovers-de-la-tienda.md).

## Comportamiento resultante

- Botón nativo con nombre accesible «Pausar carrusel» / «Reanudar carrusel», icono decorativo y texto visible. Es el primer control del carrusel en el orden de tabulación.
- Estado visible con `role="status"`: automático, pausado, pausado por foco, por arrastre, en segundo plano o movimiento reducido. No se repone el contador numérico retirado en JF-38.
- La pausa explícita persiste al cambiar de imagen, salir del foco o cambiar las preferencias del sistema. Solo «Reanudar» la cancela; después se cuenta un nuevo intervalo completo de seis segundos.
- Todo foco dentro del carrusel suspende la rotación, también el foco por puntero o por código. Al reanudar con el botón enfocado se muestra «Pausado por foco» hasta salir del carrusel: no se roba ni se elimina el foco.
- Movimiento reducido impide el avance automático y deshabilita la reanudación, sin deshabilitar flechas, indicadores, teclado o arrastre. Se escuchan cambios de preferencia en vivo.
- Se consulta la visibilidad inicial del documento además de escuchar sus cambios. Los temporizadores y listeners se limpian al desmontar.
- La imagen conserva proporción 16:7 y `object-fit: contain`. La barra de control queda debajo de la fotografía, sin ocultarla. En móvil se distribuye en dos filas para admitir ocho imágenes.
- Paleta local de lino (`#f3efe6`), nogal (`#805638`) y el verde de marca (`#284b3d`), compartida por carrusel, bienvenida y franja de servicios. El marco se alinea con los márgenes de contenido. Se conservan tipografías, textos, enlaces y estructura comercial.

## Archivos y datos afectados

- `src/components/home-carousel.tsx`: estado de pausa, estado perceptible y marco separado de controles.
- `src/app/storefront-refresh.css`: estilos y tokens limitados a la portada y sus controles.
- `tests/home-carousel.test.tsx`, `vitest.config.mts`: pruebas DOM y temporizadores; se añaden Testing Library y jsdom como dependencias de desarrollo en `package.json` y lockfile.
- `tests/fixtures/home-publication.json`: publicación artificial con seis productos de muestra y ocho imágenes locales; no contiene clientes, pedidos ni datos comerciales reales.
- `tests/home-e2e/home-carousel.spec.ts`, `playwright.home.config.ts`: suite exclusiva de portada con navegador, servidor loopback y fixture sintético.
- Este registro e índice histórico.

No se modifica backend, checkout, esquema, migraciones, configuración de producción ni la pila dev existente. No se copian archivos privados de entorno.

## Validación real

Se trabajó en `/home/sistemas/jham-or-carousel-dev`, nuevo worktree desde la base dev, con dependencias y compilación propias.

1. **RED → GREEN:** la prueba inicial falló por ausencia de «Pausar carrusel»; después pasó con la pausa implementada. Otro caso falló porque el foco que no coincidía con `:focus-visible` dejaba estado «Automático»; pasó al proteger todo foco. Un tercer caso falló al montar en documento ya oculto; pasó al inicializar su visibilidad. El caso de contraste en navegador detectó indicadores inactivos a 2,75:1; se oscurecieron y la comprobación exige al menos 3:1.
2. **Vitest:** 26 pruebas aprobadas en cinco archivos. Cobertura de intervalo de seis segundos, persistencia de pausa, foco interno/externo, preferencias dinámicas, pestaña oculta, navegación manual, desmontaje y listas vacías o reducidas.
3. **TypeScript y build:** `npm run typecheck` y `npm run build` aprobados con Node 22. Prisma solo genera el cliente: no se ejecutan migraciones ni seeds.
4. **Formato:** Prettier `--check` aprobado sobre todos los archivos de código/configuración añadidos o modificados. El proyecto no tiene ESLint ni un script de lint semántico configurado; no se presenta el formateo como una ejecución de ESLint.
5. **Playwright/Chromium:** cuatro casos aprobados, con anchos 1440, 390 y 320 px y preferencias de movimiento reducido. Comprueban pausa/reanudación, foco, teclado, arrastre horizontal, rechazo de gesto vertical, ocho indicadores, controles dentro de pantalla, ausencia de overflow, barra separada de la imagen, contraste de indicadores de al menos 3:1 y ausencia de errores JavaScript de página.
6. **Revisión independiente estática:** sin bloqueos de lógica en pausa, movimiento reducido, foco o cleanup. Señaló la necesidad de `PORT` y `HOSTNAME` explícitos al usar el servidor standalone; la configuración final fija ambos y la suite se ejecuta correctamente. Un primer intento de revisión con sandbox de solo lectura no pudo ejecutarse por una limitación de bubblewrap; no se contabilizó como revisión aprobada.
7. **Aislamiento:** aplicación y base de producción intactas; se verifica el mismo ID/imagen/inicio del contenedor de aplicación antes y después. No hay push, despliegue, migración ni escrituras de comercio.

Capturas locales, excluidas de Git, revisadas visualmente:

- `var/home-carousel-1440.png`
- `var/home-carousel-390.png`
- `var/home-carousel-320.png`

La suite también genera versiones de viewport con sufijo `-viewport.png` para su revisión sin la página completa.

## Repetición segura de las pruebas

Requiere Node 22.22.2 o posterior dentro de la rama 22 (validado con 22.23.4), dependencias instaladas y Chromium de Playwright. Ejecutar solo en un worktree de pruebas propio, nunca en el directorio de producción. La publicación se fija también durante el build porque Next prerenderiza la portada:

```bash
npm ci
export PATH="$PWD/node_modules/node/bin:$PATH"
export DATABASE_URL='postgresql://synthetic:synthetic@127.0.0.1:9/frontend_test'
export SITE_URL='http://127.0.0.1:53124'
export PUBLICATION_FILE="$PWD/tests/fixtures/home-publication.json"
export UPLOAD_DIR="$PWD/var/synthetic-uploads"
export NEXT_TELEMETRY_DISABLED=1
npm test
npm run typecheck
npm run build
npx playwright test --config playwright.home.config.ts
```

La conexión PostgreSQL es intencionalmente inutilizable: esta verificación solo lee la publicación sintética; no necesita una base. El servidor de pruebas escucha exclusivamente en `127.0.0.1:53124`, no reutiliza servidores existentes y copia únicamente assets locales a su propio build standalone. La suite bloquea tráfico externo y métodos distintos de GET en el navegador.

Si cambia el fixture de publicación después de una compilación anterior, **eliminar solamente `.next` dentro de este worktree de pruebas antes de reconstruir**: `unstable_cache` puede conservar una publicación antigua entre builds. Se observó este caso al pasar de tres a ocho imágenes; un build limpio resolvió la discrepancia. La suite comprueba el número de indicadores contra el fixture para no aceptar silenciosamente datos antiguos.

## Límites y operación

No se publica una URL dev ni se afirma que `jhamor-dev` exista. Las capturas son de datos sintéticos en localhost; no certifican contenido real ni una auditoría WCAG completa. La suite de comercio original no se ejecuta: su URL predeterminada no se reutiliza y no se realizan pedidos. Para integrar o desplegar se necesita una actuación posterior autorizada; este cambio queda en su rama local.
