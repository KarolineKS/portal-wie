"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { issueCertificate } from "./issue";
import { countCertificateAttendance, getCertificate, listCertificatesForUser } from "./queries";
import { certificateStatus } from "./rules";

/** A participante pede o certificado: emite na primeira vez e abre o PDF. */
export async function claimCertificate(certificateId: string) {
  const user = await requireUser();
  const id = z.uuid().parse(certificateId);
  const cert = await getCertificate(id);
  if (!cert) redirect("/certificados");

  const mine = (await listCertificatesForUser(user.id)).find((c) => c.id === id);
  const status = certificateStatus({
    released: !!cert.releasedAt,
    attended: await countCertificateAttendance(id, user.id),
    minAttendances: cert.minAttendances,
    issuedId: mine?.issuedId ?? null,
  });

  if (status.kind === "issued") redirect(`/api/certificados/${status.issuedId}`);
  if (!isParticipant(user) || status.kind !== "eligible") redirect("/certificados");

  const issuedId = await issueCertificate(id, user.id, false);
  revalidatePath("/certificados");
  redirect(`/api/certificados/${issuedId}`);
}
