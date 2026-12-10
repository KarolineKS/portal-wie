"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/dal";

const roleSchema = z.enum(["member", "speaker", "admin"]);

/** Troca o papel pela lista suspensa da página de participantes. */
export async function setRole(userId: string, formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().parse(userId);
  if (id === admin.id) return;
  const role = roleSchema.parse(formData.get("role"));
  await getDb().update(users).set({ role }).where(eq(users.id, id));
  revalidatePath("/", "layout");
}
