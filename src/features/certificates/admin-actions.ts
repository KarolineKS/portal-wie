"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { certificateEvents, certificates, issuedCertificates } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { issueCertificate } from "./issue";
import { certificateSchema } from "./schemas";

function parse(formData: FormData) {
  const values = formToObject(formData);
  const parsed = certificateSchema.safeParse({ ...values, eventIds: formData.getAll("eventIds") });
  return { values, parsed };
}

async function saveEvents(certificateId: string, eventIds: string[]) {
  await getDb().transaction(async (tx) => {
    await tx.delete(certificateEvents).where(eq(certificateEvents.certificateId, certificateId));
    if (eventIds.length)
      await tx
        .insert(certificateEvents)
        .values(eventIds.map((eventId) => ({ certificateId, eventId })));
  });
}

export async function createCertificate(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const { values, parsed } = parse(formData);
  if (!parsed.success) return fromZodError(parsed.error, values);
  const { eventIds, ...data } = parsed.data;
  const [created] = await getDb()
    .insert(certificates)
    .values(data)
    .returning({ id: certificates.id });
  await saveEvents(created.id, eventIds);
  revalidatePath("/", "layout");
  redirect(`/admin/certificados/${created.id}`);
}

export async function updateCertificate(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const certId = z.uuid().parse(id);
  const { values, parsed } = parse(formData);
  if (!parsed.success) return fromZodError(parsed.error, values);
  const { eventIds, ...data } = parsed.data;
  await getDb().update(certificates).set(data).where(eq(certificates.id, certId));
  await saveEvents(certId, eventIds);
  revalidatePath("/", "layout");
  return { success: "Certificado salvo." };
}

export async function setCertificateReleased(id: string, released: boolean) {
  await requireAdmin();
  await getDb()
    .update(certificates)
    .set({ releasedAt: released ? new Date() : null })
    .where(eq(certificates.id, z.uuid().parse(id)));
  revalidatePath("/", "layout");
}

/** Concede para quem não cumpriu o mínimo (justificativa fica com a organização). */
export async function grantCertificate(certificateId: string, userId: string) {
  await requireAdmin();
  await issueCertificate(z.uuid().parse(certificateId), z.uuid().parse(userId), true);
  revalidatePath("/", "layout");
}

export async function revokeCertificate(issuedId: string) {
  await requireAdmin();
  await getDb()
    .delete(issuedCertificates)
    .where(eq(issuedCertificates.id, z.uuid().parse(issuedId)));
  revalidatePath("/", "layout");
}

export async function deleteCertificate(id: string) {
  await requireAdmin();
  await getDb()
    .delete(certificates)
    .where(eq(certificates.id, z.uuid().parse(id)));
  revalidatePath("/", "layout");
  redirect("/admin/certificados");
}
