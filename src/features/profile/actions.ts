"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireUser } from "@/lib/dal";
import { profileSchema } from "./schemas";

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = formToObject(formData);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  const { name, course, linkedinUrl, bio } = parsed.data;
  await getDb()
    .update(users)
    .set({ name, course: course ?? null, linkedinUrl: linkedinUrl ?? null, bio: bio ?? null })
    .where(eq(users.id, user.id));

  revalidatePath("/", "layout");
  return { success: "Perfil atualizado." };
}
