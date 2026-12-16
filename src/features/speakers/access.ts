import "server-only";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { eventSpeakers } from "@/db/schema";
import { type CurrentUser, requireUser } from "@/lib/dal";

/** A usuária palestra neste evento? */
export async function isSpeakerOf(userId: string, eventId: string) {
  const [row] = await getDb()
    .select({ userId: eventSpeakers.userId })
    .from(eventSpeakers)
    .where(and(eq(eventSpeakers.eventId, eventId), eq(eventSpeakers.userId, userId)))
    .limit(1);
  return !!row;
}

/** Admin, ou palestrante deste evento. */
export async function canManageEvent(user: Pick<CurrentUser, "id" | "role">, eventId: string) {
  return (
    user.role === "admin" || (user.role === "speaker" && (await isSpeakerOf(user.id, eventId)))
  );
}

/** Para Server Actions: exige poder gerenciar o evento. */
export async function requireEventManager(eventId: string) {
  const user = await requireUser();
  if (!(await canManageEvent(user, eventId))) redirect("/painel");
  return user;
}

/**
 * Quem pode corrigir as entregas de uma atividade: admin sempre; palestrante só
 * quando a atividade é de uma aula dela. Atividades sem aula ficam com a organização.
 */
export async function canReviewActivity(
  user: Pick<CurrentUser, "id" | "role">,
  activity: { eventId: string | null },
) {
  if (user.role === "admin") return true;
  if (user.role !== "speaker" || !activity.eventId) return false;
  return isSpeakerOf(user.id, activity.eventId);
}
