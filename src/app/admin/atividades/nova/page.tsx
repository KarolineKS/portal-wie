import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { createActivity } from "@/features/activities/admin-actions";
import { ActivityForm } from "@/features/activities/components/activity-form";
import { listEventOptions } from "@/features/activities/event-options";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Nova atividade · Admin" };

export default async function NewActivityPage({
  searchParams,
}: PageProps<"/admin/atividades/nova">) {
  await requireAdmin();
  const { aula } = await searchParams;
  const events = await listEventOptions();
  const eventId = typeof aula === "string" && events.some((e) => e.id === aula) ? aula : undefined;
  return (
    <>
      <PageHeader
        title="Nova atividade"
        description="As participantes entregam pelo portal. A organização e a palestrante da aula corrigem."
      />
      <Card className="max-w-3xl p-6">
        <ActivityForm
          action={createActivity}
          events={events}
          defaults={{ eventId }}
          submitLabel="Criar atividade"
          zoneName={(await getDateFormat()).zoneName()}
        />
      </Card>
    </>
  );
}
