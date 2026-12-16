import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import { attendances, events, pointEntries, raffles, raffleWinners, users } from "@/db/schema";
import { pointsTotal } from "@/features/points/queries";

type Reader = Pick<ReturnType<typeof getDb>, "select">;
type Criteria = { minPoints: number; eventId: string | null };

/** Participantes com acesso ativo que cumprem os critérios do sorteio. */
export async function listEligibleUserIds(criteria: Criteria, db: Reader = getDb()) {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .leftJoin(pointEntries, eq(pointEntries.userId, users.id))
    .where(
      and(
        participantCondition,
        isNull(users.blockedAt),
        criteria.eventId
          ? inArray(
              users.id,
              db
                .select({ id: attendances.userId })
                .from(attendances)
                .where(eq(attendances.eventId, criteria.eventId)),
            )
          : undefined,
      ),
    )
    .groupBy(users.id)
    .having(gte(pointsTotal, criteria.minPoints));
  return rows.map((r) => r.id);
}

export async function listRaffles() {
  const db = getDb();
  const rows = await db
    .select({
      id: raffles.id,
      title: raffles.title,
      prize: raffles.prize,
      description: raffles.description,
      minPoints: raffles.minPoints,
      winnersCount: raffles.winnersCount,
      eventId: raffles.eventId,
      eventTitle: events.title,
      drawnAt: raffles.drawnAt,
      createdAt: raffles.createdAt,
    })
    .from(raffles)
    .leftJoin(events, eq(events.id, raffles.eventId))
    .orderBy(desc(isNull(raffles.drawnAt)), desc(raffles.drawnAt), desc(raffles.createdAt));

  const ids = rows.map((r) => r.id);
  const winners = ids.length
    ? await db
        .select({
          raffleId: raffleWinners.raffleId,
          position: raffleWinners.position,
          userId: users.id,
          name: users.name,
          course: users.course,
        })
        .from(raffleWinners)
        .innerJoin(users, eq(users.id, raffleWinners.userId))
        .where(inArray(raffleWinners.raffleId, ids))
        .orderBy(asc(raffleWinners.position))
    : [];

  return rows.map((r) => ({ ...r, winners: winners.filter((w) => w.raffleId === r.id) }));
}

export type RaffleWithWinners = Awaited<ReturnType<typeof listRaffles>>[number];
