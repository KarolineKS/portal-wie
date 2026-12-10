"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { safeNextPath } from "@/lib/redirect";
import { createSession, destroySession } from "@/lib/session";
import { DUMMY_HASH, hashPassword, verifyPassword } from "./password";
import { loginSchema, registerSchema } from "./schemas";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const data = formToObject(formData);
  const parsed = loginSchema.safeParse(data);
  const echo = { email: data.email };
  if (!parsed.success) return fromZodError(parsed.error, echo);

  const [user] = await getDb()
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "E-mail ou senha incorretos.", values: echo };

  await createSession(user.id);
  redirect(safeNextPath(data.next));
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formToObject(formData);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, { ...values, password: undefined });
  const { name, email, password, course } = parsed.data;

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
    .values({ name, email, course, passwordHash: await hashPassword(password) })
    .returning({ id: users.id });

  await createSession(created.id);
  redirect("/painel");
}

export async function logout() {
  await destroySession();
  redirect("/entrar");
}
