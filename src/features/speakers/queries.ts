import "server-only";
import { and, asc, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { eventSpeakers, events, questions, users } from "@/db/schema";

export const speakerFields = {
  id: users.id,
  name: users.name,
  headline: users.headline,
  course: users.course,
  bio: users.bio,
  avatarKey: users.avatarKey,
  linkedinUrl: users.linkedinUrl,
  lattesUrl: users.lattesUrl,
  githubUrl: users.githubUrl,
  websiteUrl: users.websiteUrl,
};

export type Speaker = {
  id: string;
  name: string;
  headline: string | null;
  course: string | null;
  bio: string | null;
  avatarKey: string | null;
  linkedinUrl: string | null;
  lattesUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
};

export async function listSpeakersForEvent(eventId: string) {
  return getDb()
    .select(speakerFields)
    .from(eventSpeakers)
    .innerJoin(users, eq(users.id, eventSpeakers.userId))
    .where(eq(eventSpeakers.eventId, eventId))
    .orderBy(asc(users.name));
}

/** Palestrantes de vários eventos de uma vez, agrupadas por evento. */
export async function speakersByEvent(eventIds: string[]) {
  if (!eventIds.length) return new Map<string, Speaker[]>();
  const rows = await getDb()
    .select({ eventId: eventSpeakers.eventId, ...speakerFields })
    .from(eventSpeakers)
    .innerJoin(users, eq(users.id, eventSpeakers.userId))
    .where(inArray(eventSpeakers.eventId, eventIds))
    .orderBy(asc(users.name));
  const map = new Map<string, Speaker[]>();
  for (const { eventId, ...s } of rows) map.set(eventId, [...(map.get(eventId) ?? []), s]);
  return map;
}

/** Quem tem o papel de palestrante (para o admin escolher). */
export async function listSpeakerCandidates() {
  return getDb()
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(inArray(users.role, ["speaker", "admin"]))
    .orderBy(asc(users.name));
}

/** Palestrantes com pelo menos uma palestra, para o site público. */
export async function listFeaturedSpeakers(limit = 12) {
  return getDb()
    .selectDistinct(speakerFields)
    .from(eventSpeakers)
    .innerJoin(users, eq(users.id, eventSpeakers.userId))
    .innerJoin(events, and(eq(events.id, eventSpeakers.eventId), eq(events.status, "published")))
    .orderBy(asc(users.name))
    .limit(limit);
}

export async function listTalksForSpeaker(userId: string) {
  const db = getDb();
  const talks = await db
    .select({
      id: events.id,
      title: events.title,
      location: events.location,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      points: events.points,
      status: events.status,
    })
    .from(eventSpeakers)
    .innerJoin(events, eq(events.id, eventSpeakers.eventId))
    .where(eq(eventSpeakers.userId, userId))
    .orderBy(desc(events.startsAt));
  const ids = talks.map((t) => t.id);
  const unanswered = ids.length
    ? await db
        .select({ eventId: questions.eventId, n: count() })
        .from(questions)
        .where(and(inArray(questions.eventId, ids), isNull(questions.answer)))
        .groupBy(questions.eventId)
    : [];
  return talks.map((t) => ({
    ...t,
    pendingQuestions: unanswered.find((o) => o.eventId === t.id)?.n ?? 0,
  }));
}

const answerer = users;

export async function listQuestions(eventId: string) {
  const rows = await getDb()
    .select({
      id: questions.id,
      content: questions.content,
      answer: questions.answer,
      answeredAt: questions.answeredAt,
      answeredById: questions.answeredById,
      createdAt: questions.createdAt,
      authorId: users.id,
      authorName: users.name,
      authorAvatar: users.avatarKey,
    })
    .from(questions)
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(eq(questions.eventId, eventId))
    .orderBy(asc(questions.createdAt));
  const answererIds = [...new Set(rows.map((r) => r.answeredById).filter(Boolean))] as string[];
  const names = answererIds.length
    ? await getDb()
        .select({ id: answerer.id, name: answerer.name })
        .from(answerer)
        .where(inArray(answerer.id, answererIds))
    : [];
  return rows.map((r) => ({
    ...r,
    answeredByName: names.find((n) => n.id === r.answeredById)?.name ?? null,
  }));
}

export type Question = Awaited<ReturnType<typeof listQuestions>>[number];
