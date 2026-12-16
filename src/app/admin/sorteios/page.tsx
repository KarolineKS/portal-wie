import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { Card, EmptyState, PageHeader } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { deleteRaffle } from "@/features/raffles/admin-actions";
import { DrawButton } from "@/features/raffles/components/draw-button";
import { RaffleCard } from "@/features/raffles/components/raffle-card";
import { RaffleForm } from "@/features/raffles/components/raffle-form";
import { listEligibleUserIds, listRaffles } from "@/features/raffles/queries";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Sorteios · Admin" };

export default async function AdminRafflesPage() {
  await requireAdmin();
  const [raffles, eventOptions] = await Promise.all([
    listRaffles(),
    getDb()
      .select({ id: events.id, title: events.title })
      .from(events)
      .orderBy(desc(events.startsAt))
      .limit(100),
  ]);
  const eligibleCounts = new Map(
    await Promise.all(
      raffles
        .filter((r) => !r.drawnAt)
        .map(async (r) => [r.id, (await listEligibleUserIds(r)).length] as const),
    ),
  );

  return (
    <>
      <PageHeader
        title="Sorteios"
        description="Cada sorteio é feito uma única vez, com gerador aleatório criptográfico. Concorrem as participantes da turma com acesso ativo que cumprirem os critérios."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          {raffles.length === 0 && (
            <EmptyState title="Nenhum sorteio criado">
              Crie ao lado. Ele aparece para as participantes como “Em breve” até você sortear.
            </EmptyState>
          )}
          {raffles.map((r) => (
            <RaffleCard
              key={r.id}
              raffle={r}
              footer={
                <div className="flex flex-wrap items-start justify-between gap-3">
                  {!r.drawnAt ? (
                    <DrawButton raffleId={r.id} eligibleCount={eligibleCounts.get(r.id) ?? 0} />
                  ) : (
                    <span />
                  )}
                  <form action={deleteRaffle.bind(null, r.id)}>
                    <SubmitButton
                      variant="ghost"
                      pendingLabel="…"
                      confirm="Excluir este sorteio?"
                      className="text-danger"
                    >
                      Excluir
                    </SubmitButton>
                  </form>
                </div>
              }
            />
          ))}
        </div>
        <Card className="p-5 lg:sticky lg:top-8">
          <h2 className="mb-4 font-semibold">Novo sorteio</h2>
          <RaffleForm events={eventOptions} />
        </Card>
      </div>
    </>
  );
}
