import "server-only";
import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import { activities, events, submissions, users } from "@/db/schema";

const activityFields = {
  id: activities.id,
  title: activities.title,
  dueAt: activities.dueAt,
  points: activities.points,
  eventId: activities.eventId,
  eventTitle: events.title,
};

/** Atividades com a situação da entrega da participante, prazo mais próximo primeiro. */
export async function listActivitiesForUser(userId: string, eventId?: string) {
  return getDb()
    .select({ ...activityFields, status: submissions.status })
    .from(activities)
    .leftJoin(events, eq(events.id, activities.eventId))
    .leftJoin(
      submissions,
      and(eq(submissions.activityId, activities.id), eq(submissions.userId, userId)),
    )
    .where(eventId ? eq(activities.eventId, eventId) : undefined)
    .orderBy(sql`${activities.dueAt} asc nulls last`, desc(activities.createdAt));
}

export type UserActivity = Awaited<ReturnType<typeof listActivitiesForUser>>[number];

export async function getActivity(id: string) {
  const [row] = await getDb()
    .select({ activity: activities, eventTitle: events.title })
    .from(activities)
    .leftJoin(events, eq(events.id, activities.eventId))
    .where(eq(activities.id, id))
    .limit(1);
  return row ? { ...row.activity, eventTitle: row.eventTitle } : null;
}

export async function getUserSubmission(activityId: string, userId: string) {
  const [row] = await getDb()
    .select()
    .from(submissions)
    .where(and(eq(submissions.activityId, activityId), eq(submissions.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Atividades de uma aula, com quantas entregas há e quantas esperam correção. */
export async function listActivitiesForEvent(eventId: string) {
  const pending = sql<number>`count(*) filter (where ${submissions.status} = 'submitted')::int`;
  return getDb()
    .select({ ...activityFields, total: count(submissions.id), pending })
    .from(activities)
    .leftJoin(events, eq(events.id, activities.eventId))
    .leftJoin(submissions, eq(submissions.activityId, activities.id))
    .where(eq(activities.eventId, eventId))
    .groupBy(activities.id, events.title)
    .orderBy(sql`${activities.dueAt} asc nulls last`, desc(activities.createdAt));
}

/** Entregas esperando correção, por aula. */
export async function countPendingByEvent(eventIds: string[]) {
  if (!eventIds.length) return new Map<string, number>();
  const rows = await getDb()
    .select({ eventId: activities.eventId, n: count() })
    .from(submissions)
    .innerJoin(activities, eq(activities.id, submissions.activityId))
    .where(and(eq(submissions.status, "submitted"), inArray(activities.eventId, eventIds)))
    .groupBy(activities.eventId);
  return new Map(rows.map((r) => [r.eventId!, r.n]));
}

/* ---------- Admin ---------- */

export async function listActivitiesForAdmin() {
  const pending = sql<number>`count(*) filter (where ${submissions.status} = 'submitted')::int`;
  return getDb()
    .select({ ...activityFields, total: count(submissions.id), pending })
    .from(activities)
    .leftJoin(events, eq(events.id, activities.eventId))
    .leftJoin(submissions, eq(submissions.activityId, activities.id))
    .groupBy(activities.id, events.title)
    .orderBy(sql`${activities.dueAt} desc nulls first`, desc(activities.createdAt));
}

export async function listSubmissionsForActivity(activityId: string) {
  return getDb()
    .select({
      id: submissions.id,
      status: submissions.status,
      text: submissions.text,
      linkUrl: submissions.linkUrl,
      fileName: submissions.fileName,
      fileKey: submissions.fileKey,
      sizeBytes: submissions.sizeBytes,
      feedback: submissions.feedback,
      submittedAt: submissions.submittedAt,
      userId: users.id,
      userName: users.name,
      userEmail: users.email,
      userAvatar: users.avatarKey,
    })
    .from(submissions)
    .innerJoin(users, eq(users.id, submissions.userId))
    .where(eq(submissions.activityId, activityId))
    .orderBy(
      sql`case ${submissions.status} when 'submitted' then 0 when 'changes_requested' then 1 else 2 end`,
      asc(submissions.submittedAt),
    );
}

export type AdminSubmission = Awaited<ReturnType<typeof listSubmissionsForActivity>>[number];

export async function countPendingSubmissions() {
  const [row] = await getDb()
    .select({ n: count() })
    .from(submissions)
    .where(eq(submissions.status, "submitted"));
  return row?.n ?? 0;
}

export async function countMembers() {
  const [row] = await getDb().select({ n: count() }).from(users).where(participantCondition);
  return row?.n ?? 0;
}
