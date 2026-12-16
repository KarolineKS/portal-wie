"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { activities, pointEntries, submissions } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin, requireUser } from "@/lib/dal";
import { canReviewActivity } from "@/features/speakers/access";
import { deleteUpload } from "@/lib/storage";
import { idSchema } from "@/features/events/schemas";
import { getTimeZone } from "@/lib/timezone";
import { activitySchemaIn, reviewSchema } from "./schemas";

export async function createActivity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = formToObject(formData);
  const parsed = activitySchemaIn(await getTimeZone()).safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  const [created] = await getDb()
    .insert(activities)
    .values({ ...parsed.data, createdById: admin.id })
    .returning({ id: activities.id });
  revalidatePath("/", "layout");
  redirect(`/admin/atividades/${created.id}`);
}

export async function updateActivity(
  activityId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const values = formToObject(formData);
  const parsed = activitySchemaIn(await getTimeZone()).safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .update(activities)
    .set(parsed.data)
    .where(eq(activities.id, idSchema.parse(activityId)));
  revalidatePath("/", "layout");
  return { success: "Atividade salva." };
}

export async function deleteActivity(activityId: string) {
  await requireAdmin();
  const id = idSchema.parse(activityId);
  const db = getDb();
  const files = await db
    .select({ key: submissions.fileKey })
    .from(submissions)
    .where(eq(submissions.activityId, id));
  await db.delete(activities).where(eq(activities.id, id));
  await Promise.all(files.filter((f) => f.key).map((f) => deleteUpload(f.key!)));
  revalidatePath("/", "layout");
  redirect("/admin/atividades");
}

/**
 * Aprova (e credita os pontos) ou pede ajustes (e retira os pontos, se havia).
 * Admin corrige qualquer entrega; palestrante, só as das atividades das aulas dela.
 */
export async function reviewSubmission(
  submissionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const reviewer = await requireUser();
  const values = formToObject(formData);
  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);
  const id = idSchema.parse(submissionId);

  const [target] = await getDb()
    .select({ eventId: activities.eventId })
    .from(submissions)
    .innerJoin(activities, eq(activities.id, submissions.activityId))
    .where(eq(submissions.id, id))
    .limit(1);
  if (!target || !(await canReviewActivity(reviewer, target))) {
    return { error: "Entrega não encontrada." };
  }

  const result = await getDb().transaction(async (tx) => {
    const [row] = await tx
      .select({ sub: submissions, activity: activities })
      .from(submissions)
      .innerJoin(activities, eq(activities.id, submissions.activityId))
      .where(eq(submissions.id, id))
      .for("update");
    if (!row) return { error: "Entrega não encontrada." };
    const { sub, activity } = row;
    const approve = parsed.data.decision === "approve";

    await tx
      .update(submissions)
      .set({
        status: approve ? "approved" : "changes_requested",
        feedback: parsed.data.feedback ?? null,
        reviewedById: reviewer.id,
        reviewedAt: new Date(),
      })
      .where(eq(submissions.id, id));

    if (approve && activity.points > 0) {
      await tx
        .insert(pointEntries)
        .values({
          userId: sub.userId,
          activityId: activity.id,
          amount: activity.points,
          reason: `Atividade: ${activity.title}`,
          createdById: reviewer.id,
        })
        .onConflictDoNothing();
    }
    if (!approve) {
      await tx
        .delete(pointEntries)
        .where(and(eq(pointEntries.userId, sub.userId), eq(pointEntries.activityId, activity.id)));
    }
    return { success: approve ? `Aprovada. +${activity.points} pontos.` : "Ajustes pedidos." };
  });

  revalidatePath("/", "layout");
  return result;
}
