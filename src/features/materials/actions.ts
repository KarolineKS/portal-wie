"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { materials } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { requireEventManager } from "@/features/speakers/access";
import { UploadError, deleteUpload, saveUpload } from "@/lib/storage";
import { idSchema } from "@/features/events/schemas";
import { materialSchema } from "./schemas";

/** Adiciona material a um evento, ou documento geral quando `eventId` é null. */
export async function addMaterial(
  eventId: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const targetEventId = eventId === null ? null : idSchema.parse(eventId);
  // Documentos gerais: só admin. Material de um evento: admin ou palestrante dele.
  if (targetEventId) await requireEventManager(targetEventId);
  else await requireAdmin();

  const values = formToObject(formData);
  const parsed = materialSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  if (parsed.data.kind !== "file") {
    await getDb().insert(materials).values({
      eventId: targetEventId,
      title: parsed.data.title,
      kind: parsed.data.kind,
      url: parsed.data.url,
    });
  } else {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return {
        error: "Escolha um arquivo.",
        fieldErrors: { file: ["Escolha um arquivo."] },
        values,
      };
    }
    try {
      const saved = await saveUpload(file);
      await getDb().insert(materials).values({
        eventId: targetEventId,
        title: parsed.data.title,
        kind: "file",
        fileKey: saved.key,
        fileName: saved.fileName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
      });
    } catch (error) {
      if (error instanceof UploadError)
        return { error: error.message, fieldErrors: { file: [error.message] }, values };
      throw error;
    }
  }

  revalidatePath("/", "layout");
  return {
    success: parsed.data.kind === "recording" ? "Gravação adicionada." : "Material adicionado.",
  };
}

export async function deleteMaterial(materialId: string) {
  const id = idSchema.parse(materialId);
  const [material] = await getDb()
    .select({ eventId: materials.eventId })
    .from(materials)
    .where(eq(materials.id, id))
    .limit(1);
  if (!material) return;
  if (material.eventId) await requireEventManager(material.eventId);
  else await requireAdmin();

  const [removed] = await getDb()
    .delete(materials)
    .where(eq(materials.id, id))
    .returning({ fileKey: materials.fileKey });
  if (removed?.fileKey) await deleteUpload(removed.fileKey);
  revalidatePath("/", "layout");
}
