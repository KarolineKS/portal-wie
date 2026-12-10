import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { attendances, pointEntries } from "@/db/schema";

type EventRef = { id: string; title: string; points: number };

/** Registra presença e credita os pontos do evento. Idempotente. */
export async function recordAttendance(
  userId: string,
  event: EventRef,
  method: "code" | "admin",
  createdById?: string,
) {
  return getDb().transaction(async (tx) => {
    const inserted = await tx
      .insert(attendances)
      .values({ userId, eventId: event.id, method })
      .onConflictDoNothing()
      .returning({ userId: attendances.userId });
    if (inserted.length === 0) return false;

    if (event.points > 0) {
      await tx.insert(pointEntries).values({
        userId,
        eventId: event.id,
        amount: event.points,
        reason: `Presença: ${event.title}`,
        createdById,
      });
    }
    return true;
  });
}

/** Remove a presença e os pontos que ela gerou. */
export async function removeAttendance(userId: string, eventId: string) {
  await getDb().transaction(async (tx) => {
    await tx
      .delete(attendances)
      .where(and(eq(attendances.userId, userId), eq(attendances.eventId, eventId)));
    await tx
      .delete(pointEntries)
      .where(and(eq(pointEntries.userId, userId), eq(pointEntries.eventId, eventId)));
  });
}
