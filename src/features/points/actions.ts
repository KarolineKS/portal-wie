"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import { pointEntries, users } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";

const adjustSchema = z.object({
  userId: z.uuid(),
  amount: z.coerce
    .number({ error: "Informe os pontos." })
    .int("Use um número inteiro.")
    .refine((n) => n !== 0, "Use um valor diferente de zero.")
    .refine((n) => Math.abs(n) <= 1000, "Máximo de 1000 por lançamento."),
  reason: z.string({ error: "Informe o motivo." }).trim().min(3, "Informe o motivo.").max(160),
});

/** Lançamento manual (positivo ou negativo) feito pela organização. */
export async function adjustPoints(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = formToObject(formData);
  const parsed = adjustSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  const db = getDb();
  const [target] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, parsed.data.userId), participantCondition))
    .limit(1);
  if (!target) return { error: "Selecione uma participante da turma.", values };
  await db.insert(pointEntries).values({ ...parsed.data, createdById: admin.id });
  revalidatePath("/", "layout");
  return { success: "Pontos lançados." };
}
