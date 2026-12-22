# JF-49 — Retirada del entorno dev en la VPS

Fecha: 2026-12-22. Cambio operativo solicitado por el propietario.

Se retira el entorno dev permanente de la VPS. El código de la rama `dev` se conserva en `origin/dev`, sin un segundo checkout local. Para nuevas pruebas se usará una copia local fuera de producción o un entorno temporal, con datos y volúmenes separados, que se retirará al terminar.

Antes de retirar las carpetas se verificaron las referencias remotas tras `git fetch`, se generaron bundles de Git y archivos privados de los worktrees y su configuración, y se respaldaron las bases PostgreSQL de desarrollo con `pg_dumpall`. Se comprobó la integridad gzip y el marcador de finalización de cada dump; no se ejecutó una restauración de prueba. Los volúmenes dev permanecen conservados sin contenedores activos. Las copias privadas, incluidos los cambios sin confirmar, están fuera del repositorio y no se publican en GitHub.

El proxy compartido conserva coincidencias explícitas para los siete hosts dev: HTTP responde 410 y HTTPS rechaza el handshake mediante `ssl_reject_handshake`. No hay upstreams dev activos. Se retiraron las unidades `dev-certificates.timer` y `dev-certificates.service`. Los registros DNS no se han modificado; el rechazo se aplica en el origen y no necesita renovar un certificado dev.

La verificación comparó los identificadores, imágenes y estados de todos los contenedores ajenos a dev antes y después: no cambiaron. Las respuestas HTTP de las once URLs comprobadas tampoco cambiaron: las webs de producción activas respondieron 200, el alias Auriel mantuvo su redirección, Eli y Apuestas su 410 anterior e Ikimar mantuvo un 502 ya presente antes de esta operación. Esto verifica continuidad en el origen, no una prueba funcional completa ni una comprobación de cachés de proxies externos.

## Alcance y decisión

Se retiraron el proyecto Compose `jhamor_dev`, sus dos contenedores, su red privada vacía y el worktree de carrusel. La configuración privada de desarrollo quedó respaldada. Se eliminaron la rama local `dev` y sus archivos de trabajo después de verificar que su punta coincidía con `origin/dev`.

Se mantienen el proyecto `jhamor`, su base, publicaciones, subidas, copias programadas y URL pública. El checkout principal se adelantó a `origin/main` sin reconstruir imágenes ni cambiar procesos. La configuración del bloqueo dev reside en el proxy compartido de Auriel. No hay migraciones ni cambios en la auditoría comercial.

## Referencias y recuperación

Antecedentes: [JF-15](JF-15-despliegue-docker-nginx-y-https.md), [JF-22](JF-22-copias-de-seguridad-y-mantenimiento.md) y [JF-24](JF-24-documentacion-y-registro-de-futuros-cambios.md). Recuperar código mediante `origin/dev`; recuperar configuración y datos mediante la copia privada de la operación y el volumen dev conservado. No se publicó un nuevo build de la aplicación.
