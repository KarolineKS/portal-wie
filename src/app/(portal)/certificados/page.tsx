import { Award, CheckCircle2, Clock, Download, Lock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { claimCertificate } from "@/features/certificates/actions";
import { listCertificatesForUser } from "@/features/certificates/queries";
import { certificateStatus } from "@/features/certificates/rules";
import { requireUser } from "@/lib/dal";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Certificados" };

export default async function CertificatesPage() {
  const user = await requireUser();
  const items = await listCertificatesForUser(user.id);

  return (
    <>
      <PageHeader
        eyebrow="Certificados"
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
                className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft"
              >
                <div
                  className={ready ? "relative p-6 text-white brand-band" : "relative bg-mist p-6"}
                >
                  <Award
                    className={ready ? "size-9 text-gold" : "size-9 text-ink-soft/50"}
                    aria-hidden
                  />
                  <p className="mt-4 font-mono text-[10px] tracking-[0.22em] uppercase opacity-80">
                    Certificado
                  </p>
                  <h2 className="font-display text-2xl font-extrabold">{c.title}</h2>
                  <p className="mt-1 text-sm opacity-85">{c.workloadHours} horas</p>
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
                          className="h-2 rounded-full bg-linear-90 from-iris to-orchid"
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
                          ? `Emitido em ${formatDate(c.issuedAt!)}`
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
