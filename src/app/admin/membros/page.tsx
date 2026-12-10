import type { Metadata } from "next";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { Avatar } from "@/components/ui/avatar";
import { RoleSelect } from "@/features/members/components/role-select";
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
        description="Lance pontos por atividades fora dos eventos (use valor negativo para corrigir) e defina quem é palestrante ou administradora."
      />
      {members.length === 0 ? (
        <EmptyState title="Ninguém cadastrado ainda" />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
              <div className="min-w-48 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  <Avatar name={m.name} userId={m.id} photo={m.avatarKey} size="sm" />
                  {m.name}
                  {m.role === "admin" && <Badge tone="orchid">admin</Badge>}
                  {m.role === "speaker" && <Badge tone="iris">palestrante</Badge>}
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
              {m.id !== admin.id ? (
                <RoleSelect userId={m.id} name={m.name} role={m.role} />
              ) : (
                <span className="w-40 text-sm text-ink-soft">Você (admin)</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
