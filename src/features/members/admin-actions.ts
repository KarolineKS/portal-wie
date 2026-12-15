"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/features/auth/password";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { STAFF_ROLES, staffSchema } from "./schemas";

const roleSchema = z.enum(["member", "speaker", "admin"]);

/** Troca o papel pela lista suspensa da página de participantes. */
export async function setRole(userId: string, formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().parse(userId);
  if (id === admin.id) return;
  const role = roleSchema.parse(formData.get("role"));
  await getDb().update(users).set({ role }).where(eq(users.id, id));
  revalidatePath("/", "layout");
}

export type StaffState = ActionState & {
  /** Senha provisória de uma conta nova. Aparece uma única vez para quem cadastrou. */
  tempPassword?: string;
  createdEmail?: string;
};

// Sem letras e números que se confundem (0/O, 1/l/I).
const PASSWORD_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

function temporaryPassword(length = 12) {
  return Array.from({ length }, () => PASSWORD_ALPHABET[randomInt(PASSWORD_ALPHABET.length)]).join(
    "",
  );
}

/**
 * Adiciona alguém à equipe. Se o e-mail já tem conta, só muda o papel;
 * senão, cria a conta com uma senha provisória para a administradora repassar.
 */
export async function addStaff(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const admin = await requireAdmin();
  const values = formToObject(formData);
  const parsed = staffSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);
  const { email, role, name } = parsed.data;
  const label = STAFF_ROLES.find((r) => r.value === role)!.label.toLowerCase();

  const db = getDb();
  const [existing] = await db
    .select({ id: users.id, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    if (existing.id === admin.id) {
      return { error: "Esse e-mail é o seu.", values };
    }
    if (existing.role === role) {
      return { error: `${existing.name} já é ${label}.`, values };
    }
    await db.update(users).set({ role }).where(eq(users.id, existing.id));
    revalidatePath("/", "layout");
    return { success: `${existing.name} agora é ${label}. Ela já pode entrar com a senha dela.` };
  }

  if (!name) {
    return {
      error: "Esse e-mail ainda não tem conta. Informe o nome para criar.",
      fieldErrors: { name: ["Informe o nome."] },
      values,
    };
  }

  const tempPassword = temporaryPassword();
  await db
    .insert(users)
    .values({ name, email, role, passwordHash: await hashPassword(tempPassword) });
  revalidatePath("/", "layout");
  return {
    success: `Conta de ${name} criada como ${label}.`,
    tempPassword,
    createdEmail: email,
  };
}
