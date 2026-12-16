import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { participantCondition } from "@/features/members/participant-query";
import { getDb } from "@/db";
import { pointEntries, users } from "@/db/schema";

export const pointsTotal = sql<number>`coalesce(sum(${pointEntries.amount}), 0)::int`;

export async function getUserPoints(userId: string) {
  const [row] = await getDb()
    .select({ total: pointsTotal })
    .from(pointEntries)
    .where(eq(pointEntries.userId, userId));
  return row?.total ?? 0;
}

export async function getPointHistory(userId: string, limit = 20) {
  return getDb()
    .select({
      id: pointEntries.id,
      amount: pointEntries.amount,
      reason: pointEntries.reason,
      createdAt: pointEntries.createdAt,
    })
    .from(pointEntries)
    .where(eq(pointEntries.userId, userId))
    .orderBy(desc(pointEntries.createdAt))
    .limit(limit);
}

/** Ranking das participantes da turma. Contas bloqueadas saem da lista. */
export async function getRanking(limit = 100) {
  return getDb()
    .select({
      id: users.id,
      name: users.name,
      course: users.course,
      avatarKey: users.avatarKey,
      total: pointsTotal,
    })
    .from(users)
    .leftJoin(pointEntries, eq(pointEntries.userId, users.id))
    .where(and(participantCondition, isNull(users.blockedAt)))
    .groupBy(users.id)
    .orderBy(desc(pointsTotal), users.name)
    .limit(limit);
}

/** Posição da participante no ranking (1 = primeira). Empates dividem a posição. */
export async function getUserRank(userId: string) {
  const ranking = await getRanking(1000);
  const me = ranking.find((r) => r.id === userId);
  if (!me) return null;
  return { position: ranking.filter((r) => r.total > me.total).length + 1, of: ranking.length };
}
