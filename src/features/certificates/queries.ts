import "server-only";
import { and, asc, count, desc, eq, inArray, isNotNull, or, sql } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import {
  attendances,
  certificateEvents,
  certificates,
  events,
  issuedCertificates,
  users,
} from "@/db/schema";

/** Presenças da pessoa nas aulas que contam para o certificado. */
export async function countCertificateAttendance(certificateId: string, userId: string) {
  const [row] = await getDb()
    .select({ n: count() })
    .from(attendances)
    .innerJoin(certificateEvents, eq(certificateEvents.eventId, attendances.eventId))
    .where(and(eq(certificateEvents.certificateId, certificateId), eq(attendances.userId, userId)));
  return row?.n ?? 0;
}

export async function getCertificate(id: string) {
  const [row] = await getDb().select().from(certificates).where(eq(certificates.id, id)).limit(1);
  return row ?? null;
}

export async function listCertificateEventIds(id: string) {
  const rows = await getDb()
    .select({ eventId: certificateEvents.eventId })
    .from(certificateEvents)
    .where(eq(certificateEvents.certificateId, id));
  return rows.map((r) => r.eventId);
}

/** Para a participante: os liberados e os que ela já recebeu. */
export async function listCertificatesForUser(userId: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: certificates.id,
      title: certificates.title,
      workloadHours: certificates.workloadHours,
      minAttendances: certificates.minAttendances,
      releasedAt: certificates.releasedAt,
      issuedId: issuedCertificates.id,
      issuedAt: issuedCertificates.issuedAt,
      code: issuedCertificates.code,
    })
    .from(certificates)
    .leftJoin(
      issuedCertificates,
      and(
        eq(issuedCertificates.certificateId, certificates.id),
        eq(issuedCertificates.userId, userId),
      ),
    )
    .where(or(isNotNull(certificates.releasedAt), isNotNull(issuedCertificates.id)))
    .orderBy(desc(certificates.createdAt));

  const ids = rows.map((r) => r.id);
  const attended = ids.length
    ? await db
        .select({ certificateId: certificateEvents.certificateId, n: count() })
        .from(attendances)
        .innerJoin(certificateEvents, eq(certificateEvents.eventId, attendances.eventId))
        .where(and(inArray(certificateEvents.certificateId, ids), eq(attendances.userId, userId)))
        .groupBy(certificateEvents.certificateId)
    : [];
  return rows.map((r) => ({
    ...r,
    attended: attended.find((a) => a.certificateId === r.id)?.n ?? 0,
  }));
}

/* ---------- Admin ---------- */

export async function listCertificatesForAdmin() {
  const issued = sql<number>`(select count(*)::int from ${issuedCertificates} where ${issuedCertificates.certificateId} = ${certificates.id})`;
  const eventCount = sql<number>`(select count(*)::int from ${certificateEvents} where ${certificateEvents.certificateId} = ${certificates.id})`;
  return getDb()
    .select({
      id: certificates.id,
      title: certificates.title,
      workloadHours: certificates.workloadHours,
      minAttendances: certificates.minAttendances,
      releasedAt: certificates.releasedAt,
      issued,
      eventCount,
    })
    .from(certificates)
    .orderBy(desc(certificates.createdAt));
}

/** Participantes com presenças nas aulas do certificado e o que já foi emitido. */
export async function listCertificateParticipants(certificateId: string) {
  const db = getDb();
  const attended = db
    .select({ userId: attendances.userId, n: count().as("n") })
    .from(attendances)
    .innerJoin(certificateEvents, eq(certificateEvents.eventId, attendances.eventId))
    .where(eq(certificateEvents.certificateId, certificateId))
    .groupBy(attendances.userId)
    .as("attended");
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      avatarKey: users.avatarKey,
      attended: sql<number>`coalesce(${attended.n}, 0)::int`,
      issuedId: issuedCertificates.id,
      code: issuedCertificates.code,
      manual: issuedCertificates.manual,
    })
    .from(users)
    .leftJoin(attended, eq(attended.userId, users.id))
    .leftJoin(
      issuedCertificates,
      and(
        eq(issuedCertificates.userId, users.id),
        eq(issuedCertificates.certificateId, certificateId),
      ),
    )
    .where(participantCondition)
    .orderBy(sql`coalesce(${attended.n}, 0) desc`, asc(users.name));
}

export async function listEventsForCertificateForm() {
  return getDb()
    .select({ id: events.id, title: events.title, startsAt: events.startsAt })
    .from(events)
    .orderBy(asc(events.startsAt));
}

/* ---------- Emitidos ---------- */

export async function getIssued(id: string) {
  const [row] = await getDb()
    .select({ issued: issuedCertificates, certificate: certificates })
    .from(issuedCertificates)
    .innerJoin(certificates, eq(certificates.id, issuedCertificates.certificateId))
    .where(eq(issuedCertificates.id, id))
    .limit(1);
  return row ?? null;
}

/** Verificação pública: só o necessário para confirmar a autenticidade. */
export async function getIssuedByCode(code: string) {
  const [row] = await getDb()
    .select({
      code: issuedCertificates.code,
      holderName: issuedCertificates.holderName,
      issuedAt: issuedCertificates.issuedAt,
      title: certificates.title,
      workloadHours: certificates.workloadHours,
    })
    .from(issuedCertificates)
    .innerJoin(certificates, eq(certificates.id, issuedCertificates.certificateId))
    .where(eq(issuedCertificates.code, code))
    .limit(1);
  return row ?? null;
}
