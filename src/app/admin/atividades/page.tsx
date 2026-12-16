import { ClipboardList, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { countMembers, listActivitiesForAdmin } from "@/features/activities/queries";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Atividades · Admin" };

export default async function AdminActivitiesPage() {
  const df = await getDateFormat();
  await requireAdmin();
  const [items, members] = await Promise.all([listActivitiesForAdmin(), countMembers()]);
  const pendingTotal = items.reduce((sum, a) => sum + a.pending, 0);
  const newButton = (
    <Link href="/admin/atividades/nova" className={buttonClass("primary")}>
      <Plus className="size-4" aria-hidden /> Nova atividade
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Atividades e entregas"
        description={
          pendingTotal
            ? `${pendingTotal} ${pendingTotal === 1 ? "entrega espera" : "entregas esperam"} correção.`
            : "Nenhuma entrega esperando correção."
        }
        actions={newButton}
      />
      {items.length === 0 ? (
        <EmptyState
          title="Nenhuma atividade criada"
          icon={<ClipboardList className="size-6" />}
          action={newButton}
        >
          Crie exercícios e desafios. As participantes entregam pelo portal e você corrige aqui.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
          {items.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/atividades/${a.id}`}
                className="flex flex-wrap items-center gap-4 px-4 py-3 hover:bg-mist/60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{a.title}</span>
                  <span className="block truncate text-sm text-ink-soft">
                    {a.dueAt ? `Prazo: ${df.dateTime(a.dueAt)}` : "Sem prazo"}
                    {a.eventTitle && ` · ${a.eventTitle}`}
                  </span>
                </span>
                {a.pending > 0 && <Badge tone="gold">{a.pending} para corrigir</Badge>}
                <span className="tabular w-28 text-right text-sm text-ink-soft">
                  {a.total} de {members} entregaram
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
