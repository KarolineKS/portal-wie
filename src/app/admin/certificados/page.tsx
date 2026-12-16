import { Award, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { listCertificatesForAdmin } from "@/features/certificates/queries";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Certificados · Admin" };

export default async function AdminCertificatesPage() {
  await requireAdmin();
  const items = await listCertificatesForAdmin();
  const add = (
    <Link href="/admin/certificados/novo" className={buttonClass("primary")}>
      <Plus className="size-4" aria-hidden /> Novo certificado
    </Link>
  );
  return (
    <>
      <PageHeader
        title="Certificados"
        description="Defina as aulas que contam e o mínimo de presenças. Quem cumprir baixa o PDF depois que você liberar."
        actions={add}
      />
      {items.length === 0 ? (
        <EmptyState
          title="Nenhum certificado criado"
          icon={<Award className="size-6" />}
          action={add}
        >
          Defina as aulas que contam e o mínimo de presenças. Depois é só liberar.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
          {items.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/certificados/${c.id}`}
                className="flex flex-wrap items-center gap-4 px-4 py-3 hover:bg-mist/60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.title}</span>
                  <span className="text-sm text-ink-soft">
                    {c.workloadHours} h · {c.minAttendances} de {c.eventCount} aulas
                  </span>
                </span>
                {c.releasedAt ? <Badge tone="success">Liberado</Badge> : <Badge>Rascunho</Badge>}
                <span className="tabular text-sm text-ink-soft">{c.issued} emitidos</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
