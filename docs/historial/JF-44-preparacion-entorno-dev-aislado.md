# JF-44 — Preparación de entorno dev aislado

**Identificador:** JF-44
**Fecha del cambio:** 2026-12-03
**Tipo:** infraestructura/documentación
**Referencia:** rama `staging/isolated-dev-20261203`; sin commit asignado.

## Necesidad

Preparar la URL `jhamor-dev.purprum.com` con aplicación y Postgres independientes, sin desplegar ni tocar producción, con acceso público bloqueado por defecto.

## Cambios y comportamiento resultante

Anteriormente solo existía `docker-compose.yml`, con red externa hacia el proxy/otros servicios y Postgres publicado en 55433. `compose.dev.yml` define un proyecto autónomo con red privada y volúmenes independientes, base sin puerto de host, app limitada a loopback 13012 y conectada también a `auriel_internal` con alias exclusivo `jhamor-dev-web:3012` para el futuro proxy DEV. Un servicio efímero ejecuta migraciones y seed antes de iniciar la app. La clave DB nueva se suministra como secreto local; no se reutiliza ninguna credencial ni dato existente.

## Archivos y datos afectados

`compose.dev.yml`, `Dockerfile.dev`, `infra/dev-publication-seed.json`, `.env.dev.example`, `.gitignore`, `.dockerignore` y `docs/staging-dev.md`. No se crean datos ni contenedores en este cambio. `docs/historial/README.md` incorpora esta entrada.

## Motivo técnico

El comando de migración necesita Prisma/tsx del stage `build`, que no están en `runtime`. Separar `migrate` permite que la app use la imagen final sin heredar redes, volúmenes ni el puerto DB de producción. Secretos locales excluidos del repositorio y del contexto de Docker.

## Validación y resultado

`docker compose config` con plantilla/dummies y comprobaciones estáticas de puerto, aislamiento y secretos; no se ejecutaron containers ni tests contra servicios reales. Consultar el reporte de esta rama antes de aprobar el despliegue.

## Operación, límites y pendientes

Seguir `docs/staging-dev.md`. DNS, TLS, proxy con autenticación obligatoria, noindex y bloqueo del sitemap/robots de producción siguen pendientes y requieren aprobación operativa independiente. Este documento no afirma que la URL responda todavía.

## Referencias

[Despliegue original](JF-15-despliegue-docker-nginx-y-https.md) · [Guía dev](../staging-dev.md).
