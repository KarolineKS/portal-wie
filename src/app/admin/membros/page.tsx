import type { Metadata } from "next";
import { Avatar } from "@/components/ui/avatar";
import { Card, EmptyState, PageHeader } from "@/components/ui/layout";
import { TabNav } from "@/components/ui/tabs";
import { MemberFilter } from "@/features/members/components/member-filter";
import { AccountAccessControl } from "@/features/members/components/account-access-control";
import { RoleSelect } from "@/features/members/components/role-select";
import { isParticipant } from "@/features/members/access";
import { StaffForm } from "@/features/members/components/staff-form";
import { listMembersForAdmin } from "@/features/members/queries";
import { AdjustPointsForm } from "@/features/points/adjust-form";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Equipe e participantes · Admin" };

export default async function AdminMembersPage({ searchParams }: PageProps<"/admin/membros">) {
  const admin = await requireAdmin();
  const tab = (await searchParams).aba === "equipe" ? "equipe" : "participantes";
  const [members, df] = await Promise.all([listMembersForAdmin(), getDateFormat()]);
  const staff = members.filter((m) => m.role !== "member");
  const participants = members
    .filter(isParticipant)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader
        title="Equipe e participantes"
        description="Gerencie quem organiza o programa e quem participa das aulas, do ranking e dos sorteios."
      />
      <TabNav
        label="Pessoas"
        current={tab}
        tabs={[
          {
            key: "participantes",
            label: "Participantes",
            href: "/admin/membros",
            count: participants.length,
          },
          {
            key: "equipe",
            label: "Equipe",
            href: "/admin/membros?aba=equipe",
            count: staff.length,
          },
        ]}
      />

      {tab === "participantes" ? (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section aria-label="Participantes" className="space-y-3">
            {participants.length === 0 ? (
              <EmptyState title="Ninguém se inscreveu ainda">
                As participantes aparecem aqui quando criam a conta.
              </EmptyState>
            ) : (
              <>
                <MemberFilter listId="lista-participantes" />
                <ul
                  id="lista-participantes"
                  className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white"
                >
                  {participants.map((m) => (
                    <li
                      key={m.id}
                      data-search={`${m.name} ${m.email} ${m.course ?? ""}`.toLowerCase()}
                      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
                    >
                      <Avatar name={m.name} userId={m.id} photo={m.avatarKey} size="sm" />
                      <div className="min-w-40 flex-1">
                        <p className="truncate font-medium">{m.name}</p>
                        <p className="truncate text-xs text-ink-soft">
                          {m.email}
                          {m.course && ` · ${m.course}`} · desde {df.date(m.createdAt)}
                        </p>
                        {m.id !== admin.id && (
                          <AccountAccessControl
                            userId={m.id}
                            name={m.name}
                            blocked={!!m.blockedAt}
                          />
                        )}
                      </div>
                      <p className="tabular w-16 text-right font-semibold">
                        {m.total} <span className="text-xs font-normal text-ink-soft">pts</span>
                      </p>
                      <RoleSelect member={m} self={m.id === admin.id} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          <aside className="space-y-4">
            <Card className="p-5">
              <h2 className="mb-4 font-semibold">Criar conta</h2>
              <StaffForm mode="create" />
            </Card>
            <Card className="p-5">
              <h2 className="font-semibold">Lançar pontos</h2>
              <p className="mt-0.5 mb-4 text-sm text-ink-soft">
                Para participação fora das aulas: monitoria, divulgação, desafios.
              </p>
              <AdjustPointsForm members={participants.map((m) => ({ id: m.id, name: m.name }))} />
            </Card>
          </aside>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
            {staff.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <Avatar name={m.name} userId={m.id} photo={m.avatarKey} size="sm" />
                <div className="min-w-40 flex-1">
                  <p className="truncate font-medium">{m.name}</p>
                  <p className="truncate text-xs text-ink-soft">{m.email}</p>
                  {m.id !== admin.id && (
                    <AccountAccessControl userId={m.id} name={m.name} blocked={!!m.blockedAt} />
                  )}
                </div>
                <RoleSelect member={m} self={m.id === admin.id} />
              </li>
            ))}
          </ul>
          <Card className="p-5">
            <h2 className="font-semibold">Adicionar à equipe</h2>
            <p className="mt-0.5 mb-4 text-sm text-ink-soft">
              Se o e-mail já tem conta, só muda o papel. Se não tem, a conta é criada com uma senha
              provisória.
            </p>
            <StaffForm />
          </Card>
        </div>
      )}
    </>
  );
}
