import { Award, Eye, Undo2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge, Card, PageHeader, SectionTitle, Stat } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  deleteCertificate,
  grantCertificate,
  revokeCertificate,
  setCertificateReleased,
  updateCertificate,
} from "@/features/certificates/admin-actions";
import { CertificateForm } from "@/features/certificates/components/certificate-form";
import {
  getCertificate,
  listCertificateEventIds,
  listCertificateParticipants,
  listEventsForCertificateForm,
} from "@/features/certificates/queries";
import { idSchema } from "@/features/events/schemas";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Certificado · Admin" };

export default async function AdminCertificatePage({
  params,
}: PageProps<"/admin/certificados/[id]">) {
  const df = await getDateFormat();
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const cert = await getCertificate(id.data);
  if (!cert) notFound();
  const [people, eventIds, events] = await Promise.all([
    listCertificateParticipants(cert.id),
    listCertificateEventIds(cert.id),
    listEventsForCertificateForm(),
  ]);
  const eligible = people.filter((p) => p.attended >= cert.minAttendances).length;
  const issued = people.filter((p) => p.issuedId).length;

  return (
    <>
      <PageHeader
        title={cert.title}
        description={
          cert.releasedAt
            ? `Liberado em ${df.dateTime(cert.releasedAt)}. Quem tem as presenças já pode baixar.`
            : "Rascunho: as participantes ainda não veem este certificado."
        }
        actions={
          <form action={setCertificateReleased.bind(null, cert.id, !cert.releasedAt)}>
            <SubmitButton
              variant={cert.releasedAt ? "secondary" : "brand"}
              pendingLabel="…"
              confirm={
                cert.releasedAt
                  ? "Recolher o certificado? Quem já baixou continua com o dela."
                  : `Liberar para as ${eligible} participantes que têm as presenças?`
              }
            >
              {cert.releasedAt ? (
                <>
                  <Undo2 className="size-4" aria-hidden /> Recolher
                </>
              ) : (
                <>
                  <Award className="size-4" aria-hidden /> Liberar certificado
                </>
              )}
            </SubmitButton>
          </form>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat
          label="Com direito"
          value={eligible}
          hint={`${cert.minAttendances} de ${eventIds.length} aulas`}
        />
        <Stat label="Já emitidos" value={issued} />
        <Stat label="Carga horária" value={`${cert.workloadHours} h`} />
      </div>

      <section aria-labelledby="pessoas" className="mb-8">
        <SectionTitle id="pessoas">Participantes</SectionTitle>
        <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
          {people.map((p) => {
            const ok = p.attended >= cert.minAttendances;
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                <Avatar name={p.name} userId={p.id} photo={p.avatarKey} size="sm" />
                <span className="min-w-40 flex-1">
                  <span className="block font-medium">{p.name}</span>
                  <span className="text-xs text-ink-soft">{p.email}</span>
                </span>
                <span className="font-mono text-sm">
                  {p.attended}/{cert.minAttendances} presenças
                </span>
                {p.issuedId ? (
                  <>
                    <Badge tone="success">
                      {p.manual ? "Concedido" : "Emitido"} · {p.code}
                    </Badge>
                    <Link
                      href={`/api/certificados/${p.issuedId}`}
                      target="_blank"
                      className="text-sm font-semibold text-violet hover:underline"
                    >
                      <Eye className="mr-1 inline size-4" aria-hidden />
                      Ver PDF
                    </Link>
                    <form action={revokeCertificate.bind(null, p.issuedId)}>
                      <SubmitButton
                        variant="ghost"
                        pendingLabel="…"
                        confirm={`Revogar o certificado de ${p.name}? O código deixa de valer.`}
                        className="text-danger"
                      >
                        Revogar
                      </SubmitButton>
                    </form>
                  </>
                ) : ok ? (
                  <Badge tone="iris">Tem direito</Badge>
                ) : (
                  <form action={grantCertificate.bind(null, cert.id, p.id)}>
                    <SubmitButton
                      variant="ghost"
                      pendingLabel="…"
                      confirm={`Conceder o certificado a ${p.name} sem as presenças exigidas?`}
                    >
                      Conceder mesmo assim
                    </SubmitButton>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <details className="group mb-6 rounded-(--radius-card) border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-display text-lg font-bold">
          Dados do certificado
          <span className="text-sm font-semibold text-violet group-open:hidden">Editar</span>
        </summary>
        <div className="border-t border-line p-5">
          <CertificateForm
            action={updateCertificate.bind(null, cert.id)}
            events={events.map((ev) => ({ ...ev, dateLabel: df.date(ev.startsAt) }))}
            submitLabel="Salvar alterações"
            defaults={{
              title: cert.title,
              description: cert.description,
              workloadHours: cert.workloadHours,
              minAttendances: cert.minAttendances,
              signerName: cert.signerName,
              signerRole: cert.signerRole,
              eventIds,
            }}
          />
        </div>
      </details>

      <Card tone="danger">
        <h2 className="font-display text-lg font-bold text-danger">Excluir certificado</h2>
        <p className="mt-1 mb-4 text-sm text-ink-soft">
          Os códigos já emitidos deixam de ser válidos.
        </p>
        <form action={deleteCertificate.bind(null, cert.id)}>
          <SubmitButton
            variant="danger"
            pendingLabel="Excluindo…"
            confirm="Excluir este certificado e invalidar os já emitidos?"
          >
            Excluir certificado
          </SubmitButton>
        </form>
      </Card>
    </>
  );
}
