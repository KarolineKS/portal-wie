"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/dal";

const roleSchema = z.enum(["member", "admin"]);

export async function setRole(userId: string, role: "member" | "admin") {
  const admin = await requireAdmin();
  const id = z.uuid().parse(userId);
  if (id === admin.id) throw new Error("Você não pode alterar o próprio papel.");
  await getDb()
    .update(users)
    .set({ role: roleSchema.parse(role) })
    .where(eq(users.id, id));
  revalidatePath("/", "layout");
}
