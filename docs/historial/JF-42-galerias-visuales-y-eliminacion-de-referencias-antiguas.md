# JF-42 — Galerías visuales y eliminación de referencias antiguas

- **Identificador:** JF-42
- **Fecha de documentación:** 2026-11-22
- **Tipo:** edición de fotografías, biblioteca, referencias y publicación.

## Solicitud y diagnóstico

El usuario informó de imágenes que no podía quitar. Se revisaron los editores, las reglas de eliminación y las referencias almacenadas, sin borrar fotografías ni registros comerciales de producción.

La galería general de un mueble todavía se editaba como rutas de texto. Además, un mueble convertido a variantes podía conservar fotos en esa galería general, aunque la tienda mostrara exclusivamente las galerías de sus variantes. La inspección agregada de producción encontró una fotografía con una referencia de ese tipo. La comprobación anterior de eliminación consideraba todo el array como una referencia visible y bloqueaba el archivo.

## Selección de fotografías

[admin.tsx](../../src/components/admin.tsx) utiliza ahora [ImageListEditor](../../src/components/image-list-editor.tsx) también en la galería general. Cada miniatura tiene controles para reordenarla y quitarla. Los cambios se aplican al guardar el mueble; quitar de la selección no elimina físicamente el archivo de la biblioteca.

Los campos de imagen individual tienen un botón explícito «Quitar selección». Los campos obligatorios conservan su validación: un producto necesita otra imagen principal antes de guardarse. Una categoría puede guardar su imagen vacía si ese campo es opcional. El título del selector compuesto no activa el botón de quitar: esa acción requiere pulsar su control explícito.

Los formularios conservan los valores y errores, la actualización manual de la biblioteca y las opciones locales con miniaturas. No se consulta la API al elegir o quitar una imagen del borrador.

## Galería anterior a las variantes

[validation.ts](../../src/lib/validation.ts) vacía la galería general cuando el producto tiene variantes. Cada variante mantiene su propia galería. Así no vuelven a guardarse referencias a una galería general que no se muestra.

[publication.ts](../../src/lib/publication.ts) tampoco publica esa galería general en productos con variantes. La lectura del resto del producto, su imagen principal y las fotos de cada variante se conserva.

[media.ts](../../src/lib/media.ts) comprueba las referencias efectivas de la publicación y no trata la galería general oculta de un producto con variantes como una imagen visible. Siguen protegiéndose su imagen principal, las galerías de variantes activas, los productos sin variantes, categorías, configuración, páginas y fotografías de pedidos.

Si el archivo solicitado para eliminación solo tiene referencias antiguas de esa galería general oculta, una consulta parametrizada las retira dentro de la transacción. Se marca el catálogo para publicación, se invalida su caché y se publica la versión limpia antes de retirar los archivos. La eliminación se mantiene auditada.

No hay una limpieza masiva al desplegar. El proceso se aplica únicamente a la fotografía que el administrador decide eliminar. Se conserva el bloqueo transaccional de referencias que coordina escritores y borrados concurrentes.

## Saber dónde aparece una foto

La ruta autenticada `GET /api/admin/media/:id/usage` devuelve las referencias de una fotografía y si puede borrarse. Valida el UUID, requiere permisos de administración y responde con caché privada desactivada.

Una consulta agrupa productos, variantes, categorías, configuración, páginas, recuento de pedidos y referencias antiguas. No devuelve nombres ni direcciones de clientes. Las referencias de pedidos se expresan como un recuento y deben conservarse.

En la biblioteca, «Dónde se usa» abre esa información con enlaces a los editores correspondientes. La consulta se realiza al pedirla, no para cada tarjeta al cargar la biblioteca. Cerrar y volver a abrir conserva el resultado local; «Volver a comprobar» pide una lectura nueva.

Si un intento de eliminar devuelve un bloqueo por uso, la tarjeta abre sus referencias automáticamente. La decisión definitiva de eliminación siempre se verifica otra vez en el servidor, aunque un panel informativo anterior estuviera desactualizado.

## Integridad y archivos

No se permite borrar una imagen activa o utilizada por pedidos para forzar su desaparición. Primero se sustituye o se quita de la selección editable y se guarda. Las imágenes históricas de pedidos se mantienen.

Los archivos originales y sus miniaturas se eliminan con la validación de nombre existente. Los recursos de muestra de `/images` son archivos de la aplicación, no subidas individuales de la biblioteca; pueden quitarse de una selección o sustituirse sin eliminar esos recursos compartidos.

No se modifica el esquema de PostgreSQL ni se añaden dependencias. Las lecturas públicas continúan utilizando la publicación persistida.

## Pruebas y documentación

[admin-image-management.spec.ts](../../tests/e2e/admin-image-management.spec.ts) crea datos exclusivamente en QA, reproduce una referencia antigua en un producto con variantes y comprueba su eliminación, la limpieza del array, el retiro del archivo y la conservación de las fotos activas. También revisa permisos del nuevo endpoint, consultas bajo demanda y borrado visual de una foto de la galería antes de eliminar el archivo. Comprueba que pulsar el título de la imagen principal conserva la selección, que el botón explícito la retira y que no se puede guardar ese campo obligatorio vacío; después permite elegir otra imagen y guardar.

[variants.test.ts](../../tests/variants.test.ts) comprueba que el resumen de un producto con variantes no conserve la galería general. Se mantienen las regresiones anteriores de asignación y eliminación concurrentes, galerías y pedidos históricos.

Las ejecuciones reales y capturas se reúnen en [VERIFICATION.md](../VERIFICATION.md). La guía de uso se actualiza en [ADMIN.md](../ADMIN.md).

Antecedentes: [JF-26](JF-26-eliminacion-segura-de-imagenes.md), [JF-35](JF-35-variantes-con-precio-stock-y-galeria-propios.md) y [JF-39](JF-39-formato-panoramico-y-animaciones-al-desplazarse.md).
