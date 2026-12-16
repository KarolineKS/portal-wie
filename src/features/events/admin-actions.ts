"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { events, materials } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { deleteUpload } from "@/lib/storage";
import { recordAttendance, removeAttendance } from "@/features/points/service";
import { getEvent } from "./queries";
import { generateCheckinCode } from "./rules";
import { getTimeZone } from "@/lib/timezone";
import { z } from "zod";
import { requireEventManager } from "@/features/speakers/access";
import { httpUrl } from "@/lib/validation";
import { eventSchema, eventSchemaIn, idSchema } from "./schemas";

function toRow(data: ReturnType<typeof eventSchema.parse>) {
  return {
    title: data.title,
    description: data.description ?? null,
    location: data.location ?? null,
    meetingUrl: data.meetingUrl ?? null,
    startsAt: data.startsAt,
    endsAt: data.endsAt,
    points: data.points,
    checkinCode: data.checkinCode ?? null,
  };
}

export async function createEvent(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const values = formToObject(formData);
  const parsed = eventSchemaIn(await getTimeZone()).safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  const [created] = await getDb()
    .insert(events)
    .values({
      ...toRow(parsed.data),
      // Evento com pontos já nasce com código, para a check-in funcionar sem passo extra.
      checkinCode:
        parsed.data.checkinCode ?? (parsed.data.points > 0 ? generateCheckinCode(randomInt) : null),
      createdById: admin.id,
    })
    .returning({ id: events.id });

  revalidatePath("/", "layout");
  redirect(`/admin/eventos/${created.id}`);
}

export async function updateEvent(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const id = idSchema.parse(eventId);
  const values = formToObject(formData);
  const parsed = eventSchemaIn(await getTimeZone()).safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb().update(events).set(toRow(parsed.data)).where(eq(events.id, id));
  revalidatePath("/", "layout");
  return { success: "Evento salvo." };
}

export async function deleteEvent(eventId: string) {
  await requireAdmin();
  const id = idSchema.parse(eventId);
  const db = getDb();
  const files = await db
    .select({ key: materials.fileKey })
    .from(materials)
    .where(eq(materials.eventId, id));

  await db.delete(events).where(eq(events.id, id));
  await Promise.all(files.filter((f) => f.key).map((f) => deleteUpload(f.key!)));

  revalidatePath("/", "layout");
  redirect("/admin/eventos");
}

/** Gera um código novo. Admin ou palestrante da aula. */
export async function regenerateCheckinCode(eventId: string) {
  const id = idSchema.parse(eventId);
  await requireEventManager(id);
  await getDb()
    .update(events)
    .set({ checkinCode: generateCheckinCode(randomInt) })
    .where(eq(events.id, id));
  revalidatePath("/", "layout");
}

const meetingSchema = z.object({
  meetingUrl: httpUrl("Cole o link completo, com https://.").optional(),
});

/** Salva só o link da sala (Meet, Zoom, Teams). Admin ou palestrante da aula. */
export async function setMeetingUrl(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = idSchema.parse(eventId);
  await requireEventManager(id);
  const values = formToObject(formData);
  const parsed = meetingSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);
  await getDb()
    .update(events)
    .set({ meetingUrl: parsed.data.meetingUrl ?? null })
    .where(eq(events.id, id));
  revalidatePath("/", "layout");
  return { success: parsed.data.meetingUrl ? "Link salvo." : "Link removido." };
}

export async function markAttendance(eventId: string, userId: string) {
  const admin = await requireAdmin();
  const event = await getEvent(idSchema.parse(eventId));
  if (!event) return;
  await recordAttendance(idSchema.parse(userId), event, "admin", admin.id);
  revalidatePath("/", "layout");
}

export async function unmarkAttendance(eventId: string, userId: string) {
  await requireAdmin();
  await removeAttendance(idSchema.parse(userId), idSchema.parse(eventId));
  revalidatePath("/", "layout");
}

/** Publica uma palestra lançada por palestrante: ela entra na agenda e no site. */
export async function approveEvent(eventId: string) {
  await requireAdmin();
  const id = idSchema.parse(eventId);
  await getDb().update(events).set({ status: "published" }).where(eq(events.id, id));
  revalidatePath("/", "layout");
  revalidateTag("public-site", "max");
}
