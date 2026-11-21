# Administrar Jham-or

Entra en https://jhamor.purprum.com/admin. Si todavía no has iniciado sesión, la web te lleva al formulario de acceso. La cuenta de propietario inicial se guarda en `.env` del servidor: `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Cambia la contraseña en Mi cuenta y conserva tus credenciales en un gestor de contraseñas.

En escritorio, el botón junto a la marca contrae el menú a iconos y recuerda la elección. Cada icono conserva el nombre de su sección al pasar el cursor. En móvil se utiliza el botón de menú, con cierre mediante Escape o el fondo exterior. La antigua franja decorativa superior se retiró.

El panel reutiliza los datos consultados y los actualiza al guardar cambios. El botón Actualizar datos del menú fuerza una lectura de la sección actual, útil después de cambios realizados desde fuera de la aplicación. No hay consultas periódicas; los permisos se comprueban en cada petición.

## Apertura

El catálogo de seis muebles es una **muestra**, con fotografías de referencia obtenidas de Unsplash. Sustituye nombres, fotos, materiales, medidas, precios y existencias por tus productos reales. No se han copiado clientes, cuentas ni pedidos de Auriel.

Completa Diseño y tienda: contacto, WhatsApp con código de país, dirección, horario, cobertura y costo de envío. El recojo se habilita al indicar una dirección de recojo. Revisa las páginas Términos, Privacidad y Envíos; contienen un texto inicial que requiere los datos y condiciones definitivas del negocio.

Los campos que llevan (*) son obligatorios. Al crear muebles, categorías o páginas, el enlace se propone a partir del nombre y se puede personalizar. Si hay un error, se indica el campo que debes corregir sin borrar el formulario. Las contraseñas iniciales son obligatorias al crear cuentas; al editar puedes dejarlas vacías para conservarlas.

Los desplegables tienen un diseño propio. En listas largas puedes buscar por nombre; las imágenes incluyen miniaturas. Puedes usar flechas, Inicio, Fin, Enter y Escape. Abrir, buscar o elegir una opción no vuelve a consultar la biblioteca.

## Catálogo e inventario

Muebles → Añadir mueble permite definir nombre, enlace, SKU, categoría, descripción, precio, oferta, imágenes, material, medidas, acabados y plazo. Los precios se escriben en soles; el servidor conserva céntimos enteros. Las ofertas deben ser menores al precio normal.

Una línea por acabado; el comprador escoge uno. La galería admite hasta diez imágenes y se edita con miniaturas, flechas para ordenar y papelera para quitar cada foto. Guarda el mueble para aplicar la selección. Las categorías ocultas retiran sus muebles de la tienda. Archivar conserva los registros históricos. El modo Fabricación a pedido evita descontar existencias; para stock controlado, la compra descuenta unidades dentro de una transacción.

## Pedidos

El comprador puede navegar y guardar una bolsa sin cuenta. Confirmar un pedido exige una sesión activa. El servidor vuelve a validar productos, acabados, precios, cupón, envío y existencias. Reintentar la misma confirmación no crea otro pedido.

Pedidos permite buscar por nombre, correo o número, filtrar estado, abrir el detalle, actualizar estado y pago, añadir una nota visible al cliente e imprimir el resumen. Exportar CSV descarga hasta 5000 pedidos recientes. Las cancelaciones reponen una sola vez el stock reservado; no se reabren los pedidos cancelados o entregados.

Los métodos iniciales son transferencia, Yape y efectivo a coordinar. **No hay una pasarela ni cobros automáticos**. Marcar como pagado solo registra una comprobación manual. Reembolsado tampoco ejecuta una operación bancaria. El resumen no es un comprobante fiscal.

## Clientes y equipo

Clientes permite añadir cuentas con una contraseña inicial, editar datos y desactivar cuentas. Los administradores pueden crear clientes; la gestión de cuentas del equipo sigue reservada al propietario. Una cuenta desactivada pierde acceso. El propietario puede crear administradores y cambiar permisos. Los administradores gestionan la tienda, pero no gestionan accesos del equipo. La contraseña de una cuenta puede cambiarse desde su ficha; cambiarla invalida sus sesiones. No se puede quitar el acceso al propietario desde el panel.

## Imágenes y contenido

Imágenes permite arrastrar grupos de fotos o seleccionarlas con el explorador. Puedes acumular varios grupos, quitar fotos de la selección o vaciarla antes de subir. Acepta hasta 20 fotos por lote, de hasta 5 MB y 25 megapíxeles cada una. El navegador reduce el tamaño antes de enviarlas cuando es compatible y muestra el progreso de cada archivo. Se envían dos fotos simultáneamente; si alguna falla, Reintentar pendientes conserva las que ya se guardaron. La biblioteca se actualiza una vez al terminar cada lote. El servidor los convierte en WebP de hasta 1600 px. Puedes editar el título y texto alternativo y copiar su ruta. Los selectores de productos y portada usan miniaturas de esa biblioteca. Después de subir en otra pestaña, pulsa Actualizar biblioteca: se actualizan las opciones sin recargar el editor ni perder sus textos.

Cada tarjeta permite Eliminar. Se pide confirmación y se comprueba su uso; las imágenes vinculadas a productos, galerías, portada, categorías, páginas o pedidos deben conservarse o reemplazarse antes. Las imágenes sin referencias se retiran de la biblioteca junto con el original y la miniatura. Un pedido histórico puede seguir necesitando una imagen aunque la ficha del producto se haya editado.

