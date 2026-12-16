"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { UploadError, deleteUpload, saveUpload } from "@/lib/storage";
import { idSchema } from "@/features/events/schemas";
import { getActivity, getUserSubmission } from "./queries";
import { canSubmit, hasContent } from "./rules";
import { submissionSchema } from "./schemas";

/** Envia ou reenvia a entrega da participante logada. */
export async function submitActivity(
  activityId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!isParticipant(user)) return { error: "A entrega é exclusiva para participantes da turma." };
  const activity = await getActivity(idSchema.parse(activityId));
  if (!activity) return { error: "Atividade não encontrada." };

  const existing = await getUserSubmission(activity.id, user.id);
  if (!canSubmit(activity, existing?.status ?? null)) {
    return {
      error:
        existing?.status === "approved"
          ? "Esta entrega já foi aprovada."
          : "O prazo desta atividade terminou.",
    };
  }

  const values = formToObject(formData);
  const parsed = submissionSchema.safeParse({
    text: activity.acceptsText ? values.text : undefined,
    linkUrl: activity.acceptsLink ? values.linkUrl : undefined,
  });
  if (!parsed.success) return fromZodError(parsed.error, values);

  const file = formData.get("file");
  const newFile = activity.acceptsFile && file instanceof File && file.size > 0 ? file : null;
  const keepsOldFile = !newFile && !!existing?.fileKey;
  if (!hasContent({ ...parsed.data, hasFile: !!newFile || keepsOldFile })) {
    return { error: "Adicione um arquivo, um link ou um texto antes de enviar.", values };
  }

  let saved: Awaited<ReturnType<typeof saveUpload>> | null = null;
  if (newFile) {
    try {
      saved = await saveUpload(newFile);
    } catch (error) {
      if (error instanceof UploadError)
        return { error: error.message, fieldErrors: { file: [error.message] }, values };
      throw error;
    }
  }

  const row = {
    text: parsed.data.text ?? null,
    linkUrl: parsed.data.linkUrl ?? null,
    ...(saved
      ? {
          fileKey: saved.key,
          fileName: saved.fileName,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
        }
      : {}),
    status: "submitted" as const,
    submittedAt: new Date(),
  };

  if (existing) {
    await getDb().update(submissions).set(row).where(eq(submissions.id, existing.id));
    if (saved && existing.fileKey) await deleteUpload(existing.fileKey);
  } else {
    await getDb()
      .insert(submissions)
      .values({ ...row, activityId: activity.id, userId: user.id });
  }

  revalidatePath("/", "layout");
  return {
    success: existing ? "Entrega atualizada." : "Entrega enviada! A organização vai corrigir.",
  };
}
