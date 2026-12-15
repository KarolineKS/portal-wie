import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { createEvent } from "@/features/events/admin-actions";
import { EventForm } from "@/features/events/admin/event-form";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Novo evento · Admin" };

export default async function NewEventPage() {
  await requireAdmin();
  const df = await getDateFormat();
  return (
    <>
      <PageHeader
        title="Novo evento"
        description="Depois de criar, você anexa a gravação, escolhe as palestrantes e acompanha as presenças."
      />
      <Card className="max-w-3xl p-6">
        <EventForm action={createEvent} submitLabel="Criar evento" zoneName={df.zoneName()} />
      </Card>
    </>
  );
}
