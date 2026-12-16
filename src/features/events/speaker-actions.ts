"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { eventSpeakers, events } from "@/db/schema";
import { requireEventManager } from "@/features/speakers/access";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireSpeaker } from "@/lib/dal";
import { getTimeZone } from "@/lib/timezone";
import { getEvent } from "./queries";
import { generateCheckinCode } from "./rules";
import { eventSchemaIn, idSchema } from "./schemas";

/** A palestrante não escolhe pontos: entra o padrão, e a organização ajusta ao aprovar. */
const DEFAULT_POINTS = "10";

/**
 * Palestrante lança a própria palestra. Ela fica "em análise" (fora da agenda)
 * até a organização aprovar. Admin lançando por aqui já publica.
 */
export async function createTalk(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireSpeaker();
  const values = formToObject(formData);
  const parsed = eventSchemaIn(await getTimeZone()).safeParse({
    ...values,
    points: DEFAULT_POINTS,
    checkinCode: undefined,
  });
  if (!parsed.success) return fromZodError(parsed.error, values);
  const d = parsed.data;

  const id = await getDb().transaction(async (tx) => {
    const [created] = await tx
      .insert(events)
      .values({
        title: d.title,
        description: d.description ?? null,
        location: d.location ?? null,
        meetingUrl: d.meetingUrl ?? null,
        startsAt: d.startsAt,
        endsAt: d.endsAt,
        points: d.points,
        checkinCode: generateCheckinCode(randomInt),
        status: user.role === "admin" ? "published" : "pending",
        createdById: user.id,
      })
      .returning({ id: events.id });
    await tx.insert(eventSpeakers).values({ eventId: created.id, userId: user.id });
    return created.id;
  });

  revalidatePath("/", "layout");
  redirect(`/palestrante/${id}`);
}

/** Palestrante edita os dados da própria palestra; pontos e código continuam como estão. */
export async function updateTalk(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = idSchema.parse(eventId);
  await requireEventManager(id);
  const event = await getEvent(id);
  if (!event) return { error: "Palestra não encontrada." };
  const values = formToObject(formData);
  const parsed = eventSchemaIn(await getTimeZone()).safeParse({
    ...values,
    points: String(event.points),
    checkinCode: event.checkinCode ?? undefined,
  });
  if (!parsed.success) return fromZodError(parsed.error, values);
  const d = parsed.data;

  await getDb()
    .update(events)
    .set({
      title: d.title,
      description: d.description ?? null,
      location: d.location ?? null,
      meetingUrl: d.meetingUrl ?? null,
      startsAt: d.startsAt,
      endsAt: d.endsAt,
    })
    .where(eq(events.id, id));
  revalidatePath("/", "layout");
  return { success: "Palestra salva." };
}
