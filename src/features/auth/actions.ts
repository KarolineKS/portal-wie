"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireUser } from "@/lib/dal";
import { safeNextPath } from "@/lib/redirect";
import { createSession, destroySession } from "@/lib/session";
import { DUMMY_HASH, hashPassword, verifyPassword } from "./password";
import { changePasswordSchema, loginSchema, registerSchema } from "./schemas";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const data = formToObject(formData);
  const parsed = loginSchema.safeParse(data);
  const echo = { email: data.email };
  if (!parsed.success) return fromZodError(parsed.error, echo);

  const [user] = await getDb()
    .select({
      id: users.id,
      role: users.role,
      passwordHash: users.passwordHash,
      blockedAt: users.blockedAt,
      sessionVersion: users.sessionVersion,
    })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "E-mail ou senha incorretos.", values: echo };

  if (user.blockedAt)
    return { error: "Seu acesso está bloqueado. Fale com a organização.", values: echo };
  await createSession(user.id, user.sessionVersion);
  // Sem destino pedido, cada papel começa na sua área.
  const home =
    user.role === "admin" ? "/admin" : user.role === "speaker" ? "/palestrante" : "/painel";
  redirect(safeNextPath(data.next, home));
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formToObject(formData);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, { ...values, password: undefined });
  const { name, email, password, course, role } = parsed.data;

  const db = getDb();
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing) {
    return {
      error: "Já existe uma conta com esse e-mail.",
      fieldErrors: { email: ["Já cadastrado."] },
      values: { ...values, password: undefined },
    };
  }

  const [created] = await db
    .insert(users)
    .values({ name, email, course, role, passwordHash: await hashPassword(password) })
    .returning({ id: users.id });

  await createSession(created.id);
  redirect(role === "speaker" ? "/palestrante/nova" : "/painel");
}

export async function logout() {
  await destroySession();
  redirect("/entrar");
}

/** Troca a senha de quem está logada. Pede a senha atual. */
export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const db = getDb();
  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  if (!row || !(await verifyPassword(parsed.data.current, row.passwordHash))) {
    return { error: "A senha atual não confere.", fieldErrors: { current: ["Senha incorreta."] } };
  }
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data.password) })
    .where(eq(users.id, user.id));
  return { success: "Senha trocada." };
}
