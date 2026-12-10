import { ClipboardList, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { countMembers, listActivitiesForAdmin } from "@/features/activities/queries";
import { requireAdmin } from "@/lib/dal";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Atividades · Admin" };

export default async function AdminActivitiesPage() {
  await requireAdmin();
  const [items, members] = await Promise.all([listActivitiesForAdmin(), countMembers()]);
  const newButton = (
    <Link href="/admin/atividades/nova" className={buttonClass("brand")}>
      <Plus className="size-4" aria-hidden /> Nova atividade
    </Link>
  );

  return (
    <>
      <PageHeader eyebrow="Administração" title="Atividades" actions={newButton} />
      {items.length === 0 ? (
        <EmptyState
          title="Nenhuma atividade criada"
          icon={<ClipboardList className="size-6" />}
          action={newButton}
        >
          Crie exercícios e desafios. As participantes entregam pelo portal e você corrige aqui.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/atividades/${a.id}`}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft hover:border-violet/40"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-bold">{a.title}</span>
                  <span className="block truncate text-sm text-ink-soft">
                    {a.dueAt ? `Prazo: ${formatDateTime(a.dueAt)}` : "Sem prazo"}
                    {a.eventTitle && ` · ${a.eventTitle}`}
                  </span>
                </span>
                {a.pending > 0 && <Badge tone="gold">{a.pending} para corrigir</Badge>}
                <span className="font-mono text-sm text-ink-soft">
                  {a.total}/{members} entregas
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
