"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { eventSpeakers, users } from "@/db/schema";
import { type ActionState } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";

/** Define quem palestra no evento (substitui a lista). */
export async function setEventSpeakers(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = z.uuid().parse(eventId);
  const chosen = z.array(z.uuid()).parse(formData.getAll("speakerIds"));
  const db = getDb();
  // Só aceita quem tem papel de palestrante ou admin.
  const valid = chosen.length
    ? (
        await db
          .select({ id: users.id, role: users.role })
          .from(users)
          .where(inArray(users.id, chosen))
      )
        .filter((u) => u.role !== "member")
        .map((u) => u.id)
    : [];

  await db.transaction(async (tx) => {
    await tx.delete(eventSpeakers).where(eq(eventSpeakers.eventId, id));
    if (valid.length)
      await tx.insert(eventSpeakers).values(valid.map((userId) => ({ eventId: id, userId })));
  });
  revalidatePath("/", "layout");
  return { success: valid.length ? "Palestrantes salvas." : "Evento sem palestrante." };
}
