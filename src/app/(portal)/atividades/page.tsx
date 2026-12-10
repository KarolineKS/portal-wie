import { ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { ActivityList } from "@/features/activities/components/activity-list";
import { listActivitiesForUser } from "@/features/activities/queries";
import { activityView } from "@/features/activities/rules";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Atividades" };

export default async function ActivitiesPage() {
  const user = await requireUser();
  const items = await listActivitiesForUser(user.id);
  const now = new Date();
  const open = items.filter((a) =>
    ["todo", "changes_requested"].includes(activityView(a, a.status, now)),
  );
  const rest = items.filter((a) => !open.includes(a));

  return (
    <>
      <PageHeader
        eyebrow="Atividades"
        title="Atividades"
        description="Exercícios e desafios das aulas. Cada entrega aprovada pela organização vale pontos no ranking."
      />
      {items.length === 0 ? (
        <EmptyState title="Nenhuma atividade ainda" icon={<ClipboardList className="size-6" />}>
          Quando a organização passar uma atividade, ela aparece aqui.
        </EmptyState>
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="pendentes">
            <SectionTitle id="pendentes">Para entregar</SectionTitle>
            {open.length ? (
              <ActivityList items={open} now={now} />
            ) : (
              <p className="text-sm text-ink-soft">Você está em dia. 🎉</p>
            )}
          </section>
          {rest.length > 0 && (
            <section aria-labelledby="feitas">
              <SectionTitle id="feitas">Entregues e encerradas</SectionTitle>
              <ActivityList items={rest} now={now} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
