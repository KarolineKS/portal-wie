import "server-only";
import { and, asc, eq, isNotNull, isNull, or } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

const publicProfile = {
  id: users.id,
  name: users.name,
  course: users.course,
  headline: users.headline,
  bio: users.bio,
  linkedinUrl: users.linkedinUrl,
  lattesUrl: users.lattesUrl,
  githubUrl: users.githubUrl,
  websiteUrl: users.websiteUrl,
  avatarKey: users.avatarKey,
  role: users.role,
  createdAt: users.createdAt,
};

export async function getPublicProfile(id: string) {
  const [row] = await getDb().select(publicProfile).from(users).where(eq(users.id, id)).limit(1);
  return row ?? null;
}

export async function getOwnProfile(id: string) {
  const [row] = await getDb()
    .select({ ...publicProfile, email: users.email })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row!;
}

/** Diretório da comunidade: quem preencheu pelo menos um link e não está bloqueada. */
export async function listDirectory() {
  return getDb()
    .select(publicProfile)
    .from(users)
    .where(
      and(
        isNull(users.blockedAt),
        or(
          isNotNull(users.linkedinUrl),
          isNotNull(users.lattesUrl),
          isNotNull(users.githubUrl),
          isNotNull(users.websiteUrl),
        ),
      ),
    )
    .orderBy(asc(users.name));
}
