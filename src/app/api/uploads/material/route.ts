import { z } from "zod";
import { getDb } from "@/db";
import { materials } from "@/db/schema";
import { canManageEvent } from "@/features/speakers/access";
import { getCurrentUser } from "@/lib/dal";
import { isSameOrigin } from "@/lib/same-origin";
import { UploadError, deleteUpload, saveUploadStream } from "@/lib/storage";
import { titleFromFileName } from "@/lib/uploads";

const metaSchema = z.object({
  eventId: z.uuid().nullable(),
  fileName: z.string().min(1).max(200),
  title: z.string().trim().max(160),
});

/**
 * Envio de arquivo de material (inclusive vídeos grandes) com o arquivo cru no corpo.
 * Fica fora do proxy, que guardaria o corpo inteiro na memória.
 * Cabeçalhos: x-event-id (vazio = documento geral), x-file-name e x-title, em encodeURIComponent.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return Response.json({ error: "Origem não permitida." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Entre na sua conta." }, { status: 401 });

  const header = (name: string) => {
    const raw = request.headers.get(name) ?? "";
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  };
  const meta = metaSchema.safeParse({
    eventId: header("x-event-id") || null,
    fileName: header("x-file-name"),
    title: header("x-title"),
  });
  if (!meta.success || !request.body)
    return Response.json({ error: "Envio inválido." }, { status: 400 });

  const allowed = meta.data.eventId
    ? await canManageEvent(user, meta.data.eventId)
    : user.role === "admin";
  if (!allowed) return Response.json({ error: "Sem permissão para este evento." }, { status: 403 });

  const declared = Number(request.headers.get("content-length")) || null;
  let saved: Awaited<ReturnType<typeof saveUploadStream>>;
  try {
    saved = await saveUploadStream(meta.data.fileName, request.body, declared);
  } catch (error) {
    if (error instanceof UploadError)
      return Response.json({ error: error.message }, { status: 413 });
    throw error;
  }

  try {
    const [row] = await getDb()
      .insert(materials)
      .values({
        eventId: meta.data.eventId,
        title: meta.data.title || titleFromFileName(meta.data.fileName),
        kind: "file",
        fileKey: saved.key,
        fileName: saved.fileName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
      })
      .returning({ id: materials.id });
    return Response.json({ id: row.id });
  } catch (error) {
    await deleteUpload(saved.key);
    throw error;
  }
}
