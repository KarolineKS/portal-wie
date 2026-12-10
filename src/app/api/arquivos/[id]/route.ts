import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { materials } from "@/db/schema";
import { idSchema } from "@/features/events/schemas";
import { getCurrentUser } from "@/lib/dal";
import { openUpload, uploadSize } from "@/lib/storage";
import { contentDisposition, isInlineMime, parseRange } from "@/lib/uploads";

/** Entrega um material só para quem está logada. Aceita Range, para o vídeo poder avançar. */
export async function GET(request: Request, ctx: RouteContext<"/api/arquivos/[id]">) {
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
    const size = await uploadSize(material.fileKey);
    const inline = isInlineMime(material.mimeType);
    const headers: Record<string, string> = {
      "Content-Type": inline ? material.mimeType! : "application/octet-stream",
      "Content-Disposition": contentDisposition(
        inline ? "inline" : "attachment",
        material.fileName ?? "arquivo",
      ),
      "Cache-Control": "private, max-age=3600",
      "Accept-Ranges": "bytes",
    };

    const range = parseRange(request.headers.get("range"), size);
    if (range === "invalid") {
      return new Response(null, {
        status: 416,
        headers: { ...headers, "Content-Range": `bytes */${size}` },
      });
    }
    if (range) {
      const { stream } = await openUpload(material.fileKey, range);
      return new Response(stream, {
        status: 206,
        headers: {
          ...headers,
          "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
          "Content-Length": String(range.end - range.start + 1),
        },
      });
    }
    const { stream } = await openUpload(material.fileKey);
    return new Response(stream, { headers: { ...headers, "Content-Length": String(size) } });
  } catch {
    return new Response("Arquivo indisponível", { status: 404 });
  }
}
