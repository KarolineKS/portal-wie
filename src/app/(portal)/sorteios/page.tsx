import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { RaffleCard } from "@/features/raffles/components/raffle-card";
import { listRaffles } from "@/features/raffles/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Sorteios" };

export default async function RafflesPage() {
  const user = await requireUser();
  const raffles = await listRaffles();

  return (
    <>
      <PageHeader
        eyebrow="Prêmios"
        title="Sorteios"
        description="Os sorteios são feitos pelo portal, entre as participantes que cumprem os critérios. O resultado fica registrado aqui."
      />
      {raffles.length === 0 ? (
        <EmptyState title="Nenhum sorteio ainda">
          Fique de olho: a organização avisa por aqui.
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {raffles.map((r) => (
            <RaffleCard key={r.id} raffle={r} viewerId={user.id} />
          ))}
        </div>
      )}
    </>
  );
}
