import { Award, CheckCircle2, Clock, Download, Lock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { claimCertificate } from "@/features/certificates/actions";
import { listCertificatesForUser } from "@/features/certificates/queries";
import { certificateStatus } from "@/features/certificates/rules";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Certificados" };

export default async function CertificatesPage() {
  const df = await getDateFormat();
  const user = await requireUser();
  const participates = isParticipant(user);
  const certificates = await listCertificatesForUser(user.id);
  const items = participates ? certificates : certificates.filter((c) => c.issuedId);
  if (!participates && !items.length) {
    return (
      <>
        <PageHeader title="Certificados" />
        <EmptyState
          title="Sua conta está na equipe de organização"
          icon={<Award className="size-6" />}
        >
          {user.role === "admin" ? (
            <>
              Para liberar ou conferir os certificados das participantes, use{" "}
              <Link href="/admin/certificados" className="font-medium text-violet hover:underline">
                Administração · Certificados
              </Link>
              .
            </>
          ) : (
            "Os certificados são emitidos para as participantes ao fim do treinamento."
          )}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Seus certificados"
        description="Quando a organização libera um certificado e você tem as presenças exigidas, é só baixar o PDF."
      />
      {items.length === 0 ? (
        <EmptyState title="Nenhum certificado liberado ainda" icon={<Award className="size-6" />}>
          Os certificados são liberados ao fim do treinamento. Continue fazendo check-in nas aulas.
        </EmptyState>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {items.map((c) => {
            const status = certificateStatus({
              released: !!c.releasedAt,
              attended: c.attended,
              minAttendances: c.minAttendances,
              issuedId: c.issuedId,
            });
            const ready = status.kind === "issued" || status.kind === "eligible";
            const progress = c.minAttendances ? Math.min(1, c.attended / c.minAttendances) : 1;
            return (
              <li
                key={c.id}
                className="overflow-hidden rounded-(--radius-card) border border-line bg-white"
              >
                <div className="flex items-start gap-3 border-b border-line p-6">
                  <Award
                    className={ready ? "mt-1 size-5 text-violet" : "mt-1 size-5 text-ink-faint"}
                    aria-hidden
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold">{c.title}</h2>
                    <p className="mt-0.5 text-sm text-ink-soft">{c.workloadHours} horas</p>
                  </div>
                </div>
                <div className="space-y-4 p-6">
                  {status.kind === "missing" && (
                    <div>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">
                          {c.attended} de {c.minAttendances} presenças
                        </span>
                        <span className="text-ink-soft">faltam {status.remaining}</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-mist">
                        <div
                          className="h-2 rounded-full bg-violet"
                          style={{ width: `${progress * 100}%` }}
                        />
                      </div>
                      <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                        <Clock className="size-4" aria-hidden /> Você ainda não tem as presenças
                        exigidas.
                      </p>
                    </div>
                  )}
                  {status.kind === "locked" && (
                    <p className="flex items-center gap-2 text-sm text-ink-soft">
                      <Lock className="size-4" aria-hidden /> Ainda não liberado pela organização.
                    </p>
                  )}
                  {ready && (
                    <>
                      <p className="flex items-center gap-2 text-sm font-semibold text-success">
                        <CheckCircle2 className="size-4" aria-hidden />
                        {status.kind === "issued"
                          ? `Emitido em ${df.date(c.issuedAt!)}`
                          : "Disponível para você"}
                      </p>
                      <form action={claimCertificate.bind(null, c.id)}>
                        <SubmitButton variant="brand" pendingLabel="Gerando…" className="w-full">
                          <Download className="size-4" aria-hidden /> Baixar certificado (PDF)
                        </SubmitButton>
                      </form>
                      {c.code && (
                        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                          <ShieldCheck className="size-4 text-violet" aria-hidden /> Código
                          <Badge tone="iris">{c.code}</Badge>
                          <Link
                            href={`/certificado/${c.code}`}
                            className="font-semibold text-violet hover:underline"
                          >
                            Link de verificação
                          </Link>
                        </p>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
