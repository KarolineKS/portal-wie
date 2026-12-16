import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { readSession } from "@/lib/session";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  adminParticipant: boolean;
  role: "member" | "speaker" | "admin";
};

/**
 * Camada de acesso a dados: toda verificação de sessão passa por aqui.
 * O papel (role) sempre vem do banco, nunca do cookie.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const [user] = await getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      adminParticipant: users.adminParticipant,
    })
    .from(users)
    .where(
      and(
        eq(users.id, session.userId),
        isNull(users.blockedAt),
        eq(users.sessionVersion, session.sessionVersion),
      ),
    )
    .limit(1);
  return user ?? null;
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/painel");
  return user;
}

export async function requireSpeaker(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "speaker" && user.role !== "admin") redirect("/painel");
  return user;
}
