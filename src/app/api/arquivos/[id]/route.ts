import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { materials } from "@/db/schema";
import { idSchema } from "@/features/events/schemas";
import { getCurrentUser } from "@/lib/dal";
import { openUpload } from "@/lib/storage";
import { contentDisposition, isInlineMime } from "@/lib/uploads";

/** Entrega um material só para quem está logada. */
export async function GET(_request: Request, ctx: RouteContext<"/api/arquivos/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const id = idSchema.safeParse((await ctx.params).id);
  if (!id.success) return new Response("Não encontrado", { status: 404 });

  const [material] = await getDb()
    .select()
    .from(materials)
    .where(eq(materials.id, id.data))
    .limit(1);
  if (!material || material.kind !== "file" || !material.fileKey) {
    return new Response("Não encontrado", { status: 404 });
  }

  try {
    const { stream, size } = await openUpload(material.fileKey);
    const inline = isInlineMime(material.mimeType);
    return new Response(stream, {
      headers: {
        "Content-Type": inline ? material.mimeType! : "application/octet-stream",
        "Content-Length": String(size),
        "Content-Disposition": contentDisposition(
          inline ? "inline" : "attachment",
          material.fileName ?? "arquivo",
        ),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new Response("Arquivo indisponível", { status: 404 });
  }
}
