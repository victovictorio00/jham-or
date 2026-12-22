# Historial detallado de Jham-or

Esta carpeta conserva la evolución del proyecto desde su creación: requisitos, tecnologías, decisiones, funcionalidades, correcciones, infraestructura y verificaciones. Todos sus archivos son Markdown.

Los registros usan nombres descriptivos como `JF-02-tecnologias-y-motivos.md`. El encabezado interior conserva el mismo identificador. Los números son estables y no se reutilizan.

## Alcance y fuentes

La primera serie **JF-01 a JF-23** es una reconstrucción retrospectiva contrastada con el código, el lockfile, las migraciones, los commits y los informes conservados. **JF-24** registra la incorporación de esta documentación y las reglas para continuarla.

Los documentos se separan por temas para facilitar la consulta. No representan 24 commits originales ni implican que se hubiera creado un Markdown al programar cada primera funcionalidad. La cronología precisa de los commits disponibles está en [JF-21](JF-21-cronologia-de-commits-y-correcciones.md).

Fecha de esta serie documental: **5 de noviembre de 2026**. Referencia del código examinado antes de añadir la carpeta: `0614d4d`.

## Índice

| Identificador | Documento | Qué permite consultar |
| --- | --- | --- |
| JF-01 | [Creación del proyecto y alcance original](JF-01-creacion-del-proyecto.md) | Solicitud inicial, alcance y relación con Auriel. |
| JF-02 | [Tecnologías utilizadas y motivos de elección](JF-02-tecnologias-y-motivos.md) | Versiones resueltas, responsabilidad y motivo de cada tecnología. |
| JF-03 | [Arquitectura de la aplicación y mapa de archivos](JF-03-arquitectura-y-estructura.md) | Separación público/privado y mapa del repositorio. |
| JF-04 | [Base de datos, importes y migraciones](JF-04-base-de-datos-y-migraciones.md) | Tablas, relaciones, importes, índices, seed y migraciones. |
| JF-05 | [Diseño visual, adaptación y retirada de la franja superior](JF-05-diseno-visual-y-franja-superior.md) | Presentación, adaptación móvil y eliminación de la franja verde. |
| JF-06 | [Catálogo, categorías y fichas de muebles](JF-06-catalogo-y-fichas-de-muebles.md) | Datos de muebles, disponibilidad, fichas y filtros. |
| JF-07 | [Cuentas, sesiones y permisos de acceso](JF-07-cuentas-sesiones-y-permisos.md) | Registro, sesiones, cookies, perfil y roles. |
| JF-08 | [Bolsa persistente y proceso de compra](JF-08-bolsa-checkout-y-experiencia-de-compra.md) | Bolsa local, paso por acceso y confirmación del pedido. |
| JF-09 | [Pedidos, inventario concurrente e idempotencia](JF-09-pedidos-inventario-e-idempotencia.md) | Transacciones, stock, reintentos, estados y cancelación. |
| JF-10 | [Panel de administración y herramientas comerciales](JF-10-panel-de-administracion.md) | Secciones del panel, listados, edición y auditoría. |
| JF-11 | [Contenido editable, configuración y SEO](JF-11-contenido-configuracion-y-seo.md) | Portada, páginas, borradores, metadatos y sitemap. |
| JF-12 | [Imágenes, fotografías y biblioteca multimedia](JF-12-imagenes-y-biblioteca-multimedia.md) | Fotos de muestra, subidas, WebP y variantes. |
| JF-13 | [Cupones, pagos coordinados y modalidades de entrega](JF-13-cupones-pagos-y-entregas.md) | Cotización, descuentos, pago manual y entrega. |
| JF-14 | [Seguridad aplicada y revisión de dependencias](JF-14-seguridad-y-dependencias.md) | Controles reales, revisión de dependencias y secretos. |
| JF-15 | [Despliegue con Docker, Nginx y HTTPS](JF-15-despliegue-docker-nginx-y-https.md) | Servicios, red, imagen Docker, proxy y certificado. |
| JF-16 | [Caché inicial y corrección de guardados sin cambios](JF-16-cache-inicial-y-guardados-sin-cambios.md) | Caché inicial y corrección de escrituras sin cambios. |
| JF-17 | [Publicación estática y eliminación de SQL público por visita](JF-17-publicacion-estatica-y-consultas.md) | Copia publicada, revisiones e invalidación selectiva. |
| JF-18 | [Precarga interna, arranque y recuperación de publicaciones](JF-18-precarga-arranque-y-recuperacion.md) | Precarga interna, salud y recuperación tras reiniciar. |
| JF-19 | [Migración al repositorio jham-or y organización de archivos](JF-19-migracion-y-organizacion-del-repositorio.md) | Traslado al repositorio nuevo y conservación del historial. |
| JF-20 | [Pruebas funcionales y mediciones de rendimiento](JF-20-pruebas-y-mediciones-de-rendimiento.md) | Casos de prueba, SQL, HTTP y muestra móvil. |
| JF-21 | [Cronología de commits y correcciones realizadas](JF-21-cronologia-de-commits-y-correcciones.md) | Commits en orden temporal e incidencias corregidas. |
| JF-22 | [Copias de seguridad, salud y mantenimiento](JF-22-copias-de-seguridad-y-mantenimiento.md) | Volúmenes, copias, programación y limpieza. |
| JF-23 | [Alcance actual, limitaciones y datos pendientes](JF-23-alcance-actual-y-pendientes.md) | Lo implementado, datos de muestra y funciones pendientes. |
| JF-24 | [Documentación histórica y registro de futuros cambios](JF-24-documentacion-y-registro-de-futuros-cambios.md) | Esta incorporación, plantilla y procedimiento de continuidad. |
| JF-25 | [Menú lateral contraíble y panel sin franja](JF-25-menu-lateral-contraible-y-panel-sin-franja.md) | Iconos operativos, preferencia persistida y retirada de la cabecera decorativa. |
| JF-26 | [Eliminación segura de imágenes](JF-26-eliminacion-segura-de-imagenes.md) | Archivos sin uso, referencias, auditoría y operaciones simultáneas. |
| JF-27 | [Miniaturas y selector de portada](JF-27-miniaturas-y-selector-de-portada.md) | Vista previa pequeña y actualización de biblioteca sin recargar el formulario. |
| JF-28 | [Consultas y caché de administración](JF-28-consultas-y-cache-de-administracion.md) | Lecturas reutilizadas, invalidación por cambios, permisos actuales y precarga privada retirada. |
| JF-29 | [Subida múltiple y optimización de imágenes](JF-29-subida-multiple-y-optimizacion-de-imagenes.md) | Lotes de fotos, compresión en segundo plano, progreso, concurrencia y reintentos. |
| JF-30 | [Diseño editorial e identidad visual](JF-30-diseno-editorial-e-identidad-visual.md) | Paleta, tipografías locales, portada, colecciones y adaptación de toda la tienda. |
| JF-31 | [Arrastre de grupos y subida sin recompresión](JF-31-arrastre-de-grupos-y-subida-sin-recompresion.md) | Selección acumulativa, arrastre, cola editable y vía rápida de WebP validado. |
| JF-32 | [Creación y campos obligatorios](JF-32-creacion-y-validacion-de-campos-obligatorios.md) | Alta de clientes, enlaces sugeridos, asteriscos y errores asociados a cada campo. |
| JF-33 | [Selectores con búsqueda y vistas previas](JF-33-selectores-con-busqueda-y-vistas-previas.md) | Listas diseñadas, búsqueda local, miniaturas, teclado y adaptación móvil. |
| JF-34 | [Carrusel y accesos rápidos](JF-34-carrusel-y-accesos-rapidos-del-catalogo.md) | Hasta seis miniaturas por categoría y carrusel editable mediante imágenes. |
| JF-35 | [Variantes con precio, stock y fotos propios](JF-35-variantes-con-precio-stock-y-galeria-propios.md) | Modelo, administración, fotos, bolsa, reserva y cancelación independiente. |
| JF-36 | [Mi cuenta amplia y cierre de portada](JF-36-mi-cuenta-amplia-y-cierre-de-portada.md) | Panel personal, pedidos, perfil y retirada del bloque solicitado. |
| JF-37 | [Carrusel automático y arrastre con el mouse](JF-37-carrusel-automatico-y-arrastre-con-el-mouse.md) | Sin botón de pausa, avance por tiempo y gestos de mouse y pantalla táctil. |
| JF-38 | [Retirada del contador del carrusel](JF-38-retirada-del-contador-del-carrusel.md) | Elimina la numeración de posición y total de fotografías. |
| JF-39 | [Formato panorámico y animaciones al desplazarse](JF-39-formato-panoramico-y-animaciones-al-desplazarse.md) | Marco 16:7, guía y avisos de proporción, entradas de tarjetas y límites de catálogo. |
| JF-40 | [Diseño más cercano y hovers de la tienda](JF-40-diseno-mas-cercano-y-hovers-de-la-tienda.md) | Portada, tarjetas, acciones, búsqueda, foco y adaptación táctil. |
| JF-41 | [Alineación del contador de Mi bolsa](JF-41-alineacion-del-contador-de-mi-bolsa.md) | Insignia anclada al icono, cifras centradas y ancho adaptable. |
| JF-42 | [Galerías visuales y referencias antiguas](JF-42-galerias-visuales-y-eliminacion-de-referencias-antiguas.md) | Quitar selecciones, localizar usos y eliminar galerías generales obsoletas sin romper fotos activas. |
| JF-43 | [Diseño y organización del panel](JF-43-panel-administrativo-con-diseno-y-organizacion-renovados.md) | Navegación, métricas, biblioteca, formularios y adaptación móvil. |
| JF-45 | [Pausa accesible y paleta de portada](JF-45-pausa-accesible-y-paleta-de-portada.md) | Pausa persistente, estados visibles, controles adaptables y validación local sintética. |
| JF-46 | [Foco al cerrar la navegación con Escape](JF-46-foco-al-cerrar-la-navegacion.md) | Retorno de foco al menú móvil o a la vista previa activa sin cambiar puntero ni enlaces. |
| JF-47 | [Encuadre móvil y estados vacíos del catálogo](JF-47-encuadre-movil-y-catalogo-vacio.md) | Fotos más amplias, flechas fuera de la imagen y acciones distintas para catálogo vacío o filtros sin coincidencias. |
| JF-48 | [Legibilidad de fichas y orden del catálogo](JF-48-legibilidad-ficha-y-orden-del-catalogo.md) | Descripción y avisos más legibles, búsqueda móvil de ancho completo y etiquetas de orden sin recortes. |
| JF-49 | [Retirada del entorno dev en la VPS](JF-49-retirada-del-entorno-dev-en-vps.md) | Rama remota, retirada de contenedores y copias locales, continuidad y recuperación. |

