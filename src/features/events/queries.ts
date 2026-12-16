import "server-only";
import { and, asc, count, desc, eq, gt, gte, inArray, isNull, lt, sql } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import { attendances, eventSpeakers, events, materials, users } from "@/db/schema";

const eventCard = {
  id: events.id,
  title: events.title,
  location: events.location,
  startsAt: events.startsAt,
  endsAt: events.endsAt,
  points: events.points,
  meetingUrl: events.meetingUrl,
};

/** Só eventos aprovados aparecem para as participantes e no site. */
const published = eq(events.status, "published");

export type EventCardData = {
  id: string;
  title: string;
  location: string | null;
  startsAt: Date;
  endsAt: Date;
  points: number;
  meetingUrl: string | null;
};

export async function listUpcomingEvents(limit = 50) {
  return getDb()
    .select(eventCard)
    .from(events)
    .where(and(published, gte(events.endsAt, new Date())))
    .orderBy(asc(events.startsAt))
    .limit(limit);
}

export async function listPastEvents(limit = 50) {
  const materialCount = count(materials.id);
  return getDb()
    .select({ ...eventCard, materialCount })
    .from(events)
    .leftJoin(materials, eq(materials.eventId, events.id))
    .where(and(published, lt(events.endsAt, new Date())))
    .groupBy(events.id)
    .orderBy(desc(events.startsAt))
    .limit(limit);
}

export async function listEventsBetween(start: Date, end: Date) {
  return getDb()
    .select(eventCard)
    .from(events)
    .where(and(published, lt(events.startsAt, end), gt(events.endsAt, start)))
    .orderBy(asc(events.startsAt));
}

export async function getEvent(id: string) {
  const [event] = await getDb().select().from(events).where(eq(events.id, id)).limit(1);
  return event ?? null;
}

export async function listEventMaterials(eventId: string) {
  return getDb()
    .select()
    .from(materials)
    .where(eq(materials.eventId, eventId))
    .orderBy(asc(materials.createdAt));
}

export async function listGeneralMaterials() {
  return getDb()
    .select()
    .from(materials)
    .where(isNull(materials.eventId))
    .orderBy(desc(materials.createdAt));
}

export async function listRecentEventMaterials(limit = 30) {
  return getDb()
    .select({
      id: materials.id,
      title: materials.title,
      kind: materials.kind,
      url: materials.url,
      fileName: materials.fileName,
      mimeType: materials.mimeType,
      sizeBytes: materials.sizeBytes,
      createdAt: materials.createdAt,
      eventId: events.id,
      eventTitle: events.title,
      eventStartsAt: events.startsAt,
    })
    .from(materials)
    .innerJoin(events, and(eq(events.id, materials.eventId), published))
    .orderBy(desc(events.startsAt), asc(materials.createdAt))
    .limit(limit);
}

export async function hasAttended(userId: string, eventId: string) {
  const [row] = await getDb()
    .select({ userId: attendances.userId })
    .from(attendances)
    .where(and(eq(attendances.userId, userId), eq(attendances.eventId, eventId)))
    .limit(1);
  return !!row;
}

export async function listAttendedEventIds(userId: string) {
  const rows = await getDb()
    .select({ eventId: attendances.eventId })
    .from(attendances)
    .where(eq(attendances.userId, userId));
  return new Set(rows.map((r) => r.eventId));
}

/* ---------- Admin ---------- */

/** Eventos para a admin, com presenças, materiais e palestrantes. */
export async function listEventsForAdmin() {
  const db = getDb();
  const attendanceCount = sql<number>`(select count(*)::int from ${attendances} where ${attendances.eventId} = ${events.id})`;
  const materialCount = sql<number>`(select count(*)::int from ${materials} where ${materials.eventId} = ${events.id})`;
  const rows = await db
    .select({
      ...eventCard,
      checkinCode: events.checkinCode,
      status: events.status,
      attendanceCount,
      materialCount,
    })
    .from(events)
    .orderBy(desc(events.startsAt));
  const speakers = rows.length
    ? await db
        .select({ eventId: eventSpeakers.eventId, name: users.name })
        .from(eventSpeakers)
        .innerJoin(users, eq(users.id, eventSpeakers.userId))
        .where(
          inArray(
            eventSpeakers.eventId,
            rows.map((r) => r.id),
          ),
        )
    : [];
  return rows.map((r) => ({
    ...r,
    speakers: speakers.filter((s) => s.eventId === r.id).map((s) => s.name),
  }));
}

export async function listMembersWithAttendance(eventId: string) {
  return getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      attendedAt: attendances.createdAt,
      method: attendances.method,
    })
    .from(users)
    .leftJoin(attendances, and(eq(attendances.userId, users.id), eq(attendances.eventId, eventId)))
    .where(participantCondition)
    .orderBy(asc(users.name));
}