Páginas y SEO permite guardar borradores, publicar texto y definir descripción para buscadores. El contenido es texto, con saltos de línea; no ejecuta HTML. Diseño y tienda edita la portada, textos, datos y envío. La franja superior de anuncios se retiró. Los cambios publicados regeneran la copia pública y precargan las páginas afectadas. La navegación y las búsquedas no consultan la base de datos. Guardar un registro sin cambios no genera otra escritura o auditoría.

Cupones permite definir código, descuento porcentual, compra mínima y vencimiento. El descuento se aplica al subtotal de productos. El servidor lo valida otra vez al confirmar.

Historial de cambios registra acciones de administración, incluyendo cambios de estado y de pago. Las sesiones, contraseñas y claves no se publican en ese historial.


## Carrusel de portada y variantes

En **Diseño y tienda → Carrusel de portada**, añade de una a ocho imágenes de la biblioteca. Las flechas cambian el orden y la papelera quita la imagen del carrusel sin borrar el archivo. Guarda para publicar. La portada muestra únicamente las fotografías, con flechas, indicadores y avance automático cada seis segundos. Se puede arrastrar con el mouse o deslizar en móvil; no tiene botón de pausa y respeta la preferencia de movimiento reducido.

El enlace **Subir imágenes** abre la biblioteca en otra pestaña. Puedes arrastrar grupos de fotografías o acumular selecciones antes de subirlas. Al volver al formulario, **Actualizar biblioteca** realiza una sola petición y conserva lo que estás editando. Seleccionar una imagen ya disponible no consulta la API.

En **Muebles → Nuevo/Editar → Variantes**, pulsa **Añadir variante**. Cada variante necesita nombre, precio en soles, stock y al menos una foto. Admite hasta veinte variantes por mueble y diez imágenes por variante; la primera será su miniatura y fotografía principal. Usa las flechas para ordenar las fotos. Los campos obligatorios muestran (*). Al activar variantes, el precio y stock generales se calculan a partir de ellas; los controles generales se sustituyen por los campos de cada variante.

El cliente puede previsualizar las variantes desde las miniaturas de la tarjeta y elegirlas dentro de la ficha. Cambian su precio, disponibilidad y galería. El carrito mantiene separadas las variantes de un mismo mueble y el servidor confirma precio y stock al comprar. Quitar una variante del editor la retira de la venta; los pedidos anteriores conservan su descripción, precio y fotografía. Cancelar un pedido repone la variante que se compró, sin alterar otra.

La biblioteca protege las fotografías usadas por variantes activas, carruseles y pedidos históricos. Para borrar un archivo vinculado, sustituye primero sus referencias editables; una referencia en un pedido histórico debe conservarse.

Los menús de colección muestran hasta seis productos reales de cada categoría. Se preparan con la publicación del catálogo: pasar el mouse, cambiar una variante o elegir una foto no provoca consultas SQL. Mi cuenta presenta los pedidos y datos personales en un diseño amplio, adaptable a móviles; esa información sigue siendo privada.


## Preparar fotografías de portada

Usa una composición horizontal de **1920 × 840 px (16:7)** para llenar el carrusel. El marco tiene esa proporción tanto en escritorio como en móvil. Las imágenes de otro formato se muestran completas con márgenes del color de fondo, sin deformarlas ni cortar el mueble.

En Diseño y tienda, cada vista previa utiliza ese mismo marco. Si la proporción se aleja de la recomendada aparece un aviso bajo la fotografía. Las imágenes anteriores siguen siendo válidas; para evitar márgenes prepara una versión panorámica y sustitúyela en la selección.

La portada muestra hasta seis productos seleccionados; la colección completa muestra veinticuatro por página. Los filtros se aplican antes de paginar. Las tarjetas aparecen al entrar en pantalla, con movimiento desactivado cuando el visitante solicita movimiento reducido en su sistema.


## Quitar selecciones y eliminar archivos

En muebles, categorías y diseño puedes quitar una fotografía de la selección. La galería general ahora usa miniaturas, igual que las variantes y el carrusel. Quita la foto con la papelera y guarda. Una imagen principal obligatoria necesita un reemplazo; quitarla del borrador no borra el archivo original.

En Imágenes, **Dónde se usa** muestra las referencias de una foto y permite abrir los productos, variantes, categorías, configuración o páginas correspondientes. La información se carga al pedirla. Usa **Volver a comprobar** si has editado otra pestaña.

**Eliminar** retira el archivo de biblioteca cuando ya no está en uso. Si está vinculado, el panel te indica dónde reemplazarlo o quitarlo. Las fotos de pedidos anteriores deben conservarse. Una galería general antigua que quedó oculta al activar variantes ya no bloquea por sí sola el borrado: se limpia al eliminar esa fotografía. No se borra automáticamente ninguna imagen al actualizar la aplicación.

Las imágenes marcadas como Muestra pertenecen a los recursos de la aplicación. Puedes sustituirlas o quitarlas de una selección; no son archivos subidos individuales para borrar desde la biblioteca.

El panel incorpora una barra de sección, tarjetas de resumen y accesos más claros. El menú continúa funcionando contraído por iconos y en móvil. Dentro del editor de muebles puedes saltar a información, fotografías o inventario sin perder el borrador.
