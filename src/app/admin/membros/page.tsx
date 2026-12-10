import type { Metadata } from "next";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { setRole } from "@/features/members/admin-actions";
import { listMembersForAdmin } from "@/features/members/queries";
import { AdjustPointsForm } from "@/features/points/adjust-form";
import { requireAdmin } from "@/lib/dal";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Participantes · Admin" };

export default async function AdminMembersPage() {
  const admin = await requireAdmin();
  const members = await listMembersForAdmin();

  return (
    <>
      <PageHeader
        eyebrow="Administração"
        title="Participantes"
        description="Lance pontos por atividades fora dos eventos (use valor negativo para corrigir) e defina quem é administradora."
      />
      {members.length === 0 ? (
        <EmptyState title="Ninguém cadastrado ainda" />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
              <div className="min-w-48 flex-1">
                <p className="font-medium">
                  {m.name} {m.role === "admin" && <Badge tone="orchid">admin</Badge>}
                </p>
                <p className="text-xs text-ink-soft">
                  {m.email}
                  {m.course && ` · ${m.course}`} · desde {formatDate(m.createdAt)}
                </p>
              </div>
              <p className="w-20 font-mono font-semibold">
                {m.total} <span className="text-xs text-ink-soft">pts</span>
              </p>
              <AdjustPointsForm userId={m.id} />
              {m.id !== admin.id && (
                <form action={setRole.bind(null, m.id, m.role === "admin" ? "member" : "admin")}>
                  <SubmitButton
                    variant="ghost"
                    pendingLabel="…"
                    confirm={
                      m.role === "admin"
                        ? `Remover o acesso de administradora de ${m.name}?`
                        : `Dar acesso de administradora para ${m.name}?`
                    }
                  >
                    {m.role === "admin" ? "Remover admin" : "Tornar admin"}
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
