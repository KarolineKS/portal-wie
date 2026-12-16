"use server";

import { and, eq, isNull, isNotNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import type { ActionState } from "@/lib/action-state";
import { lockActiveAdmins } from "./admin-lock";
import { requireAdmin } from "@/lib/dal";

export async function changeAccountAccess(
  userId: string,
  block: boolean,
  _previous: ActionState,
  _form: FormData,
): Promise<ActionState> {
  const actor = await requireAdmin();
  const id = z.uuid().parse(userId);
  if (typeof block !== "boolean" || id === actor.id) {
    return { error: "Você não pode alterar o bloqueio da própria conta." };
  }
  const result = await getDb().transaction(async (tx) => {
    if (!(await lockActiveAdmins(tx, actor.id)))
      return { error: "Seu acesso mudou. Entre novamente." };
    const [updated] = await tx
      .update(users)
      .set(
        block
          ? { blockedAt: new Date(), sessionVersion: sql`${users.sessionVersion} + 1` }
          : { blockedAt: null },
      )
      .where(and(eq(users.id, id), block ? isNull(users.blockedAt) : isNotNull(users.blockedAt)))
      .returning({ id: users.id });
    if (!updated) return { error: "O estado da conta já mudou. Confira a lista atualizada." };
    return { success: block ? "Conta bloqueada." : "Acesso liberado." };
  });
  revalidatePath("/", "layout");
  return result;
}
