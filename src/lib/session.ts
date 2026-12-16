import "server-only";
import { sealData, unsealData } from "iron-session";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env } from "@/lib/env";

export const SESSION_COOKIE = "wie_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 dias

export type SessionData = { userId: string; sessionVersion: number };

export async function createSession(userId: string, sessionVersion = 0) {
  const sealed = await sealData({ userId, sessionVersion } satisfies SessionData, {
    password: env().SESSION_SECRET,
    ttl: MAX_AGE_SECONDS,
  });
  (await cookies()).set(SESSION_COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function readSession(): Promise<SessionData | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  // unsealData lê o relógio (TTL); marca a leitura como de request para o prerender não tropeçar.
  await connection();
  try {
    const data = await unsealData<Partial<SessionData>>(value, {
      password: env().SESSION_SECRET,
      ttl: MAX_AGE_SECONDS,
    });
    return data.userId ? { userId: data.userId, sessionVersion: data.sessionVersion ?? 0 } : null;
  } catch {
    return null;
  }
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}
