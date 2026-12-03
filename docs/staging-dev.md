# Jham-or: despliegue dev aislado (preparado, NO desplegado)

URL prevista: `https://jhamor-dev.purprum.com`. Esta rama no crea DNS, TLS ni rutas en el proxy; la URL no está habilitada por este cambio. `compose.dev.yml` es autónomo: **no** combinar con `docker-compose.yml` ni con el `.env` existente. Proyecto Compose fijo `jhamor_dev`, Postgres propio sin puerto de host (en particular no usa 55433), volúmenes propios y red de DB privada. Solo la app se conecta además a `auriel_internal` con alias exclusivo `jhamor-dev-web:3012` conforme al contrato de proxy DEV. La app publica `127.0.0.1:13012` para pruebas locales; sin ruta nueva en el proxy no tiene URL pública.

## Preparación manual, en este worktree

```sh
umask 077
mkdir -p .secrets
chmod 0700 .secrets
openssl rand -hex 32 > .secrets/dev-db-password
# Archivo legible por el usuario no-root del contenedor; directorio host 0700.
chmod 0644 .secrets/dev-db-password
cp .env.dev.example .env.dev
# Opcional: DEV_ADMIN_EMAIL y DEV_ADMIN_PASSWORD nuevos para esta DB.
docker compose --env-file .env.dev -f compose.dev.yml config --quiet
docker compose --env-file .env.dev -f compose.dev.yml up -d --build
# Desde el host, antes de habilitar el proxy:
curl --fail http://127.0.0.1:13012/api/health
```

La clave de Postgres se monta como secreto Docker y se codifica para la URL interna en cada proceso, no en el YAML. `.secrets/` y `.env.dev` están ignorados por Git y excluidos de la imagen. No copiar `.env`, contraseñas, archivos subidos ni volcados de producción. `migrate` usa el stage de build (Prisma/tsx), aplica migraciones y datos de muestra a `jhamor_dev`, termina con éxito y solo entonces arranca `app`; la imagen runtime no contiene el CLI de Prisma. `Dockerfile.dev` crea una publicación sintética vacía desde `infra/dev-publication-seed.json` durante el build, sin necesitar `var/publication.json` ni importar publicaciones del entorno principal.

**Para hacer real la URL, en un cambio operativo separado y aprobado:** verificar DNS `jhamor-dev.purprum.com`, emitir certificado propio y configurar el proxy compartido hacia `jhamor-dev-web:3012`, nunca producción. Antes de publicar, exigir autenticación en el proxy (p. ej. Basic Auth o VPN), `X-Robots-Tag: noindex, nofollow, noarchive` y excluir staging de índices y sitemap. Verificar 401/403 sin credenciales, 200 con credenciales, certificado y backend dev. El `robots.ts` actual referencia el sitemap de producción: ajustar o bloquear `/robots.txt` y `/sitemap.xml` en el proxy antes de abrir acceso. El proxy en contenedor debe usar el alias DEV en `auriel_internal`, nunca `127.0.0.1` ni un alias de producción; Postgres permanece fuera de esa red. No levantar la pila ni modificar DNS/proxy/certificados como parte de esta rama.
