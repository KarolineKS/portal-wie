import { renderCertificatePdf } from "@/features/certificates/pdf";
import { countCertificateAttendance, getIssued } from "@/features/certificates/queries";
import { idSchema } from "@/features/events/schemas";
import { getCurrentUser } from "@/lib/dal";
import { contentDisposition } from "@/lib/uploads";

/** PDF do certificado emitido: só a dona e as administradoras baixam. */
export async function GET(request: Request, ctx: RouteContext<"/api/certificados/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });
  const id = idSchema.safeParse((await ctx.params).id);
  if (!id.success) return new Response("Não encontrado", { status: 404 });

  const row = await getIssued(id.data);
  if (!row || (row.issued.userId !== user.id && user.role !== "admin")) {
    return new Response("Não encontrado", { status: 404 });
  }
  const { issued, certificate } = row;
  const origin = new URL(request.url).origin;
  const verifyUrl = `${origin.replace(/^https?:\/\//, "")}/certificado/${issued.code}`;

  const bytes = await renderCertificatePdf({
    holderName: issued.holderName,
    title: certificate.title,
    description: certificate.description,
    workloadHours: certificate.workloadHours,
    attended: await countCertificateAttendance(certificate.id, issued.userId),
    signerName: certificate.signerName,
    signerRole: certificate.signerRole,
    issuedAt: issued.issuedAt,
    code: issued.code,
    verifyUrl,
  });
  const fileName = `Certificado ${certificate.title} - ${issued.holderName}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": contentDisposition("inline", fileName),
      "Cache-Control": "private, no-store",
    },
  });
}