## Rutas de lectura sugeridas

- **Para entender el proyecto:** JF-01, JF-02 y JF-03.
- **Para administrar la tienda:** JF-06 a JF-13 y la [guía del panel](../ADMIN.md).
- **Para mantener o desplegar:** JF-04, JF-14 a JF-18 y JF-22.
- **Para conocer qué cambió y qué falta:** JF-19 a JF-23.
- **Antes de realizar otro cambio:** JF-24 y [AGENTS.md](../../AGENTS.md).

## Cómo continuar el historial

El próximo número disponible es **JF-50**. Crea `JF-50-titulo-descriptivo.md`, explica el cambio con sus motivos y evidencias y añade su fila a este índice. No renumeres los documentos existentes para insertar un tema nuevo.

Una evolución posterior se documenta con otro número y un enlace al antecedente. Los datos comerciales del panel mantienen su auditoría en la aplicación; no se ha instalado un generador automático de Markdown por cada producto editado.

## Evidencias y privacidad

Los enlaces al código y a los informes permiten comprobar el contenido. Las pruebas y métricas describen ejecuciones históricas; solo se actualizan como nuevas mediciones si realmente se vuelven a ejecutar. Una muestra sintética no se convierte en una garantía para todas las redes.

Los registros técnicos locales y las copias están en `var/`, excluidos de Git. Esta carpeta no contiene credenciales ni datos privados de clientes. Los informes JSON y capturas ya existentes se enlazan desde aquí; no se han convertido en archivos adicionales que incumplan el formato Markdown de esta carpeta.

[Volver al README del proyecto](../../README.md).
