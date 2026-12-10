import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { createEvent } from "@/features/events/admin-actions";
import { EventForm } from "@/features/events/admin/event-form";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Novo evento · Admin" };

export default async function NewEventPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader eyebrow="Eventos" title="Novo evento" />
      <Card className="max-w-3xl">
        <EventForm action={createEvent} submitLabel="Criar evento" />
      </Card>
    </>
  );
}
