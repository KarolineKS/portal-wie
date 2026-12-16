import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import type { getDb } from "@/db";
import { users } from "@/db/schema";

/** Chamado dentro da transação que pode bloquear ou rebaixar uma administradora. */
export async function lockActiveAdmins(
  tx: Pick<ReturnType<typeof getDb>, "select">,
  actorId: string,
) {
  const admins = await tx
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.role, "admin"), isNull(users.blockedAt)))
    .orderBy(asc(users.id))
    .for("update");
  return admins.some((admin) => admin.id === actorId);
}
