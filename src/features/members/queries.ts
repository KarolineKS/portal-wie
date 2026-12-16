import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { pointEntries, users } from "@/db/schema";
import { pointsTotal } from "@/features/points/queries";

export async function listMembersForAdmin() {
  return getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      course: users.course,
      role: users.role,
      adminParticipant: users.adminParticipant,
      blockedAt: users.blockedAt,
      avatarKey: users.avatarKey,
      createdAt: users.createdAt,
      total: pointsTotal,
    })
    .from(users)
    .leftJoin(pointEntries, eq(pointEntries.userId, users.id))
    .groupBy(users.id)
    .orderBy(asc(users.name));
}
