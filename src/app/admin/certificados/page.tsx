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
    <Link href="/admin/certificados/novo" className={buttonClass("brand")}>
      <Plus className="size-4" aria-hidden /> Novo certificado
    </Link>
  );
  return (
    <>
      <PageHeader eyebrow="Administração" title="Certificados" actions={add} />
      {items.length === 0 ? (
        <EmptyState
          title="Nenhum certificado criado"
          icon={<Award className="size-6" />}
          action={add}
        >
          Defina as aulas que contam e o mínimo de presenças. Depois é só liberar.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/certificados/${c.id}`}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft hover:border-violet/40"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-violet/10 text-violet">
                  <Award className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-bold">{c.title}</span>
                  <span className="text-sm text-ink-soft">
                    {c.workloadHours} h · {c.minAttendances} de {c.eventCount} aulas
                  </span>
                </span>
                {c.releasedAt ? <Badge tone="success">Liberado</Badge> : <Badge>Rascunho</Badge>}
                <span className="font-mono text-sm text-ink-soft">{c.issued} emitidos</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
