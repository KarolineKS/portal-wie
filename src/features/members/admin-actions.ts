"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/features/auth/password";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { lockActiveAdmins } from "./admin-lock";
import { temporaryPassword } from "./temp-password";
import { accessSchema, newAccountSchema, staffSchema } from "./schemas";
import { accessChoice, roleFields, ROLE_CHOICES } from "./access";

/** Troca o papel pela lista suspensa da página de participantes. */
export async function setRole(userId: string, formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().parse(userId);
  const access = roleFields(accessSchema.parse(formData.get("role")));
  if (id === admin.id && access.role !== "admin") return;
  await getDb().transaction(async (tx) => {
    if (!(await lockActiveAdmins(tx, admin.id))) return;
    await tx.update(users).set(access).where(eq(users.id, id));
  });
  revalidatePath("/", "layout");
}

export type StaffState = ActionState & {
  /** Senha provisória de uma conta nova. Aparece uma única vez para quem cadastrou. */
  tempPassword?: string;
  createdEmail?: string;
};

/**
 * Adiciona alguém à equipe. Se o e-mail já tem conta, só muda o papel;
 * senão, cria a conta com uma senha provisória para a administradora repassar.
 */
export async function saveAccount(
  mode: "create" | "staff",
  _prev: StaffState,
  formData: FormData,
): Promise<StaffState> {
  const admin = await requireAdmin();
  const values = formToObject(formData);
  const parsed = (mode === "create" ? newAccountSchema : staffSchema).safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);
  const { email, role, name } = parsed.data;
  const access = roleFields(role);
  const label = ROLE_CHOICES.find((r) => r.value === role)!.label.toLowerCase();

  const db = getDb();
  const [existing] = await db
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      adminParticipant: users.adminParticipant,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    if (mode === "create")
      return {
        error: "Já existe uma conta com esse e-mail. Você pode editar o papel dela na lista.",
        values,
      };
    if (existing.id === admin.id) {
      return { error: "Esse e-mail é o seu.", values };
    }
    if (accessChoice(existing) === role) {
      return { error: `${existing.name} já é ${label}.`, values };
    }
    if (existing.role === "admin" && access.role !== "admin") {
      return {
        error: "Para remover o acesso administrativo, altere o papel na lista da equipe.",
        values,
      };
    }
    const [updated] = await db
      .update(users)
      .set(access)
      .where(
        and(
          eq(users.id, existing.id),
          eq(users.role, existing.role),
          eq(users.adminParticipant, existing.adminParticipant),
        ),
      )
      .returning({ id: users.id });
    if (!updated)
      return {
        error: "O papel da conta mudou. Confira a lista antes de tentar novamente.",
        values,
      };
    revalidatePath("/", "layout");
    return { success: `${existing.name} agora é ${label}.` };
  }

  if (!name) {
    return {
      error: "Esse e-mail ainda não tem conta. Informe o nome para criar.",
      fieldErrors: { name: ["Informe o nome."] },
      values,
    };
  }

  const tempPassword = temporaryPassword();
  const [created] = await db
    .insert(users)
    .values({ name, email, ...access, passwordHash: await hashPassword(tempPassword) })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id });
  if (!created) return { error: "Essa conta já existe. Confira o papel dela na lista.", values };
  revalidatePath("/", "layout");
  return {
    success: `Conta de ${name} criada como ${label}.`,
    tempPassword,
    createdEmail: email,
  };
}
