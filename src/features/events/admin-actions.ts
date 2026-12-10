"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { events, materials } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { deleteUpload } from "@/lib/storage";
import { recordAttendance, removeAttendance } from "@/features/points/service";
import { getEvent } from "./queries";
import { generateCheckinCode } from "./rules";
import { eventSchema, idSchema } from "./schemas";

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
  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  const [created] = await getDb()
    .insert(events)
    .values({ ...toRow(parsed.data), createdById: admin.id })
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
  const parsed = eventSchema.safeParse(values);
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

export async function regenerateCheckinCode(eventId: string) {
  await requireAdmin();
  const id = idSchema.parse(eventId);
  await getDb()
    .update(events)
    .set({ checkinCode: generateCheckinCode(randomInt) })
    .where(eq(events.id, id));
  revalidatePath("/", "layout");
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
