import { invalidateAdmin } from "./admin-cache";
import { unlink } from "node:fs/promises";
import type { Prisma } from "@prisma/client";
import { transaction } from "./transaction";
import { AppError } from "./auth";
import { db } from "./db";
import { markPublication } from "./publication";
import { publishAndInvalidate } from "./publish-runtime";
import { readPublishedSnapshot } from "./published";
const referenceLock = 709031;
/** Reference writers may run concurrently; deletion waits for all of them. */
export async function lockMediaReferences(tx: Prisma.TransactionClient) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(${referenceLock})`;
}
export async function validateMediaReferences(
  tx: Prisma.TransactionClient,
  value: unknown,
) {
  const urls = [
    ...new Set(
      JSON.stringify(value).match(
        /\/media\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif)/g,
      ) || [],
    ),
  ];
  if (!urls.length) return;
  const count = await tx.media.count({ where: { url: { in: urls } } });
  if (count !== urls.length)
    throw new AppError(
      409,
      "Una imagen seleccionada ya no está disponible. Actualiza la biblioteca y elige otra.",
    );
}
function publishedUses(
  snapshot: Awaited<ReturnType<typeof readPublishedSnapshot>>,
  url: string,
) {
  // A variant product never displays its old general gallery.
  return JSON.stringify({
    ...snapshot,
    products: snapshot.products.map((product) => ({
      ...product,
      gallery: product.usesVariants ? [] : product.gallery,
    })),
  }).includes(url);
}
export async function mediaUsage(id: string) {
  const asset = await db.media.findUnique({
    where: { id },
    select: { url: true },
  });
  if (!asset) throw new AppError(404, "Imagen no encontrada.");
  const url = asset.url;
  const references = await db.$queryRaw<
    { kind: string; id: string; title: string; blocking: boolean }[]
  >`
    SELECT 'products' AS kind, "id"::text, "name" AS title, true AS blocking FROM "Product" WHERE "image"=${url} OR ("usesVariants"=false AND ${url}=ANY("gallery"))
    UNION ALL SELECT 'products', p."id"::text, p."name" || ' · variante ' || v."name", true FROM "ProductVariant" v JOIN "Product" p ON p."id"=v."productId" WHERE v."active"=true AND (v."image"=${url} OR ${url}=ANY(v."gallery"))
    UNION ALL SELECT 'categories', "id"::text, "name", true FROM "Category" WHERE "image"=${url}
    UNION ALL SELECT 'settings', 'store', 'Diseño y tienda: portada o contenido', true FROM "Setting" WHERE position(${url} in "value"::text)>0
    UNION ALL SELECT 'orders', '', count(*)::text || ' pedido(s) con esta fotografía', true FROM "Order" WHERE position(${url} in "items"::text)>0 HAVING count(*)>0
    UNION ALL SELECT 'pages', "id"::text, "title", true FROM "Page" WHERE position(${url} in "content")>0
    UNION ALL SELECT 'obsolete', "id"::text, "name" || ' · galería general anterior a las variantes', false FROM "Product" WHERE "usesVariants"=true AND ${url}=ANY("gallery")
  `;
  const publicReference = publishedUses(await readPublishedSnapshot(), url);
  if (publicReference && !references.some((reference) => reference.blocking))
    references.push({
      kind: "publication",
      id: "",
      title:
        "Versión publicada pendiente de actualizar. Vuelve a comprobar en unos segundos.",
      blocking: true,
    });
  return {
    references,
    canDelete: !references.some((reference) => reference.blocking),
  };
}
export async function deleteMedia(id: string, actor: string) {
  const asset = await transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${referenceLock})`;
    const media = await tx.media.findUnique({ where: { id } });
    if (!media) throw new AppError(404, "Imagen no encontrada.");
    const url = media.url;
    const rows = await tx.$queryRaw<{ used: boolean }[]>`SELECT (
   EXISTS(SELECT 1 FROM "Product" WHERE "image"=${url} OR ("usesVariants"=false AND ${url}=ANY("gallery"))) OR
   EXISTS(SELECT 1 FROM "ProductVariant" WHERE "active"=true AND ("image"=${url} OR ${url}=ANY("gallery"))) OR
   EXISTS(SELECT 1 FROM "Category" WHERE "image"=${url}) OR
   EXISTS(SELECT 1 FROM "Setting" WHERE position(${url} in "value"::text)>0) OR
   EXISTS(SELECT 1 FROM "Order" WHERE position(${url} in "items"::text)>0) OR
   EXISTS(SELECT 1 FROM "Page" WHERE position(${url} in "content")>0)
  ) AS "used"`;
    const published = await readPublishedSnapshot();
    if (rows[0].used || publishedUses(published, url))
      throw new AppError(
        409,
        "Esta imagen está en uso en la tienda, en un producto o en un pedido. Reemplázala primero para no dejar imágenes rotas.",
      );
    const cleaned =
      await tx.$executeRaw`UPDATE "Product" SET "gallery"=array_remove("gallery",${url}), "updatedAt"=CURRENT_TIMESTAMP WHERE "usesVariants"=true AND ${url}=ANY("gallery")`;
    if (cleaned) await markPublication(tx, "catalog");
    await tx.media.delete({ where: { id } });
    await tx.audit.create({
      data: {
        actor,
        action: "DELETE",
        entity: "media",
        entityId: id,
        summary: `Imagen eliminada: ${media.name}`,
      },
    });
    return { ...media, catalogChanged: cleaned > 0 };
  });
  invalidateAdmin("media", "media-options", "audit");
  if (asset.catalogChanged) {
    invalidateAdmin("products");
    await publishAndInvalidate("catalog");
  }
  let fileRemoved = true;
  for (const url of [asset.url, asset.thumbnailUrl].filter(
    (url): url is string => Boolean(url),
  )) {
    const filename = url.replace(/^\/media\//, "");
    if (!/^[a-f0-9-]{36}(?:-thumb)?\.webp$/.test(filename)) continue;
    try {
      await unlink(`${process.env.UPLOAD_DIR || "uploads"}/${filename}`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        fileRemoved = false;
        console.error(
          "No se pudo retirar el archivo de una imagen eliminada:",
          filename,
          error,
        );
      }
    }
  }
  return { ok: true, fileRemoved };
}
