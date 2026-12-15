"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { questions } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireUser } from "@/lib/dal";
import { getEvent } from "@/features/events/queries";
import { canManageEvent, requireEventManager } from "./access";

const contentSchema = z.object({
  content: z
    .string({ error: "Escreva a pergunta." })
    .trim()
    .min(3, "Escreva a pergunta.")
    .max(1000, "Máximo de 1000 caracteres."),
});
const answerSchema = z.object({
  answer: z
    .string({ error: "Escreva a resposta." })
    .trim()
    .min(1, "Escreva a resposta.")
    .max(3000, "Máximo de 3000 caracteres."),
});

export async function askQuestion(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const event = await getEvent(z.uuid().parse(eventId));
  if (!event || event.status !== "published") return { error: "Evento não encontrado." };
  const values = formToObject(formData);
  const parsed = contentSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .insert(questions)
    .values({ eventId: event.id, authorId: user.id, content: parsed.data.content });
  revalidatePath(`/eventos/${event.id}`);
  revalidatePath("/palestrante", "layout");
  return { success: "Pergunta enviada para a palestrante." };
}

export async function answerQuestion(
  questionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = z.uuid().parse(questionId);
  const [q] = await getDb().select().from(questions).where(eq(questions.id, id)).limit(1);
  if (!q) return { error: "Pergunta não encontrada." };
  const user = await requireEventManager(q.eventId);

  const values = formToObject(formData);
  const parsed = answerSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .update(questions)
    .set({ answer: parsed.data.answer, answeredById: user.id, answeredAt: new Date() })
    .where(eq(questions.id, id));
  revalidatePath("/", "layout");
  return { success: "Resposta publicada." };
}

/** A autora apaga a própria pergunta; palestrante do evento e admin apagam qualquer uma. */
export async function deleteQuestion(questionId: string) {
  const user = await requireUser();
  const id = z.uuid().parse(questionId);
  const [q] = await getDb().select().from(questions).where(eq(questions.id, id)).limit(1);
  if (!q) return;
  if (q.authorId !== user.id && !(await canManageEvent(user, q.eventId))) return;
  await getDb().delete(questions).where(eq(questions.id, id));
  revalidatePath("/", "layout");
}
