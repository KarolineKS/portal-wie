import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { listGeneralMaterials, listRecentEventMaterials } from "@/features/events/queries";
import { MaterialList } from "@/features/materials/components/material-list";
import { requireUser } from "@/lib/dal";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Materiais" };

export default async function MaterialsPage() {
  await requireUser();
  const [general, fromEvents] = await Promise.all([
    listGeneralMaterials(),
    listRecentEventMaterials(200),
  ]);

  const groups = new Map<string, { title: string; startsAt: Date; items: typeof fromEvents }>();
  for (const m of fromEvents) {
    const group = groups.get(m.eventId) ?? {
      title: m.eventTitle,
      startsAt: m.eventStartsAt,
      items: [],
    };
    group.items.push(m);
    groups.set(m.eventId, group);
  }

  return (
    <>
      <PageHeader
        eyebrow="Biblioteca"
        title="Materiais"
        description="Tudo que foi compartilhado nas aulas, mais os documentos gerais do grupo."
      />
      {general.length > 0 && (
        <section aria-labelledby="documentos" className="mb-10">
          <h2 id="documentos" className="font-display mb-4 text-xl font-bold">
            Documentos gerais
          </h2>
          <MaterialList items={general} />
        </section>
      )}
      {groups.size === 0 && general.length === 0 && (
        <EmptyState title="Nenhum material publicado ainda">
          Depois de cada aula, os slides e gravações aparecem aqui.
        </EmptyState>
      )}
      <div className="space-y-10">
        {[...groups].map(([eventId, group]) => (
          <section key={eventId} aria-label={group.title}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <Link
                href={`/eventos/${eventId}`}
                className="font-display hover:text-violet text-lg font-bold"
              >
                {group.title}
              </Link>
              <span className="text-ink-soft font-mono text-xs">{formatDate(group.startsAt)}</span>
            </div>
            <MaterialList items={group.items} />
          </section>
        ))}
      </div>
    </>
  );
}
