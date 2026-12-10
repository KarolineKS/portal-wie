"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { type ActionState } from "@/lib/action-state";
import { requireUser } from "@/lib/dal";
import { UploadError, deleteUpload, saveUpload } from "@/lib/storage";
import { fileExtension } from "@/lib/uploads";

const IMAGE_EXT = ["png", "jpg", "jpeg", "webp"];
const MAX_BYTES = 3 * 1024 * 1024;

export async function updateAvatar(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha uma foto." };
  if (!IMAGE_EXT.includes(fileExtension(file.name)))
    return { error: "Use uma foto PNG, JPG ou WebP." };
  if (file.size > MAX_BYTES) return { error: "A foto precisa ter até 3 MB." };

  try {
    const saved = await saveUpload(file);
    const [old] = await getDb()
      .select({ key: users.avatarKey })
      .from(users)
      .where(eq(users.id, user.id));
    await getDb().update(users).set({ avatarKey: saved.key }).where(eq(users.id, user.id));
    if (old?.key) await deleteUpload(old.key);
  } catch (error) {
    if (error instanceof UploadError) return { error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { success: "Foto atualizada." };
}

export async function removeAvatar() {
  const user = await requireUser();
  const [old] = await getDb()
    .select({ key: users.avatarKey })
    .from(users)
    .where(eq(users.id, user.id));
  await getDb().update(users).set({ avatarKey: null }).where(eq(users.id, user.id));
  if (old?.key) await deleteUpload(old.key);
  revalidatePath("/", "layout");
}
